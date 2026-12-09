import React, { useId } from 'react';
import { useAnimate } from 'framer-motion';
import { BottomTab } from '../types';

interface BottomDockProps {
  bottomTab: BottomTab;
  unreadCount: number;
  onSelectBottomTab: (tab: BottomTab) => void;
}

interface DockTab {
  id: BottomTab;
  label: string;
  shape: string;
  back?: string;
  detail?: string;
}

const tabs: DockTab[] = [
  {
    id: 'feed',
    label: 'Лента',
    shape: 'M9 3.5h8.5A2.5 2.5 0 0 1 20 6v10.5a2.5 2.5 0 0 1-2.5 2.5H9a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 9 3.5Z',
    back: 'M3 8v10.5A3.5 3.5 0 0 0 6.5 22H15',
    detail: 'M10 9h6.5M10 13.5h4.5',
  },
  {
    id: 'chats',
    label: 'Чаты',
    shape: 'M11 4h6a4 4 0 0 1 4 4v4.5a4 4 0 0 1-4 4h-.5v3l-4-3H11a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4Z',
    back: 'M3.8 8.5a3.5 3.5 0 0 0-1.3 2.7v5.3A3.5 3.5 0 0 0 6 20h4',
    detail: 'M10.5 10.25h.1M14 10.25h.1M17.5 10.25h.1',
  },
  {
    id: 'profile',
    label: 'Профиль',
    shape: 'M12 3.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 14c4.2 0 7.5 2.15 7.5 5.25a1.25 1.25 0 0 1-1.25 1.25H5.75a1.25 1.25 0 0 1-1.25-1.25C4.5 16.15 7.8 14 12 14Z',
  },
];

const iconSpring = { type: 'spring', stiffness: 520, damping: 24 } as const;

interface DockButtonProps {
  tab: DockTab;
  active: boolean;
  unreadCount: number;
  onSelect: BottomDockProps['onSelectBottomTab'];
}

function DockButton({ tab, active, unreadCount, onSelect }: DockButtonProps) {
  const { id, label, shape, back, detail } = tab;
  const clipId = useId();
  const [icon, animate] = useAnimate<HTMLSpanElement>();
  const showUnread = id === 'chats' && unreadCount > 0;

  function handleClick() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion && icon.current) {
      animate([
        [icon.current, { scale: [null, 0.84] }, { duration: 0.07, ease: 'easeOut' }],
        [icon.current, { scale: [0.84, 1.1] }, { duration: 0.11, ease: 'easeOut' }],
        [icon.current, { scale: [1.1, 1] }, iconSpring],
      ]);
    }
    onSelect(id);
  }

  return (
    <button
      type="button"
      className="dock-tab"
      aria-current={active ? 'page' : undefined}
      aria-label={showUnread ? `${label}, непрочитанных сообщений: ${unreadCount}` : label}
      onClick={handleClick}
    >
      <span ref={icon} className="dock-icon" aria-hidden="true">
        <svg
          width="26"
          height="26"
          viewBox="-1 -1 26 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          <defs>
            <clipPath id={clipId}>
              <rect className="dock-icon-reveal" x="-1" y="-1" width="26" height="26" />
            </clipPath>
          </defs>
          {back && <path d={back} />}
          <path d={shape} />
          {detail && <path d={detail} />}
          <g className="dock-icon-fill" clipPath={`url(#${clipId})`}>
            {back && <path d={back} />}
            <path d={shape} fill="currentColor" />
            {detail && <path d={detail} className="dock-icon-detail" />}
          </g>
        </svg>
        {showUnread && (
          <span className="dock-unread-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </span>
    </button>
  );
}

export const BottomDock: React.FC<BottomDockProps> = ({ bottomTab, unreadCount, onSelectBottomTab }) => (
  <nav className="bottom-dock" aria-label="Основная навигация">
    {tabs.map((tab) => (
      <DockButton
        key={tab.id}
        tab={tab}
        active={bottomTab === tab.id}
        unreadCount={unreadCount}
        onSelect={onSelectBottomTab}
      />
    ))}
  </nav>
);
