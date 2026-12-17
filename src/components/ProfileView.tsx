import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  CirclePlus,
  Clock,
  Copy,
  Crown,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  MapPin,
  Navigation,
  Search,
  Share,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserMinus,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { CapturedMoment } from './CameraView';
import { EDITORIAL_GALLERY, STORIES } from '../data/vybeData';

interface ProfileViewProps {
  capturedMoments: CapturedMoment[];
  onOpenCamera: () => void;
}

interface ConnectionPerson {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  mutual?: string;
  following?: boolean;
}

interface PingRequest {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  note: string;
  timeAgo: string;
}

interface MemoryItem {
  id: string;
  title: string;
  date: string;
  location: string;
  image: string;
  filterTag: string;
}

type ActiveSheet =
  | null
  | 'watchers'
  | 'radar'
  | 'pings'
  | 'memories-all'
  | 'snap-map'
  | 'share'
  | 'my-stories'
  | 'saved'
  | 'insights'
  | 'vybe-plus'
  | 'vybe-pulse'
  | 'activity';

const INITIAL_WATCHERS: ConnectionPerson[] = [
  { id: 'w1', name: 'Keya Nair', handle: '@keya.frames', avatar: '/images/story-keya.jpg', following: true },
  { id: 'w2', name: 'Kirti Sen', handle: '@kirti.v', avatar: '/images/story-kirti.jpg', following: true },
  { id: 'w3', name: 'Aarav Rao', handle: '@aarav.lens', avatar: '/images/story-aarav.jpg', following: true },
  { id: 'w4', name: 'Vedant Joshi', handle: '@vedant.raw', avatar: '/images/story-vedant.jpg', following: false },
  { id: 'w5', name: 'Meera Kapoor', handle: '@meera.dusk', avatar: '/images/story-meera.jpg', following: true },
];

const INITIAL_RADAR: ConnectionPerson[] = [
  { id: 'r1', name: 'Keya Nair', handle: '@keya.frames', avatar: '/images/story-keya.jpg', following: true },
  { id: 'r2', name: 'Kirti Sen', handle: '@kirti.v', avatar: '/images/story-kirti.jpg', following: true },
  { id: 'r3', name: 'Aarav Rao', handle: '@aarav.lens', avatar: '/images/story-aarav.jpg', following: true },
  { id: 'r4', name: 'Meera Kapoor', handle: '@meera.dusk', avatar: '/images/story-meera.jpg', following: true },
];

const INITIAL_PINGS: PingRequest[] = [
  {
    id: 'p1',
    name: 'Rohan Kulkarni',
    handle: '@rohan.sk8',
    avatar: '/images/editorial-skate.jpg',
    note: 'Met at College Fest main stage',
    timeAgo: '12m',
  },
  {
    id: 'p2',
    name: 'Ananya Deshmukh',
    handle: '@ananya.film',
    avatar: '/images/story-keya.jpg',
    note: '3 mutual Watchers in Kothrud',
    timeAgo: '48m',
  },
  {
    id: 'p3',
    name: 'Kabir Mehta',
    handle: '@kabir.35mm',
    avatar: '/images/story-kirti.jpg',
    note: 'Sent a Vybe Ping from Campus Quad',
    timeAgo: '2h',
  },
];

const BASE_MEMORIES: MemoryItem[] = [
  {
    id: 'mem-1',
    title: 'Sahyadri Valley Curves',
    date: 'Yesterday · 5:42 PM',
    location: 'Tamhini Ghat',
    image: '/images/roadtrip-reels.jpg',
    filterTag: 'Bubble Blue',
  },
  {
    id: 'mem-2',
    title: 'Ridge Sunset Crew',
    date: 'Dec 14 · 6:18 PM',
    location: 'Sinhagad Ridge',
    image: '/images/editorial-rooftop.jpg',
    filterTag: 'Rose Dusk',
  },
  {
    id: 'mem-3',
    title: 'Emerald Alpine Drift',
    date: 'Dec 11 · 11:05 AM',
    location: 'Mirror Lake',
    image: '/images/story-vedant.jpg',
    filterTag: 'Natural',
  },
  {
    id: 'mem-4',
    title: 'Main Stage Encore',
    date: 'Dec 08 · 9:30 PM',
    location: 'Campus Amphitheatre',
    image: '/images/college-fest.jpg',
    filterTag: 'Lilac Mist',
  },
  {
    id: 'mem-5',
    title: 'Golden Quad Walk',
    date: 'Dec 05 · 5:55 PM',
    location: 'University Quad',
    image: '/images/campus-vibes.jpg',
    filterTag: 'Lemon Hour',
  },
  {
    id: 'mem-6',
    title: 'Clouds Over Kothrud',
    date: 'Dec 02 · 6:08 PM',
    location: 'Kothrud Terrace',
    image: '/images/camera-sunset.jpg',
    filterTag: 'Iridescent',
  },
];

const PULSE_FRIENDS = [
  { id: 'pf1', name: 'Keya', avatar: '/images/story-keya.jpg', days: 18, tone: 'Active today' },
  { id: 'pf2', name: 'Kirti', avatar: '/images/story-kirti.jpg', days: 11, tone: 'Pulsed 2h ago' },
  { id: 'pf3', name: 'Aarav', avatar: '/images/story-aarav.jpg', days: 7, tone: 'Send a Vybe to keep pulse' },
];

/**
 * Custom bubble-inspired heartbeat / pulse icon for Vybe Pulse (cyan, purple, pink).
 */
const VybePulseIcon: React.FC<{ size?: number }> = ({ size = 28 }) => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`pulseGrad-${uid}`} x1="4" y1="6" x2="32" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9BE7FF" />
          <stop offset="50%" stopColor="#A678FF" />
          <stop offset="100%" stopColor="#FF7EB8" />
        </linearGradient>
        <radialGradient id={`bubbleGlow-${uid}`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F5F4F2" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#9BE7FF" stopOpacity="0.32" />
          <stop offset="82%" stopColor="#C8A9FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFB6D5" stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <circle
        cx="18"
        cy="18"
        r="14.5"
        fill={`url(#bubbleGlow-${uid})`}
        stroke={`url(#pulseGrad-${uid})`}
        strokeWidth="1.8"
      />
      <ellipse cx="12.5" cy="10.5" rx="3.4" ry="1.6" transform="rotate(-28 12.5 10.5)" fill="#FFFFFF" fillOpacity="0.75" />
      <path
        d="M7.5 18.5H12.2L14.8 12.6L18.4 23.8L21.3 15.8L23.5 18.5H28.5"
        stroke={`url(#pulseGrad-${uid})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * Stylized character avatar matching the reference profile composition.
 */
const ProfileHeroAvatar: React.FC = () => {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-label="Pushkar Sable avatar">
      <defs>
        <radialGradient id={`avBg-${uid}`} cx="50%" cy="35%" r="72%">
          <stop offset="0%" stopColor="#D7E6FF" />
          <stop offset="55%" stopColor="#8AA3DF" />
          <stop offset="100%" stopColor="#434C7C" />
        </radialGradient>
        <linearGradient id={`hoodie-${uid}`} x1="20" y1="78" x2="100" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B425E" />
          <stop offset="100%" stopColor="#1B1F30" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill={`url(#avBg-${uid})`} />
      {/* Hoodie shoulders */}
      <path d="M18 118 C22 92, 40 84, 60 84 C80 84, 98 92, 102 118 Z" fill={`url(#hoodie-${uid})`} />
      <path d="M44 86 L60 105 L76 86 Z" fill="#F5F4F2" fillOpacity="0.92" />
      <path d="M35 88 C42 96, 52 103, 60 104 C68 103, 78 96, 85 88" stroke="#111318" strokeOpacity="0.35" strokeWidth="2.5" fill="none" />
      {/* Neck */}
      <rect x="52" y="72" width="16" height="16" rx="6" fill="#E8B89A" />
      <path d="M52 76 Q60 82 68 76" fill="#C99274" fillOpacity="0.45" />
      {/* Face */}
      <ellipse cx="38" cy="57" rx="4.2" ry="6.2" fill="#DFAB8C" />
      <ellipse cx="82" cy="57" rx="4.2" ry="6.2" fill="#DFAB8C" />
      <path d="M39 45 C39 28, 81 28, 81 45 L80 61 C79 73, 69 80, 60 80 C51 80, 41 73, 40 61 Z" fill="#F1C5A8" />
      {/* Wavy hair */}
      <path
        d="M36 52 C32 34, 43 20, 61 20 C78 20, 88 33, 84 52 C82 42, 77 36, 70 36 C65 40, 56 41, 51 36 C44 37, 39 43, 36 52 Z"
        fill="#1E202C"
      />
      <path
        d="M44 31 C52 24, 67 24, 76 31"
        stroke="#4B5170"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* Eyebrows */}
      <path d="M44 46 Q49 44 55 46" stroke="#1E202C" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M65 46 Q71 44 76 46" stroke="#1E202C" strokeWidth="2" strokeLinecap="round" fill="none" />
      {/* Stylish Dark Sunglasses */}
      <rect x="41" y="48" width="16.5" height="12.5" rx="4.5" fill="#111318" stroke="#2D3348" strokeWidth="1.2" />
      <rect x="62.5" y="48" width="16.5" height="12.5" rx="4.5" fill="#111318" stroke="#2D3348" strokeWidth="1.2" />
      <path d="M57.5 52.5 Q60 51 62.5 52.5" stroke="#111318" strokeWidth="2" fill="none" />
      <path d="M44 51 L51 51" stroke="#9BE7FF" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M65.5 51 L72.5 51" stroke="#FFB6D5" strokeOpacity="0.65" strokeWidth="1.5" strokeLinecap="round" />
      {/* Nose & Smile */}
      <path d="M59.5 58 Q61 63 58.5 64.5" stroke="#C58E70" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M53.5 69.5 Q60 73 66.5 69.5" stroke="#8C5346" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export const ProfileView: React.FC<ProfileViewProps> = ({ capturedMoments, onOpenCamera }) => {
  const [watchersList, setWatchersList] = useState<ConnectionPerson[]>(INITIAL_WATCHERS);
  const [radarList, setRadarList] = useState<ConnectionPerson[]>(INITIAL_RADAR);
  const [pingsList, setPingsList] = useState<PingRequest[]>(INITIAL_PINGS);
  const [watcherCount, setWatcherCount] = useState(1248);
  const [radarCount, setRadarCount] = useState(412);
  const [pingCount, setPingCount] = useState(27);

  const [copiedId, setCopiedId] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [connectionQuery, setConnectionQuery] = useState('');
  const [viewerMemoryIndex, setViewerMemoryIndex] = useState<number | null>(null);

  // Consent-based Snap Map privacy states
  const [locationConsent, setLocationConsent] = useState(true);
  const [mapAudience, setMapAudience] = useState<'Mutual Radar' | 'Close Friends' | 'Only Me'>('Mutual Radar');
  const [selectedSpot, setSelectedSpot] = useState('Kothrud, Pune');

  // Saved items state
  const [savedIds, setSavedIds] = useState<string[]>(
    EDITORIAL_GALLERY.slice(0, 4).map((e) => e.id)
  );

  const allMemories = useMemo<MemoryItem[]>(() => {
    const capturedAsMemories: MemoryItem[] = capturedMoments.map((m, idx) => ({
      id: m.id,
      title: m.prompt || `Captured Frame #${capturedMoments.length - idx}`,
      date: `Today · ${m.timestamp}`,
      location: locationConsent ? selectedSpot : 'Private Capture',
      image: m.dataUrl,
      filterTag: m.filterName,
    }));
    return [...capturedAsMemories, ...BASE_MEMORIES];
  }, [capturedMoments, locationConsent, selectedSpot]);

  const handleCopyVybeId = async () => {
    try {
      await navigator.clipboard?.writeText('8F4K27');
    } catch {
      // Fallback if clipboard API is restricted
    }
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const handleCopyProfileLink = async () => {
    try {
      await navigator.clipboard?.writeText('https://vybechat.app/@pushkar.sable');
    } catch {
      // Fallback if clipboard API is restricted
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleAcceptPing = (ping: PingRequest) => {
    setPingsList((prev) => prev.filter((p) => p.id !== ping.id));
    setPingCount((c) => Math.max(0, c - 1));
    setWatcherCount((c) => c + 1);
    setWatchersList((prev) => [
      { id: ping.id, name: ping.name, handle: ping.handle, avatar: ping.avatar, following: false },
      ...prev,
    ]);
  };

  const handleDeclinePing = (pingId: string) => {
    setPingsList((prev) => prev.filter((p) => p.id !== pingId));
    setPingCount((c) => Math.max(0, c - 1));
  };

  const toggleFollowWatcher = (id: string) => {
    setWatchersList((prev) =>
      prev.map((person) => {
        if (person.id !== id) return person;
        const nextFollow = !person.following;
        setRadarCount((c) => (nextFollow ? c + 1 : Math.max(0, c - 1)));
        return { ...person, following: nextFollow };
      })
    );
  };

  const toggleRadarPerson = (id: string) => {
    setRadarList((prev) =>
      prev.map((person) => {
        if (person.id !== id) return person;
        const nextFollow = !person.following;
        setRadarCount((c) => (nextFollow ? c + 1 : Math.max(0, c - 1)));
        return { ...person, following: nextFollow };
      })
    );
  };

  const toggleSaved = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const activeViewerMemory =
    viewerMemoryIndex !== null ? allMemories[viewerMemoryIndex] || null : null;

  // Shared luminous pearlescent glass card style for the brighter Profile aesthetic
  const glassCardStyle: React.CSSProperties = {
    background:
      'linear-gradient(148deg, rgba(245, 244, 242, 0.54) 0%, rgba(226, 238, 255, 0.42) 48%, rgba(255, 224, 242, 0.46) 100%)',
    backdropFilter: 'blur(26px) saturate(165%)',
    WebkitBackdropFilter: 'blur(26px) saturate(165%)',
    boxShadow:
      'inset 0 1.5px 1px rgba(255, 255, 255, 0.85), inset 0 -1px 0 rgba(200, 169, 255, 0.35), 0 16px 38px -14px rgba(45, 58, 110, 0.22)',
  };

  const shortcutCards: {
    id: ActiveSheet;
    label: string;
    icon: React.ReactNode;
    accentBg: string;
  }[] = [
    {
      id: 'my-stories',
      label: 'My Stories',
      icon: <CirclePlus className="w-6 h-6 text-[#1E3A68]" strokeWidth={1.9} />,
      accentBg: 'from-[#9BE7FF]/55 to-[#F5F4F2]/75',
    },
    {
      id: 'saved',
      label: 'Saved',
      icon: <Bookmark className="w-6 h-6 text-[#3F2E78]" strokeWidth={1.9} />,
      accentBg: 'from-[#C8A9FF]/55 to-[#F5F4F2]/75',
    },
    {
      id: 'insights',
      label: 'Insights',
      icon: <BarChart3 className="w-6 h-6 text-[#2C4B88]" strokeWidth={1.9} />,
      accentBg: 'from-[#9BE7FF]/50 via-[#C8A9FF]/45 to-[#F5F4F2]/75',
    },
    {
      id: 'vybe-plus',
      label: 'Vybe+',
      icon: <Crown className="w-6 h-6 text-[#946800] fill-[#F8F0A0]" strokeWidth={1.9} />,
      accentBg: 'from-[#F8F0A0]/75 to-[#FFB6D5]/45',
    },
    {
      id: 'vybe-pulse',
      label: 'Vybe Pulse',
      icon: <VybePulseIcon size={28} />,
      accentBg: 'from-[#9BE7FF]/45 via-[#C8A9FF]/45 to-[#FFB6D5]/55',
    },
    {
      id: 'activity',
      label: 'Activity',
      icon: <Zap className="w-6 h-6 text-[#7D2B63] fill-[#FFB6D5]/60" strokeWidth={1.9} />,
      accentBg: 'from-[#FFB6D5]/60 to-[#F5F4F2]/75',
    },
  ];

  return (
    <>
      {/* Scoped Profile-Only Luminous Holographic Glass Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[1]" aria-hidden="true">
        {/* Bright luminous lavender-blue-rose-pearl base */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(145deg, #AEDDFC 0%, #C6C5FC 26%, #DBC4FF 52%, #F6C5E2 78%, #BEE6FD 100%)',
          }}
        />

        {/* Layered pastel atmospheric radial reflections */}
        <div
          className="absolute inset-0"
          style={{
            background: [
              'radial-gradient(58% 48% at 18% 12%, rgba(245, 244, 242, 0.72) 0%, rgba(155, 231, 255, 0.42) 45%, transparent 78%)',
              'radial-gradient(54% 46% at 86% 18%, rgba(255, 182, 213, 0.62) 0%, rgba(200, 169, 255, 0.34) 48%, transparent 80%)',
              'radial-gradient(48% 42% at 82% 62%, rgba(248, 240, 160, 0.44) 0%, rgba(255, 182, 213, 0.28) 46%, transparent 78%)',
              'radial-gradient(56% 48% at 16% 74%, rgba(155, 231, 255, 0.52) 0%, rgba(200, 169, 255, 0.32) 48%, transparent 80%)',
              'radial-gradient(60% 45% at 52% 96%, rgba(245, 244, 242, 0.55) 0%, rgba(200, 169, 255, 0.3) 50%, transparent 82%)',
            ].join(', '),
          }}
        />

        {/* Flowing luminous aurora wave behind the top profile hero (matching reference silhouette, much brighter) */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute top-6 left-1/2 -translate-x-1/2 w-[150%] sm:w-[115%] h-[280px] sm:h-[340px] opacity-80 blur-[18px]"
        >
          <defs>
            <linearGradient id="profileWaveGrad" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#9BE7FF" stopOpacity="0.85" />
              <stop offset="32%" stopColor="#F5F4F2" stopOpacity="0.72" />
              <stop offset="65%" stopColor="#C8A9FF" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#FFB6D5" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path
            d="M-60 280 C210 110, 420 310, 720 175 C1010 45, 1210 275, 1500 145 L1500 420 L-60 420 Z"
            fill="url(#profileWaveGrad)"
          />
        </svg>

        {/* Glossy liquid-glass diagonal specular glaze */}
        <div
          className="absolute -inset-[12%] animate-glass-sheen"
          style={{
            background:
              'linear-gradient(125deg, transparent 16%, rgba(245,244,242,0.42) 32%, rgba(155,231,255,0.28) 38%, rgba(255,255,255,0.48) 42%, transparent 56%, rgba(255,182,213,0.24) 70%, rgba(248,240,160,0.28) 76%, transparent 88%)',
          }}
        />

        {/* Soft pearlescent edge reflections around the viewport */}
        <div
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background: 'linear-gradient(180deg, rgba(245,244,242,0.42) 0%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-y-0 left-0 w-24"
          style={{
            background: 'linear-gradient(90deg, rgba(155,231,255,0.32) 0%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-24"
          style={{
            background: 'linear-gradient(270deg, rgba(255,182,213,0.32) 0%, transparent 100%)',
          }}
        />

        {/* Subtle luminous glass bubbles */}
        <div className="soap-bubble animate-bubble-slow absolute top-[10%] left-[4%] w-16 h-16 opacity-65" />
        <div className="soap-bubble animate-bubble-alt absolute top-[18%] right-[6%] w-12 h-12 opacity-60" />
        <div className="hidden md:block soap-bubble animate-bubble-slow absolute bottom-[18%] left-[5%] w-24 h-24 opacity-50" />
        <div className="hidden md:block soap-bubble animate-bubble-alt absolute bottom-[14%] right-[4%] w-20 h-20 opacity-55" />
      </div>

      {/* Keyframes scoped for smooth avatar aura rotation */}
      <style>{`
        @keyframes profileRingSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .vybe-profile-ring-spin {
          animation: profileRingSpin 14s linear infinite;
        }
      `}</style>

      {/* Main Responsive Profile Container */}
      <div className="relative z-10 w-full max-w-[460px] md:max-w-[780px] lg:max-w-[1060px] mx-auto px-4 sm:px-6 pt-3 sm:pt-6 pb-28 text-[#111318]">
        {/* TOP HEADER ACTION ROW (Share Profile Icon on top-right matching reference) */}
        <div className="flex items-center justify-end mb-0.5">
          <button
            type="button"
            onClick={() => setActiveSheet('share')}
            aria-label="Share Profile"
            className="w-10 h-10 rounded-full bg-[#F5F4F2]/60 hover:bg-[#F5F4F2]/85 backdrop-blur-xl border border-white/80 flex items-center justify-center text-[#111318] shadow-[0_6px_18px_rgba(65,78,135,0.16)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Share className="w-[18px] h-[18px]" strokeWidth={2} />
          </button>
        </div>

        {/* PROFILE HERO HEADER: Avatar Centerpiece + Name + Verified + Username + Copyable Vybe ID */}
        <section aria-label="Profile Identity" className="relative flex flex-col items-center text-center pt-0 pb-4 sm:pb-6">
          {/* Decorative orbital filament & subtle 4-point star sparkles around avatar */}
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center mb-2.5">
            {/* Soft multi-hue halo behind avatar */}
            <div
              className="absolute -inset-4 rounded-full blur-2xl opacity-75 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(155,231,255,0.7) 0%, rgba(200,169,255,0.55) 45%, rgba(255,182,213,0.45) 75%, transparent 100%)',
              }}
            />

            {/* Subtle star sparkles */}
            <Sparkles className="w-4 h-4 text-[#F5F4F2] fill-[#F5F4F2] absolute -left-5 top-5 opacity-90 drop-shadow-sm" />
            <Sparkles className="w-3.5 h-3.5 text-[#F8F0A0] fill-[#F8F0A0] absolute -right-4 bottom-7 opacity-95 drop-shadow-sm" />

            {/* Animated Blue-Lilac-Pink Iridescent Avatar Ring */}
            <div className="relative w-[116px] h-[116px] sm:w-[128px] sm:h-[128px] rounded-full p-[3.5px] shadow-[0_12px_34px_rgba(78,70,155,0.28)]">
              <div
                className="absolute inset-0 rounded-full vybe-profile-ring-spin"
                style={{
                  background:
                    'conic-gradient(from 180deg, #9BE7FF 0deg, #F5F4F2 75deg, #C8A9FF 165deg, #FFB6D5 255deg, #F8F0A0 315deg, #9BE7FF 360deg)',
                }}
              />
              <div className="relative w-full h-full rounded-full p-[3px] bg-[#F5F4F2]/85 backdrop-blur-md">
                <div className="w-full h-full rounded-full overflow-hidden shadow-inner">
                  <ProfileHeroAvatar />
                </div>
              </div>
            </div>
          </div>

          {/* Display Name + Verification Badge */}
          <div className="flex items-center justify-center gap-1.5">
            <h1 className="font-display text-[25px] sm:text-[29px] font-bold tracking-tight text-[#111318]">
              Pushkar Sable
            </h1>
            <BadgeCheck
              className="w-5 h-5 text-[#111318] fill-[#F8F0A0] shrink-0 drop-shadow-sm"
              aria-label="Verified Creator"
            />
          </div>

          {/* Username & Copyable Vybe ID */}
          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px] sm:text-sm font-medium text-[#111318]/80">
            <span>@pushkar.sable</span>
            <span className="text-[#111318]/40">•</span>
            <span className="font-semibold text-[#111318]/90">Vybe ID: 8F4K27</span>
            <button
              type="button"
              onClick={handleCopyVybeId}
              aria-label="Copy Vybe ID"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F5F4F2]/65 hover:bg-[#F5F4F2]/90 border border-white/80 text-[#111318] text-xs font-semibold transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              {copiedId ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>Copied</span>
                </>
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </section>

        {/* WATCHERS | RADAR | PINGS — Single Divided Glossy Glass Bar */}
        <section aria-label="Connections Summary" className="max-w-[740px] mx-auto mb-3.5 sm:mb-5">
          <div
            className="relative rounded-[24px] overflow-hidden border border-white/80 grid grid-cols-3 divide-x divide-[#111318]/10"
            style={glassCardStyle}
          >
            {/* Subtle top glass reflection */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 opacity-50"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, transparent 100%)',
              }}
            />

            <button
              type="button"
              onClick={() => {
                setConnectionQuery('');
                setActiveSheet('watchers');
              }}
              className="relative z-10 py-3.5 px-2 sm:px-4 flex flex-col items-center justify-center hover:bg-white/25 active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#1E3A68]" strokeWidth={2.1} />
                <span className="font-display text-lg sm:text-[21px] font-bold text-[#111318]">
                  {watcherCount.toLocaleString()}
                </span>
              </div>
              <span className="text-[12px] font-bold text-[#111318] mt-0.5">Watchers</span>
              <span className="text-[10.5px] font-medium text-[#111318]/65">Followers</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setConnectionQuery('');
                setActiveSheet('radar');
              }}
              className="relative z-10 py-3.5 px-2 sm:px-4 flex flex-col items-center justify-center hover:bg-white/25 active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="flex items-center gap-1.5">
                <UserPlus className="w-4 h-4 text-[#4B368A]" strokeWidth={2.1} />
                <span className="font-display text-lg sm:text-[21px] font-bold text-[#111318]">
                  {radarCount.toLocaleString()}
                </span>
              </div>
              <span className="text-[12px] font-bold text-[#111318] mt-0.5">Radar</span>
              <span className="text-[10.5px] font-medium text-[#111318]/65">Following</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet('pings')}
              className="relative z-10 py-3.5 px-2 sm:px-4 flex flex-col items-center justify-center hover:bg-white/25 active:scale-[0.98] transition-all cursor-pointer"
            >
              {pingCount > 0 && (
                <span
                  className="absolute top-2.5 right-3 w-2.5 h-2.5 rounded-full ring-2 ring-[#F5F4F2]"
                  style={{ background: 'linear-gradient(135deg, #C8A9FF, #FF6BA8)' }}
                />
              )}
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#8B2E6B]" strokeWidth={2.1} />
                <span className="font-display text-lg sm:text-[21px] font-bold text-[#111318]">
                  {pingCount}
                </span>
              </div>
              <span className="text-[12px] font-bold text-[#111318] mt-0.5">Pings</span>
              <span className="text-[10.5px] font-medium text-[#111318]/65">Requests</span>
            </button>
          </div>
        </section>

        {/* RESPONSIVE BODY: Single-column stack on Mobile (390px), Balanced 2-Column Glass Grid on Desktop (1440px) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-start">
          {/* LEFT COLUMN (7 cols on Desktop): MEMORIES + SNAP MAP */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-5">
            {/* MEMORIES SECTION */}
            <section
              aria-label="Memories"
              className="relative rounded-[26px] border border-white/80 p-4 sm:p-5 overflow-hidden"
              style={glassCardStyle}
            >
              <div className="flex items-center justify-between mb-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#9BE7FF]/65 to-[#C8A9FF]/60 border border-white/80 flex items-center justify-center shadow-sm">
                    <ImageIcon className="w-4 h-4 text-[#111318]" strokeWidth={2} />
                  </div>
                  <h2 className="font-display text-[17px] sm:text-lg font-bold text-[#111318]">
                    Memories
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSheet('memories-all')}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/45 hover:bg-white/75 border border-white/75 text-xs font-semibold text-[#111318] transition-all cursor-pointer"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Horizontal Image Gallery (4 recent thumbnails framed, smooth horizontal scroll) */}
              <div className="flex gap-2.5 sm:gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-0.5">
                {allMemories.slice(0, 6).map((mem, idx) => (
                  <button
                    key={mem.id}
                    type="button"
                    onClick={() => setViewerMemoryIndex(idx)}
                    className="group relative w-[calc((100%-30px)/4)] sm:w-[calc((100%-36px)/4)] shrink-0 aspect-square rounded-[16px] overflow-hidden border border-white/85 shadow-[0_8px_20px_-6px_rgba(32,44,88,0.28)] snap-start cursor-pointer transition-transform duration-300 hover:-translate-y-0.5 active:scale-95 focus:outline-none"
                  >
                    <img
                      src={mem.image}
                      alt={mem.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div
                      className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        background:
                          'linear-gradient(180deg, transparent 40%, rgba(17,19,24,0.55) 100%)',
                      }}
                    />
                  </button>
                ))}
              </div>
            </section>

            {/* SNAP MAP SECTION (Consent-based with Blue & Lilac Mini-Map Preview) */}
            <section aria-label="Snap Map">
              <div
                onClick={() => setActiveSheet('snap-map')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveSheet('snap-map');
                  }
                }}
                className="group relative rounded-[26px] border border-white/80 overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
                style={glassCardStyle}
              >
                <div className="grid grid-cols-12 items-stretch min-h-[108px] sm:min-h-[120px]">
                  {/* Left: Location & Consent Status */}
                  <div className="col-span-6 sm:col-span-6 p-4 sm:p-5 flex flex-col justify-center gap-1 relative z-10">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-[#F5F4F2]/75 border border-white flex items-center justify-center shadow-sm shrink-0">
                        <MapPin className="w-4 h-4 text-[#1E3A68]" strokeWidth={2.1} />
                      </div>
                      <h2 className="font-display text-[17px] sm:text-lg font-bold text-[#111318]">
                        Snap Map
                      </h2>
                    </div>

                    <p className="text-[13px] font-semibold text-[#111318]/90 pl-10 truncate">
                      {locationConsent ? selectedSpot : 'Ghost Mode · Hidden'}
                    </p>

                    <div className="flex items-center gap-1.5 pl-10">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          locationConsent ? 'bg-[#10B981] animate-pulse' : 'bg-[#64748B]'
                        }`}
                      />
                      <span className="text-[11px] font-semibold text-[#111318]/75 whitespace-nowrap">
                        {locationConsent ? 'Active now' : 'Location paused'}
                      </span>
                    </div>
                  </div>

                  {/* Right: Styled Blue & Lilac Mini-Map Preview + Glowing Indicator + Arrow Button */}
                  <div
                    className="col-span-6 sm:col-span-6 relative overflow-hidden flex items-center justify-end pr-3.5 sm:pr-5"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(64, 96, 172, 0.72) 0%, rgba(112, 96, 184, 0.72) 100%)',
                    }}
                  >
                    {/* Subtle stylized map grid & roads SVG */}
                    <svg
                      viewBox="0 0 240 120"
                      className="absolute inset-0 w-full h-full opacity-75 pointer-events-none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path d="M-10 35 L95 10 L175 65 L250 38" stroke="#9BE7FF" strokeOpacity="0.45" strokeWidth="2.5" fill="none" />
                      <path d="M10 115 L78 62 L145 92 L245 105" stroke="#C8A9FF" strokeOpacity="0.55" strokeWidth="2" fill="none" />
                      <path d="M58 0 L95 120" stroke="#F5F4F2" strokeOpacity="0.22" strokeWidth="1.5" fill="none" />
                      <path d="M168 0 L132 120" stroke="#9BE7FF" strokeOpacity="0.3" strokeWidth="2" fill="none" />
                      <path d="M25 10 Q95 55 190 15" stroke="#38BDF8" strokeOpacity="0.32" strokeWidth="7" fill="none" />
                    </svg>

                    {/* Soft fade mask on left edge of map */}
                    <div
                      className="absolute inset-y-0 left-0 w-10 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(226, 238, 255, 0.45) 0%, transparent 100%)',
                      }}
                    />

                    {/* Glowing Location Indicator Ring */}
                    <div className="relative mr-auto ml-8 sm:ml-14 flex items-center justify-center">
                      {locationConsent ? (
                        <>
                          <span className="absolute w-11 h-11 rounded-full bg-[#9BE7FF]/35 animate-ping" />
                          <span className="relative w-7 h-7 rounded-full bg-[#1C2A4D]/80 border-[2.5px] border-[#9BE7FF] shadow-[0_0_16px_#9BE7FF] flex items-center justify-center">
                            <span className="w-2 h-2 rounded-full bg-[#F5F4F2]" />
                          </span>
                        </>
                      ) : (
                        <span className="relative w-8 h-8 rounded-full bg-[#1C2A4D]/75 border border-white/50 flex items-center justify-center text-[#F5F4F2]">
                          <EyeOff className="w-4 h-4" />
                        </span>
                      )}
                    </div>

                    {/* Quick Privacy Toggle + Open Full Map Arrow */}
                    <div className="relative z-10 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setLocationConsent((v) => !v);
                        }}
                        aria-label={locationConsent ? 'Hide location' : 'Share location'}
                        title={locationConsent ? 'Switch to Ghost Mode' : 'Enable Location'}
                        className="w-8 h-8 rounded-full bg-[#F5F4F2]/20 hover:bg-[#F5F4F2]/35 backdrop-blur-md border border-white/50 flex items-center justify-center text-[#F5F4F2] transition-colors cursor-pointer"
                      >
                        {locationConsent ? <Eye className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-9 h-9 rounded-full bg-[#F5F4F2]/25 group-hover:bg-[#F5F4F2]/40 backdrop-blur-md border border-white/70 flex items-center justify-center text-[#F5F4F2] transition-transform group-hover:translate-x-0.5">
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (5 cols on Desktop): 2×3 PROFILE SHORTCUTS GRID */}
          <section aria-label="Profile Shortcuts" className="lg:col-span-5">
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
              {shortcutCards.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSheet(item.id)}
                  className="group relative rounded-[22px] border border-white/80 px-2.5 py-4 sm:py-5 flex flex-col items-center justify-center gap-2 overflow-hidden transition-all duration-200 hover:-translate-y-1 active:scale-95 cursor-pointer focus:outline-none"
                  style={glassCardStyle}
                >
                  {/* Glossy hover specular sweep */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{
                      background:
                        'linear-gradient(135deg, rgba(255,255,255,0.5) 0%, rgba(155,231,255,0.22) 50%, rgba(255,182,213,0.25) 100%)',
                    }}
                  />

                  <div
                    className={`relative z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br ${item.accentBg} border border-white/85 flex items-center justify-center shadow-[0_6px_14px_rgba(65,78,135,0.14)] transition-transform duration-200 group-hover:scale-108`}
                  >
                    {item.icon}
                  </div>
                  <span className="relative z-10 text-[12px] sm:text-[13px] font-bold text-[#111318] tracking-tight text-center leading-tight">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* FULL-SCREEN MEMORY VIEWER MODAL */}
      {activeViewerMemory && viewerMemoryIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#18213D]/80 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setViewerMemoryIndex(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-[30px] overflow-hidden border border-white/75 shadow-2xl"
            style={glassCardStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-[380px] sm:h-[440px]">
              <img
                src={activeViewerMemory.image}
                alt={activeViewerMemory.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setViewerMemoryIndex(null)}
                aria-label="Close memory viewer"
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#111318]/55 backdrop-blur-md border border-white/40 flex items-center justify-center text-[#F5F4F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {viewerMemoryIndex > 0 && (
                <button
                  type="button"
                  onClick={() => setViewerMemoryIndex((i) => (i !== null ? i - 1 : 0))}
                  aria-label="Previous memory"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#111318]/50 backdrop-blur-md border border-white/35 flex items-center justify-center text-[#F5F4F2] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {viewerMemoryIndex < allMemories.length - 1 && (
                <button
                  type="button"
                  onClick={() => setViewerMemoryIndex((i) => (i !== null ? i + 1 : 0))}
                  aria-label="Next memory"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#111318]/50 backdrop-blur-md border border-white/35 flex items-center justify-center text-[#F5F4F2] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-[#2E4D8A]">
                  {activeViewerMemory.location} · {activeViewerMemory.filterTag}
                </div>
                <h3 className="font-display text-xl font-bold text-[#111318] mt-0.5">
                  {activeViewerMemory.title}
                </h3>
                <p className="text-xs text-[#111318]/70 mt-0.5">{activeViewerMemory.date}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setViewerMemoryIndex(null);
                  onOpenCamera();
                }}
                className="px-4 py-2 rounded-full iridescent-pill-active text-[#111318] text-xs font-bold shrink-0 cursor-pointer"
              >
                Add Memory
              </button>
            </div>
          </div>
        </div>
      )}

      {/* INTERACTIVE SHEETS / MODALS FOR WATCHERS, RADAR, PINGS, MEMORIES, SNAP MAP & SHORTCUTS */}
      {activeSheet && (
        <div
          className="fixed inset-0 z-50 bg-[#1B2542]/65 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setActiveSheet(null)}
        >
          <div
            className="relative w-full max-w-lg max-h-[82vh] overflow-y-auto no-scrollbar rounded-[28px] border border-white/85 p-5 sm:p-6 text-[#111318] shadow-2xl"
            style={glassCardStyle}
            onClick={(e) => e.stopPropagation()}
          >
            {/* WATCHERS MODAL */}
            {activeSheet === 'watchers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold">Watchers ({watcherCount.toLocaleString()})</h3>
                    <p className="text-xs text-[#111318]/70">People following your Vybe moments</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 px-3.5 h-10 rounded-2xl bg-white/60 border border-white/80">
                  <Search className="w-4 h-4 text-[#111318]/60" />
                  <input
                    type="text"
                    value={connectionQuery}
                    onChange={(e) => setConnectionQuery(e.target.value)}
                    placeholder="Search watchers..."
                    className="w-full bg-transparent text-sm text-[#111318] placeholder:text-[#111318]/45 focus:outline-none"
                  />
                </div>

                <div className="space-y-2.5">
                  {watchersList
                    .filter(
                      (p) =>
                        p.name.toLowerCase().includes(connectionQuery.toLowerCase()) ||
                        p.handle.toLowerCase().includes(connectionQuery.toLowerCase())
                    )
                    .map((person) => (
                      <div
                        key={person.id}
                        className="flex items-center justify-between p-2.5 rounded-2xl bg-white/45 border border-white/75"
                      >
                        <div className="flex items-center gap-3">
                          <img src={person.avatar} alt={person.name} className="w-10 h-10 rounded-full object-cover" />
                          <div>
                            <div className="text-sm font-bold">{person.name}</div>
                            <div className="text-xs text-[#111318]/65">{person.handle}</div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleFollowWatcher(person.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                            person.following
                              ? 'bg-white/70 text-[#111318] border border-white'
                              : 'iridescent-pill-active text-[#111318]'
                          }`}
                        >
                          {person.following ? 'On Radar' : 'Follow Back'}
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* RADAR MODAL */}
            {activeSheet === 'radar' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold">Radar ({radarCount.toLocaleString()})</h3>
                    <p className="text-xs text-[#111318]/70">Creators and friends you follow</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {radarList.map((person) => (
                    <div
                      key={person.id}
                      className="flex items-center justify-between p-2.5 rounded-2xl bg-white/45 border border-white/75"
                    >
                      <div className="flex items-center gap-3">
                        <img src={person.avatar} alt={person.name} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <div className="text-sm font-bold">{person.name}</div>
                          <div className="text-xs text-[#111318]/65">{person.handle}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleRadarPerson(person.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/70 hover:bg-white border border-white text-xs font-bold text-[#111318] cursor-pointer"
                      >
                        {person.following ? (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserMinus className="w-3.5 h-3.5" />
                            <span>Follow</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PINGS MODAL */}
            {activeSheet === 'pings' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold">Pings ({pingCount})</h3>
                    <p className="text-xs text-[#111318]/70">Pending &amp; incoming friend requests</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {pingsList.length === 0 ? (
                  <div className="p-6 rounded-2xl bg-white/45 text-center text-sm font-medium text-[#111318]/75">
                    All incoming Pings reviewed.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {pingsList.map((ping) => (
                      <div
                        key={ping.id}
                        className="p-3 rounded-2xl bg-white/50 border border-white/80 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={ping.avatar} alt={ping.name} className="w-11 h-11 rounded-full object-cover shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold truncate">{ping.name}</span>
                              <span className="text-[11px] text-[#111318]/55">{ping.timeAgo}</span>
                            </div>
                            <div className="text-xs text-[#111318]/70 truncate">{ping.note}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAcceptPing(ping)}
                            className="px-3 py-1.5 rounded-full iridescent-pill-active text-xs font-bold text-[#111318] cursor-pointer"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeclinePing(ping.id)}
                            className="px-2.5 py-1.5 rounded-full bg-white/65 text-xs font-semibold text-[#111318]/75 hover:bg-white cursor-pointer"
                          >
                            Ignore
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ALL MEMORIES GALLERY MODAL */}
            {activeSheet === 'memories-all' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold">All Memories ({allMemories.length})</h3>
                    <p className="text-xs text-[#111318]/70">Saved photography &amp; live camera captures</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {allMemories.map((mem, idx) => (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => {
                        setActiveSheet(null);
                        setViewerMemoryIndex(idx);
                      }}
                      className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-white/80 group text-left cursor-pointer"
                    >
                      <img
                        src={mem.image}
                        alt={mem.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#111318]/85 to-transparent text-[#F5F4F2]">
                        <div className="text-xs font-semibold truncate">{mem.title}</div>
                        <div className="text-[10px] text-[#9BE7FF]">{mem.location}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SNAP MAP FULL PRIVACY & INTERACTIVE MODAL */}
            {activeSheet === 'snap-map' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-[#1E3A68]" />
                    <h3 className="font-display text-xl font-bold">Snap Map &amp; Privacy</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Consent-first privacy banner */}
                <div className="p-3.5 rounded-2xl bg-white/55 border border-white/85 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-5 h-5 text-[#1E3A68] shrink-0" />
                    <div>
                      <div className="text-sm font-bold">
                        {locationConsent ? 'Live Location Sharing On' : 'Ghost Mode Enabled'}
                      </div>
                      <div className="text-[11px] text-[#111318]/70">
                        {locationConsent
                          ? `Visible only to ${mapAudience}`
                          : 'Your location is completely private and hidden'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLocationConsent((v) => !v)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0 ${
                      locationConsent
                        ? 'iridescent-pill-active text-[#111318]'
                        : 'bg-[#111318] text-[#F5F4F2]'
                    }`}
                  >
                    {locationConsent ? 'Pause Sharing' : 'Enable Sharing'}
                  </button>
                </div>

                {/* Interactive Blue & Lilac Map Canvas */}
                <div
                  className="relative h-44 rounded-2xl overflow-hidden border border-white/75 p-4 flex flex-col justify-between text-[#F5F4F2]"
                  style={{
                    background: 'linear-gradient(135deg, #27447A 0%, #5B509B 100%)',
                  }}
                >
                  <div className="flex flex-wrap gap-2 relative z-10">
                    {['Kothrud, Pune', 'FC Road', 'North Quad'].map((spot) => (
                      <button
                        key={spot}
                        type="button"
                        onClick={() => setSelectedSpot(spot)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                          selectedSpot === spot
                            ? 'bg-[#9BE7FF] text-[#111318]'
                            : 'bg-white/15 text-[#F5F4F2] hover:bg-white/25'
                        }`}
                      >
                        {spot}
                      </button>
                    ))}
                  </div>
                  <div className="relative z-10 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#9BE7FF]">
                      {locationConsent ? `Pinned: ${selectedSpot}` : 'Hidden (Ghost Mode)'}
                    </span>
                    <span>3 Radar friends nearby</span>
                  </div>
                </div>

                {/* Audience consent choices */}
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-[#111318]/75">Who can see my location</div>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Mutual Radar', 'Close Friends', 'Only Me'] as const).map((aud) => (
                      <button
                        key={aud}
                        type="button"
                        onClick={() => {
                          setMapAudience(aud);
                          if (aud === 'Only Me') setLocationConsent(false);
                          else setLocationConsent(true);
                        }}
                        className={`py-2 px-2 rounded-xl text-xs font-bold cursor-pointer border transition-all ${
                          mapAudience === aud
                            ? 'iridescent-pill-active text-[#111318] border-white'
                            : 'bg-white/50 text-[#111318]/80 border-white/75'
                        }`}
                      >
                        {aud}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SHARE PROFILE MODAL */}
            {activeSheet === 'share' && (
              <div className="space-y-4 text-center">
                <div className="flex items-center justify-between text-left">
                  <h3 className="font-display text-xl font-bold">Share Vybe Profile</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-white/55 border border-white/85 flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-full overflow-hidden ring-2 ring-white shadow-md">
                    <ProfileHeroAvatar />
                  </div>
                  <div className="font-display text-lg font-bold">Pushkar Sable</div>
                  <div className="text-xs text-[#111318]/70">@pushkar.sable · Vybe ID: 8F4K27</div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyProfileLink}
                  className="w-full py-2.5 rounded-full iridescent-pill-active text-sm font-bold text-[#111318] cursor-pointer"
                >
                  {copiedLink ? 'Profile Link Copied ✓' : 'Copy Profile Link'}
                </button>
              </div>
            )}

            {/* SHORTCUT 1: MY STORIES */}
            {activeSheet === 'my-stories' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">My Stories</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {STORIES.slice(0, 2).map((s) => (
                    <div key={s.id} className="relative h-40 rounded-2xl overflow-hidden border border-white/80">
                      <img src={s.storyImage} alt={s.location} className="w-full h-full object-cover" />
                      <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#111318]/85 to-transparent text-[#F5F4F2]">
                        <div className="text-xs font-semibold">{s.location}</div>
                        <div className="text-[10px] text-[#9BE7FF]">{s.timeAgo} · 142 views</div>
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSheet(null);
                    onOpenCamera();
                  }}
                  className="w-full py-2.5 rounded-full iridescent-pill-active text-sm font-bold text-[#111318] cursor-pointer"
                >
                  Capture New Story
                </button>
              </div>
            )}

            {/* SHORTCUT 2: SAVED */}
            {activeSheet === 'saved' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">Saved Frames ({savedIds.length})</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2.5">
                  {EDITORIAL_GALLERY.filter((item) => savedIds.includes(item.id)).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/50 border border-white/80"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={item.image} alt={item.title} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        <div className="min-w-0">
                          <div className="text-sm font-bold truncate">{item.title}</div>
                          <div className="text-xs text-[#111318]/65">{item.creator} · {item.location}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.id)}
                        className="px-3 py-1 rounded-full bg-white/75 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                  {savedIds.length === 0 && (
                    <p className="text-sm text-center text-[#111318]/70 py-4">No saved frames yet.</p>
                  )}
                </div>
              </div>
            )}

            {/* SHORTCUT 3: INSIGHTS */}
            {activeSheet === 'insights' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">Creator Insights</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 rounded-2xl bg-white/55 border border-white/80">
                    <div className="font-display text-xl font-bold">14.8K</div>
                    <div className="text-[11px] text-[#111318]/70">7d Reach</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/55 border border-white/80">
                    <div className="font-display text-xl font-bold">892</div>
                    <div className="text-[11px] text-[#111318]/70">Profile Visits</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/55 border border-white/80">
                    <div className="font-display text-xl font-bold">+18%</div>
                    <div className="text-[11px] text-[#111318]/70">Story Replies</div>
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/50 border border-white/80 space-y-2">
                  <div className="text-xs font-bold">Weekly Reach Aura</div>
                  <div className="flex items-end gap-2 h-20 pt-2">
                    {[45, 62, 54, 78, 92, 85, 100].map((val, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <div
                          className="w-full rounded-t-lg"
                          style={{
                            height: `${val}%`,
                            background: 'linear-gradient(180deg, #9BE7FF 0%, #C8A9FF 55%, #FFB6D5 100%)',
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SHORTCUT 4: VYBE+ */}
            {activeSheet === 'vybe-plus' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-[#946800] fill-[#F8F0A0]" />
                    <h3 className="font-display text-xl font-bold">Vybe+ Holographic Tier</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 rounded-2xl bg-white/55 border border-white/85 space-y-2 text-sm">
                  <div className="font-bold">Included in your active preview:</div>
                  <ul className="space-y-1.5 text-xs text-[#111318]/80">
                    <li>• Iridescent Bubble Aura ring &amp; animated reflections</li>
                    <li>• Lossless full-resolution Memories &amp; camera filters</li>
                    <li>• Priority Snap Map privacy controls &amp; Pulse boosts</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSheet(null)}
                  className="w-full py-2.5 rounded-full iridescent-pill-active text-sm font-bold text-[#111318] cursor-pointer"
                >
                  Active Member ✓
                </button>
              </div>
            )}

            {/* SHORTCUT 5: VYBE PULSE (Custom Bubble-Heartbeat Alternative to Streaks) */}
            {activeSheet === 'vybe-pulse' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <VybePulseIcon size={24} />
                    <h3 className="font-display text-xl font-bold">Vybe Pulse</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-[#111318]/75">
                  Daily shared photo pulses with your closest circle — glowing brighter every day you exchange a frame.
                </p>
                <div className="space-y-2.5">
                  {PULSE_FRIENDS.map((pf) => (
                    <div
                      key={pf.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-white/55 border border-white/85"
                    >
                      <div className="flex items-center gap-3">
                        <img src={pf.avatar} alt={pf.name} className="w-10 h-10 rounded-full object-cover" />
                        <div>
                          <div className="text-sm font-bold">{pf.name}</div>
                          <div className="text-[11px] text-[#111318]/65">{pf.tone}</div>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-white text-xs font-bold">
                        <VybePulseIcon size={18} />
                        <span>{pf.days}d</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SHORTCUT 6: ACTIVITY */}
            {activeSheet === 'activity' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold">Recent Activity</h3>
                  <button
                    type="button"
                    onClick={() => setActiveSheet(null)}
                    aria-label="Close"
                    className="w-8 h-8 rounded-full bg-white/60 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="p-3 rounded-2xl bg-white/55 border border-white/80 flex items-center gap-3">
                    <img src="/images/story-keya.jpg" alt="Keya" className="w-9 h-9 rounded-full object-cover" />
                    <div>
                      <span className="font-bold">Keya Nair</span> boosted your <span className="font-semibold">Sahyadri Valley Curves</span> memory · 8m ago
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/55 border border-white/80 flex items-center gap-3">
                    <img src="/images/story-kirti.jpg" alt="Kirti" className="w-9 h-9 rounded-full object-cover" />
                    <div>
                      <span className="font-bold">Kirti Sen</span> continued an 11-day <span className="font-semibold">Vybe Pulse</span> with you · 2h ago
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/55 border border-white/80 flex items-center gap-3">
                    <img src="/images/story-aarav.jpg" alt="Aarav" className="w-9 h-9 rounded-full object-cover" />
                    <div>
                      <span className="font-bold">Aarav Rao</span> viewed your Snap Map pin in <span className="font-semibold">Kothrud</span> · 4h ago
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
