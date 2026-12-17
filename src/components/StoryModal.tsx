import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, MapPin, Send, Sparkles, X } from 'lucide-react';
import { StoryItem } from '../data/vybeData';

interface StoryModalProps {
  stories: StoryItem[];
  initialIndex: number;
  onClose: () => void;
  onReply?: (name: string, text: string) => void;
}

export const StoryModal: React.FC<StoryModalProps> = ({
  stories,
  initialIndex,
  onClose,
  onReply,
}) => {
  const [index, setIndex] = useState(initialIndex);
  const [liked, setLiked] = useState(false);
  const [reply, setReply] = useState('');
  const [sentToast, setSentToast] = useState(false);

  const story = stories[index];

  useEffect(() => {
    setLiked(false);
    setSentToast(false);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && index < stories.length - 1) setIndex((i) => i + 1);
      if (e.key === 'ArrowLeft' && index > 0) setIndex((i) => i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, stories.length, onClose]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onReply?.(story.name, reply.trim());
    setReply('');
    setSentToast(true);
    setTimeout(() => setSentToast(false), 1800);
  };

  if (!story) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090B0F]/90 backdrop-blur-xl p-0 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full sm:w-[410px] sm:h-[740px] sm:max-h-[90vh] sm:rounded-[34px] overflow-hidden bg-[#111318] iridescent-border-frame shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={story.storyImage}
          alt={story.caption}
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Subtle legibility gradient */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(17,19,24,0.65) 0%, rgba(17,19,24,0.05) 32%, rgba(17,19,24,0.12) 64%, rgba(17,19,24,0.86) 100%)',
          }}
        />

        {/* Progress segments */}
        <div className="relative z-10 px-4 pt-4">
          <div className="flex gap-1.5 mb-3">
            {stories.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`View ${s.name}'s story`}
                onClick={() => setIndex(i)}
                className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden cursor-pointer"
              >
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: i <= index ? '100%' : '0%',
                    background:
                      i === index
                        ? 'linear-gradient(90deg, #9BE7FF, #C8A9FF, #FFB6D5)'
                        : '#F5F4F2',
                  }}
                />
              </button>
            ))}
          </div>

          {/* Author Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-[2px] rounded-full iridescent-ring">
                <img
                  src={story.avatar}
                  alt={story.name}
                  className="w-9 h-9 rounded-full object-cover border border-[#111318]"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#F5F4F2]">{story.name}</span>
                  <span className="text-xs text-[#F5F4F2]/65">{story.timeAgo}</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#9BE7FF]">
                  <MapPin className="w-3 h-3" />
                  <span>{story.location}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close story"
              className="w-9 h-9 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Left / Right tap navigation */}
        {index > 0 && (
          <button
            type="button"
            onClick={() => setIndex((i) => i - 1)}
            aria-label="Previous story"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full vybe-glass items-center justify-center text-[#F5F4F2] hover:bg-white/20 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {index < stories.length - 1 && (
          <button
            type="button"
            onClick={() => setIndex((i) => i + 1)}
            aria-label="Next story"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full vybe-glass items-center justify-center text-[#F5F4F2] hover:bg-white/20 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Bottom caption & reply */}
        <div className="absolute bottom-0 inset-x-0 z-10 p-4 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full vybe-glass text-xs text-[#F5F4F2]/90">
            <Sparkles className="w-3.5 h-3.5 text-[#F8F0A0]" />
            <span>{story.handle}</span>
          </div>
          <p className="text-sm text-[#F5F4F2] leading-snug">{story.caption}</p>

          {sentToast && (
            <div className="text-xs text-[#9BE7FF] font-medium">
              Sent to {story.name} in Vybechat
            </div>
          )}

          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={`Reply to ${story.name}...`}
              className="flex-1 h-11 px-4 rounded-full vybe-glass text-sm text-[#F5F4F2] placeholder:text-[#F5F4F2]/55 focus:outline-none focus:ring-1 focus:ring-[#9BE7FF]/60"
            />
            <button
              type="button"
              onClick={() => setLiked((v) => !v)}
              aria-label="Like story"
              className={`w-11 h-11 rounded-full vybe-glass flex items-center justify-center transition-transform active:scale-90 cursor-pointer ${
                liked ? 'text-[#FFB6D5]' : 'text-[#F5F4F2]'
              }`}
            >
              <Heart className={`w-5 h-5 ${liked ? 'fill-[#FFB6D5]' : ''}`} />
            </button>
            <button
              type="submit"
              aria-label="Send reply"
              className="w-11 h-11 rounded-full iridescent-pill-active flex items-center justify-center text-[#111318] cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
