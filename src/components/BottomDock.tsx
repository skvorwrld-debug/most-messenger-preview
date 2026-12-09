import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { BottomTab } from '../types';
import { TabChatsIcon, TabFeedIcon, UserIcon } from './Icons';

interface BottomDockProps {
  bottomTab: BottomTab;
  unreadCount: number;
  onSelectBottomTab: (tab: BottomTab) => void;
}

const tabs = [
  { id: 'feed', label: 'Лента', Icon: TabFeedIcon },
  { id: 'chats', label: 'Чаты', Icon: TabChatsIcon },
  { id: 'profile', label: 'Профиль', Icon: UserIcon },
] as const;

const dockSpring = { type: 'spring', stiffness: 380, damping: 28, mass: 0.75 } as const;
const iconSpring = { type: 'spring', stiffness: 420, damping: 26 } as const;

function wavePath(width: number, cx: number) {
  const radius = Math.min(56, width / (tabs.length * 2) - 4);
  const shoulder = radius * 0.55;

  return `M 0 24.5 H ${cx - radius}
    C ${cx - shoulder} 24.5 ${cx - shoulder} 1.5 ${cx} 1.5
    C ${cx + shoulder} 1.5 ${cx + shoulder} 24.5 ${cx + radius} 24.5
    H ${width}`;
}

export const BottomDock: React.FC<BottomDockProps> = ({ bottomTab, unreadCount, onSelectBottomTab }) => {
  const reducedMotion = useReducedMotion();
  const dockRef = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);
  const activeCenter = (tabs.findIndex(({ id }) => id === bottomTab) + 0.5) / tabs.length;
  const center = useSpring(activeCenter, dockSpring);
  const edge = useTransform(() => wavePath(width, center.get() * width));

  useLayoutEffect(() => {
    const dock = dockRef.current;
    if (!dock) return;

    setWidth(dock.clientWidth);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(dock);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) {
      center.jump(activeCenter);
    } else {
      center.set(activeCenter);
    }
  }, [activeCenter, center, reducedMotion]);

  const iconTransition = reducedMotion ? { duration: 0 } : iconSpring;

  return (
    <nav ref={dockRef} className="bottom-dock" aria-label="Основная навигация">
      <svg className="dock-wave" aria-hidden="true" focusable="false">
        {width > 0 && (
          <>
            <motion.path d={edge} className="dock-wave-fill" />
            <motion.path d={edge} className="dock-wave-stroke" />
          </>
        )}
      </svg>
      {tabs.map(({ id, label, Icon }) => {
        const active = bottomTab === id;
        const showUnread = id === 'chats' && unreadCount > 0;

        return (
          <button
            key={id}
            type="button"
            className="dock-tab"
            aria-current={active ? 'page' : undefined}
            aria-label={showUnread ? `${label}, непрочитанных сообщений: ${unreadCount}` : undefined}
            onClick={() => onSelectBottomTab(id)}
          >
            <motion.span
              className="dock-icon"
              aria-hidden="true"
              initial={false}
              animate={{ y: active ? -8 : 16 }}
              transition={iconTransition}
            >
              <motion.span
                className="dock-icon-glyph"
                initial={false}
                animate={{ scale: active ? 1.32 : 1, rotate: active && !reducedMotion ? [-6, 3, 0] : 0 }}
                transition={{ scale: iconTransition, rotate: { duration: reducedMotion ? 0 : 0.34, ease: 'easeOut' } }}
              >
                <Icon size={24} strokeWidth={active ? 2.6 : 2.2} />
              </motion.span>
              {showUnread && (
                <motion.span
                  className="dock-unread-badge"
                  initial={false}
                  animate={{ x: active ? 4 : 0, y: active ? -4 : 0 }}
                  transition={iconTransition}
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </motion.span>
              )}
            </motion.span>
            <motion.span
              className="dock-label"
              initial={false}
              animate={{ y: active ? -18 : 4 }}
              transition={iconTransition}
            >
              {label}
            </motion.span>
          </button>
        );
      })}
    </nav>
  );
};
