import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

export const DB_PATH = path.join(DATA_DIR, 'vybechat.db');
export const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS stories (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL,
    author_handle TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    media_url TEXT NOT NULL,
    media_type TEXT NOT NULL DEFAULT 'image',
    caption TEXT NOT NULL DEFAULT '',
    location TEXT NOT NULL DEFAULT '',
    song TEXT NOT NULL DEFAULT '',
    views INTEGER NOT NULL DEFAULT 0,
    likes INTEGER NOT NULL DEFAULT 0,
    liked_by_me INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS discover_items (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    badge TEXT NOT NULL,
    views_label TEXT NOT NULL,
    views_count INTEGER NOT NULL DEFAULT 0,
    likes INTEGER NOT NULL DEFAULT 0,
    liked_by_me INTEGER NOT NULL DEFAULT 0,
    image_url TEXT NOT NULL,
    video_url TEXT DEFAULT '',
    creator TEXT NOT NULL,
    location TEXT NOT NULL,
    tags_json TEXT NOT NULL DEFAULT '[]',
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS spotlight_videos (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    creator TEXT NOT NULL,
    creator_handle TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    location TEXT NOT NULL,
    category TEXT NOT NULL,
    caption TEXT NOT NULL,
    video_url TEXT NOT NULL,
    poster_url TEXT NOT NULL,
    duration TEXT NOT NULL DEFAULT '0:04',
    views INTEGER NOT NULL DEFAULT 0,
    likes INTEGER NOT NULL DEFAULT 0,
    liked_by_me INTEGER NOT NULL DEFAULT 0,
    saved_by_me INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS spotlight_comments (
    id TEXT PRIMARY KEY,
    video_id TEXT NOT NULL,
    author TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (video_id) REFERENCES spotlight_videos(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS camera_captures (
    id TEXT PRIMARY KEY,
    media_url TEXT NOT NULL,
    media_type TEXT NOT NULL DEFAULT 'image',
    filter_name TEXT NOT NULL DEFAULT 'Natural',
    caption TEXT NOT NULL DEFAULT '',
    shared_to TEXT NOT NULL DEFAULT 'gallery',
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    actor TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    message TEXT NOT NULL,
    target_type TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    is_read INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS friends (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    handle TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    mutual TEXT NOT NULL,
    is_added INTEGER NOT NULL DEFAULT 0,
    location_area TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    is_group INTEGER NOT NULL DEFAULT 0,
    is_ai INTEGER NOT NULL DEFAULT 0,
    is_pinned INTEGER NOT NULL DEFAULT 0,
    is_muted INTEGER NOT NULL DEFAULT 0,
    unread INTEGER NOT NULL DEFAULT 0,
    online INTEGER NOT NULL DEFAULT 1,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    chat_id TEXT NOT NULL,
    sender TEXT NOT NULL,
    sender_name TEXT NOT NULL DEFAULT '',
    text TEXT NOT NULL DEFAULT '',
    media_url TEXT DEFAULT '',
    media_type TEXT DEFAULT '',
    created_at INTEGER NOT NULL,
    FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS challenge_entries (
    id TEXT PRIMARY KEY,
    author TEXT NOT NULL,
    image_url TEXT NOT NULL,
    caption TEXT NOT NULL,
    votes INTEGER NOT NULL DEFAULT 0,
    voted_by_me INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS places_moments (
    id TEXT PRIMARY KEY,
    story_id TEXT NOT NULL DEFAULT '',
    sender_id TEXT NOT NULL,
    sender_name TEXT NOT NULL,
    sender_handle TEXT NOT NULL,
    avatar_url TEXT NOT NULL,
    media_ref TEXT NOT NULL,
    media_type TEXT NOT NULL DEFAULT 'image',
    place_id TEXT NOT NULL DEFAULT '',
    place_name TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    lat REAL,
    lng REAL,
    caption TEXT NOT NULL DEFAULT '',
    audience TEXT NOT NULL DEFAULT 'friends',
    allowed_user_ids_json TEXT NOT NULL DEFAULT '[]',
    location_visible INTEGER NOT NULL DEFAULT 1,
    is_sample INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    expires_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS place_views (
    moment_id TEXT NOT NULL,
    viewer_id TEXT NOT NULL,
    viewed_at INTEGER NOT NULL,
    PRIMARY KEY (moment_id, viewer_id),
    FOREIGN KEY (moment_id) REFERENCES places_moments(id) ON DELETE CASCADE
  );
`);

export function seedIfEmpty() {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // One-time migration for updated Indian demo names and Shuffle branding
  const hasLegacy = db.prepare("SELECT COUNT(*) as c FROM stories WHERE author_name IN ('Keya','Kirti','Aarav','Vedant','Meera')").get().c;
  if (hasLegacy > 0) {
    db.exec(`
      DELETE FROM stories;
      DELETE FROM discover_items;
      DELETE FROM spotlight_comments;
      DELETE FROM spotlight_videos;
      DELETE FROM notifications;
      DELETE FROM friends;
    `);
  }

  const storyCount = db.prepare('SELECT COUNT(*) as c FROM stories').get().c;
  if (storyCount === 0) {
    const insertStory = db.prepare(`
      INSERT INTO stories (id, author_name, author_handle, avatar_url, media_url, media_type, caption, location, song, views, likes, liked_by_me, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    `);
    const stories = [
      ['st-shravani', 'Shravani', '@shravani.frames', '/images/story-keya.jpg', '/images/campus-vibes.jpg', 'image', 'Golden hour hit different on the North Quad lawn tonight.', 'North Quad, Pune', 'Midnight City · M83', 318, 64, now - 18 * 60000, now + dayMs],
      ['st-rohan', 'Rohan', '@rohan.v', '/images/story-kirti.jpg', '/images/college-fest.jpg', 'image', 'Main stage soundcheck before the headliner drops!', 'Campus Amphitheatre', 'Starlight · Muse', 492, 112, now - 42 * 60000, now + dayMs],
      ['st-omkar', 'Omkar', '@omkar.lens', '/images/story-aarav.jpg', '/media/spotlight/roadtrip-reels.webm', 'video', 'No signal, just Sahyadri curves and cool mountain air.', 'Tamhini Ghat', 'Afterglow · Wilkinson', 740, 189, now - 65 * 60000, now + dayMs],
      ['st-nilesh', 'Nilesh', '@nilesh.raw', '/images/story-vedant.jpg', '/images/daily-challenge.jpg', 'image', 'Chasing prism light on the terrace cafe table.', 'Kothrud Terrace', 'Golden Hour · JVKE', 205, 53, now - 120 * 60000, now + dayMs],
      ['st-ananya', 'Ananya', '@ananya.dusk', '/images/story-meera.jpg', '/images/editorial-rooftop.jpg', 'image', 'Twilight silhouettes with the crew after finals.', 'Sinhagad Ridge', 'Dreams · Fleetwood', 284, 77, now - 180 * 60000, now + dayMs],
    ];
    for (const s of stories) insertStory.run(...s);
  }

  const discoverCount = db.prepare('SELECT COUNT(*) as c FROM discover_items').get().c;
  if (discoverCount === 0) {
    const insertDiscover = db.prepare(`
      INSERT INTO discover_items (id, category, title, subtitle, badge, views_label, views_count, likes, liked_by_me, image_url, video_url, creator, location, tags_json, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?)
    `);
    const items = [
      // For You
      ['d-roadtrip', 'for-you', 'Roadtrip Reels', 'Winding passes through the Sahyadris', 'For You', '2.4M views', 2400000, 18400, '/images/roadtrip-reels.jpg', '/media/spotlight/roadtrip-reels.webm', 'Omkar Shinde', 'Western Ghats', '["#Roadtrip","#Sahyadri","#ScenicDrive"]', 1],
      ['d-fest', 'for-you', 'College Fest Vibes 🔥', 'Live stage beams & campus crowd energy', 'For You', '1.1M views', 1100000, 12900, '/images/college-fest.jpg', '/media/spotlight/college-fest.webm', 'Rohan Kulkarni', 'Main Amphitheatre', '["#FestSeason","#LiveMusic","#CampusNight"]', 2],
      ['d-food', 'for-you', 'Pune Food Spots', 'Crisp chaat & evening street trails', 'For You', '643K views', 643000, 8400, '/images/pune-food.jpg', '/media/spotlight/pune-food.webm', 'Shravani Deshmukh', 'FC Road, Pune', '["#FCRoadEvenings","#PuneFood","#StreetCraft"]', 3],
      // Trending
      ['d-trend-skyline', 'trending', 'After Rain Neon Skyline', 'Pastel blue hour reflections over the pier', '🔥 Trending #1', '3.1M views', 3100000, 29400, '/images/editorial-rain.jpg', '/media/spotlight/campus-vibes.webm', 'Nilesh Patil', 'Waterfront Pier', '["#BlueHour","#TrendingNow","#Reflections"]', 1],
      ['d-trend-skate', 'trending', 'Concrete Golden Hour', 'Late sun shadows at the riverfront bowl', '🔥 Trending #2', '1.8M views', 1800000, 19200, '/images/editorial-skate.jpg', '', 'Sarthak More', 'Riverfront Park', '["#SkateCulture","#GoldenHour","#35mm"]', 2],
      ['d-trend-prism', 'trending', 'Prism Light Refracts', 'Crystal rainbow rays across stone cafes', '🔥 Trending #3', '980K views', 980000, 14100, '/images/daily-challenge.jpg', '/media/spotlight/golden-prism.webm', 'Siddharth Verma', 'Kothrud, Pune', '["#DailyVybe","#PrismLight","#Aesthetic"]', 3],
      ['d-trend-ridge', 'trending', 'Sinhagad Sunrise', 'Above the cloud deck at 6:15 AM', '🔥 Trending #4', '890K views', 890000, 11300, '/images/camera-sunset.jpg', '', 'Aditya Sawant', 'Sinhagad Fort', '["#SinhagadSunrise","#PuneTrek","#Clouds"]', 4],
      // Events
      ['d-ev-fest', 'events', 'MIT-WPU Cultural Night', 'Tonight 7:30 PM · Open Lawn & Stage B', '📅 Live Tonight', '4.2K going', 4200, 960, '/images/college-fest.jpg', '/media/spotlight/college-fest.webm', 'Cultural Guild', 'Kothrud Campus', '["#Tonight","#LiveStage","#CampusFest"]', 1],
      ['d-ev-quad', 'events', 'Sunset Acoustic Circle', 'Tomorrow 5:30 PM · North Quad Steps', '📅 Tomorrow', '1.4K going', 1400, 610, '/images/campus-vibes.jpg', '/media/spotlight/campus-vibes.webm', 'Shravani & Crew', 'North Quad Lawn', '["#AcousticEvening","#GoldenHour","#OpenMic"]', 2],
      ['d-ev-coffee', 'events', 'Latte Art & Film Meetup', 'Saturday 10:00 AM · Paperback Espresso', '📅 Weekend', '680 going', 680, 340, '/images/editorial-coffee.jpg', '', 'Kriti Joshi', 'Koregaon Park', '["#CoffeeMeetup","#FilmWalk","#PuneEvents"]', 3],
      ['d-ev-rooftop', 'events', 'Twilight Rooftop Cinema', 'Sunday 6:45 PM · Skyline Terrace', '📅 Sunday', '920 going', 920, 480, '/images/editorial-rooftop.jpg', '', 'Shreya Kale', 'Baner Hills', '["#RooftopCinema","#Twilight","#Weekend"]', 4],
      // Creators
      ['d-cr-shravani', 'creators', 'Shravani Deshmukh · 35mm Diary', 'Portrait & campus light storyteller', '👤 Featured Creator', '48K watchers', 48000, 4200, '/images/story-keya.jpg', '', 'Shravani Deshmukh', '@shravani.frames', '["#Portrait","#35mm","#CreatorSpotlight"]', 1],
      ['d-cr-omkar', 'creators', 'Omkar Shinde · Motion Cuts', 'Mountain roadtrips & drone reels', '👤 Featured Creator', '92K watchers', 92000, 8100, '/images/story-aarav.jpg', '/media/spotlight/roadtrip-reels.webm', 'Omkar Shinde', '@omkar.lens', '["#MotionCuts","#TravelReels","#Drone"]', 2],
      ['d-cr-rohan', 'creators', 'Rohan Kulkarni · Live Stage', 'Concert photography & backstages', '👤 Featured Creator', '34K watchers', 34000, 3100, '/images/story-kirti.jpg', '/media/spotlight/college-fest.webm', 'Rohan Kulkarni', '@rohan.v', '["#ConcertPhoto","#Backstage","#Creator"]', 3],
      ['d-cr-nilesh', 'creators', 'Nilesh Patil · Alpine Raw', 'Minimalist landscapes & glass tones', '👤 Featured Creator', '61K watchers', 61000, 5400, '/images/story-vedant.jpg', '', 'Nilesh Patil', '@nilesh.raw', '["#Landscape","#ColorGrade","#Raw"]', 4],
    ];
    for (const d of items) insertDiscover.run(...d);
  }

  const spotlightCount = db.prepare('SELECT COUNT(*) as c FROM spotlight_videos').get().c;
  if (spotlightCount === 0) {
    const insertSpot = db.prepare(`
      INSERT INTO spotlight_videos (id, title, creator, creator_handle, avatar_url, location, category, caption, video_url, poster_url, duration, views, likes, liked_by_me, saved_by_me, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?)
    `);
    const videos = [
      ['sp-campus', 'Campus Vibes · Golden Quad', 'Shravani Deshmukh', '@shravani.frames', '/images/story-keya.jpg', 'University Quad', 'Campus', 'Catching the dome glow right after the 5 PM lecture bell.', '/media/spotlight/campus-vibes.webm', '/images/campus-vibes.jpg', '0:04', 184200, 14200, now - 30 * 60000],
      ['sp-roadtrip', 'Roadtrip Reels · Sahyadri Bend', 'Omkar Shinde', '@omkar.lens', '/images/story-aarav.jpg', 'Tamhini Ghat', 'Travel', 'Winding tarmac, cool mist, and zero notifications all morning.', '/media/spotlight/roadtrip-reels.webm', '/images/roadtrip-reels.jpg', '0:04', 2410000, 198400, now - 90 * 60000],
      ['sp-fest', 'College Fest Vibes 🔥', 'Rohan Kulkarni', '@rohan.v', '/images/story-kirti.jpg', 'Main Amphitheatre', 'Events', 'That moment when the rose spotlights drop on the chorus!', '/media/spotlight/college-fest.webm', '/images/college-fest.jpg', '0:04', 1120000, 89300, now - 160 * 60000],
      ['sp-food', 'Pune Food Spots · FC Road', 'Kriti Joshi', '@kriti.eats', '/images/story-keya.jpg', 'FC Road, Pune', 'Food', 'Crispy pani puri & mint water hits different at 7 PM.', '/media/spotlight/pune-food.webm', '/images/pune-food.jpg', '0:04', 643200, 41800, now - 240 * 60000],
      ['sp-prism', 'Prism & Golden Hour Challenge', 'Nilesh Patil', '@nilesh.raw', '/images/story-vedant.jpg', 'Kothrud Terrace', 'Challenge', 'Testing glass prism refractions for today’s Daily Vybe.', '/media/spotlight/golden-prism.webm', '/images/daily-challenge.jpg', '0:04', 392000, 31500, now - 320 * 60000],
    ];
    for (const v of videos) insertSpot.run(...v);

    const insertComment = db.prepare(`
      INSERT INTO spotlight_comments (id, video_id, author, text, created_at) VALUES (?, ?, ?, ?, ?)
    `);
    insertComment.run('sc-1', 'sp-campus', 'Rohan', 'The dome light looks unreal here!', now - 20 * 60000);
    insertComment.run('sc-2', 'sp-campus', 'Aditya', 'Save me a spot on the quad steps tomorrow.', now - 10 * 60000);
    insertComment.run('sc-3', 'sp-roadtrip', 'Nilesh', 'Drop the exact Sahyadri pin in chat!', now - 45 * 60000);
    insertComment.run('sc-4', 'sp-fest', 'Ananya', 'Best night of the semester by far.', now - 80 * 60000);
  }

  const notifCount = db.prepare('SELECT COUNT(*) as c FROM notifications').get().c;
  if (notifCount === 0) {
    const insertNotif = db.prepare(`
      INSERT INTO notifications (id, actor, avatar_url, message, target_type, created_at, is_read) VALUES (?, ?, ?, ?, ?, ?, 0)
    `);
    insertNotif.run('n1', 'Shravani', '/images/story-keya.jpg', 'liked your Shuffle clip & shared a new North Quad story', 'story', now - 8 * 60000);
    insertNotif.run('n2', 'Rohan', '/images/story-kirti.jpg', 'tagged you in College Fest Vibes 🔥', 'shuffle', now - 24 * 60000);
    insertNotif.run('n3', 'Omkar', '/images/story-aarav.jpg', 'uploaded a new Roadtrip Reel from Tamhini Ghat', 'shuffle', now - 55 * 60000);
  }

  const friendCount = db.prepare('SELECT COUNT(*) as c FROM friends').get().c;
  if (friendCount === 0) {
    const insertFriend = db.prepare(`
      INSERT INTO friends (id, name, handle, avatar_url, mutual, is_added, location_area) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertFriend.run('fr-sarthak', 'Sarthak More', '@sarthak.sk8', '/images/editorial-skate.jpg', '6 mutual Watchers', 0, 'Riverfront');
    insertFriend.run('fr-ananya', 'Ananya Nair', '@ananya.dusk', '/images/story-meera.jpg', '4 mutual Watchers', 0, 'Kothrud');
    insertFriend.run('fr-aditya', 'Aditya Sawant', '@aditya.35mm', '/images/story-kirti.jpg', 'COEP, Pune', 0, 'FC Road');
    insertFriend.run('fr-isha', 'Isha Kale', '@isha.light', '/images/story-keya.jpg', '7 mutual Watchers', 1, 'Baner');
    insertFriend.run('fr-ramesh', 'Ramesh Iyer', '@ramesh.cam', '/images/story-vedant.jpg', '5 mutual Watchers', 0, 'Viman Nagar');
  }

  const capCount = db.prepare('SELECT COUNT(*) as c FROM camera_captures').get().c;
  if (capCount === 0) {
    const insertCap = db.prepare(`
      INSERT INTO camera_captures (id, media_url, media_type, filter_name, caption, shared_to, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertCap.run('cap-seed-1', '/images/camera-sunset.jpg', 'image', 'Golden', 'Kothrud sunset clouds', 'gallery', now - 3600000);
    insertCap.run('cap-seed-2', '/images/roadtrip-reels.jpg', 'image', 'Meadow', 'Sahyadri valley pass', 'gallery', now - 7200000);
  }

  // Ensure core Vybechat friend crew exist in friends table for Places authorization
  const ensureFriend = db.prepare(`
    INSERT OR IGNORE INTO friends (id, name, handle, avatar_url, mutual, is_added, location_area)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  ensureFriend.run('fr-shravani', 'Shravani', '@shravani.frames', '/images/story-keya.jpg', 'Close Friend · Campus', 1, 'Koregaon Park');
  ensureFriend.run('fr-rohan', 'Rohan', '@rohan.v', '/images/story-kirti.jpg', 'Close Friend · Stage Crew', 1, 'Viman Nagar');
  ensureFriend.run('fr-omkar', 'Omkar', '@omkar.lens', '/images/story-aarav.jpg', 'Close Friend · Roadtrips', 1, 'Baner');
  ensureFriend.run('fr-nilesh', 'Nilesh', '@nilesh.raw', '/images/story-vedant.jpg', 'Close Friend · 35mm', 1, 'FC Road');

  const placesCount = db.prepare('SELECT COUNT(*) as c FROM places_moments').get().c;
  if (placesCount === 0) {
    const insertPlaceMoment = db.prepare(`
      INSERT INTO places_moments (
        id, story_id, sender_id, sender_name, sender_handle, avatar_url,
        media_ref, media_type, place_id, place_name, address, city, lat, lng,
        caption, audience, allowed_user_ids_json, location_visible, is_sample, created_at, expires_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?)
    `);

    const samplePlaces = [
      [
        'pm-sample-1', '', 'fr-shravani', 'Shravani', '@shravani.frames', '/images/story-keya.jpg',
        '/images/editorial-coffee.jpg', 'image', 'place:cafe-bloom-kp-pune', 'Café Bloom',
        'Lane 6, Koregaon Park', 'Pune', 18.5362, 73.8940,
        'Morning pour & ceramic light before 9 AM lectures.', 'friends', '[]',
        now - 22 * 60000, now + dayMs
      ],
      [
        'pm-sample-2', '', 'fr-isha', 'Isha Kale', '@isha.light', '/images/story-keya.jpg',
        '/images/daily-challenge.jpg', 'image', 'place:cafe-bloom-kp-pune', 'Café Bloom',
        'Lane 6, Koregaon Park', 'Pune', 18.5362, 73.8940,
        'Afternoon prism reflections by the window table.', 'friends', '[]',
        now - 14 * 60000, now + dayMs
      ],
      [
        'pm-sample-3', '', 'fr-rohan', 'Rohan', '@rohan.v', '/images/story-kirti.jpg',
        '/images/college-fest.jpg', 'image', 'place:phoenix-mall-vn-pune', 'Phoenix Marketcity',
        'Viman Nagar Road', 'Pune', 18.5621, 73.9167,
        'Evening courtyard lights & live acoustic set!', 'friends', '[]',
        now - 48 * 60000, now + dayMs
      ],
      [
        'pm-sample-4', '', 'fr-omkar', 'Omkar', '@omkar.lens', '/images/story-aarav.jpg',
        '/media/spotlight/roadtrip-reels.webm', 'video', 'place:alibaug-beach-mh', 'Alibaug Beach',
        'Alibaug Coastline', 'Alibaug', 18.6414, 72.8722,
        'Coastline breeze right after the Sahyadri drive.', 'friends', '[]',
        now - 75 * 60000, now + dayMs
      ],
      [
        'pm-sample-5', '', 'fr-nilesh', 'Nilesh', '@nilesh.raw', '/images/story-vedant.jpg',
        '/images/pune-food.jpg', 'image', 'place:the-bistro-fc-pune', 'The Bistro',
        'Fergusson College Road', 'Pune', 18.5236, 73.8414,
        'Evening street bites & ginger chai with the squad.', 'friends', '[]',
        now - 110 * 60000, now + dayMs
      ],
      // Non-added friend sample moment: excluded by query-layer authorization unless fr-sarthak is added
      [
        'pm-sample-unauth', '', 'fr-sarthak', 'Sarthak More', '@sarthak.sk8', '/images/editorial-skate.jpg',
        '/images/editorial-skate.jpg', 'image', 'place:riverfront-bowl-pune', 'Riverfront Bowl',
        'Sangamwadi Riverfront', 'Pune', 18.5308, 73.8615,
        'Late sun lines at the concrete bowl.', 'friends', '[]',
        now - 35 * 60000, now + dayMs
      ],
    ];
    for (const p of samplePlaces) insertPlaceMoment.run(...p);
  }
}

seedIfEmpty();
