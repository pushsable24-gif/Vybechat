export type NavTab = 'home' | 'chat' | 'camera' | 'reels' | 'profile';
export type DiscoverCategory = 'For You' | 'Trending' | 'Events' | 'Creators';

export interface StoryItem {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  storyImage: string;
  location: string;
  timeAgo: string;
  caption: string;
  hasDot?: boolean;
  ringType: 'iridescent' | 'cool' | 'warm';
}

export interface ShowcaseCard {
  id: string;
  title: string;
  views: string;
  image: string;
  category: DiscoverCategory[];
  tag: string;
  creator: string;
  location: string;
  accentGlow: string;
}

export interface EditorialPhoto {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  aspect: 'tall' | 'wide' | 'square';
  creator: string;
  creatorAvatar: string;
  location: string;
  likes: string;
  category: DiscoverCategory;
  lightingTone: 'blue' | 'rose' | 'lemon' | 'lilac';
}

export interface CameraFilter {
  id: string;
  name: string;
  cssFilter: string;
  overlayGradient: string;
  previewImage: string;
  isNone?: boolean;
}

export interface ChatThread {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online: boolean;
  messages: { id: string; sender: 'them' | 'me'; text: string; time: string }[];
}

export const STORIES: StoryItem[] = [
  {
    id: 'keya',
    name: 'Keya',
    handle: '@keya.frames',
    avatar: '/images/story-keya.jpg',
    storyImage: '/images/campus-vibes.jpg',
    location: 'North Quad Lawn',
    timeAgo: '18m',
    caption: 'Golden hour hit different on the quad tonight.',
    ringType: 'iridescent',
  },
  {
    id: 'kirti',
    name: 'Kirti',
    handle: '@kirti.v',
    avatar: '/images/story-kirti.jpg',
    storyImage: '/images/college-fest.jpg',
    location: 'Main Amphitheatre',
    timeAgo: '42m',
    caption: 'Soundcheck before the headliner drops.',
    hasDot: true,
    ringType: 'warm',
  },
  {
    id: 'aarav',
    name: 'Aarav',
    handle: '@aarav.lens',
    avatar: '/images/story-aarav.jpg',
    storyImage: '/images/roadtrip-reels.jpg',
    location: 'Sahyadri Ridge Pass',
    timeAgo: '1h',
    caption: 'No signal, just mountain curves and clean air.',
    ringType: 'cool',
  },
  {
    id: 'vedant',
    name: 'Vedant',
    handle: '@vedant.raw',
    avatar: '/images/story-vedant.jpg',
    storyImage: '/images/daily-challenge.jpg',
    location: 'Terrace Café',
    timeAgo: '2h',
    caption: 'Chasing prism light for today’s Vybe Challenge.',
    ringType: 'iridescent',
  },
  {
    id: 'meera',
    name: 'Meera',
    handle: '@meera.dusk',
    avatar: '/images/story-meera.jpg',
    storyImage: '/images/editorial-rooftop.jpg',
    location: 'Skyline Deck',
    timeAgo: '3h',
    caption: 'Twilight strings & polaroids with the crew.',
    ringType: 'warm',
  },
];

export const SHOWCASE_CARDS: ShowcaseCard[] = [
  {
    id: 'roadtrip-reels',
    title: 'Roadtrip Reels',
    views: '2.4M views',
    image: '/images/roadtrip-reels.jpg',
    category: ['For You', 'Trending'],
    tag: 'Scenic Drive',
    creator: 'Aarav Rao',
    location: 'Western Ghats',
    accentGlow: 'rgba(155, 231, 255, 0.22)',
  },
  {
    id: 'college-fest',
    title: 'College Fest Vibes 🔥',
    views: '1.1M views',
    image: '/images/college-fest.jpg',
    category: ['For You', 'Events', 'Trending'],
    tag: 'Live Night',
    creator: 'Kirti Sen',
    location: 'Main Stage',
    accentGlow: 'rgba(255, 182, 213, 0.24)',
  },
  {
    id: 'pune-food',
    title: 'Pune Food Spots',
    views: '643K views',
    image: '/images/pune-food.jpg',
    category: ['For You', 'Trending'],
    tag: 'Street Craft',
    creator: 'Keya Nair',
    location: 'FC Road, Pune',
    accentGlow: 'rgba(248, 240, 160, 0.22)',
  },
  {
    id: 'twilight-rooftops',
    title: 'Twilight Rooftops',
    views: '518K views',
    image: '/images/editorial-rooftop.jpg',
    category: ['For You', 'Events'],
    tag: 'Social',
    creator: 'Meera Kapoor',
    location: 'Koregaon Park',
    accentGlow: 'rgba(200, 169, 255, 0.22)',
  },
  {
    id: 'midnight-rain',
    title: 'After Rain Neon',
    views: '412K views',
    image: '/images/editorial-rain.jpg',
    category: ['For You', 'Creators'],
    tag: '35mm Film',
    creator: 'Vedant Joshi',
    location: 'Downtown District',
    accentGlow: 'rgba(155, 231, 255, 0.2)',
  },
  {
    id: 'skate-dusk',
    title: 'Concrete Golden Hour',
    views: '389K views',
    image: '/images/editorial-skate.jpg',
    category: ['For You', 'Creators'],
    tag: 'Creator Cut',
    creator: 'Rohan Kulkarni',
    location: 'Promenade Bowl',
    accentGlow: 'rgba(255, 182, 213, 0.2)',
  },
];

export const EDITORIAL_GALLERY: EditorialPhoto[] = [
  {
    id: 'ed-rooftop',
    title: 'Golden Horizon With the Crew',
    subtitle: 'Unfiltered ridge-top sunset silhouettes after finals week.',
    image: '/images/editorial-rooftop.jpg',
    aspect: 'tall',
    creator: 'Meera Kapoor',
    creatorAvatar: '/images/story-meera.jpg',
    location: 'Sahyadri Ridge',
    likes: '18.4k',
    category: 'Events',
    lightingTone: 'rose',
  },
  {
    id: 'ed-rain',
    title: 'Blue Hour Skyline & Moonrise',
    subtitle: 'Pastel twilight reflection across the waterfront promenade.',
    image: '/images/editorial-rain.jpg',
    aspect: 'wide',
    creator: 'Vedant Joshi',
    creatorAvatar: '/images/story-vedant.jpg',
    location: 'Harbor Pier',
    likes: '24.1k',
    category: 'Creators',
    lightingTone: 'blue',
  },
  {
    id: 'ed-coffee',
    title: 'Morning Pour & Ceramic Light',
    subtitle: 'Slow study mornings before the 9 AM lecture rush.',
    image: '/images/editorial-coffee.jpg',
    aspect: 'square',
    creator: 'Keya Nair',
    creatorAvatar: '/images/story-keya.jpg',
    location: 'Paperback Espresso',
    likes: '9.8k',
    category: 'For You',
    lightingTone: 'lemon',
  },
  {
    id: 'ed-skate',
    title: 'Last Light at the Bowl',
    subtitle: 'Crisp yellow wall shadows & custom deck graphics in late sun.',
    image: '/images/editorial-skate.jpg',
    aspect: 'tall',
    creator: 'Kirti Sen',
    creatorAvatar: '/images/story-kirti.jpg',
    location: 'Riverfront Park',
    likes: '14.2k',
    category: 'Trending',
    lightingTone: 'lemon',
  },
  {
    id: 'ed-fest-lights',
    title: 'Main Stage Rose Spotlights',
    subtitle: 'Hands up during the encore set under smoky magenta beams.',
    image: '/images/college-fest.jpg',
    aspect: 'wide',
    creator: 'Kirti Sen',
    creatorAvatar: '/images/story-kirti.jpg',
    location: 'Main Amphitheatre',
    likes: '31.6k',
    category: 'Events',
    lightingTone: 'rose',
  },
  {
    id: 'ed-lake-drift',
    title: 'Alpine Emerald Drift',
    subtitle: 'Midday rowboat stillness across glacial mountain water.',
    image: '/images/story-vedant.jpg',
    aspect: 'square',
    creator: 'Aarav Rao',
    creatorAvatar: '/images/story-aarav.jpg',
    location: 'Mirror Lake',
    likes: '16.9k',
    category: 'Creators',
    lightingTone: 'blue',
  },
];

export const CAMERA_FILTERS: CameraFilter[] = [
  {
    id: 'none',
    name: 'Natural',
    cssFilter: 'none',
    overlayGradient: 'none',
    previewImage: '/images/roadtrip-reels.jpg',
    isNone: true,
  },
  {
    id: 'sunset',
    name: 'Rose Dusk',
    cssFilter: 'saturate(1.16) contrast(1.04) brightness(1.03)',
    overlayGradient: 'linear-gradient(155deg, rgba(255,182,213,0.18), rgba(248,240,160,0.12))',
    previewImage: '/images/camera-sunset.jpg',
  },
  {
    id: 'alpine',
    name: 'Bubble Blue',
    cssFilter: 'saturate(1.08) hue-rotate(-6deg) contrast(1.06)',
    overlayGradient: 'linear-gradient(140deg, rgba(155,231,255,0.18), transparent 65%)',
    previewImage: '/images/roadtrip-reels.jpg',
  },
  {
    id: 'golden',
    name: 'Lemon Hour',
    cssFilter: 'sepia(0.14) saturate(1.22) brightness(1.05)',
    overlayGradient: 'linear-gradient(180deg, rgba(248,240,160,0.18), rgba(255,182,213,0.08))',
    previewImage: '/images/campus-vibes.jpg',
  },
  {
    id: 'nebula',
    name: 'Lilac Mist',
    cssFilter: 'saturate(1.18) contrast(1.08)',
    overlayGradient: 'linear-gradient(135deg, rgba(200,169,255,0.22), rgba(255,182,213,0.18))',
    previewImage: '/images/college-fest.jpg',
  },
  {
    id: 'prism',
    name: 'Iridescent',
    cssFilter: 'contrast(1.06) saturate(1.14)',
    overlayGradient:
      'linear-gradient(120deg, rgba(155,231,255,0.16) 0%, rgba(200,169,255,0.14) 50%, rgba(255,182,213,0.16) 100%)',
    previewImage: '/images/daily-challenge.jpg',
  },
];

export const INITIAL_CHATS: ChatThread[] = [
  {
    id: 'chat-keya',
    name: 'Keya',
    avatar: '/images/story-keya.jpg',
    lastMessage: 'Did you catch the sunset from the dome lawn?',
    time: '2m',
    unread: 2,
    online: true,
    messages: [
      { id: 'm1', sender: 'them', text: 'Everyone is heading toward North Quad right now', time: '6:14 PM' },
      { id: 'm2', sender: 'me', text: 'On my way with the 35mm lens!', time: '6:16 PM' },
      { id: 'm3', sender: 'them', text: 'Did you catch the sunset from the dome lawn?', time: '6:18 PM' },
    ],
  },
  {
    id: 'chat-kirti',
    name: 'Kirti',
    avatar: '/images/story-kirti.jpg',
    lastMessage: 'Stage lights are live for College Fest 🔥',
    time: '14m',
    unread: 1,
    online: true,
    messages: [
      { id: 'm1', sender: 'them', text: 'Soundcheck is wild tonight', time: '5:55 PM' },
      { id: 'm2', sender: 'them', text: 'Stage lights are live for College Fest 🔥', time: '6:04 PM' },
    ],
  },
  {
    id: 'chat-aarav',
    name: 'Aarav',
    avatar: '/images/story-aarav.jpg',
    lastMessage: 'Sent you the mountain pass GPS pin',
    time: '1h',
    unread: 0,
    online: false,
    messages: [
      { id: 'm1', sender: 'me', text: 'That Roadtrip Reel hit 2.4M already?!', time: '4:40 PM' },
      { id: 'm2', sender: 'them', text: 'Sent you the mountain pass GPS pin', time: '5:02 PM' },
    ],
  },
  {
    id: 'chat-vedant',
    name: 'Vedant',
    avatar: '/images/story-vedant.jpg',
    lastMessage: 'Prism light on the terrace table worked so cleanly',
    time: '3h',
    unread: 0,
    online: true,
    messages: [
      { id: 'm1', sender: 'them', text: 'Prism light on the terrace table worked so cleanly', time: '3:12 PM' },
    ],
  },
];
