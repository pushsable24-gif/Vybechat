import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, DB_PATH } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const MEDIA_DIR = path.join(__dirname, 'media');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(MEDIA_DIR, { recursive: true });

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use((req, _res, next) => {
  if (req.url.startsWith('/api/shuffle')) {
    req.url = req.url.replace('/api/shuffle', '/api/spotlight');
  }
  next();
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '') || (file.mimetype?.startsWith('video') ? '.webm' : '.jpg');
    cb(null, `vybe-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});
const upload = multer({ storage, limits: { fileSize: 30 * 1024 * 1024 } });

function saveDataUrlToUpload(dataUrl, fallbackExt = '.jpg') {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) return null;
  const mime = match[1];
  const ext = mime.includes('webm')
    ? '.webm'
    : mime.includes('mp4')
      ? '.mp4'
      : mime.includes('png')
        ? '.png'
        : mime.includes('webp')
          ? '.webp'
          : fallbackExt;
  const filename = `vybe-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(match[2], 'base64'));
  return { url: `/uploads/${filename}`, mediaType: mime.startsWith('video') ? 'video' : 'image' };
}

function streamVideoFile(filePath, req, res) {
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: 'Media not found' });
    return;
  }
  const stat = fs.statSync(filePath);
  const fileSize = stat.size;
  const ext = path.extname(filePath).toLowerCase();
  const contentType =
    ext === '.mp4'
      ? 'video/mp4'
      : ext === '.webm'
        ? 'video/webm'
        : ext === '.png'
          ? 'image/png'
          : ext === '.webp'
            ? 'image/webp'
            : 'image/jpeg';

  const range = req.headers.range;
  if (range && (contentType.startsWith('video/') || contentType.startsWith('audio/'))) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
    const chunkSize = end - start + 1;
    const file = fs.createReadStream(filePath, { start, end });
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${fileSize}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600',
    });
    file.pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Length': fileSize,
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
  });
  fs.createReadStream(filePath).pipe(res);
}

// Range-capable media streaming endpoints
app.get('/media/spotlight/:file', (req, res) => {
  const safeName = path.basename(req.params.file);
  streamVideoFile(path.join(MEDIA_DIR, 'spotlight', safeName), req, res);
});

app.get('/uploads/:file', (req, res) => {
  const safeName = path.basename(req.params.file);
  streamVideoFile(path.join(UPLOADS_DIR, safeName), req, res);
});

// Serve static images from public/images
app.use('/images', express.static(path.join(PUBLIC_DIR, 'images')));
app.use('/favicon.svg', express.static(path.join(PUBLIC_DIR, 'favicon.svg')));

// ==================== HEALTH ====================
app.get('/api/health', (_req, res) => {
  const stats = {
    stories: db.prepare('SELECT COUNT(*) as c FROM stories').get().c,
    discover: db.prepare('SELECT COUNT(*) as c FROM discover_items').get().c,
    spotlight: db.prepare('SELECT COUNT(*) as c FROM spotlight_videos').get().c,
    captures: db.prepare('SELECT COUNT(*) as c FROM camera_captures').get().c,
    notificationsUnread: db.prepare('SELECT COUNT(*) as c FROM notifications WHERE is_read = 0').get().c,
    dbPath: DB_PATH,
  };
  res.json({ ok: true, service: 'Vybechat Backend API', stats });
});

// ==================== DISCOVER & HOME ====================
app.get('/api/discover', (req, res) => {
  const rawCat = String(req.query.category || 'for-you').toLowerCase().trim();
  const categoryMap = {
    'for you': 'for-you',
    'for-you': 'for-you',
    trending: 'trending',
    '🔥 trending': 'trending',
    events: 'events',
    '📅 events': 'events',
    creators: 'creators',
    '👤 creators': 'creators',
  };
  const category = categoryMap[rawCat] || 'for-you';
  const q = String(req.query.q || '').trim().toLowerCase();

  let items;
  if (q) {
    items = db
      .prepare(
        `SELECT * FROM discover_items
         WHERE lower(title) LIKE ? OR lower(subtitle) LIKE ? OR lower(creator) LIKE ? OR lower(location) LIKE ? OR lower(tags_json) LIKE ?
         ORDER BY sort_order ASC`
      )
      .all(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
  } else {
    items = db
      .prepare('SELECT * FROM discover_items WHERE category = ? ORDER BY sort_order ASC')
      .all(category);
  }

  const parsed = items.map((row) => ({
    ...row,
    tags: JSON.parse(row.tags_json || '[]'),
    likedByMe: Boolean(row.liked_by_me),
  }));

  const sidePanelByCategory = {
    'for-you': {
      heading: 'Trending in Pune',
      tags: ['#FCRoadEvenings', '#SinhagadSunrise', '#FestSeason'],
      spotlightId: 'sp-campus',
    },
    trending: {
      heading: 'Rising Right Now',
      tags: ['#BlueHour', '#GoldenHour', '#DailyVybe'],
      spotlightId: 'sp-roadtrip',
    },
    events: {
      heading: 'This Week Near You',
      tags: ['#MITWPUFest', '#QuadAcoustic', '#RooftopCinema'],
      spotlightId: 'sp-fest',
    },
    creators: {
      heading: 'Top Campus Lenses',
      tags: ['#35mmDiary', '#MotionCuts', '#LiveStage'],
      spotlightId: 'sp-food',
    },
  };

  res.json({
    category,
    items: parsed,
    sidePanel: sidePanelByCategory[category] || sidePanelByCategory['for-you'],
  });
});

app.post('/api/discover/:id/like', (req, res) => {
  const item = db.prepare('SELECT * FROM discover_items WHERE id = ?').get(req.params.id);
  if (!item) return res.status(404).json({ error: 'Discover item not found' });
  const nextLiked = item.liked_by_me ? 0 : 1;
  const nextLikes = Math.max(0, item.likes + (nextLiked ? 1 : -1));
  db.prepare('UPDATE discover_items SET liked_by_me = ?, likes = ? WHERE id = ?').run(nextLiked, nextLikes, item.id);
  res.json({ id: item.id, likedByMe: Boolean(nextLiked), likes: nextLikes });
});

// ==================== STORIES ====================
app.get('/api/stories', (_req, res) => {
  const now = Date.now();
  const rows = db
    .prepare('SELECT * FROM stories WHERE expires_at > ? ORDER BY created_at DESC')
    .all(now);
  res.json({
    stories: rows.map((r) => ({
      ...r,
      likedByMe: Boolean(r.liked_by_me),
    })),
  });
});

app.post('/api/stories', upload.single('file'), (req, res) => {
  const { authorName = 'Siddharth', authorHandle = '@siddharth.v', avatarUrl = '/images/story-kirti.jpg', caption = '', location = 'Kothrud, Pune', song = '', dataUrl } = req.body || {};

  let mediaUrl = '';
  let mediaType = 'image';

  if (req.file) {
    mediaUrl = `/uploads/${req.file.filename}`;
    mediaType = req.file.mimetype?.startsWith('video') ? 'video' : 'image';
  } else if (dataUrl) {
    const saved = saveDataUrlToUpload(dataUrl);
    if (!saved) return res.status(400).json({ error: 'Invalid media payload' });
    mediaUrl = saved.url;
    mediaType = saved.mediaType;
  } else if (req.body?.mediaUrl) {
    mediaUrl = String(req.body.mediaUrl);
    mediaType = req.body.mediaType === 'video' ? 'video' : 'image';
  } else {
    return res.status(400).json({ error: 'Photo or video is required to post a story' });
  }

  const id = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = Date.now();
  const expiresAt = now + 24 * 60 * 60 * 1000;

  db.prepare(
    `INSERT INTO stories (id, author_name, author_handle, avatar_url, media_url, media_type, caption, location, song, views, likes, liked_by_me, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, ?, ?)`
  ).run(id, authorName, authorHandle, avatarUrl, mediaUrl, mediaType, caption, location, song, now, expiresAt);

  const created = db.prepare('SELECT * FROM stories WHERE id = ?').get(id);
  res.status(201).json({ story: { ...created, likedByMe: false } });
});

app.post('/api/stories/:id/view', (req, res) => {
  const row = db.prepare('SELECT * FROM stories WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Story not found' });
  const views = row.views + 1;
  db.prepare('UPDATE stories SET views = ? WHERE id = ?').run(views, row.id);
  res.json({ id: row.id, views });
});

app.post('/api/stories/:id/like', (req, res) => {
  const row = db.prepare('SELECT * FROM stories WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Story not found' });
  const nextLiked = row.liked_by_me ? 0 : 1;
  const nextLikes = Math.max(0, row.likes + (nextLiked ? 1 : -1));
  db.prepare('UPDATE stories SET liked_by_me = ?, likes = ? WHERE id = ?').run(nextLiked, nextLikes, row.id);
  res.json({ id: row.id, likedByMe: Boolean(nextLiked), likes: nextLikes });
});

app.post('/api/stories/:id/reply', (req, res) => {
  const row = db.prepare('SELECT * FROM stories WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Story not found' });
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Reply text is required' });

  db.prepare(
    `INSERT INTO notifications (id, actor, avatar_url, message, target_type, created_at, is_read)
     VALUES (?, ?, ?, ?, 'story', ?, 0)`
  ).run(`n-${Date.now()}`, 'You', row.avatar_url, `Replied to ${row.author_name}'s story: "${text}"`, Date.now());

  res.status(201).json({ ok: true, authorName: row.author_name, reply: text });
});

// ==================== SPOTLIGHT VIDEOS ====================
app.get('/api/spotlight', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT v.*, (SELECT COUNT(*) FROM spotlight_comments c WHERE c.video_id = v.id) as comment_count
       FROM spotlight_videos v ORDER BY v.created_at DESC`
    )
    .all();

  res.json({
    videos: rows.map((r) => ({
      ...r,
      likedByMe: Boolean(r.liked_by_me),
      savedByMe: Boolean(r.saved_by_me),
    })),
  });
});

app.post('/api/spotlight', upload.single('video'), (req, res) => {
  const { title = 'New Vybe Shuffle', creator = 'Siddharth Verma', creatorHandle = '@siddharth.v', location = 'Kothrud, Pune', category = 'Campus', caption = '', dataUrl } = req.body || {};

  let videoUrl = '';
  let posterUrl = '/images/campus-vibes.jpg';

  if (req.file) {
    videoUrl = `/uploads/${req.file.filename}`;
  } else if (dataUrl) {
    const saved = saveDataUrlToUpload(dataUrl, '.webm');
    if (!saved) return res.status(400).json({ error: 'Invalid video data' });
    videoUrl = saved.url;
  } else if (req.body?.videoUrl) {
    videoUrl = String(req.body.videoUrl);
    if (req.body?.posterUrl) posterUrl = String(req.body.posterUrl);
  } else {
    return res.status(400).json({ error: 'Video file is required' });
  }

  const id = `sp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(
    `INSERT INTO spotlight_videos (id, title, creator, creator_handle, avatar_url, location, category, caption, video_url, poster_url, duration, views, likes, liked_by_me, saved_by_me, created_at)
     VALUES (?, ?, ?, ?, '/images/story-kirti.jpg', ?, ?, ?, ?, ?, '0:05', 1, 0, 0, 0, ?)`
  ).run(id, title, creator, creatorHandle, location, category, caption, videoUrl, posterUrl, Date.now());

  const created = db.prepare('SELECT * FROM spotlight_videos WHERE id = ?').get(id);
  res.status(201).json({ video: { ...created, likedByMe: false, savedByMe: false, comment_count: 0 } });
});

app.post('/api/spotlight/:id/view', (req, res) => {
  const row = db.prepare('SELECT * FROM spotlight_videos WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Video not found' });
  const views = row.views + 1;
  db.prepare('UPDATE spotlight_videos SET views = ? WHERE id = ?').run(views, row.id);
  res.json({ id: row.id, views });
});

app.post('/api/spotlight/:id/like', (req, res) => {
  const row = db.prepare('SELECT * FROM spotlight_videos WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Video not found' });
  const nextLiked = row.liked_by_me ? 0 : 1;
  const nextLikes = Math.max(0, row.likes + (nextLiked ? 1 : -1));
  db.prepare('UPDATE spotlight_videos SET liked_by_me = ?, likes = ? WHERE id = ?').run(nextLiked, nextLikes, row.id);
  res.json({ id: row.id, likedByMe: Boolean(nextLiked), likes: nextLikes });
});

app.post('/api/spotlight/:id/save', (req, res) => {
  const row = db.prepare('SELECT * FROM spotlight_videos WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Video not found' });
  const nextSaved = row.saved_by_me ? 0 : 1;
  db.prepare('UPDATE spotlight_videos SET saved_by_me = ? WHERE id = ?').run(nextSaved, row.id);
  res.json({ id: row.id, savedByMe: Boolean(nextSaved) });
});

app.get('/api/spotlight/:id/comments', (req, res) => {
  const rows = db
    .prepare('SELECT * FROM spotlight_comments WHERE video_id = ? ORDER BY created_at DESC')
    .all(req.params.id);
  res.json({ comments: rows });
});

app.post('/api/spotlight/:id/comments', (req, res) => {
  const row = db.prepare('SELECT * FROM spotlight_videos WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Video not found' });
  const text = String(req.body?.text || '').trim();
  const author = String(req.body?.author || 'You').trim();
  if (!text) return res.status(400).json({ error: 'Comment text is required' });

  const id = `sc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = Date.now();
  db.prepare('INSERT INTO spotlight_comments (id, video_id, author, text, created_at) VALUES (?, ?, ?, ?, ?)').run(
    id,
    row.id,
    author,
    text,
    now
  );
  res.status(201).json({ comment: { id, video_id: row.id, author, text, created_at: now } });
});

// ==================== CAMERA CAPTURES ====================
app.get('/api/camera/captures', (_req, res) => {
  const rows = db.prepare('SELECT * FROM camera_captures ORDER BY created_at DESC').all();
  res.json({ captures: rows });
});

app.post('/api/camera/captures', upload.single('file'), (req, res) => {
  const { dataUrl, filterName = 'Natural', caption = '', sharedTo = 'gallery', publishAsStory = false } = req.body || {};

  let mediaUrl = '';
  let mediaType = 'image';

  if (req.file) {
    mediaUrl = `/uploads/${req.file.filename}`;
    mediaType = req.file.mimetype?.startsWith('video') ? 'video' : 'image';
  } else if (dataUrl) {
    const saved = saveDataUrlToUpload(dataUrl);
    if (!saved) return res.status(400).json({ error: 'Invalid capture payload' });
    mediaUrl = saved.url;
    mediaType = saved.mediaType;
  } else {
    return res.status(400).json({ error: 'No captured image or video provided' });
  }

  const id = `cap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = Date.now();
  db.prepare(
    `INSERT INTO camera_captures (id, media_url, media_type, filter_name, caption, shared_to, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, mediaUrl, mediaType, filterName, caption, sharedTo, now);

  let createdStory = null;
  if (publishAsStory === true || publishAsStory === 'true') {
    const sid = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    db.prepare(
      `INSERT INTO stories (id, author_name, author_handle, avatar_url, media_url, media_type, caption, location, song, views, likes, liked_by_me, created_at, expires_at)
       VALUES (?, 'You', '@siddharth.v', '/images/story-kirti.jpg', ?, ?, ?, 'Kothrud, Pune', '', 1, 0, 0, ?, ?)`
    ).run(sid, mediaUrl, mediaType, caption || `${filterName} snap`, now, now + 24 * 60 * 60 * 1000);
    createdStory = db.prepare('SELECT * FROM stories WHERE id = ?').get(sid);
  }

  const capture = db.prepare('SELECT * FROM camera_captures WHERE id = ?').get(id);
  res.status(201).json({ capture, story: createdStory });
});

app.delete('/api/camera/captures/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM camera_captures WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Capture not found' });
  db.prepare('DELETE FROM camera_captures WHERE id = ?').run(row.id);
  if (row.media_url.startsWith('/uploads/')) {
    const fp = path.join(UPLOADS_DIR, path.basename(row.media_url));
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }
  res.json({ ok: true, id: row.id });
});

// ==================== SEARCH, NOTIFICATIONS & FRIENDS ====================
app.get('/api/search', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  const likeQ = `%${q}%`;
  const discover = q
    ? db
        .prepare(
          'SELECT * FROM discover_items WHERE lower(title) LIKE ? OR lower(subtitle) LIKE ? OR lower(creator) LIKE ? OR lower(location) LIKE ? LIMIT 12'
        )
        .all(likeQ, likeQ, likeQ, likeQ)
    : db.prepare('SELECT * FROM discover_items ORDER BY views_count DESC LIMIT 6').all();

  const spotlight = q
    ? db
        .prepare(
          'SELECT * FROM spotlight_videos WHERE lower(title) LIKE ? OR lower(creator) LIKE ? OR lower(caption) LIKE ? LIMIT 8'
        )
        .all(likeQ, likeQ, likeQ)
    : db.prepare('SELECT * FROM spotlight_videos ORDER BY views DESC LIMIT 4').all();

  const stories = q
    ? db
        .prepare(
          'SELECT * FROM stories WHERE lower(author_name) LIKE ? OR lower(caption) LIKE ? OR lower(location) LIKE ? LIMIT 8'
        )
        .all(likeQ, likeQ, likeQ)
    : db.prepare('SELECT * FROM stories ORDER BY created_at DESC LIMIT 5').all();

  const friends = q
    ? db
        .prepare('SELECT * FROM friends WHERE lower(name) LIKE ? OR lower(handle) LIKE ? LIMIT 8')
        .all(likeQ, likeQ)
    : db.prepare('SELECT * FROM friends LIMIT 4').all();

  res.json({ discover, spotlight, stories, friends });
});

app.get('/api/notifications', (_req, res) => {
  const rows = db.prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20').all();
  res.json({
    notifications: rows.map((r) => ({ ...r, isRead: Boolean(r.is_read) })),
    unreadCount: rows.filter((r) => !r.is_read).length,
  });
});

app.post('/api/notifications/read-all', (_req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1').run();
  res.json({ ok: true, unreadCount: 0 });
});

app.get('/api/friends', (_req, res) => {
  const rows = db.prepare('SELECT * FROM friends').all();
  res.json({ friends: rows.map((r) => ({ ...r, isAdded: Boolean(r.is_added) })) });
});

app.post('/api/friends/:id/toggle', (req, res) => {
  const row = db.prepare('SELECT * FROM friends WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Friend not found' });
  const next = row.is_added ? 0 : 1;
  db.prepare('UPDATE friends SET is_added = ? WHERE id = ?').run(next, row.id);
  res.json({ id: row.id, isAdded: Boolean(next) });
});

// Serve the exact liked Vybechat frontend HTML at /
app.get('/', (_req, res) => {
  const distHtml = path.join(ROOT_DIR, 'dist', 'index.html');
  const rootHtml = path.join(ROOT_DIR, 'index.html');
  res.sendFile(fs.existsSync(rootHtml) ? rootHtml : distHtml);
});

app.listen(PORT, () => {
  console.log(`Vybechat Backend API listening on http://localhost:${PORT}`);
});
