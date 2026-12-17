import React from 'react';
import { Camera, Home, MessageSquare, Play, User } from 'lucide-react';
import { NavTab } from '../data/vybeData';

interface BottomDockProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadChats?: number;
}

/**
 * Floating frosted iridescent glass bottom navigation dock matching Vybechat V4.
 */
export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  onSelectTab,
  unreadChats = 3,
}) => {
  const items: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'reels', label: 'Reels', icon: Play },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      aria-label="Primary Navigation"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(92vw,420px)]"
    >
      <div className="vybe-glass-dock iridescent-border-frame rounded-[28px] px-4 py-2.5 flex items-center justify-between">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
              className="group relative flex flex-col items-center justify-center w-12 h-11 rounded-2xl transition-all duration-200 cursor-pointer focus:outline-none"
            >
              {isActive ? (
                <div
                  className="w-10 h-10 rounded-[14px] flex items-center justify-center shadow-lg transition-transform duration-200 scale-105 border border-white/40"
                  style={{
                    background:
                      'linear-gradient(145deg, rgba(200,169,255,0.92) 0%, rgba(155,231,255,0.72) 52%, rgba(255,182,213,0.92) 100%)',
                    boxShadow:
                      '0 0 20px rgba(200, 169, 255, 0.55), inset 0 1px 2px rgba(255,255,255,0.85)',
                  }}
                >
                  {item.id === 'home' ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#F5F4F2" aria-hidden="true">
                      <path d="M11.47 3.84a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.06l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 0 0 1.061 1.06l8.69-8.69Z" />
                      <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
                    </svg>
                  ) : (
                    <Icon className="w-5 h-5 text-[#F5F4F2] stroke-[2.2]" />
                  )}
                </div>
              ) : (
                <div className="relative flex items-center justify-center w-10 h-10 rounded-xl text-[#F5F4F2]/75 group-hover:text-[#F5F4F2] group-hover:bg-white/[0.06] transition-colors">
                  <Icon className="w-[21px] h-[21px] stroke-[1.75]" />
                  {item.id === 'chat' && unreadChats > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-gradient-to-tr from-[#9BE7FF] to-[#FFB6D5] ring-2 ring-[#111318]" />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
