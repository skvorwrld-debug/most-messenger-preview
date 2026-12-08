import React from 'react';
import { LayoutGroup, motion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { BottomTab } from '../types';
import { TabChatsIcon, TabFeedIcon } from './Icons';
import { IOS_LAYOUT_SPRING, IOS_POPOVER_SPRING } from './MotionPrimitives';

interface BottomDockProps {
  bottomTab: BottomTab;
  onSelectBottomTab: (tab: BottomTab) => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  bottomTab,
  onSelectBottomTab,
}) => {
  const isFeed = bottomTab === 'feed';
  const isChats = bottomTab === 'chats';
  const isProfile = bottomTab === 'profile';

  return (
    <div className="bottom-dock-wrap">
      <LayoutGroup id="persistent-bottom-dock">
        <nav className="bottom-dock" aria-label="Основная навигация">
          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            className={`dock-tab ${isFeed ? 'active' : ''}`}
            onClick={() => onSelectBottomTab('feed')}
          >
            {isFeed && (
              <motion.span
                layoutId="bottom-dock-active-pill"
                className="dock-active-pill"
                transition={IOS_LAYOUT_SPRING}
              />
            )}
            <motion.span
              className="dock-tab-content"
              animate={{ y: isFeed ? -1 : 0, scale: isFeed ? 1.03 : 1 }}
              transition={IOS_POPOVER_SPRING}
            >
              <span className="dock-icon-slot">
                <TabFeedIcon size={22} />
              </span>
              <span>Лента</span>
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            className={`dock-tab ${isChats ? 'active' : ''}`}
            onClick={() => onSelectBottomTab('chats')}
          >
            {isChats && (
              <motion.span
                layoutId="bottom-dock-active-pill"
                className="dock-active-pill"
                transition={IOS_LAYOUT_SPRING}
              />
            )}
            <motion.span
              className="dock-tab-content"
              animate={{ y: isChats ? -1 : 0, scale: isChats ? 1.03 : 1 }}
              transition={IOS_POPOVER_SPRING}
            >
              <span className="dock-icon-slot">
                <TabChatsIcon size={22} />
              </span>
              <span>Чаты</span>
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.93 }}
            className={`dock-tab ${isProfile ? 'active' : ''}`}
            onClick={() => onSelectBottomTab('profile')}
          >
            {isProfile && (
              <motion.span
                layoutId="bottom-dock-active-pill"
                className="dock-active-pill"
                transition={IOS_LAYOUT_SPRING}
              />
            )}
            <motion.span
              className="dock-tab-content"
              animate={{ y: isProfile ? -1 : 0, scale: isProfile ? 1.03 : 1 }}
              transition={IOS_POPOVER_SPRING}
            >
              <span className="dock-icon-slot">
                <span className="dock-avatar">
                  <img
                    src={ASSETS.profileAvatar}
                    alt="Профиль"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: 'top',
                    }}
                  />
                </span>
              </span>
              <span>Профиль</span>
            </motion.span>
          </motion.button>
        </nav>
      </LayoutGroup>
    </div>
  );
};
