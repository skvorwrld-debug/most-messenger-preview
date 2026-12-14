import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  LayoutGroup,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { QUICK_CONTACTS } from '../data/mockData';
import {
  AppModeConfig,
  CallTarget,
  ChatItem,
  NoteItem,
  QuickContact,
} from '../types';
import { Avatar } from './Avatar';
import {
  AtSignIcon,
  BellIcon,
  BellOffIcon,
  ChatBubbleIcon as MenuChatIcon,
  ImageIcon,
  NoteIcon as MenuNoteIcon,
  PinIcon,
  PlayIcon,
  PlusIcon,
  ReadDoubleCheckIcon,
  TactileActionButton,
  UnreadDotIcon,
  UsersIcon,
  VideoIcon as MenuVideoIcon,
} from './Icons';
import {
  ContextMenuPopover,
  ContextPoint,
  IOS_POPOVER_SPRING,
  ModeHeaderTrigger,
  useLongPress,
} from './MotionPrimitives';
import { NoteIcon, PresenceMarker, TypingIndicator, isInCall } from './Presence';

interface ChatListPaneProps {
  mode: AppModeConfig;
  modeModalOpen?: boolean;
  mobileDetailOpen?: boolean;
  chats: ChatItem[];
  notes: NoteItem[];
  activeFolder: string;
  onSelectFolder: (folder: string) => void;
  selectedChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onOpenAgent: () => void;
  onOpenModeModal: () => void;
  onOpenNewChat: () => void;
  onOpenNewGroup: () => void;
  onStartTelemostCall: () => void;
  onStartCallWith: (target: CallTarget) => void;
  onPingAfterCall?: (chatId: string, personName: string) => void;
  pingedChatIds?: Record<string, boolean>;
  onOpenNoteById: (noteId: string) => void;
  isAgentActive: boolean;
  agentHasUnread?: boolean;
  onTogglePin?: (chatId: string) => void;
  onToggleUnread?: (chatId: string) => void;
  onToggleMute?: (chatId: string) => void;
  onAddNoteForChat?: (chatId: string) => void;
}

const AVATAR_SIZE = 54;
const AVATAR_ROW_HEIGHT = 80;
const SHEET_TRAVEL = 84;
const SCRAPBOOK_START = 0.15;
const DRAG_THRESHOLD = 6;
const PEOPLE_SCROLL_THRESHOLD = 24;
const PEOPLE_REVEAL_THRESHOLD = 16;
const WHEEL_PULL_IDLE = 140;
const PEOPLE_COLLAPSE_SPRING = { stiffness: 420, damping: 32 };
const AVATAR_NAV_MORPH_SPRING = { type: 'spring' as const, stiffness: 430, damping: 33 };
const COLLAGE_SHEET_SPRING = { stiffness: 300, damping: 31 };
const FOLDER_UNDERLINE_SPRING = { stiffness: 520, damping: 36, mass: 0.6 };
const FOLDER_UNDERLINE_WIDTH = 32;
const LEFT_HERO = 1;
const SCRAPBOOK_AVATARS = [
  [0.847, 26, 44],
  [0.206, 66, 94],
  [0.466, 119, 52],
  [0.285, 127, 46],
  [0.786, 99, 96],
] as const;
const SCRAPBOOK_REVEALS = {
  folder: [0, 0.76],
  mascot: [0.08, 0.85],
  speech: [0.16, 0.93],
  eyes: [0.24, 1],
} as const;

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const revealProgress = (progress: number) => clamp((progress - SCRAPBOOK_START) / (1 - SCRAPBOOK_START));
const pullProgress = (start: number, distance: number) => clamp(start + distance / SHEET_TRAVEL);
const snapCollage = (progress: number) => Number(progress >= 0.5);

const scrapbookPosition = (x: number, y: number, endX: number, endY: number) => ({
  '--scrap-x': `${x}px`,
  '--scrap-y': `${y}px`,
  '--scrap-travel-x': `${endX - x}px`,
  '--scrap-travel-y': `${endY - y}px`,
});

interface ScrapbookButtonProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'onClick'> {
  reduceMotion: boolean;
  onActivate?: () => void;
}

const ScrapbookButton: React.FC<ScrapbookButtonProps> = ({ reduceMotion, onActivate, ...props }) => (
  <button
    {...props}
    type="button"
    onClick={(event) => {
      if (!reduceMotion) {
        event.currentTarget.animate([
          { transform: 'scale(0.82)', easing: 'ease-out' },
          { transform: 'scale(1.12)', offset: 0.49, easing: 'ease-in-out' },
          { transform: 'scale(1)' },
        ], 320);
      }
      onActivate?.();
    }}
  />
);

const BUNNY_FACE = `M19 31 C13 26 8 15 11 8 C14 2 20 5 25 11 C29 16 31 22 32 27
  C34 20 36 13 40 8 C45 3 51 4 52 10 C54 17 51 26 47 31
  C55 34 60 41 59 49 C58 58 47 62 32 62 C17 62 6 57 5 49 C4 41 9 34 19 31Z`;

const BunnySticker = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 64 67">
    <path d={BUNNY_FACE} className="people-sticker-cutout" />
    <path d={BUNNY_FACE} className="people-sticker-ink" fill="#FFD9E8" />
    <path d="M22 27 C17 22 13 13 16 11 C19 9 24 17 27 25Z" fill="#F28BB4" />
    <path d="M37 26 C39 19 43 10 47 11 C51 12 47 22 43 28Z" fill="#F28BB4" />
    <path d="M8 46 C9 38 18 34 27 35 C32 36 34 36 39 35 C49 34 56 40 56 47
      C56 55 46 59 32 59 C18 59 8 54 8 46Z" fill="#FFF2DE" />
    <path d="M13 38 C16 35 20 34 23 34" fill="none" stroke="#FFF8F7" strokeWidth="2.5" strokeLinecap="round" />
    <ellipse cx="15" cy="49" rx="5" ry="3" fill="#F294B5" />
    <ellipse cx="49" cy="49" rx="5" ry="3" fill="#F294B5" />
    <ellipse cx="22" cy="43" rx="3.1" ry="4" fill="#111318" />
    <ellipse cx="42" cy="43" rx="3.1" ry="4" fill="#111318" />
    <circle cx="21.2" cy="41.6" r="1.1" fill="#FFFFFF" />
    <circle cx="41.2" cy="41.6" r="1.1" fill="#FFFFFF" />
    <path d="M29 47 Q30 45 32 46 Q34 45 35 47 Q34 49 32 50 Q30 49 29 47Z" fill="#EB789B" />
    <path d="M32 50 C31 53 28 54 26 51.5 M32 50 C33 53 36 54 38 51.5"
      fill="none" stroke="#111318" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const EYE_WHITES = [
  'M16 4 C23 3 29 11 30 22 C31 33 26 41 19 42 C11 43 5 36 4 25 C3 14 8 5 16 4Z',
  'M35 8 C43 8 48 16 47 27 C46 37 40 43 33 42 C25 41 21 33 22 23 C23 14 28 8 35 8Z',
] as const;

const PeekingEyesSticker = () => {
  const eyeGlossId = useId();

  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 49 46">
      <defs>
        <linearGradient id={eyeGlossId} x1="20%" y1="10%" x2="85%" y2="95%">
          <stop offset="48%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor="#DDF9FF" />
          <stop offset="100%" stopColor="#DECFF8" />
        </linearGradient>
      </defs>
      {EYE_WHITES.map(eye => <path key={eye} d={eye} className="people-sticker-cutout" />)}
      {EYE_WHITES.map(eye => <path key={eye} d={eye} className="people-sticker-ink" fill={`url(#${eyeGlossId})`} />)}
      <path d="M9 29 C10 35 14 38 18 38 M27 31 C28 36 32 38 36 38"
        fill="none" stroke="#BADEF1" strokeWidth="1.4" strokeLinecap="round" />
      <g className="people-eyes-pupils">
        <ellipse cx="14" cy="23" rx="5.1" ry="7.2" fill="#111318" />
        <ellipse cx="31" cy="25" rx="5.3" ry="7.3" fill="#111318" />
        <circle cx="12.5" cy="20.2" r="2" fill="#FFFFFF" />
        <circle cx="29.5" cy="22.2" r="2" fill="#FFFFFF" />
        <circle cx="15.8" cy="26" r="1" fill="#C5BEF6" />
        <circle cx="33" cy="28" r="1" fill="#B8EAF4" />
      </g>
    </svg>
  );
};

interface ChatRowButtonProps {
  chat: ChatItem;
  isSelected: boolean;
  linkedCount: number;
  onSelect: (chatId: string) => void;
  onContext: (chat: ChatItem, point: ContextPoint) => void;
}

const ChatRowButton: React.FC<ChatRowButtonProps> = ({
  chat,
  isSelected,
  linkedCount,
  onSelect,
  onContext,
}) => {
  const { pressing, handlers } = useLongPress((pt) => onContext(chat, pt));

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.975 }}
      className={`chat-row ${isSelected ? 'selected' : ''} ${pressing ? 'is-pressing' : ''}`}
      onClick={() => onSelect(chat.id)}
      {...handlers}
    >
      {isSelected && <span className="chat-row-selected-pill" />}

      <span className="chat-row-avatar" style={{ zIndex: 1 }}>
        <Avatar spec={chat.avatar} size={58} alt={chat.name} />
        <PresenceMarker presence={chat.presence} isOpenRoom={Boolean(chat.isGroup)} />
      </span>

      <div className="chat-row-body" style={{ position: 'relative', zIndex: 1 }}>
        <div className="chat-row-top">
          <span className="chat-row-title">
            <span className="chat-row-name">{chat.name}</span>
            {chat.muted && (
              <span className="chat-muted-icon" title="Уведомления выключены" aria-label="Уведомления выключены">
                <BellOffIcon size={14} />
              </span>
            )}
          </span>
          <span className="chat-row-meta">
            {chat.pinned && (
              <span className="chat-pin-icon" title="Закреплено">
                <PinIcon size={16} />
              </span>
            )}
            {chat.read && (
              <span className="chat-read-icon">
                <ReadDoubleCheckIcon size={16} />
              </span>
            )}
            <span>{chat.time}</span>
          </span>
        </div>

        <div className="chat-row-bottom">
          <div className={`chat-row-preview ${chat.isTyping ? 'chat-row-typing' : ''}`}>
            {chat.isTyping ? (
              <TypingIndicator />
            ) : (
              <>
                {chat.callStatus && isInCall(chat.presence) && (
                  <span
                    className={`chat-row-callpill ${
                      chat.isGroup ? 'open-room' : 'busy'
                    }`}
                  >
                    {chat.isGroup ? 'в комнате' : 'занят · в звонке'}
                  </span>
                )}
                {chat.lastSender && <span className="chat-row-sender">{chat.lastSender}</span>}
                {chat.lastMessage}
              </>
            )}
          </div>

          <div className="chat-row-badges">
            {linkedCount > 0 && (
              <span className="chat-row-notes" title={`Заметки и саммари: ${linkedCount}`}>
                <NoteIcon size={16} />
                {linkedCount}
              </span>
            )}
            {chat.hasMention && (
              <span className="mention-badge" title="Вас упомянули">
                <AtSignIcon size={16} />
              </span>
            )}
            {chat.unreadCount && chat.unreadCount > 0 ? (
              <motion.span
                key={chat.unreadCount}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={IOS_POPOVER_SPRING}
                className="unread-pill"
              >
                {chat.unreadCount}
              </motion.span>
            ) : null}
          </div>
        </div>
      </div>
    </motion.button>
  );
};

export const ChatListPane: React.FC<ChatListPaneProps> = ({
  mode,
  modeModalOpen = false,
  mobileDetailOpen = false,
  chats,
  notes,
  activeFolder,
  onSelectFolder,
  selectedChatId,
  onSelectChat,
  onOpenAgent,
  onOpenModeModal,
  onOpenNewChat,
  onOpenNewGroup,
  onStartTelemostCall,
  onStartCallWith,
  onPingAfterCall,
  pingedChatIds = {},
  isAgentActive,
  agentHasUnread,
  onTogglePin,
  onToggleUnread,
  onToggleMute,
  onAddNoteForChat,
}) => {
  const [scrolled, setScrolled] = useState(false);

  // The same contacts move from the row into the compact scrapbook.
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [stageW, setStageW] = useState(393);
  const [ctxChat, setCtxChat] = useState<{ chat: ChatItem; point: ContextPoint } | null>(null);
  const [plusMenuAnchor, setPlusMenuAnchor] = useState<ContextPoint | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const underlineTarget = useRef<{ x: number; scale: number } | null>(null);
  const progressRef = useRef(0);
  progressRef.current = progress;
  const reduceMotion = Boolean(useReducedMotion());
  const underlineX = useSpring(0, FOLDER_UNDERLINE_SPRING);
  const underlineScale = useSpring(1, FOLDER_UNDERLINE_SPRING);
  const scrapbookProgress = useMotionValue(0);
  const reveal = useTransform(scrapbookProgress, revealProgress);
  const avatarSpring = useSpring(reveal, { stiffness: 340, damping: 27 });
  const folderSpring = useSpring(reveal, { stiffness: 300, damping: 23 });
  const stickerSpring = useSpring(reveal, { stiffness: 380, damping: 18 });
  const listScroll = useMotionValue(0);
  const compact = scrolled && progress === 0;
  const compactSpring = useSpring(0, PEOPLE_COLLAPSE_SPRING);
  const collageSheetSpring = useSpring(0, COLLAGE_SHEET_SPRING);
  const collapseOffset = useTransform(compactSpring, (amount) => `${-clamp(amount) * AVATAR_ROW_HEIGHT}px`);
  const sheetOffset = useTransform([compactSpring, collageSheetSpring], ([collapsed, pulled]: number[]) =>
    `${clamp(pulled) * SHEET_TRAVEL - clamp(collapsed) * AVATAR_ROW_HEIGHT}px`,
  );
  const gazeX = useTransform(() => 2.4 * Math.sin(stickerSpring.get() * 2.6 + listScroll.get() / 34));
  const gazeY = useTransform(() => 1.8 * Math.sin(stickerSpring.get() * 2.1 + listScroll.get() / 45));

  useLayoutEffect(() => {
    if (reduceMotion) compactSpring.jump(Number(compact));
    else compactSpring.set(Number(compact));
  }, [compact, compactSpring, reduceMotion]);

  useLayoutEffect(() => {
    scrapbookProgress.set(progress);
    // Keep the sheet edge and the collage stage aligned while dragging and settling.
    if (reduceMotion || dragging) collageSheetSpring.jump(progress);
    else collageSheetSpring.set(progress);
  }, [collageSheetSpring, dragging, progress, reduceMotion, scrapbookProgress]);

  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;

    const positionUnderline = () => {
      const tab = tabs.querySelector<HTMLButtonElement>('[aria-selected="true"]');
      if (!tab) return;

      const x = tab.offsetLeft;
      const scale = tab.offsetWidth / FOLDER_UNDERLINE_WIDTH;
      const previous = underlineTarget.current;
      underlineTarget.current = { x, scale };
      if (reduceMotion || !previous) {
        underlineX.jump(x);
        underlineScale.jump(scale);
      } else {
        if (x !== previous.x) underlineX.set(x);
        if (scale !== previous.scale) underlineScale.set(scale);
      }
    };

    positionUnderline();
    const observer = new ResizeObserver(positionUnderline);
    observer.observe(tabs);
    tabs.querySelectorAll('button').forEach((tab) => observer.observe(tab));
    return () => observer.disconnect();
  }, [activeFolder, mode.folders, reduceMotion, underlineX, underlineScale]);

  const expanded = progress > 0.5;
  const contacts = QUICK_CONTACTS.filter((qc) => qc.mode === mode.id);
  const modeChats = chats.filter((chat) => chat.mode === mode.id);
  const photoChat = modeChats.find(
    (chat) => contacts.some((contact) => contact.chatId === chat.id) &&
      chat.messages.some((message) => message.photos?.length),
  );
  const folderPhotos = photoChat?.messages.find((message) => message.photos?.length)?.photos?.slice(0, 4);
  const unreadByFolder = new Map<string, number>();
  const totalUnread = modeChats.reduce((total, chat) => {
    const unread = chat.unreadCount ?? 0;
    unreadByFolder.set(chat.folder, (unreadByFolder.get(chat.folder) ?? 0) + unread);
    return total + unread;
  }, 0);

  const filteredChats = modeChats.filter((chat) => activeFolder === 'Все' || chat.folder === activeFolder);

  const measure = useCallback(() => {
    const width = stageRef.current?.clientWidth;
    if (width) setStageW(width);
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [measure]);

  const onListScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = Math.max(0, event.currentTarget.scrollTop);
    const previousTop = listScroll.get();
    setScrolled((wasScrolled) => scrollTop > (wasScrolled ? PEOPLE_REVEAL_THRESHOLD : PEOPLE_SCROLL_THRESHOLD));
    if (scrollTop > PEOPLE_SCROLL_THRESHOLD && scrollTop > previousTop && !dragging && progressRef.current > 0) {
      setProgress(0);
    }
    listScroll.set(scrollTop);
  };

  const collapse = () => setProgress(0);

  const drag = useRef<{
    startY: number;
    startX: number;
    startP: number;
    active: boolean;
    pointerId: number;
  } | null>(null);
  const suppressClick = useRef(false);

  useLayoutEffect(() => {
    drag.current = null;
    setDragging(false);
    setProgress(0);
    setScrolled(false);
    listRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    listScroll.set(0);
  }, [activeFolder, mode.id, listScroll]);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    if (e.currentTarget === tabsRef.current && (listRef.current?.scrollTop ?? 0) > 0) return;
    drag.current = {
      startY: e.clientY,
      startX: e.clientX,
      startP: progressRef.current,
      active: false,
      pointerId: e.pointerId,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dy = e.clientY - d.startY;
    const dx = e.clientX - d.startX;
    if (!d.active) {
      if (Math.abs(dy) < DRAG_THRESHOLD || Math.abs(dy) < Math.abs(dx)) {
        if (Math.abs(dx) > DRAG_THRESHOLD) drag.current = null;
        return;
      }
      d.active = true;
      setDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    setProgress(pullProgress(d.startP, dy));
  };

  const endDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    drag.current = null;
    if (!d.active) return;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(d.pointerId)) {
      e.currentTarget.releasePointerCapture(d.pointerId);
    }
    if (e.type !== 'pointerup') {
      setProgress(snapCollage(d.startP));
      return;
    }
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 0);
    setProgress(snapCollage(pullProgress(d.startP, e.clientY - d.startY)));
  };

  const dragHandlers = {
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onLostPointerCapture: endDrag,
    onClickCapture: (e: React.MouseEvent) => {
      if (suppressClick.current) {
        e.stopPropagation();
        e.preventDefault();
      }
    },
  };

  useEffect(() => {
    const list = listRef.current;
    const sheet = sheetRef.current;
    if (!list || !sheet) return;
    let touch: {
      id: number;
      x: number;
      y: number;
      startProgress: number;
      distance: number;
      active: boolean;
    } | null = null;
    let wheelDistance = 0;
    let wheelTimer: number | undefined;

    const clearWheelPull = () => {
      window.clearTimeout(wheelTimer);
      wheelDistance = 0;
    };
    const finishTouch = (cancelled: boolean) => {
      const current = touch;
      touch = null;
      if (!current?.active) return;
      setDragging(false);
      const distance = cancelled ? 0 : current.distance;
      setProgress(snapCollage(pullProgress(current.startProgress, distance)));
    };
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) {
        finishTouch(true);
        return;
      }
      const startProgress = wheelDistance > 0 ? 0 : progressRef.current;
      if (wheelDistance > 0) setProgress(0);
      clearWheelPull();
      const finger = event.touches[0];
      touch = { id: finger.identifier, x: finger.clientX, y: finger.clientY, startProgress, distance: 0, active: false };
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!touch || event.touches.length !== 1) return;
      const finger = event.touches[0];
      if (finger.identifier !== touch.id) return;
      const opened = snapCollage(touch.startProgress) === 1;
      if (!touch.active && !opened && list.scrollTop > 0) {
        touch.x = finger.clientX;
        touch.y = finger.clientY;
        return;
      }
      const distance = finger.clientY - touch.y;
      if (!touch.active) {
        const vertical = Math.abs(distance) > Math.abs(finger.clientX - touch.x);
        const pullsSheet = opened ? distance < -DRAG_THRESHOLD : distance > DRAG_THRESHOLD;
        if (!event.cancelable || !vertical || !pullsSheet) return;
        touch.active = true;
        setDragging(true);
      }
      event.preventDefault();
      touch.distance = distance;
      setProgress(pullProgress(touch.startProgress, distance));
    };
    const onTouchEnd = (event: TouchEvent) => finishTouch(event.type === 'touchcancel');

    const onWheel = (event: WheelEvent) => {
      const { deltaMode, deltaX, deltaY } = event;
      if (touch?.active || drag.current?.active || Math.abs(deltaX) >= Math.abs(deltaY)) return;
      if (deltaY > 0) {
        if (wheelDistance > 0) {
          clearWheelPull();
          setProgress(0);
        } else if (progressRef.current >= 0.5) {
          event.preventDefault();
          setProgress(0);
        }
        return;
      }
      if (list.scrollTop > 0 || (progressRef.current > 0 && wheelDistance === 0)) return;
      event.preventDefault();
      const unit = deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : deltaMode === WheelEvent.DOM_DELTA_PAGE ? list.clientHeight
        : 1;
      wheelDistance -= deltaY * unit;
      setProgress(pullProgress(0, wheelDistance));
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        if (!drag.current?.active) setProgress(snapCollage(pullProgress(0, wheelDistance)));
        clearWheelPull();
      }, WHEEL_PULL_IDLE);
    };

    list.addEventListener('touchstart', onTouchStart, { passive: true });
    list.addEventListener('touchmove', onTouchMove, { passive: false });
    list.addEventListener('touchend', onTouchEnd);
    list.addEventListener('touchcancel', onTouchEnd);
    sheet.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      clearWheelPull();
      list.removeEventListener('touchstart', onTouchStart);
      list.removeEventListener('touchmove', onTouchMove);
      list.removeEventListener('touchend', onTouchEnd);
      list.removeEventListener('touchcancel', onTouchEnd);
      sheet.removeEventListener('wheel', onWheel);
    };
  }, [activeFolder, mode.id]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && collapse();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const unfolded = revealProgress(progress);
  const stageStyle = {
    '--people-compact-height': `${AVATAR_ROW_HEIGHT}px`,
    '--people-collapse-offset': collapseOffset,
    '--people-sheet-offset': sheetOffset,
    '--scrap-idle': 1 - unfolded,
  } as React.ComponentProps<typeof motion.div>['style'];
  const collageWidth = Math.min(stageW, 430);
  const collageInset = (stageW - collageWidth) / 2;
  const stageX = (fraction: number) => collageInset + fraction * collageWidth;
  const folderY = 45;
  const rowY = AVATAR_ROW_HEIGHT / 2;
  const rowSpacing = Math.min(72, (collageWidth - AVATAR_SIZE - 4) / Math.max(1, contacts.length - 1));
  const scrapbookSlots = contacts.length === 4 ? SCRAPBOOK_AVATARS.filter((_, index) => index !== 3) : SCRAPBOOK_AVATARS;
  const avatarSlots = scrapbookSlots.map(([x, y, diameter], index) => ({
    x: stageW / 2 + (index - (contacts.length - 1) / 2) * rowSpacing,
    endX: clamp(stageX(x), diameter / 2 + 3, stageW - diameter / 2 - 3),
    endY: y,
    endDiameter: diameter,
  }));
  const leftHero = avatarSlots[LEFT_HERO];
  const rightHero = avatarSlots[avatarSlots.length - 1];
  const avatarMorphTransition = reduceMotion ? { duration: 0 } : AVATAR_NAV_MORPH_SPRING;
  const useSharedLayout = progress === 0 && !dragging;

  const handleActivateContact = (contact: QuickContact) => {
    if (contact.isAgent) onOpenAgent();
    else if (contact.isOpenRoom)
      onStartCallWith({ chatId: contact.chatId, name: contact.name, avatar: contact.avatar });
    else onSelectChat(contact.chatId);
  };

  const contactHasUnread = (contact: QuickContact) => {
    if (contact.isAgent) return Boolean(agentHasUnread);
    if (contact.badge && /^\+\d+$/.test(contact.badge)) return true;
    const linked = modeChats.find((chat) => chat.id === contact.chatId);
    return Boolean(linked?.unreadCount && linked.unreadCount > 0);
  };

  const zoneMotion = {
    '--scrap-avatars': reduceMotion ? reveal : avatarSpring,
    '--scrap-folder': reduceMotion ? reveal : folderSpring,
    '--scrap-stickers': reduceMotion ? reveal : stickerSpring,
    '--scrap-gaze-x': reduceMotion ? 0 : gazeX,
    '--scrap-gaze-y': reduceMotion ? 0 : gazeY,
  };

  const revealPiece = ([start, end]: readonly [number, number], position: ReturnType<typeof scrapbookPosition>) => ({
    inert: unfolded <= start,
    style: {
      ...position,
      '--scrap-reveal-start': start,
      '--scrap-reveal-end': end,
    } as React.CSSProperties,
  });

  return (
    <LayoutGroup id={`chatlist-avatars-${mode.id}`}>
      <div className={`screen-column-root chats-screen ${expanded ? 'people-expanded' : ''}`}>
        <div className="chatlist-top">
          <div className="chatlist-header">
            <ModeHeaderTrigger label={mode.label} open={modeModalOpen} showDot={false} onClick={onOpenModeModal} />

            <div className="navbar-avatars-slot" aria-label={compact ? `Быстрые контакты · ${mode.label}` : undefined}>
              {compact && (
                <div className="navbar-avatars-row">
                  {contacts.map((contact) => {
                    const hasUnread = contactHasUnread(contact);
                    return (
                      <motion.button
                        key={contact.id}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        className="navbar-avatar-btn"
                        onClick={() => handleActivateContact(contact)}
                        aria-label={`${contact.name} · ${contact.statusText}${contact.isAgent && hasUnread ? ' · Новое сообщение' : ''}`}
                        title={`${contact.name} · ${contact.statusText}`}
                      >
                        <motion.span
                          layoutId={`chat-avatar-${mode.id}-${contact.id}`}
                          transition={avatarMorphTransition}
                          style={{ borderRadius: 9999 }}
                          className="navbar-avatar-ring"
                        >
                          <Avatar spec={{ ...contact.avatar, shape: 'circle' }} size={30} />
                        </motion.span>
                        {hasUnread && (
                          <motion.span
                            className="navbar-avatar-unread-dot"
                            initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { delay: 0.08, type: 'spring', stiffness: 520, damping: 28 }
                            }
                            aria-hidden="true"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            <TactileActionButton
              icon={PlusIcon}
              className="chatlist-create"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setPlusMenuAnchor({ x: rect.left + rect.width / 2, y: rect.bottom + 6 });
              }}
              title="Создать или позвонить"
              aria-label="Новое действие"
              aria-expanded={Boolean(plusMenuAnchor)}
            />
          </div>
        </div>

        <motion.div className={`people-stage ${dragging ? 'is-dragging' : ''}`} ref={stageRef} style={stageStyle}>
          <motion.section
            className="people-zone"
            style={zoneMotion as React.ComponentProps<typeof motion.section>['style']}
            aria-label={`Люди · ${mode.label}`}
            inert={compact}
            {...dragHandlers}
          >
            {photoChat && folderPhotos && (
              <ScrapbookButton
                key={photoChat.id}
                className="scrapbook-button scrapbook-reveal people-photo-folder"
                {...revealPiece(SCRAPBOOK_REVEALS.folder, scrapbookPosition(stageX(0.505), folderY + 28, stageX(0.505), folderY))}
                reduceMotion={reduceMotion}
                aria-label={`Открыть чат «${photoChat.name}» с фотографиями`}
                onActivate={() => onSelectChat(photoChat.id)}
              >
                <span className="people-folder-back" />
                {folderPhotos.map((src, index) => (
                  <img
                    key={`${src}-${index}`}
                    src={src}
                    alt=""
                    draggable={false}
                    style={{ '--fan-index': index - 1.5 } as React.CSSProperties}
                  />
                ))}
                <span className="people-photo-folder-front">
                  <span className="people-folder-icon"><ImageIcon size={20} /></span>
                </span>
              </ScrapbookButton>
            )}

            {!compact && contacts.map((contact, index) => {
              const slot = avatarSlots[index];
              const inCall = isInCall(contact.presence);

              return (
                <ScrapbookButton
                  key={contact.id}
                  className="scrapbook-button people-chip-fixed"
                  data-anchor={contact.isAgent ? 'agent' : slot === leftHero ? 'left-hero' : undefined}
                  style={{
                    ...scrapbookPosition(slot.x, rowY, slot.endX, slot.endY),
                    '--scrap-diameter': `${AVATAR_SIZE}px`,
                    '--scrap-grow': `${slot.endDiameter - AVATAR_SIZE}px`,
                    '--scrap-float-delay': `${-index * 0.77}s`,
                  } as React.CSSProperties}
                  reduceMotion={reduceMotion}
                  onActivate={() => handleActivateContact(contact)}
                  aria-label={`${contact.name} · ${contact.statusText}${contact.isAgent && agentHasUnread ? ' · Новое сообщение' : ''}`}
                  title={`${contact.name} · ${contact.statusText}`}
                >
                  <span className="people-avatar-float">
                    <motion.span
                      layoutId={useSharedLayout ? `chat-avatar-${mode.id}-${contact.id}` : undefined}
                      transition={avatarMorphTransition}
                      style={{ borderRadius: 9999 }}
                      className="people-avatar-ring"
                    >
                      <Avatar spec={{ ...contact.avatar, shape: 'circle' }} size={slot.endDiameter} />
                    </motion.span>
                    {contact.badge && (
                      <span className={contact.isOpenRoom ? 'people-badge people-call-reveal scrapbook-reveal' : 'people-badge'}>
                        {contact.badge}
                      </span>
                    )}
                    {contact.isAgent && agentHasUnread && <span className="navbar-avatar-unread-dot" aria-hidden="true" />}
                    {inCall && (
                      <span className="people-video-dot people-call-reveal scrapbook-reveal" aria-hidden="true">
                        {contact.isOpenRoom ? <MenuVideoIcon size={13} /> : <PlayIcon size={13} />}
                      </span>
                    )}
                  </span>
                </ScrapbookButton>
              );
            })}

          <ScrapbookButton
            className="scrapbook-button scrapbook-reveal people-art-sticker people-mascot-sticker"
            {...revealPiece(SCRAPBOOK_REVEALS.mascot, scrapbookPosition(
              Math.max(38, leftHero.x - 20), rowY + 18,
              Math.max(40, leftHero.endX - 30), leftHero.endY + 37,
            ))}
            reduceMotion={reduceMotion}
            aria-label="Розовый зайчик"
          >
            <BunnySticker />
          </ScrapbookButton>

          <ScrapbookButton
            className="scrapbook-button scrapbook-reveal people-art-sticker people-eyes-sticker"
            {...revealPiece(SCRAPBOOK_REVEALS.eyes, scrapbookPosition(
              Math.min(stageW - 30, rightHero.x + 16), rowY + 17,
              Math.min(stageW - 36, rightHero.endX + 35), rightHero.endY + 28,
            ))}
            reduceMotion={reduceMotion}
            aria-label="Подглядывающие глазки"
          >
            <PeekingEyesSticker />
          </ScrapbookButton>

          <ScrapbookButton
            className="scrapbook-button scrapbook-reveal people-art-sticker people-speech-sticker"
            {...revealPiece(SCRAPBOOK_REVEALS.speech, scrapbookPosition(
              rightHero.x - 22, rowY - 12,
              rightHero.endX - 27, rightHero.endY - 38,
            ))}
            reduceMotion={reduceMotion}
          >
            Смотрю
          </ScrapbookButton>
        </motion.section>

        <div
          className="chatlist-sheet"
          ref={sheetRef}
          onClickCapture={(e) => {
            if (expanded && !suppressClick.current) {
              e.stopPropagation();
              e.preventDefault();
              collapse();
            }
          }}
        >
          <div className="folder-tabs" ref={tabsRef} role="tablist" {...dragHandlers}>
            {mode.folders.map((folder) => {
              const isActive = activeFolder === folder;
              const unread = folder === 'Все' ? totalUnread : unreadByFolder.get(folder) ?? 0;
              return (
                <motion.button
                  key={folder}
                  type="button"
                  role="tab"
                  whileTap={{ scale: 0.94 }}
                  aria-selected={isActive}
                  className={`folder-tab ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectFolder(folder)}
                >
                  <span>{folder}</span>
                  {!isActive && unread > 0 && (
                    <span className="folder-tab-badge" aria-label={`Непрочитанных сообщений: ${unread}`}>
                      {unread}
                    </span>
                  )}
                </motion.button>
              );
            })}
            <motion.span
              aria-hidden="true"
              className="folder-tab-underline"
              style={{ width: FOLDER_UNDERLINE_WIDTH, x: underlineX, scaleX: underlineScale }}
            />
          </div>

          <div className="chatlist-scroll" ref={listRef} onScroll={onListScroll}>
            <div key={activeFolder} className="chatlist-folder-content">
              {filteredChats.length === 0 ? (
                <div
                  style={{
                    padding: '40px 20px',
                    textAlign: 'center',
                    color: 'var(--ink-secondary)',
                    fontSize: 14,
                  }}
                >
                  Ничего не найдено в папке «{activeFolder}»
                </div>
              ) : (
                filteredChats.map((chat) => {
                  const isSelected =
                    Boolean(mobileDetailOpen) && !isAgentActive && selectedChatId === chat.id;
                  const linkedCount = notes.filter((n) => n.chatId === chat.id).length;
                  return (
                    <ChatRowButton
                      key={chat.id}
                      chat={chat}
                      isSelected={isSelected}
                      linkedCount={linkedCount}
                      onSelect={onSelectChat}
                      onContext={(c, point) => setCtxChat({ chat: c, point })}
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Long-press Chat Row Context Menu */}
      <ContextMenuPopover
        open={Boolean(ctxChat)}
        anchor={ctxChat?.point ?? null}
        title={ctxChat?.chat.name}
        actions={
          ctxChat
            ? [
                {
                  id: 'open',
                  label: 'Открыть чат',
                  icon: <MenuChatIcon size={17} />,
                  onSelect: () => onSelectChat(ctxChat.chat.id),
                },
                isInCall(ctxChat.chat.presence) && !ctxChat.chat.isGroup
                  ? {
                      id: 'ping',
                      label: pingedChatIds[ctxChat.chat.id]
                        ? 'Маякнули после звонка'
                        : 'Маякнуть после звонка',
                      hint: 'Занят · в звонке',
                      icon: <BellIcon size={17} />,
                      onSelect: () => onPingAfterCall?.(ctxChat.chat.id, ctxChat.chat.name),
                    }
                  : {
                      id: 'call',
                      label:
                        ctxChat.chat.isGroup && isInCall(ctxChat.chat.presence)
                          ? 'Войти в комнату'
                          : 'Позвонить в Телемосте',
                      icon: <MenuVideoIcon size={17} />,
                      onSelect: () =>
                        onStartCallWith({
                          chatId: ctxChat.chat.id,
                          name: ctxChat.chat.name,
                          avatar: ctxChat.chat.avatar,
                        }),
                    },
                ...(onTogglePin
                  ? [
                      {
                        id: 'pin',
                        label: ctxChat.chat.pinned ? 'Открепить диалог' : 'Закрепить диалог',
                        icon: <PinIcon size={17} />,
                        onSelect: () => onTogglePin(ctxChat.chat.id),
                      },
                    ]
                  : []),
                ...(onToggleUnread
                  ? [
                      {
                        id: 'unread',
                        label:
                          ctxChat.chat.unreadCount && ctxChat.chat.unreadCount > 0
                            ? 'Отметить прочитанным'
                            : 'Отметить непрочитанным',
                        icon: <UnreadDotIcon size={17} />,
                        onSelect: () => onToggleUnread(ctxChat.chat.id),
                      },
                    ]
                  : []),
                ...(onAddNoteForChat
                  ? [
                      {
                        id: 'note',
                        label: 'Прикрепить заметку',
                        icon: <MenuNoteIcon size={17} />,
                        onSelect: () => onAddNoteForChat(ctxChat.chat.id),
                      },
                    ]
                  : []),
                ...(onToggleMute
                  ? [
                      {
                        id: 'mute',
                        label: ctxChat.chat.muted ? 'Включить звук' : 'Без звука',
                        icon: ctxChat.chat.muted ? <BellIcon size={17} /> : <BellOffIcon size={17} />,
                        onSelect: () => onToggleMute(ctxChat.chat.id),
                      },
                    ]
                  : []),
              ]
            : []
        }
        onClose={() => setCtxChat(null)}
      />

      {/* Compact "+" Header Action Menu */}
      <ContextMenuPopover
        open={Boolean(plusMenuAnchor)}
        anchor={plusMenuAnchor}
        actions={[
          {
            id: 'new-chat',
            label: 'Новый чат',
            icon: <MenuChatIcon size={17} />,
            onSelect: onOpenNewChat,
          },
          {
            id: 'new-group',
            label: 'Создать группу',
            icon: <UsersIcon size={17} />,
            onSelect: onOpenNewGroup,
          },
          {
            id: 'telemost-call',
            label: 'Быстрый звонок в Телемосте',
            icon: <MenuVideoIcon size={17} />,
            onSelect: onStartTelemostCall,
          },
        ]}
        onClose={() => setPlusMenuAnchor(null)}
      />
      </div>
    </LayoutGroup>
  );
};
