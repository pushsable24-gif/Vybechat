import React, { useEffect, useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, Heart, MapPin, MessageCircle, Send, Share2, X } from 'lucide-react';
import { SHOWCASE_CARDS } from '../data/vybeData';

interface ReelsViewProps {
  onOpenCamera: () => void;
  initialReelId?: string;
}

export const ReelsView: React.FC<ReelsViewProps> = ({ onOpenCamera, initialReelId }) => {
  const initialIndex = initialReelId
    ? Math.max(
        0,
        SHOWCASE_CARDS.findIndex((c) => c.id === initialReelId)
      )
    : 0;
  const [index, setIndex] = useState(initialIndex);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentsByReel, setCommentsByReel] = useState<Record<string, { author: string; text: string }[]>>({
    'roadtrip-reels': [
      { author: 'Keya', text: 'That valley bend light is unreal!' },
      { author: 'Vedant', text: 'Need the exact highway marker pin.' },
    ],
  });
  const [shareToast, setShareToast] = useState(false);

  useEffect(() => {
    if (initialReelId) {
      const idx = SHOWCASE_CARDS.findIndex((c) => c.id === initialReelId);
      if (idx >= 0) setIndex(idx);
    }
  }, [initialReelId]);

  const current = SHOWCASE_CARDS[index];
  const currentComments = commentsByReel[current.id] || [
    { author: 'Meera', text: 'Captured so cleanly in golden hour.' },
  ];

  const next = () => {
    setCommentsOpen(false);
    setIndex((i) => (i + 1) % SHOWCASE_CARDS.length);
  };
  const prev = () => {
    setCommentsOpen(false);
    setIndex((i) => (i - 1 + SHOWCASE_CARDS.length) % SHOWCASE_CARDS.length);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setCommentsByReel((prevMap) => ({
      ...prevMap,
      [current.id]: [...(prevMap[current.id] || currentComments), { author: 'You', text: commentText.trim() }],
    }));
    setCommentText('');
  };

  return (
    <div className="relative z-10 w-full max-w-[960px] mx-auto px-4 pt-4 pb-28 flex flex-col items-center">
      <div className="w-full max-w-[420px] relative h-[min(74vh,680px)] rounded-[32px] overflow-hidden iridescent-border-frame shadow-2xl bg-[#141720]">
        <img
          src={current.image}
          alt={current.title}
          className="w-full h-full object-cover"
        />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,19,24,0.35) 0%, transparent 32%, transparent 56%, rgba(17,19,24,0.9) 100%)',
          }}
        />

        {/* Top header */}
        <div className="absolute top-4 inset-x-4 flex items-center justify-between">
          <span className="px-3 py-1 rounded-full vybe-glass text-xs font-semibold text-[#F5F4F2]">
            Vybe Reels · {index + 1}/{SHOWCASE_CARDS.length}
          </span>
          <button
            type="button"
            onClick={onOpenCamera}
            className="px-3.5 py-1.5 rounded-full iridescent-pill-active text-[#111318] text-xs font-bold cursor-pointer"
          >
            Create Reel
          </button>
        </div>

        {/* Up / Down Reel Switcher */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-10">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous reel"
            className="w-10 h-10 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] cursor-pointer"
          >
            <ChevronUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next reel"
            className="w-10 h-10 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] cursor-pointer"
          >
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom Details & Reactions */}
        <div className="absolute bottom-5 inset-x-4 flex items-end justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#9BE7FF] font-medium">
              <MapPin className="w-3.5 h-3.5" />
              <span>{current.location}</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[#F5F4F2] leading-tight">
              {current.title}
            </h2>
            <p className="text-xs text-[#F5F4F2]/75">
              By <span className="text-[#F5F4F2] font-semibold">{current.creator}</span> ·{' '}
              {current.views}
            </p>
          </div>

          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLiked((p) => ({ ...p, [current.id]: !p[current.id] }))}
              aria-label="Like reel"
              className="w-11 h-11 rounded-full vybe-glass flex items-center justify-center cursor-pointer"
            >
              <Heart
                className={`w-5 h-5 ${
                  liked[current.id] ? 'text-[#FFB6D5] fill-[#FFB6D5]' : 'text-[#F5F4F2]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setSaved((p) => ({ ...p, [current.id]: !p[current.id] }))}
              aria-label="Save reel"
              className="w-11 h-11 rounded-full vybe-glass flex items-center justify-center cursor-pointer"
            >
              <Bookmark
                className={`w-5 h-5 ${
                  saved[current.id] ? 'text-[#F8F0A0] fill-[#F8F0A0]' : 'text-[#F5F4F2]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              aria-label="Open reel comments"
              className="w-11 h-11 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] cursor-pointer"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setShareToast(true);
                setTimeout(() => setShareToast(false), 1800);
              }}
              aria-label="Share reel"
              className="w-11 h-11 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] cursor-pointer"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {shareToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1.5 rounded-full vybe-glass text-xs font-semibold text-[#9BE7FF]">
            Reel link copied ✓
          </div>
        )}

        {commentsOpen && (
          <div className="absolute inset-x-0 bottom-0 z-30 rounded-t-[26px] vybe-glass border-t border-white/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9BE7FF]">
                Comments ({currentComments.length})
              </span>
              <button
                type="button"
                onClick={() => setCommentsOpen(false)}
                aria-label="Close comments"
                className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-[#F5F4F2] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
              {currentComments.map((c, i) => (
                <div key={i} className="text-xs text-[#F5F4F2]/90">
                  <span className="font-semibold text-[#FFB6D5] mr-1.5">{c.author}</span>
                  <span>{c.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 h-9 px-3.5 rounded-full bg-white/10 border border-white/15 text-xs text-[#F5F4F2] placeholder:text-[#F5F4F2]/45 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Post comment"
                className="w-9 h-9 rounded-full iridescent-pill-active flex items-center justify-center text-[#111318] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
