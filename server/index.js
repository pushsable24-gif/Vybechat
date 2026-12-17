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
    places: db.prepare('SELECT COUNT(*) as c FROM places_moments').get().c,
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
  const {
    authorName = 'Siddharth',
    authorHandle = '@siddharth.v',
    avatarUrl = '/images/story-kirti.jpg',
    caption = '',
    location = '',
    song = '',
    dataUrl,
    placeName = '',
    placeAddress = '',
    address = '',
    placeCity = '',
    city = '',
    placeId = '',
    placeLat = null,
    lat = null,
    placeLng = null,
    lng = null,
    audience = 'friends',
    allowedUserIds = '[]',
    ttlSeconds = '',
  } = req.body || {};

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
  const parsedTtl = Number(ttlSeconds);
  const ttlMs = Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = now + ttlMs;
  const cleanPlaceName = String(placeName || '').trim();
  const cleanPlaceAddress = String(placeAddress || address || '').trim();
  const cleanPlaceCity = String(placeCity || city || '').trim();
  const resolvedLat = placeLat ?? lat;
  const resolvedLng = placeLng ?? lng;
  const displayLocation = cleanPlaceName
    ? [cleanPlaceName, cleanPlaceCity].filter(Boolean).join(', ')
    : String(location || '').trim();

  db.prepare(
    `INSERT INTO stories (id, author_name, author_handle, avatar_url, media_url, media_type, caption, location, song, views, likes, liked_by_me, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 0, ?, ?)`
  ).run(id, authorName, authorHandle, avatarUrl, mediaUrl, mediaType, caption, displayLocation, song, now, expiresAt);

  let createdPlaceMoment = null;
  if (cleanPlaceName) {
    createdPlaceMoment = createPlaceMomentRecord({
      storyId: id,
      senderId: 'me',
      senderName: authorName === 'Siddharth' ? 'Siddharth Verma' : authorName,
      senderHandle: authorHandle,
      avatarUrl,
      mediaRef: mediaUrl,
      mediaType,
      placeId,
      placeName: cleanPlaceName,
      address: cleanPlaceAddress,
      city: cleanPlaceCity,
      lat: resolvedLat,
      lng: resolvedLng,
      caption,
      audience,
      allowedUserIds,
      createdAt: now,
      expiresAt,
    });
  }

  const created = db.prepare('SELECT * FROM stories WHERE id = ?').get(id);
  res.status(201).json({ story: { ...created, likedByMe: false }, placeMoment: createdPlaceMoment });
});

app.delete('/api/stories/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM stories WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Story not found' });
  db.prepare('DELETE FROM stories WHERE id = ?').run(row.id);
  db.prepare('DELETE FROM places_moments WHERE story_id = ?').run(row.id);
  res.json({ ok: true, id: row.id });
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
  const {
    dataUrl,
    filterName = 'Natural',
    caption = '',
    sharedTo = 'gallery',
    publishAsStory = false,
    shareToPlaces = false,
    placeName = '',
    placeAddress = '',
    address = '',
    placeCity = '',
    city = '',
    placeId = '',
    placeLat = null,
    lat = null,
    placeLng = null,
    lng = null,
    audience = 'friends',
    allowedUserIds = '[]',
    ttlSeconds = '',
  } = req.body || {};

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
  } else if (req.body?.mediaUrl) {
    mediaUrl = String(req.body.mediaUrl);
    mediaType = req.body.mediaType === 'video' ? 'video' : 'image';
  } else {
    return res.status(400).json({ error: 'No captured image or video provided' });
  }

  const id = `cap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const now = Date.now();
  db.prepare(
    `INSERT INTO camera_captures (id, media_url, media_type, filter_name, caption, shared_to, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, mediaUrl, mediaType, filterName, caption, sharedTo, now);

  const parsedTtl = Number(ttlSeconds);
  const ttlMs = Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = now + ttlMs;
  const cleanPlaceName = String(placeName || '').trim();
  const cleanPlaceAddress = String(placeAddress || address || '').trim();
  const cleanPlaceCity = String(placeCity || city || '').trim();
  const resolvedLat = placeLat ?? lat;
  const resolvedLng = placeLng ?? lng;
  const displayLocation = cleanPlaceName
    ? [cleanPlaceName, cleanPlaceCity].filter(Boolean).join(', ')
    : '';

  let createdStory = null;
  const shouldPublishStory = publishAsStory === true || publishAsStory === 'true';
  if (shouldPublishStory) {
    const sid = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    db.prepare(
      `INSERT INTO stories (id, author_name, author_handle, avatar_url, media_url, media_type, caption, location, song, views, likes, liked_by_me, created_at, expires_at)
       VALUES (?, 'Siddharth', '@siddharth.v', '/images/story-kirti.jpg', ?, ?, ?, ?, '', 1, 0, 0, ?, ?)`
    ).run(sid, mediaUrl, mediaType, caption || `${filterName} snap`, displayLocation, now, expiresAt);
    createdStory = db.prepare('SELECT * FROM stories WHERE id = ?').get(sid);
  }

  let createdPlaceMoment = null;
  const shouldSharePlaces = (shareToPlaces === true || shareToPlaces === 'true' || shouldPublishStory) && Boolean(cleanPlaceName);
  if (shouldSharePlaces) {
    createdPlaceMoment = createPlaceMomentRecord({
      storyId: createdStory?.id || '',
      senderId: 'me',
      senderName: 'Siddharth Verma',
      senderHandle: '@siddharth.v',
      avatarUrl: '/images/story-kirti.jpg',
      mediaRef: mediaUrl,
      mediaType,
      placeId,
      placeName: cleanPlaceName,
      address: cleanPlaceAddress,
      city: cleanPlaceCity,
      lat: resolvedLat,
      lng: resolvedLng,
      caption: caption || `${filterName} moment`,
      audience,
      allowedUserIds,
      createdAt: now,
      expiresAt,
    });
  }

  const capture = db.prepare('SELECT * FROM camera_captures WHERE id = ?').get(id);
  res.status(201).json({ capture, story: createdStory, placeMoment: createdPlaceMoment });
});

function cleanupUploadIfUnused(mediaUrl) {
  if (!mediaUrl || !mediaUrl.startsWith('/uploads/')) return;
  const usedInCaps = db.prepare('SELECT COUNT(*) as c FROM camera_captures WHERE media_url = ?').get(mediaUrl).c;
  const usedInStories = db.prepare('SELECT COUNT(*) as c FROM stories WHERE media_url = ?').get(mediaUrl).c;
  const usedInPlaces = db.prepare('SELECT COUNT(*) as c FROM places_moments WHERE media_ref = ?').get(mediaUrl).c;
  if (usedInCaps === 0 && usedInStories === 0 && usedInPlaces === 0) {
    const fp = path.join(UPLOADS_DIR, path.basename(mediaUrl));
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  }
}

app.delete('/api/camera/captures/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM camera_captures WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Capture not found' });
  db.prepare('DELETE FROM camera_captures WHERE id = ?').run(row.id);
  cleanupUploadIfUnused(row.media_url);
  res.json({ ok: true, id: row.id });
});

// ==================== PLACES (LOCATION-BASED MOMENT SHARING) ====================
const VERIFIED_PLACES_CATALOG = [
  { placeId: 'place:cafe-bloom-kp-pune', name: 'Café Bloom', address: 'Lane 6, Koregaon Park', city: 'Pune', lat: 18.5362, lng: 73.8940, category: 'Café' },
  { placeId: 'place:cafe-bloom-baner-pune', name: 'Café Bloom', address: 'High Street, Baner', city: 'Pune', lat: 18.5590, lng: 73.7868, category: 'Café' },
  { placeId: 'place:phoenix-mall-vn-pune', name: 'Phoenix Marketcity', address: 'Viman Nagar Road', city: 'Pune', lat: 18.5621, lng: 73.9167, category: 'Mall' },
  { placeId: 'place:alibaug-beach-mh', name: 'Alibaug Beach', address: 'Alibaug Coastline', city: 'Alibaug', lat: 18.6414, lng: 72.8722, category: 'Beach' },
  { placeId: 'place:the-bistro-fc-pune', name: 'The Bistro', address: 'Fergusson College Road', city: 'Pune', lat: 18.5236, lng: 73.8414, category: 'Restaurant' },
  { placeId: 'place:paperback-espresso-kp', name: 'Paperback Espresso', address: 'North Main Road, Koregaon Park', city: 'Pune', lat: 18.5378, lng: 73.8935, category: 'Café' },
  { placeId: 'place:mit-wpu-kothrud', name: 'MIT-WPU Campus', address: 'Paud Road, Kothrud', city: 'Pune', lat: 18.5180, lng: 73.8149, category: 'Campus' },
  { placeId: 'place:pavillion-mall-sb', name: 'The Pavillion Mall', address: 'Senapati Bapat Road', city: 'Pune', lat: 18.5337, lng: 73.8300, category: 'Mall' },
  { placeId: 'place:vaishali-fc-road', name: 'Vaishali Restaurant', address: 'Fergusson College Road', city: 'Pune', lat: 18.5215, lng: 73.8413, category: 'Restaurant' },
  { placeId: 'place:sinhagad-fort', name: 'Sinhagad Fort', address: 'Sinhagad Ghat Road', city: 'Pune', lat: 18.3663, lng: 73.7559, category: 'Attraction' },
  { placeId: 'place:tamhini-ghat', name: 'Tamhini Ghat', address: 'Mulshi Valley Pass', city: 'Maharashtra', lat: 18.4483, lng: 73.4285, category: 'Scenic' },
  { placeId: 'place:marine-drive-mumbai', name: 'Marine Drive', address: 'Netaji Subhash Chandra Bose Road', city: 'Mumbai', lat: 18.9432, lng: 72.8235, category: 'Attraction' },
  { placeId: 'place:gateway-india-mumbai', name: 'Gateway of India', address: 'Apollo Bandar, Colaba', city: 'Mumbai', lat: 18.9220, lng: 72.8347, category: 'Landmark' },
  { placeId: 'place:bandra-bandstand-mumbai', name: 'Bandra Bandstand', address: 'Bandstand Promenade, Bandra West', city: 'Mumbai', lat: 19.0468, lng: 72.8202, category: 'Promenade' },
];

function parseOptionalCoord(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function createPlaceMomentRecord({
  storyId = '',
  senderId = 'me',
  senderName = 'Siddharth Verma',
  senderHandle = '@siddharth.v',
  avatarUrl = '/images/story-kirti.jpg',
  mediaRef,
  mediaType = 'image',
  placeId = '',
  placeName,
  address = '',
  city = '',
  lat = null,
  lng = null,
  caption = '',
  audience = 'friends',
  allowedUserIds = '[]',
  createdAt = Date.now(),
  expiresAt = null,
}) {
  const cleanName = String(placeName || '').trim();
  if (!cleanName) return null;
  const cleanAddress = String(address || '').trim();
  const cleanCity = String(city || '').trim();
  const parsedLat = parseOptionalCoord(lat);
  const parsedLng = parseOptionalCoord(lng);
  let normalizedAllowed = [];
  if (Array.isArray(allowedUserIds)) {
    normalizedAllowed = allowedUserIds.map(String);
  } else {
    try {
      const parsed = JSON.parse(String(allowedUserIds || '[]'));
      if (Array.isArray(parsed)) normalizedAllowed = parsed.map(String);
    } catch {
      normalizedAllowed = [];
    }
  }

  const validAudience = ['friends', 'close_friends', 'selected', 'only_me', 'no_one'].includes(String(audience))
    ? String(audience)
    : 'friends';

  const id = `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(
    `INSERT INTO places_moments (
      id, story_id, sender_id, sender_name, sender_handle, avatar_url,
      media_ref, media_type, place_id, place_name, address, city, lat, lng,
      caption, audience, allowed_user_ids_json, location_visible, is_sample, created_at, expires_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)`
  ).run(
    id,
    String(storyId || ''),
    String(senderId),
    String(senderName),
    String(senderHandle),
    String(avatarUrl),
    String(mediaRef),
    mediaType === 'video' ? 'video' : 'image',
    String(placeId || '').trim(),
    cleanName,
    cleanAddress,
    cleanCity,
    parsedLat,
    parsedLng,
    String(caption || '').trim(),
    validAudience,
    JSON.stringify(normalizedAllowed),
    createdAt,
    expiresAt
  );
  return db.prepare('SELECT * FROM places_moments WHERE id = ?').get(id);
}

function getViewerContext(req) {
  const viewerId = String(req.query.viewerId || req.headers['x-vybe-viewer'] || 'me').trim() || 'me';
  const rawBlocked = String(req.query.blocked || req.headers['x-vybe-blocked'] || '').trim();
  const blockedTokens = rawBlocked
    ? rawBlocked
        .split(',')
        .map((x) => x.trim().toLowerCase().replace(/^@/, ''))
        .filter(Boolean)
    : [];
  const storyVisibility = String(req.query.storyVisibility || req.headers['x-vybe-story-vis'] || 'Watchers').trim();
  return { viewerId, blockedTokens, storyVisibility };
}

function isRowAuthorized(row, { viewerId, blockedTokens, storyVisibility }, addedFriendIds, closeFriendIds = new Set()) {
  const now = Date.now();
  if (!row || !row.location_visible || !String(row.place_name || '').trim()) return false;
  if (row.expires_at != null && row.expires_at <= now) return false;

  // If linked to a Story, ensure that Story still exists and has not expired
  if (row.story_id) {
    const st = db.prepare('SELECT id, expires_at FROM stories WHERE id = ?').get(row.story_id);
    if (!st || st.expires_at <= now) return false;
  }

  // Respect blocked users list from Vybechat privacy settings
  const handleNorm = String(row.sender_handle || '').toLowerCase().replace(/^@/, '');
  const nameNorm = String(row.sender_name || '').toLowerCase();
  const senderNorm = String(row.sender_id || '').toLowerCase();
  if (blockedTokens.some((b) => b === senderNorm || b === handleNorm || b === nameNorm)) {
    return false;
  }

  // Owner can always view their own non-expired moment
  if (row.sender_id === viewerId) return true;

  // Enforce Vybechat global "Who can view my Stories" = No one for moments owned by 'me'
  if (row.sender_id === 'me' && storyVisibility.toLowerCase() === 'no one') {
    return false;
  }

  if (row.audience === 'only_me' || row.audience === 'no_one') return false;

  let allowed = [];
  try {
    allowed = JSON.parse(row.allowed_user_ids_json || '[]').map(String);
  } catch {
    allowed = [];
  }

  // Check relationship depending on direction
  if (row.sender_id === 'me') {
    if (!addedFriendIds.has(viewerId)) return false;
    if (row.audience === 'selected') {
      return allowed.includes(viewerId);
    }
    if (row.audience === 'close_friends') {
      return allowed.length > 0 ? allowed.includes(viewerId) : closeFriendIds.has(viewerId);
    }
    return true;
  }

  // Viewer is 'me' (or another friend) viewing a friend's moment
  if (viewerId === 'me') {
    if (!addedFriendIds.has(row.sender_id)) return false;
    if (row.audience === 'selected') {
      return allowed.includes('me');
    }
    if (row.audience === 'close_friends') {
      return allowed.length > 0 ? allowed.includes('me') : closeFriendIds.has(row.sender_id);
    }
    return true;
  }

  // Cross-friend viewer check
  if (!addedFriendIds.has(viewerId) || !addedFriendIds.has(row.sender_id)) return false;
  if (row.audience === 'selected') {
    return allowed.includes(viewerId);
  }
  if (row.audience === 'close_friends') {
    return allowed.length > 0 ? allowed.includes(viewerId) : closeFriendIds.has(viewerId);
  }
  return true;
}

function buildPlaceGroupKey(row) {
  if (row.place_id && String(row.place_id).trim()) {
    return `pid:${String(row.place_id).trim().toLowerCase()}`;
  }
  const nameKey = String(row.place_name || '').trim().toLowerCase();
  if (row.lat != null && row.lng != null && Number.isFinite(Number(row.lat)) && Number.isFinite(Number(row.lng))) {
    return `geo:${nameKey}|${Number(row.lat).toFixed(3)},${Number(row.lng).toFixed(3)}`;
  }
  const locKey = [row.address, row.city].filter(Boolean).join('|').trim().toLowerCase();
  return `loc:${nameKey}|${locKey}`;
}

function getAuthorizedPlacesPayload(ctx) {
  const now = Date.now();
  const rows = db
    .prepare(
      `SELECT * FROM places_moments
       WHERE location_visible = 1 AND trim(place_name) != '' AND (expires_at IS NULL OR expires_at > ?)
       ORDER BY created_at DESC`
    )
    .all(now);

  const friendRows = db.prepare('SELECT id, mutual FROM friends WHERE is_added = 1').all();
  const addedFriendIds = new Set(friendRows.map((f) => f.id));
  const closeFriendIds = new Set(
    friendRows.filter((f) => String(f.mutual || '').toLowerCase().includes('close friend')).map((f) => f.id)
  );

  const viewedRows = db
    .prepare('SELECT moment_id FROM place_views WHERE viewer_id = ?')
    .all(ctx.viewerId);
  const viewedSet = new Set(viewedRows.map((v) => v.moment_id));

  const authorizedMoments = rows
    .filter((r) => isRowAuthorized(r, ctx, addedFriendIds, closeFriendIds))
    .map((r) => ({
      id: r.id,
      storyId: r.story_id || null,
      senderId: r.sender_id,
      senderName: r.sender_name,
      senderHandle: r.sender_handle,
      avatarUrl: r.avatar_url,
      mediaRef: r.media_ref,
      mediaType: r.media_type,
      placeId: r.place_id || null,
      placeName: r.place_name,
      address: r.address,
      city: r.city,
      lat: r.lat != null ? Number(r.lat) : null,
      lng: r.lng != null ? Number(r.lng) : null,
      caption: r.caption,
      audience: r.audience,
      locationVisible: Boolean(r.location_visible),
      isSample: Boolean(r.is_sample),
      createdAt: r.created_at,
      expiresAt: r.expires_at,
      viewedByMe: viewedSet.has(r.id),
      isMine: r.sender_id === ctx.viewerId,
    }));

  const groupMap = new Map();
  for (const m of authorizedMoments) {
    const key = buildPlaceGroupKey({
      place_id: m.placeId,
      place_name: m.placeName,
      address: m.address,
      city: m.city,
      lat: m.lat,
      lng: m.lng,
    });
    if (!groupMap.has(key)) {
      groupMap.set(key, {
        groupKey: key,
        placeId: m.placeId,
        placeName: m.placeName,
        address: m.address,
        city: m.city,
        lat: m.lat,
        lng: m.lng,
        coverMediaRef: m.mediaRef,
        coverMediaType: m.mediaType,
        latestAt: m.createdAt,
        hasUnviewed: !m.viewedByMe,
        moments: [m],
      });
    } else {
      const g = groupMap.get(key);
      g.moments.push(m);
      if (!m.viewedByMe) g.hasUnviewed = true;
      if (m.createdAt > g.latestAt) {
        g.latestAt = m.createdAt;
        g.coverMediaRef = m.mediaRef;
        g.coverMediaType = m.mediaType;
      }
    }
  }

  // Sort groups: unviewed first, then newest
  const groups = Array.from(groupMap.values()).sort((a, b) => {
    if (a.hasUnviewed !== b.hasUnviewed) return a.hasUnviewed ? -1 : 1;
    return b.latestAt - a.latestAt;
  });

  return { groups, moments: authorizedMoments };
}

app.get('/api/places/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const qLower = q.toLowerCase();

  const localMatches = VERIFIED_PLACES_CATALOG.filter((p) => {
    if (!qLower) return true;
    return (
      p.name.toLowerCase().includes(qLower) ||
      p.address.toLowerCase().includes(qLower) ||
      p.city.toLowerCase().includes(qLower) ||
      p.category.toLowerCase().includes(qLower)
    );
  }).slice(0, 8);

  if (!q || q.length < 2) {
    return res.json({ places: localMatches, source: 'suggestions' });
  }

  // Try OpenStreetMap Nominatim (free, keyless) with short timeout and clean fallback
  let remotePlaces = [];
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(q)}`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'VybechatApp/4.0 (places-search)' },
    });
    clearTimeout(timer);
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data)) {
        remotePlaces = data.map((item) => {
          const addr = item.address || {};
          const city = addr.city || addr.town || addr.village || addr.state_district || addr.state || '';
          const roadOrSuburb = [addr.road, addr.suburb || addr.neighbourhood].filter(Boolean).join(', ');
          const shortName = item.name || String(item.display_name || '').split(',')[0] || q;
          return {
            placeId: `osm:${item.osm_type || 'node'}:${item.osm_id || item.place_id}`,
            name: shortName,
            address: roadOrSuburb || String(item.display_name || '').split(',').slice(1, 3).join(',').trim(),
            city,
            lat: Number(item.lat),
            lng: Number(item.lon),
            category: item.type || 'Place',
          };
        });
      }
    }
  } catch {
    // Network restricted or offline: fall back gracefully to local verified catalog
  }

  // Deduplicate keeping local verified matches + remote matches
  const seen = new Set();
  const merged = [];
  for (const p of [...localMatches, ...remotePlaces]) {
    const k = `${p.name.toLowerCase()}|${(p.city || '').toLowerCase()}|${p.address.toLowerCase()}`;
    if (!seen.has(k)) {
      seen.add(k);
      merged.push(p);
    }
  }

  res.json({
    places: merged.slice(0, 10),
    source: remotePlaces.length ? 'osm+catalog' : 'catalog',
  });
});

app.get('/api/places/reverse', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ error: 'Valid latitude and longitude are required' });
  }

  let detected = null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${lat}&lon=${lng}`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'VybechatApp/4.0 (places-reverse)' },
    });
    clearTimeout(timer);
    if (resp.ok) {
      const item = await resp.json();
      if (item && !item.error) {
        const addr = item.address || {};
        const city = addr.city || addr.town || addr.village || addr.state_district || addr.state || '';
        const area = [addr.amenity || addr.building || addr.road, addr.suburb || addr.neighbourhood].filter(Boolean).join(', ');
        const name = item.name || addr.amenity || addr.neighbourhood || addr.suburb || addr.road || city || 'Current Location';
        detected = {
          placeId: item.osm_id ? `osm:${item.osm_type || 'node'}:${item.osm_id}` : `geo:${lat.toFixed(5)},${lng.toFixed(5)}`,
          name,
          address: area || String(item.display_name || '').split(',').slice(1, 3).join(',').trim(),
          city,
          lat,
          lng,
          category: 'Current Location',
        };
      }
    }
  } catch {
    // Offline fallback below
  }

  // Fallback: find nearest curated place within ~3km, else use exact GPS coordinates without faking a place name
  if (!detected) {
    let best = null;
    let bestDist = Infinity;
    for (const p of VERIFIED_PLACES_CATALOG) {
      const d = Math.hypot(p.lat - lat, p.lng - lng);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    if (best && bestDist < 0.025) {
      detected = { ...best, lat, lng, category: 'Nearby Place' };
    } else {
      detected = {
        placeId: `geo:${lat.toFixed(5)},${lng.toFixed(5)}`,
        name: 'Current Location',
        address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        city: 'Pinned GPS',
        lat,
        lng,
        category: 'GPS',
      };
    }
  }

  res.json({ place: detected });
});

app.get('/api/places', (req, res) => {
  const ctx = getViewerContext(req);
  res.json(getAuthorizedPlacesPayload(ctx));
});

app.get('/api/places/:id', (req, res) => {
  const ctx = getViewerContext(req);
  const { moments } = getAuthorizedPlacesPayload(ctx);
  const found = moments.find((m) => m.id === req.params.id);
  if (!found) {
    return res.status(404).json({ error: 'Place moment not found or not authorized' });
  }
  res.json({ moment: found });
});

app.post('/api/places', upload.single('file'), (req, res) => {
  const {
    mediaUrl: bodyMediaUrl,
    mediaType: bodyMediaType = 'image',
    dataUrl,
    placeId = '',
    placeName = '',
    address = '',
    placeAddress = '',
    city = '',
    placeCity = '',
    lat = null,
    placeLat = null,
    lng = null,
    placeLng = null,
    caption = '',
    audience = 'friends',
    allowedUserIds = '[]',
    ttlSeconds = '',
    publishAsStory = false,
    senderId = 'me',
    senderName = 'Siddharth Verma',
    senderHandle = '@siddharth.v',
    avatarUrl = '/images/story-kirti.jpg',
  } = req.body || {};

  const resolvedAddress = address || placeAddress;
  const resolvedCity = city || placeCity;
  const resolvedLat = lat ?? placeLat;
  const resolvedLng = lng ?? placeLng;

  const cleanPlaceName = String(placeName || '').trim();
  if (!cleanPlaceName) {
    return res.status(400).json({ error: 'Place name is required to share to Places' });
  }

  let mediaRef = '';
  let mediaType = 'image';

  if (req.file) {
    mediaRef = `/uploads/${req.file.filename}`;
    mediaType = req.file.mimetype?.startsWith('video') ? 'video' : 'image';
  } else if (dataUrl) {
    const saved = saveDataUrlToUpload(dataUrl);
    if (!saved) return res.status(400).json({ error: 'Invalid media payload' });
    mediaRef = saved.url;
    mediaType = saved.mediaType;
  } else if (bodyMediaUrl) {
    mediaRef = String(bodyMediaUrl);
    mediaType = bodyMediaType === 'video' ? 'video' : 'image';
  } else {
    return res.status(400).json({ error: 'Photo or video media is required' });
  }

  const now = Date.now();
  const parsedTtl = Number(ttlSeconds);
  const ttlMs = Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl * 1000 : 24 * 60 * 60 * 1000;
  const expiresAt = now + ttlMs;

  let storyId = '';
  if (publishAsStory === true || publishAsStory === 'true') {
    storyId = `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const locLabel = [cleanPlaceName, String(resolvedCity || '').trim()].filter(Boolean).join(', ');
    db.prepare(
      `INSERT INTO stories (id, author_name, author_handle, avatar_url, media_url, media_type, caption, location, song, views, likes, liked_by_me, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', 1, 0, 0, ?, ?)`
    ).run(storyId, senderName === 'Siddharth Verma' ? 'Siddharth' : senderName, senderHandle, avatarUrl, mediaRef, mediaType, caption, locLabel, now, expiresAt);
  }

  const created = createPlaceMomentRecord({
    storyId,
    senderId,
    senderName,
    senderHandle,
    avatarUrl,
    mediaRef,
    mediaType,
    placeId,
    placeName: cleanPlaceName,
    address: resolvedAddress,
    city: resolvedCity,
    lat: resolvedLat,
    lng: resolvedLng,
    caption,
    audience,
    allowedUserIds,
    createdAt: now,
    expiresAt,
  });

  res.status(201).json({ moment: created });
});

app.post('/api/places/:id/view', (req, res) => {
  const ctx = getViewerContext(req);
  const { moments } = getAuthorizedPlacesPayload(ctx);
  const found = moments.find((m) => m.id === req.params.id);
  if (!found) return res.status(404).json({ error: 'Place moment not found or not authorized' });

  db.prepare(
    `INSERT OR REPLACE INTO place_views (moment_id, viewer_id, viewed_at) VALUES (?, ?, ?)`
  ).run(found.id, ctx.viewerId, Date.now());
  res.json({ ok: true, id: found.id, viewedByMe: true });
});

app.patch('/api/places/:id', (req, res) => {
  const ctx = getViewerContext(req);
  const row = db.prepare('SELECT * FROM places_moments WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Place moment not found' });
  if (row.sender_id !== ctx.viewerId) return res.status(403).json({ error: 'Not authorized to edit this moment' });

  const {
    placeName,
    address,
    city,
    placeId,
    lat,
    lng,
    locationVisible,
    audience,
    allowedUserIds,
  } = req.body || {};

  const nextVisible = locationVisible !== undefined ? (locationVisible ? 1 : 0) : row.location_visible;
  const nextPlaceName = placeName !== undefined ? String(placeName).trim() : row.place_name;
  const nextAddress = address !== undefined ? String(address).trim() : row.address;
  const nextCity = city !== undefined ? String(city).trim() : row.city;
  const nextPlaceId = placeId !== undefined ? String(placeId).trim() : row.place_id;
  const nextLat = lat !== undefined ? parseOptionalCoord(lat) : row.lat;
  const nextLng = lng !== undefined ? parseOptionalCoord(lng) : row.lng;
  const nextAudience = audience && ['friends', 'close_friends', 'selected', 'only_me', 'no_one'].includes(String(audience))
    ? String(audience)
    : row.audience;
  const nextAllowed = allowedUserIds !== undefined
    ? JSON.stringify(Array.isArray(allowedUserIds) ? allowedUserIds.map(String) : [])
    : row.allowed_user_ids_json;

  db.prepare(
    `UPDATE places_moments
     SET place_name = ?, address = ?, city = ?, place_id = ?, lat = ?, lng = ?,
         location_visible = ?, audience = ?, allowed_user_ids_json = ?
     WHERE id = ?`
  ).run(nextPlaceName, nextAddress, nextCity, nextPlaceId, nextLat, nextLng, nextVisible, nextAudience, nextAllowed, row.id);

  const updated = db.prepare('SELECT * FROM places_moments WHERE id = ?').get(row.id);
  res.json({ moment: updated });
});

app.delete('/api/places/:id', (req, res) => {
  const ctx = getViewerContext(req);
  const row = db.prepare('SELECT * FROM places_moments WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Place moment not found' });
  if (row.sender_id !== ctx.viewerId) return res.status(403).json({ error: 'Not authorized to delete this moment' });

  db.prepare('DELETE FROM places_moments WHERE id = ?').run(row.id);
  if (row.story_id) {
    db.prepare('DELETE FROM stories WHERE id = ?').run(row.story_id);
  }
  cleanupUploadIfUnused(row.media_ref);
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

  const now = Date.now();
  const stories = q
    ? db
        .prepare(
          'SELECT * FROM stories WHERE expires_at > ? AND (lower(author_name) LIKE ? OR lower(caption) LIKE ? OR lower(location) LIKE ?) LIMIT 8'
        )
        .all(now, likeQ, likeQ, likeQ)
    : db.prepare('SELECT * FROM stories WHERE expires_at > ? ORDER BY created_at DESC LIMIT 5').all(now);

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
