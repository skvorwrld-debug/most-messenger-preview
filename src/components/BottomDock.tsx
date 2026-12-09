import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BottomTab } from '../types';
import { TabChatsIcon, TabFeedIcon, UserIcon } from './Icons';

interface BottomDockProps {
  bottomTab: BottomTab;
  onSelectBottomTab: (tab: BottomTab) => void;
}

const tabs = [
  { id: 'feed', label: 'Лента', Icon: TabFeedIcon },
  { id: 'chats', label: 'Чаты', Icon: TabChatsIcon },
  { id: 'profile', label: 'Профиль', Icon: UserIcon },
] as const;

export const BottomDock: React.FC<BottomDockProps> = ({ bottomTab, onSelectBottomTab }) => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="bottom-dock-wrap">
      <nav className="bottom-dock" aria-label="Основная навигация">
        {tabs.map(({ id, label, Icon }) => (
          <motion.button
            key={id}
            type="button"
            whileTap={reducedMotion ? undefined : { scale: 0.9 }}
            className="dock-tab"
            aria-current={bottomTab === id ? 'page' : undefined}
            onClick={() => onSelectBottomTab(id)}
          >
            <Icon size={24} strokeWidth={bottomTab === id ? 2.6 : 2.2} />
            <span>{label}</span>
          </motion.button>
        ))}
      </nav>
    </div>
  );
};
