import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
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
  PlusIcon,
  ReadDoubleCheckIcon,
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
const PULSE_INTERVAL = 3500;
const PULSE_SWIPE_THRESHOLD = 24;
const PEOPLE_COLLAPSE_SPRING = { stiffness: 420, damping: 32 };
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

const MascotSticker = () => (
  <svg aria-hidden="true" viewBox="0 0 74 77" fill="none">
    <path
      d="M22 30C16 26 9 15 13 9c5-7 15 1 19 13 1-12 6-20 12-17 7 3 4 16 1 23 11 2 17 9 18 18 1 7-2 12-7 16 3 5-1 10-7 10-4 0-7-2-9-5-7 2-13 0-18-3-7 5-13 1-12-5l3-6c-6-4-7-11-3-15 3-3 6-2 8 0l4-8Z"
      fill="#F8A9CE" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round"
    />
    <path d="M24 24c-4-4-9-12-6-13 3-1 7 6 9 12m12-1c0-6 2-13 5-12 3 1 0 9-2 13" fill="#ED79A8" />
    <path d="M25 35c3-4 9-6 16-5 11 1 17 8 16 16-1 8-8 12-18 12-11 0-18-5-18-12 0-4 1-8 4-11Z" fill="#FFDAE9" />
    <path d="M35 41v3m14-3v3m-12 6c2 2 5 2 7-1" stroke="#352437" strokeWidth="2.1" strokeLinecap="round" />
    <ellipse cx="29" cy="48" rx="3.1" ry="1.8" fill="#ED79A8" />
    <ellipse cx="51" cy="48" rx="3.1" ry="1.8" fill="#ED79A8" />
    <path d="m12 50 5-1m33 15c2-3 4-4 6-4" stroke="#DE75A4" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M64 14c.8 3.2 2.8 5 6 5.7-3.1.9-5 2.8-5.8 6-.8-3.2-2.7-5-6-5.7 3.2-.9 5-2.9 5.8-6Z" fill="#FFE600" stroke="white" strokeWidth="2.5" />
  </svg>
);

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

interface TelemostPulseProps {
  contacts: QuickContact[];
  reduceMotion: boolean;
  onExpand: () => void;
}

const formatUnreadPulse = (count: number) => {
  const mod100 = count % 100;
  const mod10 = count % 10;
  return mod10 === 1 && mod100 !== 11 ? `${count} новое` : `${count} новых`;
};

const getPulseShortName = (contact: QuickContact) => {
  if (contact.isAgent) return 'Мост';
  const parts = contact.name.split(/[\s·]+/).filter(Boolean);
  if (contact.isOpenRoom && parts.length > 1 && parts[0].length > 10) {
    return parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
  }
  return parts[0] ?? contact.name;
};

const getPulseSlide = (contact: QuickContact): {
  label: string;
  isCall: boolean;
  ariaStatus: string;
} => {
  if (contact.isAgent) {
    return {
      label: 'Мост · Сводка дня',
      isCall: false,
      ariaStatus: 'Сводка дня',
    };
  }
  const shortName = getPulseShortName(contact);
  if (isInCall(contact.presence)) {
    return {
      label: `${shortName} · В звонке`,
      isCall: true,
      ariaStatus: contact.statusText || 'В звонке',
    };
  }
  const unreadMatch = /^\+(\d+)$/.exec(contact.badge ?? '');
  if (unreadMatch) {
    const unreadText = formatUnreadPulse(Number(unreadMatch[1]));
    return {
      label: `${shortName} · ${unreadText}`,
      isCall: false,
      ariaStatus: `${unreadText} сообщений`,
    };
  }
  return {
    label: `${shortName} · В сети`,
    isCall: false,
    ariaStatus: 'В сети',
  };
};

const TelemostPulse: React.FC<TelemostPulseProps> = ({ contacts, reduceMotion, onExpand }) => {
  const [index, setIndex] = useState(0);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const didDrag = useRef(false);
  const primaryContacts = [
    ...contacts.filter((contact) => !contact.isAgent && isInCall(contact.presence)),
    ...contacts.filter((contact) => !contact.isAgent && !isInCall(contact.presence) && /^\+\d+$/.test(contact.badge ?? '')),
    ...contacts.filter((contact) => contact.isAgent),
  ];
  const activeContacts = primaryContacts.length > 0
    ? primaryContacts
    : contacts.filter((contact) => contact.presence === 'online');
  const count = activeContacts.length;
  const contact = count > 0 ? activeContacts[index % count] : undefined;
  const remaining = contacts.length - 1;

  useEffect(() => {
    if (count < 2) return;
    const timer = window.setTimeout(() => setIndex((previous) => (previous + 1) % count), PULSE_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [count, index]);

  if (!contact) return null;

  const slide = getPulseSlide(contact);
  const duration = reduceMotion ? 0 : 0.2;

  return (
    <button
      type="button"
      className="chatlist-telemost-pulse"
      aria-label={`Показать контакты. ${contact.name}: ${slide.ariaStatus}. Ещё ${remaining} в ряду.`}
      onClick={(event) => {
        if (event.detail === 0 || !didDrag.current) onExpand();
      }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const step = event.key === 'ArrowLeft' ? -1 : 1;
        setIndex((previous) => (previous + step + count) % count);
      }}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        didDrag.current = false;
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={(event) => {
        const start = pointer.current;
        if (!start || start.id !== event.pointerId) return;
        pointer.current = null;
        const dx = Math.abs(event.clientX - start.x);
        const dy = Math.abs(event.clientY - start.y);
        didDrag.current = Math.max(dx, dy) >= PULSE_SWIPE_THRESHOLD;
        if (dx >= PULSE_SWIPE_THRESHOLD && dx > dy) {
          setIndex((previous) => (previous + 1) % count);
        }
      }}
      onLostPointerCapture={(event) => {
        if (pointer.current?.id === event.pointerId) pointer.current = null;
      }}
    >
      <span className="chatlist-telemost-pulse-window" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.span
            key={contact.id}
            className="chatlist-telemost-pulse-slot"
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            exit={{ y: '-100%', opacity: 0 }}
            transition={{ duration, ease: [0.2, 0.65, 0.35, 1] }}
          >
            <Avatar spec={{ ...contact.avatar, shape: 'circle' }} size={22} />
            {slide.isCall ? (
              <span className="chatlist-telemost-pulse-bars"><span /><span /><span /></span>
            ) : (
              <span className="chatlist-telemost-pulse-dot" />
            )}
            <span className="chatlist-telemost-pulse-label">{slide.label}</span>
          </motion.span>
        </AnimatePresence>
      </span>
      {remaining > 0 && <span className="chatlist-telemost-pulse-count" aria-hidden="true">+{remaining}</span>}
    </button>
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
  const peopleOpacity = useTransform(compactSpring, [0, 1], [1, 0]);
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
  const zoneMotion = {
    opacity: peopleOpacity,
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
    <div className={`screen-column-root chats-screen ${expanded ? 'people-expanded' : ''}`}>
      <div className="chatlist-top">
        <div className="chatlist-header">
          <ModeHeaderTrigger label={mode.label} open={modeModalOpen} showDot={false} onClick={onOpenModeModal} />

          <div className="chatlist-header-pulse" inert={!compact}>
            <AnimatePresence initial={false}>
              {compact && (
                <motion.div
                  key={mode.id}
                  initial={{ y: 5, scale: 0.9, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  exit={{ y: -3, scale: 0.9, opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', ...PEOPLE_COLLAPSE_SPRING }}
                >
                  <TelemostPulse
                    contacts={contacts}
                    reduceMotion={reduceMotion}
                    onExpand={() => listRef.current?.scrollTo({ top: 0, behavior: reduceMotion ? 'instant' : 'smooth' })}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn green"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPlusMenuAnchor({ x: rect.left + rect.width / 2, y: rect.bottom + 6 });
            }}
            title="Создать или позвонить"
            aria-label="Новое действие"
          >
            <PlusIcon size={20} />
          </motion.button>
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

          {contacts.map((contact, index) => {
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
                onActivate={() => {
                  if (contact.isAgent) onOpenAgent();
                  else if (contact.isOpenRoom)
                    onStartCallWith({ chatId: contact.chatId, name: contact.name, avatar: contact.avatar });
                  else onSelectChat(contact.chatId);
                }}
                aria-label={`${contact.name} · ${contact.statusText}`}
                title={`${contact.name} · ${contact.statusText}`}
              >
                <span className="people-avatar-float">
                  <span className="people-avatar-ring">
                    <Avatar spec={{ ...contact.avatar, shape: 'circle' }} size={slot.endDiameter} />
                  </span>
                  {contact.badge && (
                    <span className={contact.isOpenRoom ? 'people-badge people-call-reveal scrapbook-reveal' : 'people-badge'}>
                      {contact.badge}
                    </span>
                  )}
                  {inCall && (
                    <span className="people-video-dot people-call-reveal scrapbook-reveal" aria-hidden="true">
                      {contact.isOpenRoom ? <MenuVideoIcon size={13} /> : <span className="people-play-icon" />}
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
              Math.max(50, leftHero.endX - 30), leftHero.endY + 37,
            ))}
            reduceMotion={reduceMotion}
            aria-label="Розовый зайчик"
          >
            <MascotSticker />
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
            <svg aria-hidden="true" viewBox="0 0 57 53" fill="none">
              <ellipse cx="22" cy="24" rx="13" ry="19" transform="rotate(-16 22 24)" fill="#FFF8EC" stroke="white" strokeWidth="3" />
              <ellipse cx="40" cy="28" rx="12.5" ry="19" transform="rotate(13 40 28)" fill="#FFF8EC" stroke="white" strokeWidth="3" />
              <ellipse cx="22" cy="24" rx="11.5" ry="17.5" transform="rotate(-16 22 24)" stroke="#745346" strokeWidth="1.3" />
              <ellipse cx="40" cy="28" rx="11" ry="17.5" transform="rotate(13 40 28)" fill="#FFF8EC" stroke="#745346" strokeWidth="1.3" />
              <g className="people-eyes-pupils">
                <ellipse cx="20" cy="27" rx="5.6" ry="6.8" fill="#573725" />
                <ellipse cx="37" cy="30" rx="5.6" ry="6.8" fill="#573725" />
                <circle cx="18.2" cy="24.8" r="1.7" fill="white" />
                <circle cx="35.2" cy="27.8" r="1.7" fill="white" />
              </g>
            </svg>
          </ScrapbookButton>

          <ScrapbookButton
            className="scrapbook-button scrapbook-reveal people-art-sticker people-speech-sticker"
            {...revealPiece(SCRAPBOOK_REVEALS.speech, scrapbookPosition(
              rightHero.x - 22, rowY - 12,
              rightHero.endX - 27, rightHero.endY - 38,
            ))}
            reduceMotion={reduceMotion}
            aria-label="Смотрю"
          >
            <svg aria-hidden="true" viewBox="0 0 108 48" fill="none">
              <path
                d="M22 4h64a18 18 0 0 1 11 32l1 7c.2 1.4-1.3 2.4-2.5 1.7L86 40H22a18 18 0 1 1 0-36Z"
                fill="#FFE600" stroke="white" strokeWidth="3" strokeLinejoin="round"
              />
            </svg>
            <span aria-hidden="true">Смотрю</span>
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
  );
};
