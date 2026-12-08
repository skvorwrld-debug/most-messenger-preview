import React from 'react';
import { PresenceState } from '../types';
import {
  BellIcon,
  CalendarIcon as UnifiedCalendarIcon,
  ChatBubbleIcon as UnifiedChatBubbleIcon,
  LinkIcon,
  NoteIcon as UnifiedNoteIcon,
  SparkIcon as UnifiedSparkIcon,
  VideoIcon as UnifiedVideoIcon,
} from './Icons';

/** Unified inline icons (`strokeWidth={1.75}`, round caps/joins) inheriting `currentColor`. */
export const VideoIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <UnifiedVideoIcon size={size} />
);

export const ChatBubbleIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <UnifiedChatBubbleIcon size={size} />
);

export const BellWaveIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <BellIcon size={size} />
);

export const CalendarIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <UnifiedCalendarIcon size={size} />
);

export const LinkCopyIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <LinkIcon size={size} />
);

export const NoteIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <UnifiedNoteIcon size={size} />
);

export const SparkIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <UnifiedSparkIcon size={size} />
);

export const isInCall = (p?: PresenceState) =>
  p === 'in-call' || p === 'away' || p === 'background';

export const PRESENCE_LABEL: Record<PresenceState, string> = {
  online: 'В сети',
  offline: 'Не в сети',
  'in-call': 'Занят · в звонке',
  away: 'Занят · в звонке',
  background: 'Занят · в звонке',
};

/**
 * Live animated typing indicator:
 * 3 smoothly bouncing green dots + shimmering «печатает...» label.
 */
export const TypingIndicator: React.FC<{ label?: string; compact?: boolean }> = ({
  label = 'печатает...',
  compact = false,
}) => (
  <span className={`live-typing ${compact ? 'compact' : ''}`} aria-label="Печатает сообщение">
    <span className="live-typing-dots" aria-hidden="true">
      <span className="live-typing-dot" />
      <span className="live-typing-dot" />
      <span className="live-typing-dot" />
    </span>
    <span className="live-typing-shimmer">{label}</span>
  </span>
);

/**
 * Small marker on the avatar. No gradient rings — only a neutral dot / chip.
 * Open rooms get green camera chip; busy 1:1 calls get warm busy chip; online gets green dot.
 */
export const PresenceMarker: React.FC<{
  presence?: PresenceState;
  size?: 'sm' | 'md';
  isOpenRoom?: boolean;
}> = ({ presence, size = 'sm', isOpenRoom = false }) => {
  if (!presence || presence === 'offline') return null;
  if (presence === 'online') {
    return <span className={`presence-marker dot ${size}`} aria-label="В сети" />;
  }
  return (
    <span
      className={`presence-marker call ${isOpenRoom ? 'open-room' : 'busy'} ${presence} ${size}`}
      aria-label={isOpenRoom ? 'Открытая комната' : PRESENCE_LABEL[presence]}
    >
      <UnifiedVideoIcon size={size === 'md' ? 12 : 11} />
    </span>
  );
};
