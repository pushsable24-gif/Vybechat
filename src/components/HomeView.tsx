import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Heart,
  MapPin,
  Play,
  Plus,
  Search,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  DiscoverCategory,
  EDITORIAL_GALLERY,
  EditorialPhoto,
  SHOWCASE_CARDS,
  STORIES,
  ShowcaseCard,
  StoryItem,
} from '../data/vybeData';
import { VybeAppIconCard, VybeBubbleMascot, VybeWordmark } from './VybeLogo';
import { StoryModal } from './StoryModal';

interface HomeViewProps {
  onOpenCamera: (challengePrompt?: string) => void;
  onOpenReels: (reelId?: string) => void;
  onReplyStory: (name: string, text: string) => void;
  challengeEntriesCount?: number;
}

const CATEGORIES: { id: DiscoverCategory; label: string; icon?: 'flame' | 'calendar' | 'user' }[] = [
  { id: 'For You', label: 'For You' },
  { id: 'Trending', label: 'Trending', icon: 'flame' },
  { id: 'Events', label: 'Events', icon: 'calendar' },
  { id: 'Creators', label: 'Creators', icon: 'user' },
];

export const HomeView: React.FC<HomeViewProps> = ({
  onOpenCamera,
  onOpenReels,
  onReplyStory,
  challengeEntriesCount = 0,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<DiscoverCategory>('For You');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activePopover, setActivePopover] = useState<'none' | 'notifications' | 'friends' | 'brand'>('none');
  const [storyModalIndex, setStoryModalIndex] = useState<number | null>(null);
  const [allStoriesOpen, setAllStoriesOpen] = useState(false);
  const [activeLightbox, setActiveLightbox] = useState<{
    title: string;
    subtitle: string;
    image: string;
    creator: string;
    location: string;
    reelId?: string;
  } | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [addedFriends, setAddedFriends] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(6 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 24 * 3600));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hoursLeft = String(Math.floor(remainingSeconds / 3600)).padStart(2, '0');
  const minsLeft = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, '0');

  const carouselRef = useRef<HTMLDivElement>(null);

  const filteredShowcase = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SHOWCASE_CARDS.filter((card) => {
      const catMatch =
        selectedCategory === 'For You' ? true : card.category.includes(selectedCategory);
      const qMatch =
        !q ||
        card.title.toLowerCase().includes(q) ||
        card.location.toLowerCase().includes(q) ||
        card.creator.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [selectedCategory, searchQuery]);

  const filteredEditorial = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EDITORIAL_GALLERY.filter((item) => {
      const catMatch = selectedCategory === 'For You' ? true : item.category === selectedCategory;
      const qMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.creator.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [selectedCategory, searchQuery]);

  const scrollCarousel = (dir: 'left' | 'right') => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'right' ? 280 : -280,
      behavior: 'smooth',
    });
  };

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openShowcaseItem = (card: ShowcaseCard) => {
    setActiveLightbox({
      title: card.title,
      subtitle: `${card.views} · ${card.tag}`,
      image: card.image,
      creator: card.creator,
      location: card.location,
      reelId: card.id,
    });
  };

  const openEditorialItem = (item: EditorialPhoto) => {
    setActiveLightbox({
      title: item.title,
      subtitle: item.subtitle,
      image: item.image,
      creator: item.creator,
      location: item.location,
    });
  };

  return (
    <div className="relative z-10 w-full max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-5 pb-28">
      {/* Subtle header top reflection */}
      <div
        className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-[min(90%,680px)] h-40 blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(ellipse at 50% 20%, rgba(155,231,255,0.16), rgba(200,169,255,0.08) 50%, transparent 78%)',
        }}
        aria-hidden="true"
      />

      {/* Click-outside backdrop to dismiss header popovers */}
      {activePopover !== 'none' && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setActivePopover('none')}
          aria-hidden="true"
        />
      )}

      {/* TOP BAR: Mascot (Left) + Vybechat Wordmark (Center) + Search/Bell/AddFriend (Right) */}
      <header className="relative flex items-center justify-between py-2 mb-4">
        <button
          type="button"
          onClick={() => setActivePopover((p) => (p === 'brand' ? 'none' : 'brand'))}
          className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
          aria-label="Vybechat Brand Info"
        >
          <VybeBubbleMascot
            size={42}
            className="transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_4px_14px_rgba(155,231,255,0.35)]"
          />
        </button>

        <div className="absolute left-1/2 -translate-x-1/2">
          <VybeWordmark size="md" />
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((v) => !v);
              setActivePopover('none');
            }}
            aria-label="Search Discover"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              searchOpen
                ? 'bg-[#9BE7FF]/20 text-[#9BE7FF]'
                : 'text-[#F5F4F2]/90 hover:bg-white/[0.07]'
            }`}
          >
            <Search className="w-[19px] h-[19px]" />
          </button>

          <button
            type="button"
            onClick={() =>
              setActivePopover((p) => (p === 'notifications' ? 'none' : 'notifications'))
            }
            aria-label="Notifications"
            className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#F5F4F2]/90 hover:bg-white/[0.07] transition-colors cursor-pointer"
          >
            <Bell className="w-[19px] h-[19px]" />
            <span className="absolute top-1.5 right-2 w-2 h-2 rounded-full bg-gradient-to-tr from-[#C8A9FF] to-[#FFB6D5] ring-2 ring-[#111318]" />
          </button>

          <button
            type="button"
            onClick={() => setActivePopover((p) => (p === 'friends' ? 'none' : 'friends'))}
            aria-label="Find Friends"
            className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/15 backdrop-blur-md flex items-center justify-center text-[#F5F4F2] hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            <UserPlus className="w-[18px] h-[18px]" />
          </button>
        </div>

        {/* Popover: Brand Card */}
        {activePopover === 'brand' && (
          <div className="absolute left-0 top-14 z-30">
            <VybeAppIconCard className="w-56" />
          </div>
        )}

        {/* Popover: Notifications */}
        {activePopover === 'notifications' && (
          <div className="absolute right-0 top-14 z-30 w-80 vybe-glass iridescent-border-frame rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#F5F4F2]">Activity</span>
              <button
                type="button"
                onClick={() => setActivePopover('none')}
                className="text-xs text-[#9BE7FF] cursor-pointer"
              >
                Clear
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/story-keya.jpg"
                  alt="Keya"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <p className="text-[#F5F4F2]/85">
                  <span className="font-semibold text-[#F5F4F2]">Keya</span> reacted to your
                  sunset frame
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                <img
                  src="/images/story-kirti.jpg"
                  alt="Kirti"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <p className="text-[#F5F4F2]/85">
                  <span className="font-semibold text-[#F5F4F2]">Kirti</span> tagged you in{' '}
                  <span className="text-[#FFB6D5]">College Fest Vibes</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Popover: Add Friends */}
        {activePopover === 'friends' && (
          <div className="absolute right-0 top-14 z-30 w-80 vybe-glass iridescent-border-frame rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#F5F4F2]">Campus Creators</span>
              <button
                type="button"
                onClick={() => setActivePopover('none')}
                className="text-xs text-[#F5F4F2]/60 hover:text-[#F5F4F2] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="space-y-2.5">
              {STORIES.slice(0, 3).map((person) => (
                <div key={person.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <img
                      src={person.avatar}
                      alt={person.name}
                      className="w-9 h-9 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#F5F4F2]">{person.name}</div>
                      <div className="text-[11px] text-[#F5F4F2]/55">{person.handle}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setAddedFriends((prev) => ({ ...prev, [person.id]: !prev[person.id] }))
                    }
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                      addedFriends[person.id]
                        ? 'bg-white/10 text-[#9BE7FF]'
                        : 'iridescent-pill-active text-[#111318]'
                    }`}
                  >
                    {addedFriends[person.id] ? 'Added' : 'Follow'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Expandable Search Input */}
      {searchOpen && (
        <div className="mb-5">
          <div className="relative vybe-glass iridescent-border-frame rounded-2xl flex items-center px-4 h-11">
            <Search className="w-4 h-4 text-[#9BE7FF] mr-2.5 shrink-0" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search reels, Pune spots, campus creators..."
              className="w-full bg-transparent text-sm text-[#F5F4F2] placeholder:text-[#F5F4F2]/45 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[#F5F4F2]/60 hover:text-[#F5F4F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* STORIES ROW */}
      <section aria-label="Stories" className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-[17px] font-bold tracking-tight text-[#F5F4F2]">
            Stories
          </h2>
          <button
            type="button"
            onClick={() => setAllStoriesOpen(true)}
            className="inline-flex items-center gap-0.5 text-xs font-medium text-[#F5F4F2]/75 hover:text-[#9BE7FF] transition-colors cursor-pointer"
          >
            <span>View All</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-start gap-4 sm:gap-5 overflow-x-auto no-scrollbar pb-1">
          {/* + Add Story Glass Orb */}
          <button
            type="button"
            onClick={() => onOpenCamera()}
            className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer focus:outline-none"
          >
            <div className="relative w-[68px] h-[68px] rounded-full p-[2px] iridescent-border-frame bg-white/[0.06] backdrop-blur-md flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <div className="w-full h-full rounded-full bg-[#1B1E28]/70 flex items-center justify-center border border-white/10">
                <Plus className="w-6 h-6 text-[#F5F4F2]" strokeWidth={1.8} />
              </div>
            </div>
            <span className="text-[12px] font-medium text-[#F5F4F2]/85">Add Story</span>
          </button>

          {/* User Stories with Varied Holographic Iridescent Rings */}
          {STORIES.map((story: StoryItem, idx: number) => {
            const ringClass =
              story.ringType === 'cool'
                ? 'iridescent-ring-cool'
                : story.ringType === 'warm'
                  ? 'iridescent-ring-warm'
                  : 'iridescent-ring';

            return (
              <button
                key={story.id}
                type="button"
                onClick={() => setStoryModalIndex(idx)}
                className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer focus:outline-none"
              >
                <div className="relative">
                  <div
                    className={`w-[68px] h-[68px] rounded-full p-[2.5px] ${ringClass} transition-transform duration-200 group-hover:scale-105`}
                  >
                    <div className="w-full h-full rounded-full p-[2px] bg-[#111318]">
                      <img
                        src={story.avatar}
                        alt={story.name}
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                  </div>
                  {story.hasDot && (
                    <span
                      className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full ring-2 ring-[#111318]"
                      style={{
                        background: 'linear-gradient(135deg, #C8A9FF, #FFB6D5)',
                      }}
                    />
                  )}
                </div>
                <span className="text-[12px] font-medium text-[#F5F4F2]/90">{story.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* HERO DISCOVER CARD ("Campus Vibes") — Photography First */}
      <section aria-label="Discover Spotlight" className="mb-5">
        <div
          onClick={() =>
            setActiveLightbox({
              title: 'Campus Vibes',
              subtitle: 'College life, sunset quads, acoustic nights & weekend showcases.',
              image: '/images/campus-vibes.jpg',
              creator: 'Vybechat Editorial',
              location: 'University Quad',
            })
          }
          className="relative group w-full h-[215px] sm:h-[290px] md:h-[340px] rounded-[26px] overflow-hidden iridescent-border-frame cursor-pointer shadow-[0_22px_50px_-14px_rgba(0,0,0,0.8)]"
        >
          <img
            src="/images/campus-vibes.jpg"
            alt="Campus Vibes sunset dome architecture and students on lawn"
            className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
          />

          {/* Subtle natural dusk scrim only at bottom & top-left corner for crisp text */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(17,19,24,0.16) 0%, rgba(17,19,24,0.02) 45%, rgba(17,19,24,0.72) 100%)',
            }}
          />

          {/* Top-left Frosted Pearl Glass Discover Pill matching Image 2 */}
          <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5F4F2]/80 backdrop-blur-md border border-white/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#E5B800] fill-[#F8F0A0]" />
            <span className="text-xs font-bold text-[#111318] tracking-wide">Discover</span>
          </div>

          {/* Bottom-left Title & Subtitle + Bottom-right Play Button */}
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-[26px] sm:text-[34px] font-bold leading-tight text-[#F5F4F2] drop-shadow-sm">
                Campus Vibes
              </h1>
              <p className="text-[13px] sm:text-sm text-[#F5F4F2]/85 mt-0.5">
                College life, events &amp; more
              </p>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenReels();
              }}
              aria-label="Play Campus Vibes Reel"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/[0.16] hover:bg-white/[0.26] backdrop-blur-md border border-white/55 flex items-center justify-center text-[#F5F4F2] transition-all duration-200 hover:scale-105 shrink-0 cursor-pointer shadow-lg"
            >
              <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-[#F5F4F2] translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      {/* FILTER PILLS ROW */}
      <section aria-label="Feed Filters" className="mb-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'iridescent-pill-active text-[#111318]'
                      : 'bg-[#1A1D26]/75 hover:bg-[#222633] text-[#F5F4F2]/90 border border-white/12 backdrop-blur-md'
                  }`}
                >
                  {cat.icon === 'flame' && (
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        isActive ? 'text-[#111318]' : 'text-[#FFB6D5] fill-[#F8F0A0]'
                      }`}
                    />
                  )}
                  {cat.icon === 'calendar' && (
                    <Calendar
                      className={`w-3.5 h-3.5 ${isActive ? 'text-[#111318]' : 'text-[#9BE7FF]'}`}
                    />
                  )}
                  {cat.icon === 'user' && (
                    <User
                      className={`w-3.5 h-3.5 ${isActive ? 'text-[#111318]' : 'text-[#C8A9FF]'}`}
                    />
                  )}
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll stories left"
              className="w-8 h-8 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2]/80 hover:text-[#F5F4F2] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll stories right"
              className="w-8 h-8 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2]/80 hover:text-[#F5F4F2] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* HORIZONTAL PHOTOGRAPHY CAROUSEL ("Roadtrip Reels", "College Fest Vibes", "Pune Food Spots"...) */}
      <section aria-label="Featured Photography Reels" className="mb-10">
        <div
          ref={carouselRef}
          className="flex gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory"
        >
          {filteredShowcase.map((card) => {
            const isLiked = !!likedIds[card.id];
            return (
              <article
                key={card.id}
                onClick={() => openShowcaseItem(card)}
                className="relative group shrink-0 w-[166px] sm:w-[215px] md:w-[240px] h-[228px] sm:h-[285px] md:h-[310px] rounded-[22px] overflow-hidden snap-start cursor-pointer border border-white/12 transition-transform duration-300 hover:-translate-y-1"
                style={{
                  boxShadow: `0 18px 36px -14px rgba(0,0,0,0.75), 0 0 28px -14px ${card.accentGlow}`,
                }}
              >
                <img
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Clean bottom photographic scrim */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(17,19,24,0.04) 35%, rgba(17,19,24,0.82) 100%)',
                  }}
                />

                <button
                  type="button"
                  onClick={(e) => toggleLike(card.id, e)}
                  aria-label={`Like ${card.title}`}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#111318]/45 backdrop-blur-md border border-white/15 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isLiked ? 'text-[#FFB6D5] fill-[#FFB6D5]' : 'text-[#F5F4F2]'
                    }`}
                  />
                </button>

                <div className="absolute bottom-3.5 left-3.5 right-3.5">
                  <h3 className="font-display text-[17px] sm:text-[19px] font-bold leading-[1.18] text-[#F5F4F2]">
                    {card.title}
                  </h3>
                  <p className="text-xs text-[#F5F4F2]/75 mt-1">{card.views}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* DAILY VYBE CHALLENGE FEATURE SECTION — Warm Lemon & Bubble Blue Refraction Lighting */}
      <section aria-label="Daily Vybe Challenge" className="relative mb-12">
        <div
          className="pointer-events-none absolute -inset-4 rounded-[36px] blur-2xl opacity-55"
          style={{
            background:
              'radial-gradient(circle at 18% 40%, rgba(155,231,255,0.14), transparent 52%), radial-gradient(circle at 86% 65%, rgba(248,240,160,0.12), transparent 55%)',
          }}
          aria-hidden="true"
        />

        <div className="relative rounded-[28px] overflow-hidden bg-[#161922]/90 border border-white/12 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.85)] grid grid-cols-1 lg:grid-cols-12">
          {/* Photography dominant half */}
          <div className="relative lg:col-span-7 h-[250px] sm:h-[310px] lg:h-[360px] overflow-hidden">
            <img
              src="/images/daily-challenge.jpg"
              alt="Daily Vybe Challenge prism light refractions on twilight terrace"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(90deg, rgba(17,19,24,0.08) 40%, rgba(22,25,34,0.82) 100%)',
              }}
            />
            <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full vybe-glass">
              <span className="w-2 h-2 rounded-full bg-[#F8F0A0] animate-pulse" />
              <span className="text-xs font-semibold text-[#F5F4F2]">Daily Vybe Challenge</span>
            </div>

            <div className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111318]/65 backdrop-blur-md border border-white/15 text-xs text-[#F5F4F2]/90">
              <Clock className="w-3.5 h-3.5 text-[#9BE7FF]" />
              <span>
                {hoursLeft}h {minsLeft}m remaining
              </span>
            </div>
          </div>

          {/* Editorial Content & Pearl Surface Prompt */}
          <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#9BE7FF] font-semibold">
                  Today’s Light Prompt
                </span>
                <div className="flex items-center gap-1.5">
                  {challengeEntriesCount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#9BE7FF]/20 text-[#9BE7FF] border border-[#9BE7FF]/35">
                      {challengeEntriesCount} Submitted ✓
                    </span>
                  )}
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F8F0A0]/15 text-[#F8F0A0] border border-[#F8F0A0]/25">
                    4-Day Streak
                  </span>
                </div>
              </div>

              <h2 className="font-display text-2xl sm:text-[28px] font-bold text-[#F5F4F2] leading-tight">
                Prism &amp; Golden Hour
              </h2>

              {/* Readable Pearl surface prompt card honoring Palette Rule */}
              <div className="rounded-2xl bg-[#F5F4F2] text-[#111318] p-3.5 shadow-sm">
                <p className="text-[13px] leading-relaxed font-medium">
                  Capture natural sunlight bending through glass, rain, or street reflections
                  before dusk settles.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="flex items-center gap-2.5">
                <div className="flex -space-x-2">
                  <img
                    src="/images/story-keya.jpg"
                    alt="Keya"
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-[#161922]"
                  />
                  <img
                    src="/images/story-kirti.jpg"
                    alt="Kirti"
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-[#161922]"
                  />
                  <img
                    src="/images/story-aarav.jpg"
                    alt="Aarav"
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-[#161922]"
                  />
                </div>
                <span className="text-xs text-[#F5F4F2]/70">1.8k entries today</span>
              </div>

              <button
                type="button"
                onClick={() => onOpenCamera('Prism & Golden Hour')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full iridescent-pill-active text-[#111318] text-sm font-bold transition-transform hover:scale-[1.03] active:scale-95 cursor-pointer"
              >
                <span>Join Challenge</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ASYMMETRICAL EDITORIAL DISCOVER STREAM — Varying Proportions & Layered Compositions */}
      <section aria-label="Editorial Photography Feed" className="space-y-5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#FFB6D5] font-semibold">
              Curated Frames
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F5F4F2] mt-0.5">
              Around the Universe
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCategory('For You')}
            className="text-xs font-medium text-[#9BE7FF] hover:underline cursor-pointer"
          >
            Reset Filter
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
          {filteredEditorial.map((item, idx) => {
            const total = filteredEditorial.length;
            const colSpan =
              total === 1
                ? 'md:col-span-12 min-h-[300px]'
                : total === 2
                  ? idx === 0
                    ? 'md:col-span-7 min-h-[280px]'
                    : 'md:col-span-5 min-h-[280px]'
                  : idx === 0
                    ? 'md:col-span-5 md:row-span-2 min-h-[340px] md:min-h-[450px]'
                    : idx === 1
                      ? 'md:col-span-7 min-h-[240px]'
                      : idx === 2
                        ? 'md:col-span-3 min-h-[230px]'
                        : idx === 3
                          ? 'md:col-span-4 min-h-[230px]'
                          : idx % 2 === 0
                            ? 'md:col-span-7 min-h-[250px]'
                            : 'md:col-span-5 min-h-[250px]';

            const glowColor =
              item.lightingTone === 'rose'
                ? 'rgba(255,182,213,0.16)'
                : item.lightingTone === 'blue'
                  ? 'rgba(155,231,255,0.16)'
                  : item.lightingTone === 'lemon'
                    ? 'rgba(248,240,160,0.14)'
                    : 'rgba(200,169,255,0.15)';

            const isLiked = !!likedIds[item.id];

            return (
              <article
                key={item.id}
                onClick={() => openEditorialItem(item)}
                className={`relative group rounded-[24px] overflow-hidden border border-white/12 cursor-pointer transition-transform duration-300 hover:-translate-y-1 ${colSpan}`}
                style={{
                  boxShadow: `0 20px 44px -16px rgba(0,0,0,0.8), 0 0 36px -18px ${glowColor}`,
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(17,19,24,0.12) 0%, rgba(17,19,24,0.02) 45%, rgba(17,19,24,0.88) 100%)',
                  }}
                />

                {/* Top creator pill */}
                <div className="relative z-10 p-4 flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#111318]/55 backdrop-blur-md border border-white/15">
                    <img
                      src={item.creatorAvatar}
                      alt={item.creator}
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="text-[11px] font-medium text-[#F5F4F2]">{item.creator}</span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => toggleLike(item.id, e)}
                    aria-label={`Like ${item.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111318]/55 backdrop-blur-md border border-white/15 text-[11px] text-[#F5F4F2] cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        isLiked ? 'text-[#FFB6D5] fill-[#FFB6D5]' : 'text-[#F5F4F2]'
                      }`}
                    />
                    <span>{item.likes}</span>
                  </button>
                </div>

                {/* Bottom Title & Location */}
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <div className="flex items-center gap-1 text-[11px] text-[#9BE7FF] mb-1">
                    <MapPin className="w-3 h-3" />
                    <span>{item.location}</span>
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#F5F4F2] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#F5F4F2]/75 mt-1 line-clamp-2">{item.subtitle}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* STORY VIEWER MODAL */}
      {storyModalIndex !== null && (
        <StoryModal
          stories={STORIES}
          initialIndex={storyModalIndex}
          onClose={() => setStoryModalIndex(null)}
          onReply={onReplyStory}
        />
      )}

      {/* VIEW ALL STORIES SHEET */}
      {allStoriesOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#090B0F]/85 backdrop-blur-lg flex items-center justify-center p-4"
          onClick={() => setAllStoriesOpen(false)}
        >
          <div
            className="w-full max-w-xl vybe-glass iridescent-border-frame rounded-[28px] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#F5F4F2]">All Live Stories</h3>
              <button
                type="button"
                onClick={() => setAllStoriesOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#F5F4F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {STORIES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setAllStoriesOpen(false);
                    setStoryModalIndex(idx);
                  }}
                  className="relative h-44 rounded-2xl overflow-hidden border border-white/15 group text-left cursor-pointer"
                >
                  <img
                    src={s.storyImage}
                    alt={s.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111318]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2">
                    <div className="p-[1.5px] rounded-full iridescent-ring">
                      <img
                        src={s.avatar}
                        alt={s.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#F5F4F2]">{s.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PHOTOGRAPHY LIGHTBOX MODAL */}
      {activeLightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#090B0F]/90 backdrop-blur-xl flex items-center justify-center p-4"
          onClick={() => setActiveLightbox(null)}
        >
          <div
            className="relative w-full max-w-2xl rounded-[28px] overflow-hidden bg-[#141720] iridescent-border-frame shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-[340px] sm:h-[430px]">
              <img
                src={activeLightbox.image}
                alt={activeLightbox.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveLightbox(null)}
                aria-label="Close preview"
                className="absolute top-4 right-4 w-9 h-9 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#9BE7FF] font-medium">
                  {activeLightbox.creator} · {activeLightbox.location}
                </div>
                <h3 className="font-display text-xl font-bold text-[#F5F4F2] mt-0.5">
                  {activeLightbox.title}
                </h3>
                <p className="text-sm text-[#F5F4F2]/70 mt-1">{activeLightbox.subtitle}</p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {activeLightbox.reelId && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = activeLightbox.reelId;
                      setActiveLightbox(null);
                      onOpenReels(targetId);
                    }}
                    className="px-4 py-2.5 rounded-full vybe-glass text-[#F5F4F2] text-xs font-semibold hover:bg-white/15 cursor-pointer"
                  >
                    Watch Reel
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setActiveLightbox(null);
                    onOpenCamera();
                  }}
                  className="px-5 py-2.5 rounded-full iridescent-pill-active text-[#111318] text-xs font-bold cursor-pointer"
                >
                  Shoot Similar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
