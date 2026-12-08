import { AvatarSpec } from '../types';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, PanInfo, motion, useDragControls } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { AgentSection, ChatItem, ChatMessage, NoteItem } from '../types';
import { Avatar } from './Avatar';
import { Carousel } from './Carousel';
import { WeddingAutopilotCard } from './WeddingAutopilotCard';
import {
  BellIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  FolderIcon,
  ImageIcon,
  MenuIcon,
  MoreHorizontalIcon,
  NoteIcon as MenuNoteIcon,
  PaperclipIcon,
  ReadDoubleCheckIcon,
  ReplyIcon,
  SearchIcon,
  SendIcon,
  SparkIcon as MenuSparkIcon,
  StarIcon,
  VideoIcon as MenuVideoIcon,
} from './Icons';
import {
  ContextMenuPopover,
  ContextPoint,
  IOS_LAYOUT_SPRING,
  IOS_POPOVER_SPRING,
  IOS_SHEET_SPRING,
  useLongPress,
  usePhonePortal,
} from './MotionPrimitives';
import {
  BellWaveIcon,
  CalendarIcon,
  LinkCopyIcon,
  NoteIcon,
  PresenceMarker,
  SparkIcon,
  TypingIndicator,
  VideoIcon,
  isInCall,
} from './Presence';

interface ChatViewProps {
  isAgent: boolean;
  modeLabel?: string;
  chat?: ChatItem;
  messages: ChatMessage[];
  isAgentThinking?: boolean;
  isPinged?: boolean;
  onPingAfterCall?: () => void;
  agentSection: AgentSection;
  onSelectAgentSection: (section: AgentSection) => void;
  onOpenAgentMenu: () => void;
  onBack: () => void;
  onSendMessage: (text: string, replyTo?: { sender: string; text: string }) => void;
  onReactMessage?: (messageId: string, emoji: string) => void;
  onToggleImportantMessage?: (messageId: string) => void;
  onSaveMessageNote?: (msg: ChatMessage) => void;
  onSelectMeetingSlot: (messageId: string, slot: string) => void;
  onCancelMeetingOffer: (messageId: string) => void;
  onOpenCustomDatePicker: (messageId: string) => void;
  onJoinAgentMeeting?: (msg: ChatMessage) => void;
  onAddAgentMeetingToCalendar?: (messageId: string) => void;
  onSaveSummaryToNotes?: (messageId: string) => void;
  onOpenNoteById: (noteId: string) => void;
  onStartCall: () => void;
  linkedNotes?: NoteItem[];
  onOpenNote?: (note: NoteItem) => void;
  onAddChatNote?: () => void;
  onNotify?: (msg: string) => void;
 weddingAutopilotSteps: number | null;
 onStartWeddingAutopilot: () => void;
 onNavigateToWeddingCalendar: () => void;
 onResetWeddingAutopilot?: () => void;
}

const AGENT_TABS: { id: AgentSection; label: string }[] = [
  { id: 'chat', label: 'Чат' },
  { id: 'plans', label: 'Планы' },
  { id: 'materials', label: 'Материалы' },
  { id: 'notes', label: 'Заметки' },
];

const MESSAGE_REACTIONS = ['❤️', '👍', '🔥', '😂', '✨', '👀'];

/** Detects trailing `@` or partial `@аг...` token right at the end of the input. */
const AGENT_HINT_REGEX = /(^|\s)@(?:[аa](?:[гg](?:[еe](?:[нn](?:[тt])?)?)?)?)?$/i;

/* Мягкий бейдж тега заметки: подложка rgba(color, 0.12) + darkened текст тега */
const hexRgb = (hex: string): string => {
  const m = hex.replace('#', '').match(/.{2}/g);
  return m ? m.map((h) => parseInt(h, 16)).join(', ') : '34, 37, 43';
};

const tagPillStyle = (tagColor: string): React.CSSProperties => {
  const rgb = hexRgb(tagColor);
  const dark = rgb.split(', ').map((n) => Math.round(Number(n) * 0.55)).join(', ');
  return {
    backgroundColor: `rgba(${rgb}, 0.12)`,
    color: `rgb(${dark})`,
  };
};

function renderTextWithMentions(text: string): React.ReactNode {
  if (!text) return null;
  const parts = text.split(/(@агент\b|@агент)/gi);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    part.toLowerCase() === '@агент' ? (
      <span key={idx} className="inline-agent-mention">
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}


const resolveSenderAvatar = (sender: string, isAgent?: boolean): AvatarSpec => {
  if (isAgent || sender.toLowerCase().includes('мост') || sender.toLowerCase().includes('агент')) {
    return { type: 'image', src: ASSETS.agentMost, shape: 'circle' };
  }
  const s = sender.trim().toLowerCase();
  if (s.startsWith('влад')) return { type: 'image', src: ASSETS.antonBelyaev, shape: 'circle' };
  if (s.startsWith('белл')) return { type: 'image', src: ASSETS.bella, shape: 'circle' };
  if (s.startsWith('наст')) return { type: 'image', src: ASSETS.nastya, shape: 'circle' };
  if (s.startsWith('антон')) return { type: 'image', src: ASSETS.antonPapilov, shape: 'circle' };
  if (s.startsWith('аня') || s.startsWith('анн')) return { type: 'image', src: ASSETS.anyaFilatova, shape: 'circle' };
  if (s.startsWith('арт')) return { type: 'image', src: ASSETS.artemPapilov, shape: 'circle' };
  if (s.startsWith('даш') || s.startsWith('дарь')) return { type: 'image', src: ASSETS.daria, shape: 'circle' };
  if (s.startsWith('саш') || s.startsWith('алекс')) return { type: 'image', src: ASSETS.alexandra, shape: 'circle' };
  if (s.startsWith('жен') || s.startsWith('евген')) return { type: 'image', src: ASSETS.evgenia, shape: 'circle' };
  if (s.startsWith('маш') || s.startsWith('мари')) return { type: 'image', src: ASSETS.drMashi, shape: 'circle' };

  const palette = [
    { bg: '#e3f5ea', color: '#0e8f44' },
    { bg: '#e6effd', color: '#2463eb' },
    { bg: '#f4e6fb', color: '#8a35b5' },
    { bg: '#fef0dc', color: '#c46b10' },
  ];
  const idx = Array.from(sender).reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % palette.length;
  return {
    type: 'monogram',
    shape: 'circle',
    letter: (sender.trim()[0] || '?').toUpperCase(),
    bg: palette[idx].bg,
    color: palette[idx].color,
  };
};

export interface PhotoViewerProps {
  photos: string[];
  initialIndex?: number;
  onClose: () => void;
}

export const PhotoViewer: React.FC<PhotoViewerProps> = ({ photos, initialIndex = 0, onClose }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1))
  );
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const photo = photos[index];
  const move = (offset: number) => {
    setIndex((current) => Math.min(photos.length - 1, Math.max(0, current + offset)));
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="photo-viewer"
      aria-label="Галерея фотографий"
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }}
    >
      <header className="photo-viewer-header">
        <span className="photo-viewer-counter" aria-live="polite">
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          className="photo-viewer-button"
          aria-label="Закрыть галерею"
          autoFocus
          onClick={() => dialogRef.current?.close()}
        >
          <CloseIcon size={20} />
        </button>
      </header>
      <div
        className="photo-viewer-stage"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(touch.clientY - start.y)) {
            move(dx < 0 ? 1 : -1);
          }
        }}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        {failedPhoto === photo ? (
          <p>Не удалось загрузить фотографию</p>
        ) : (
          <img
            key={photo}
            className="photo-viewer-image"
            src={photo}
            alt={`Фото ${index + 1} из ${photos.length}`}
            draggable={false}
            onError={() => setFailedPhoto(photo)}
          />
        )}
      </div>
      {photos.length > 1 && (
        <nav className="photo-viewer-nav" aria-label="Листание фотографий">
          <button type="button" className="photo-viewer-button" disabled={index === 0} onClick={() => move(-1)} aria-label="Предыдущая фотография">
            <ChevronLeftIcon size={22} />
          </button>
          <button type="button" className="photo-viewer-button" disabled={index === photos.length - 1} onClick={() => move(1)} aria-label="Следующая фотография">
            <ChevronRightIcon size={22} />
          </button>
        </nav>
      )}
    </dialog>
  );
};

interface MessageBubbleItemProps {
  msg: ChatMessage;
  showSenderName: boolean;
  showAvatarColumn?: boolean;
  showAvatar?: boolean;
  onOpenPhotos: (photos: string[], initialIndex?: number) => void;
  onContext: (msg: ChatMessage, point: ContextPoint) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onSelectMeetingSlot: (messageId: string, slot: string) => void;
  onCancelMeetingOffer: (messageId: string) => void;
  onOpenCustomDatePicker: (messageId: string) => void;
  onJoinAgentMeeting?: (msg: ChatMessage) => void;
  onAddAgentMeetingToCalendar?: (messageId: string) => void;
  onSaveSummaryToNotes?: (messageId: string) => void;
  onOpenNoteById: (noteId: string) => void;
  onNotify?: (msg: string) => void;
}

const MessageBubbleItem: React.FC<MessageBubbleItemProps> = ({
  msg,
  showSenderName,
  showAvatarColumn = false,
  showAvatar = false,
  onOpenPhotos,
  onContext,
  onReact,
  onSelectMeetingSlot,
  onCancelMeetingOffer,
  onOpenCustomDatePicker,
  onJoinAgentMeeting,
  onAddAgentMeetingToCalendar,
  onSaveSummaryToNotes,
  onOpenNoteById,
  onNotify,
}) => {
  const { pressing, handlers } = useLongPress((pt) => onContext(msg, pt));
  const reactionEntries = Object.entries(msg.reactions ?? {}).filter(([, count]) => count > 0);
  const hasRichAgentCard = Boolean(msg.telemostCard || msg.summaryCard || msg.contextCard);
  const photos = msg.photos ?? [];
  const hasMultiPhotos = photos.length > 1;
  const previewPhotos = photos.slice(0, 3);
  const hasGallery = photos.length > 0;
  const carouselItems = useMemo(
    () =>
      photos.slice(0, 5).map((src, index) => ({
        name: `${msg.id}-${index}`,
        src,
      })),
    [msg.id, photos],
  );
  const hiddenCarouselPhotos = Math.max(0, photos.length - carouselItems.length);
  const hiddenPhotos = Math.max(photos.length - previewPhotos.length, msg.extraPhotosCount ?? 0);
  const hasTags = Boolean(msg.repliesCount || msg.important);
  const showBubble = !hasGallery || Boolean(
    msg.text || msg.replyTo || hasRichAgentCard || msg.meetingOffer || msg.notePreview || hasTags,
  );

  const senderAvatarSpec = !msg.isMine && showAvatarColumn ? resolveSenderAvatar(msg.sender, msg.isAgent) : null;

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, scale: 0.92, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={IOS_POPOVER_SPRING}
      className={`msg-row-outer ${msg.isMine ? 'mine' : 'incoming'} ${showAvatarColumn && !msg.isMine ? 'has-avatar-col' : ''}`}
    >
      {!msg.isMine && showAvatarColumn && (
        <div className="msg-avatar-col">
          {showAvatar && senderAvatarSpec ? (
            <Avatar spec={senderAvatarSpec} size={32} alt={msg.sender} />
          ) : null}
        </div>
      )}
      <div className={`msg-wrap ${msg.isMine ? 'mine' : ''} ${hasRichAgentCard ? 'agent-wide' : ''} ${hasGallery ? 'has-gallery' : ''}`}>
      {showSenderName && (
        <div className="msg-sender-row">
          {msg.isAgent && (
            <img
              src={ASSETS.icons.agentLogo}
              alt=""
              style={{ width: 15, height: 15 }}
              className="svg-adapt"
            />
          )}
          <span className={`msg-sender-name ${msg.isAgent ? 'agent' : ''}`}>
            {msg.sender}
          </span>
          {msg.senderRole && <span className="msg-sender-role">{msg.senderRole}</span>}
        </div>
      )}

      {hasGallery && hasMultiPhotos ? (
        <div
          className="msg-photo-carousel"
          onContextMenu={handlers.onContextMenu}
        >
          <Carousel
            items={carouselItems}
            spread={108}
            ariaLabel={`Галерея, ${photos.length} фото`}
            onSelect={(index) => onOpenPhotos(photos, index)}
          />
          {hiddenCarouselPhotos > 0 && (
            <button
              type="button"
              className="msg-photo-carousel-more"
              onClick={() => onOpenPhotos(photos, carouselItems.length)}
              aria-label={`Показать все ${photos.length} фото`}
            >
              +{hiddenCarouselPhotos} фото
            </button>
          )}
          <span className="msg-photo-time">
            {msg.time}
            {msg.isMine && <ReadDoubleCheckIcon size={14} />}
          </span>
        </div>
      ) : hasGallery ? (
        <motion.button
          type="button"
          className="msg-photo-fan"
          data-preview-count={previewPhotos.length}
          aria-label={`Открыть галерею, ${photos.length} фото`}
          whileTap={{ scale: 0.975 }}
          onClick={() => onOpenPhotos(photos, 0)}
          {...handlers}
        >
          {previewPhotos.map((src, index) => (
            <img key={`${src}-${index}`} className="msg-photo-card" src={src} alt="" draggable={false} />
          ))}
          {hiddenPhotos > 0 && <span className="msg-photo-more">+{hiddenPhotos} photo</span>}
          <span className="msg-photo-time">
            {msg.time}
            {msg.isMine && <ReadDoubleCheckIcon size={14} />}
          </span>
        </motion.button>
      ) : null}

      {showBubble && <motion.div
        whileTap={{ scale: 0.985 }}
        className={`msg-bubble ${msg.isAgent ? 'agent-card' : ''} ${
          hasRichAgentCard ? 'rich-agent-bubble' : ''
        } ${pressing ? 'is-pressing' : ''}`}
        {...handlers}
      >
        {msg.replyTo && (
          <div className="msg-reply-box">
            <div className="msg-reply-sender">{msg.replyTo.sender}</div>
            <div className="msg-reply-text">{msg.replyTo.text}</div>
          </div>
        )}

        {msg.text && (
          <div style={{ whiteSpace: 'pre-line' }}>{renderTextWithMentions(msg.text)}</div>
        )}

        {/* 1. Interactive Telemost Meeting Created Card (@агент поставь встречу) */}
        {msg.telemostCard && (
          <div className="agent-rich-card telemost">
            <div className="agent-rich-head">
              <span className="agent-rich-icon green">
                <VideoIcon size={16} />
              </span>
              <span className="agent-rich-kicker">Встреча в Телемосте создана</span>
            </div>

            <div className="agent-telemost-title">{msg.telemostCard.title}</div>

            <div className="agent-telemost-meta">
              <div className="agent-telemost-slot">
                <CalendarIcon size={16} />
                <span>{msg.telemostCard.slotLabel}</span>
                <span className="agent-free-badge">Свободно</span>
              </div>

              <button
                type="button"
                className="agent-telemost-link"
                onClick={(e) => {
                  e.stopPropagation();
                  try {
                    navigator.clipboard?.writeText(`https://${msg.telemostCard!.link}`);
                  } catch {
                    /* ignore */
                  }
                  onNotify?.('Ссылка на встречу в Телемосте скопирована');
                }}
                title="Скопировать ссылку"
              >
                <LinkCopyIcon size={16} />
                <span>{msg.telemostCard.link}</span>
              </button>
            </div>

            <div className="agent-rich-actions">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                className="agent-rich-btn primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onJoinAgentMeeting?.(msg);
                }}
              >
                <VideoIcon size={16} />
                <span>Войти в звонок</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                className={`agent-rich-btn secondary ${
                  msg.telemostCard.addedToCalendar ? 'done' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddAgentMeetingToCalendar?.(msg.id);
                }}
              >
                {msg.telemostCard.addedToCalendar ? (
                  <CheckIcon size={16} />
                ) : (
                  <CalendarIcon size={16} />
                )}
                <span>
                  {msg.telemostCard.addedToCalendar ? 'В календаре' : 'В календарь'}
                </span>
              </motion.button>
            </div>
          </div>
        )}

        {/* 2. Interactive 3-Bullet Chat Summary Card (@агент подведи итог) */}
        {msg.summaryCard && (
          <div className="agent-rich-card summary">
            <div className="agent-rich-head">
              <span className="agent-rich-icon mint">
                <SparkIcon size={16} />
              </span>
              <span className="agent-rich-kicker">{msg.summaryCard.title}</span>
            </div>

            <ul className="agent-summary-bullets">
              {msg.summaryCard.bullets.map((b, idx) => (
                <li key={idx}>
                  <span className="agent-bullet-dot" aria-hidden="true" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="agent-rich-actions">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                className={`agent-rich-btn secondary full ${
                  msg.summaryCard.savedNoteId ? 'done' : ''
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (msg.summaryCard?.savedNoteId) {
                    onOpenNoteById(msg.summaryCard.savedNoteId);
                  } else {
                    onSaveSummaryToNotes?.(msg.id);
                  }
                }}
              >
                {msg.summaryCard.savedNoteId ? (
                  <CheckIcon size={16} />
                ) : (
                  <NoteIcon size={16} />
                )}
                <span>
                  {msg.summaryCard.savedNoteId
                    ? 'Сохранено в заметки · Открыть'
                    : 'Сохранить в заметки'}
                </span>
              </motion.button>
            </div>
          </div>
        )}

        {/* 3. Contextual @агент Answer Card */}
        {msg.contextCard && (
          <div className="agent-rich-card context">
            <div className="agent-context-badge">
              <SparkIcon size={16} />
              <span>{msg.contextCard.badge}</span>
            </div>
            <div className="agent-context-answer">{msg.contextCard.answer}</div>
          </div>
        )}

        {msg.meetingOffer && (
          <div className="agent-slots-grid">
            {msg.meetingOffer.cancelled ? (
              <span className="msg-tag-pill">Встреча отменена</span>
            ) : (
              <>
                {msg.meetingOffer.slots.map((slot) => {
                  const isPicked = msg.meetingOffer?.selectedSlot === slot;
                  return (
                    <motion.button
                      key={slot}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      className={`agent-slot-chip ${isPicked ? 'selected' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectMeetingSlot(msg.id, slot);
                      }}
                    >
                      {isPicked ? `✓ ${slot}` : slot}
                    </motion.button>
                  );
                })}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  className="agent-slot-chip action"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCustomDatePicker(msg.id);
                  }}
                >
                  Выбрать время
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  className="agent-slot-chip cancel"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCancelMeetingOffer(msg.id);
                  }}
                >
                  Отменить
                </motion.button>
              </>
            )}
          </div>
        )}

        {msg.notePreview && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="inline-note-card"
            onClick={(e) => {
              e.stopPropagation();
              onOpenNoteById(msg.notePreview!.noteId);
            }}
          >
            <div className="note-card-title" style={{ marginBottom: 6 }}>
              {msg.notePreview.title}
            </div>
            <div className="note-card-body" style={{ WebkitLineClamp: 4, marginBottom: 10 }}>
              {msg.notePreview.body}
            </div>
            <div className="note-card-footer">
              <span className="note-card-date">{msg.notePreview.date}</span>
              <span className="note-tag-pill" style={tagPillStyle(msg.notePreview.tagColor)}>
                {msg.notePreview.tag}
              </span>
            </div>
          </motion.button>
        )}


        {(!hasGallery || hasTags) && <div className="msg-footer">
          <div className="msg-tags">
            {msg.repliesCount && (
              <span className="msg-tag-pill">{msg.repliesCount} ответа</span>
            )}
            {msg.important && (
              <motion.span
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={IOS_POPOVER_SPRING}
                className="msg-tag-pill important"
              >
                <StarIcon size={13} />
                <span>Важное</span>
              </motion.span>
            )}
          </div>
          {!hasGallery && <span className="msg-time-read">
            <span>{msg.time}</span>
            {msg.isMine && (
              <span className="msg-read-check">
                <ReadDoubleCheckIcon size={16} />
              </span>
            )}
          </span>}
        </div>}
      </motion.div>}
        <AnimatePresence initial={false}>
          {reactionEntries.length > 0 && (
            <motion.div
              className="msg-reactions-row"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={IOS_POPOVER_SPRING}
            >
              {reactionEntries.map(([emoji, count]) => {
                const mine = msg.myReaction === emoji;
                return (
                  <motion.button
                    key={emoji}
                    type="button"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    whileTap={{ scale: 0.88 }}
                    transition={IOS_POPOVER_SPRING}
                    className={`msg-reaction-chip ${mine ? 'mine' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onReact?.(msg.id, emoji);
                    }}
                  >
                    <span>{emoji}</span>
                    <span>{count}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

interface ChatSettingsSheetProps {
  open: boolean;
  title: string;
  quickActions: {
    id: string;
    label: string;
    icon: React.ReactNode;
    onSelect: () => void;
  }[];
  onClose: () => void;
}

const ChatSettingsSheet: React.FC<ChatSettingsSheetProps> = ({
  open,
  title,
  quickActions,
  onClose,
}) => {
  const phonePortal = usePhonePortal();
  const dragControls = useDragControls();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 72 || info.velocity.y > 380) {
      onClose();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="chat-settings-sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Настройки чата"
            className="chat-settings-sheet"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '104%' }}
            transition={IOS_SHEET_SPRING}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.7 }}
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="ios-sheet-grabber-zone"
              style={{ padding: '9px 0 4px' }}
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="ios-sheet-grabber-pill" />
            </div>

            <div className="chat-settings-sheet-head">
              <div className="chat-settings-sheet-title-wrap">
                <h2 className="chat-settings-sheet-title">Настройки чата</h2>
                <span className="chat-settings-sheet-sub">
                  {title}
                </span>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                className="chat-settings-close-btn"
                onClick={onClose}
                aria-label="Закрыть настройки чата"
              >
                <CloseIcon size={16} />
              </motion.button>
            </div>

            <div className="chat-quick-actions-row">
              {quickActions.map((action) => (
                <motion.button
                  key={action.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  className="chat-quick-action-tile"
                  onClick={() => {
                    onClose();
                    action.onSelect();
                  }}
                >
                  {action.icon}
                  <span>{action.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    phonePortal ?? document.body
  );
};

export const ChatView: React.FC<ChatViewProps> = ({
  isAgent,
  modeLabel,
  chat,
  messages,
  isAgentThinking = false,
  isPinged = false,
  onPingAfterCall,
  agentSection,
  onSelectAgentSection,
  onOpenAgentMenu,
  onBack,
  onSendMessage,
  onReactMessage,
  onToggleImportantMessage,
  onSaveMessageNote,
  onSelectMeetingSlot,
  onCancelMeetingOffer,
  onOpenCustomDatePicker,
  onJoinAgentMeeting,
  onAddAgentMeetingToCalendar,
  onSaveSummaryToNotes,
  onOpenNoteById,
  onStartCall,
  onAddChatNote,
  onNotify,
  weddingAutopilotSteps,
  onStartWeddingAutopilot,
  onNavigateToWeddingCalendar,
  onResetWeddingAutopilot,
}) => {
  const [draft, setDraft] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [replyDraft, setReplyDraft] = useState<{ sender: string; text: string } | null>(null);
  const [msgCtx, setMsgCtx] = useState<{ msg: ChatMessage; point: ContextPoint } | null>(null);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);
  const [activePhotos, setActivePhotos] = useState<{ photos: string[]; index: number } | null>(null);
  const [demoChatId, setDemoChatId] = useState<string | undefined>();
  const [frozenChatIds, setFrozenChatIds] = useState<Record<string, boolean>>({});
  const [freezeNoticeMap, setFreezeNoticeMap] = useState<Record<string, string>>({});
  const activeChatKey = chat?.id || (isAgent ? 'agent' : 'default');
  const isChatFrozen = Boolean(!isAgent && frozenChatIds[activeChatKey]);
  const freezeNoticeText = freezeNoticeMap[activeChatKey];

  const toggleFreezeChat = () => {
    const nextFrozen = !isChatFrozen;
    setFrozenChatIds((prev) => ({ ...prev, [activeChatKey]: nextFrozen }));
    setFreezeNoticeMap((prev) => ({
      ...prev,
      [activeChatKey]: nextFrozen
        ? '❄️ Вы заморозили чат, чтобы остыть · Отправка сообщений приостановлена для обоих'
        : '🔥 Чат разморожен · Переписка снова доступна',
    }));
    setAttachAnchor(null);
    onNotify?.(nextFrozen ? 'Чат заморожен ❄️' : 'Чат разморожен 🔥');
  };
  const [attachAnchor, setAttachAnchor] = useState<ContextPoint | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    const id = window.setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
    return () => window.clearTimeout(id);
  }, [messages.length, isAgentThinking, chat?.id, isAgent, isChatFrozen]);

  useEffect(() => {
    setReplyDraft(null);
    setDraft('');
    setSettingsSheetOpen(false);
    setActivePhotos(null);
    setAttachAnchor(null);
  }, [chat?.id, isAgent]);

  const showAgentHint = useMemo(() => AGENT_HINT_REGEX.test(draft), [draft]);

  const insertAgentMention = () => {
    setDraft((prev) => {
      if (AGENT_HINT_REGEX.test(prev)) {
        return prev.replace(AGENT_HINT_REGEX, '$1@агент ');
      }
      return `${prev}${prev && !prev.endsWith(' ') ? ' ' : ''}@агент `;
    });
    window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || isChatFrozen) return;
    onSendMessage(clean, replyDraft ?? undefined);
    setDraft('');
    setReplyDraft(null);
  };

  const visibleMessages = searchQuery.trim()
    ? messages.filter(
        (m) =>
          m.text.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          m.sender.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : messages;

  const isBusyPersonalCall = Boolean(!isAgent && chat && !chat.isGroup && isInCall(chat.presence));
  const isOpenGroupCall = Boolean(!isAgent && chat && chat.isGroup && isInCall(chat.presence));
  const hasComposerAddon = !isChatFrozen && Boolean(showAgentHint || replyDraft);

  const quickSheetActions = isAgent
    ? [
        {
          id: 'sections',
          label: 'Разделы',
          icon: <MenuSparkIcon size={18} />,
          onSelect: onOpenAgentMenu,
        },
        {
          id: 'search',
          label: 'Поиск',
          icon: <SearchIcon size={18} />,
          onSelect: () => setSearchOpen(true),
        },
        {
          id: 'call',
          label: 'Телемост',
          icon: <MenuVideoIcon size={18} />,
          onSelect: onStartCall,
        },
        {
          id: 'ask',
          label: '@агент',
          icon: <FolderIcon size={18} />,
          onSelect: insertAgentMention,
        },
      ]
    : [
        isBusyPersonalCall
          ? {
              id: 'ping',
              label: isPinged ? 'Маякнули' : 'Маякнуть',
              icon: <BellIcon size={18} />,
              onSelect: () => onPingAfterCall?.(),
            }
          : {
              id: 'call',
              label: isOpenGroupCall ? 'В комнату' : 'Позвонить',
              icon: <MenuVideoIcon size={18} />,
              onSelect: onStartCall,
            },
        {
          id: 'search',
          label: 'Поиск',
          icon: <SearchIcon size={18} />,
          onSelect: () => setSearchOpen(true),
        },
        {
          id: 'ask-agent',
          label: '@агент',
          icon: <MenuSparkIcon size={18} />,
          onSelect: insertAgentMention,
        },
        onAddChatNote
          ? {
              id: 'note',
              label: 'Заметка',
              icon: <MenuNoteIcon size={18} />,
              onSelect: onAddChatNote,
            }
          : {
              id: 'agent',
              label: 'Пространство',
              icon: <FolderIcon size={18} />,
              onSelect: onOpenAgentMenu,
            },
      ];

  return (
    <div className={`chat-view-root ${isChatFrozen ? 'is-frozen' : ''}`}>
      <header className="detail-header">
        <div className="detail-header-left">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            className="mobile-back-btn mobile-only"
            onClick={onBack}
            aria-label="Назад к чатам"
          >
            <ChevronLeftIcon size={20} />
          </motion.button>

          {isAgent ? (
            <div className="detail-header-center">
              <img src={ASSETS.icons.agentLogo} alt="" className="icon-24 svg-adapt" />
              <div className="detail-title-group">
                <span className="detail-title">Агент Мост</span>
                <span className="detail-subtitle online">
                  {modeLabel ? `Контекст: ${modeLabel} · в сети` : 'ИИ-ассистент · в сети'}
                </span>
              </div>
            </div>
          ) : chat ? (
            <div className="detail-header-center">
              <span className="chat-row-avatar">
                <Avatar spec={chat.avatar} size={38} alt={chat.name} />
                <PresenceMarker presence={chat.presence} isOpenRoom={Boolean(chat.isGroup)} />
              </span>
              <div className="detail-title-group">
                <span className="detail-title">{chat.name}</span>
                <span
                  className={`detail-subtitle ${
                    chat.isTyping ||
                    chat.presence === 'online' ||
                    (chat.isOnline && !isBusyPersonalCall) ||
                    isOpenGroupCall
                      ? 'online'
                      : isBusyPersonalCall
                      ? 'busy'
                      : ''
                  }`}
                >
                  {chat.isTyping ? (
                    <TypingIndicator compact />
                  ) : isBusyPersonalCall ? (
                    'Занят · в звонке'
                  ) : isOpenGroupCall ? (
                    chat.callStatus ?? 'Открытая комната'
                  ) : chat.isGroup ? (
                    `${chat.membersCount ?? 6} участников`
                  ) : chat.isOnline ? (
                    'В сети'
                  ) : (
                    `Был(а) ${chat.time.toLowerCase()}`
                  )}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {isAgent && (
          <div className="agent-desktop-tabs" role="tablist">
            {AGENT_TABS.map((t) => {
              const isActive = agentSection === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`agent-desktop-tab ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectAgentSection(t.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="agent-workspace-tab-pill"
                      className="agent-desktop-tab-pill"
                      transition={IOS_LAYOUT_SPRING}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{t.label}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="detail-header-actions">
          {!isAgent &&
            (isBusyPersonalCall ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className={`icon-circle-btn ${isPinged ? 'busy-pinged' : ''}`}
                onClick={onPingAfterCall}
                title={isPinged ? 'Вы уже маякнули после звонка' : 'Маякнуть после звонка'}
                aria-label="Маякнуть после звонка"
              >
                <BellWaveIcon size={20} />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className="icon-circle-btn green"
                onClick={onStartCall}
                title={isOpenGroupCall ? 'Войти в открытую комнату' : 'Позвонить в Телемосте'}
                aria-label={isOpenGroupCall ? 'В комнату' : 'Позвонить'}
              >
                <VideoIcon size={20} />
              </motion.button>
            ))}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn"
            onClick={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setSearchQuery('');
            }}
            title="Поиск по сообщениям"
            aria-label="Поиск"
          >
            <SearchIcon size={20} />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn"
            onClick={() => setSettingsSheetOpen(true)}
            title="Настройки чата"
            aria-label="Меню диалога"
          >
            <MoreHorizontalIcon size={20} />
          </motion.button>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {searchOpen && (
          <motion.div
            className="chat-search-panel"
            initial={{ opacity: 0, scale: 0.96, height: 0 }}
            animate={{ opacity: 1, scale: 1, height: 'auto' }}
            exit={{ opacity: 0, scale: 0.96, height: 0 }}
            transition={IOS_POPOVER_SPRING}
          >
            <div className="search-bar-inline">
              <SearchIcon size={16} />
              <input
                type="text"
                placeholder="Найти в переписке…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')}>
                  <CloseIcon size={16} />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Animated Ice & Frost Wave Overlay */}
      <div className={`chat-frost-overlay ${isChatFrozen ? 'active' : ''}`} aria-hidden="true">
        <div className="chat-frost-vignette" />
        <div className="chat-frost-crystals" />
        <div className="chat-snowflakes">
          <span style={{ left: '12%', animationDelay: '0s', fontSize: 14 }}>❄</span>
          <span style={{ left: '28%', animationDelay: '1.1s', fontSize: 11 }}>❅</span>
          <span style={{ left: '46%', animationDelay: '0.4s', fontSize: 16 }}>❄</span>
          <span style={{ left: '64%', animationDelay: '1.7s', fontSize: 12 }}>❆</span>
          <span style={{ left: '81%', animationDelay: '0.8s', fontSize: 15 }}>❄</span>
          <span style={{ left: '91%', animationDelay: '2.1s', fontSize: 11 }}>❅</span>
        </div>
      </div>

      <div className={`chat-canvas ${hasComposerAddon ? 'has-composer-addon' : ''}`}>
        <div className="chat-date-chip">Сегодня</div>

        {visibleMessages.map((msg, idx) => {
          const prev = idx > 0 ? visibleMessages[idx - 1] : null;
          const next = idx < visibleMessages.length - 1 ? visibleMessages[idx + 1] : null;
          const showAvatarColumn = Boolean(chat?.isGroup || (!isAgent && msg.isAgent));
          const sameAsPrev = Boolean(prev && !prev.isMine && !msg.isMine && prev.sender === msg.sender && Boolean(prev.isAgent) === Boolean(msg.isAgent));
          const sameAsNext = Boolean(next && !next.isMine && !msg.isMine && next.sender === msg.sender && Boolean(next.isAgent) === Boolean(msg.isAgent));
          const showSenderName = Boolean(
            !msg.isMine && (chat?.isGroup || (msg.isAgent && !isAgent)) && !sameAsPrev
          );
          const showAvatar = Boolean(!msg.isMine && showAvatarColumn && !sameAsNext);
          return (
            <MessageBubbleItem
              key={msg.id}
              msg={msg}
              showSenderName={showSenderName}
              showAvatarColumn={showAvatarColumn}
              showAvatar={showAvatar}
              onOpenPhotos={(photosList, initialIndex = 0) =>
                setActivePhotos({ photos: photosList, index: initialIndex })
              }
              onContext={(m, point) => setMsgCtx({ msg: m, point })}
              onReact={onReactMessage}
              onSelectMeetingSlot={onSelectMeetingSlot}
              onCancelMeetingOffer={onCancelMeetingOffer}
              onOpenCustomDatePicker={onOpenCustomDatePicker}
              onJoinAgentMeeting={onJoinAgentMeeting}
              onAddAgentMeetingToCalendar={onAddAgentMeetingToCalendar}
              onSaveSummaryToNotes={onSaveSummaryToNotes}
              onOpenNoteById={onOpenNoteById}
              onNotify={onNotify}
            />
          );
        })}

        {(isAgent || chat?.id === 'wedding' || (demoChatId && demoChatId === chat?.id)) && (
          <WeddingAutopilotCard
            completedSteps={weddingAutopilotSteps}
            onStart={onStartWeddingAutopilot}
            onNavigateToCalendar={onNavigateToWeddingCalendar}
            onResetDemo={onResetWeddingAutopilot}
          />
        )}

        {freezeNoticeText && (
          <div className={`chat-freeze-banner-msg ${isChatFrozen ? 'frozen' : 'thawed'}`}>
            {freezeNoticeText}
          </div>
        )}

        {/* 1-second «Агент Мост думает...» indicator */}
        <AnimatePresence>
          {isAgentThinking && (
            <motion.div
              key="agent-thinking-indicator"
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.95 }}
              transition={IOS_POPOVER_SPRING}
              className="agent-thinking-pill"
              role="status"
            >
              <span className="agent-thinking-avatar">
                <img src={ASSETS.icons.agentLogo} alt="" className="icon-16 svg-adapt" />
              </span>
              <span className="live-typing-dots" aria-hidden="true">
                <span className="live-typing-dot" />
                <span className="live-typing-dot" />
                <span className="live-typing-dot" />
              </span>
              <span className="live-typing-shimmer">Агент Мост думает...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          ref={bottomRef}
          aria-hidden="true"
          style={{ height: hasComposerAddon ? 128 : 78, flexShrink: 0 }}
        />
      </div>

      {/* Floating composer and message actions */}
      <div className="chat-bottom-stack">
        {isChatFrozen && (
          <div className="chat-frozen-composer-lock">
            <div className="chat-frozen-lock-info">
              <span className="chat-frozen-lock-icon" aria-hidden="true">❄️</span>
              <div>
                <div className="chat-frozen-lock-title">Чат заморожен</div>
                <div className="chat-frozen-lock-sub">Отправка приостановлена</div>
              </div>
            </div>
            <button type="button" className="chat-unfreeze-btn" onClick={toggleFreezeChat}>
              Разморозить
            </button>
          </div>
        )}
        {/* Animated @агент Hint Pill above Composer Input */}
        <AnimatePresence initial={false}>
          {!isChatFrozen && showAgentHint && (
            <motion.div
              key="composer-agent-hint"
              className="composer-agent-hint-wrap"
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              transition={IOS_POPOVER_SPRING}
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                className="composer-agent-hint-pill"
                onMouseDown={(e) => e.preventDefault()}
                onClick={insertAgentMention}
              >
                <span className="composer-agent-hint-icon">
                  <SparkIcon size={16} />
                </span>
                <span className="composer-agent-hint-text">
                  <strong>@агент</strong> — Агент Мост (встречи, итоги, вопросы по чату)
                </span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Reply Pill Banner */}
        <AnimatePresence initial={false}>
          {!isChatFrozen && replyDraft && (
            <motion.div
              className="composer-reply-banner"
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 8, height: 0 }}
              transition={IOS_POPOVER_SPRING}
            >
              <div className="composer-reply-inner">
                <div className="composer-reply-bar" />
                <div className="composer-reply-text">
                  <strong>Ответ · {replyDraft.sender}</strong>
                  <span>{replyDraft.text}</span>
                </div>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  className="composer-reply-close"
                  onClick={() => setReplyDraft(null)}
                  aria-label="Отменить ответ"
                >
                  <CloseIcon size={16} />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form className="chat-composer" hidden={isChatFrozen} onSubmit={handleSubmit}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            className={`composer-attach-btn ${attachAnchor ? 'active' : ''}`}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setAttachAnchor({ x: rect.left + rect.width / 2, y: rect.top - 6 });
            }}
            aria-label="Прикрепить вложение"
            title="Прикрепить файл, фото или заметку"
          >
            <PaperclipIcon size={19} />
          </motion.button>

          {isAgent && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              className="menu-green-pill"
              onClick={onOpenAgentMenu}
              aria-label="Открыть разделы Агента Мост"
            >
              <MenuIcon size={18} />
              <span>Меню</span>
            </motion.button>
          )}

          <div className="composer-input-wrap">
            <input
              ref={inputRef}
              type="text"
              placeholder="Сообщение"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Tab' && showAgentHint) {
                  e.preventDefault();
                  insertAgentMention();
                }
              }}
            />
          </div>

          <motion.button
            type="submit"
            whileTap={draft.trim() ? { scale: 0.9 } : undefined}
            className="composer-send-btn"
            disabled={!draft.trim()}
            aria-label="Отправить"
            title="Отправить сообщение"
          >
            <SendIcon size={18} />
          </motion.button>
        </form>
      </div>

      {/* Attachment Paperclip Popover */}
      <ContextMenuPopover
        open={Boolean(attachAnchor)}
        anchor={attachAnchor}
        title="Вложения"
        actions={[
          {
            id: 'photo',
            label: 'Фото или видео',
            icon: <ImageIcon size={17} />,
            onSelect: () => onNotify?.('Выбор медиафайлов из галереи'),
          },
          {
            id: 'materials',
            label: 'Файл из Материалов',
            icon: <FolderIcon size={17} />,
            onSelect: () => onNotify?.('Открыт доступ к файлам Материалов Моста'),
          },
          ...(onAddChatNote
            ? [
                {
                  id: 'note',
                  label: 'Прикрепить заметку',
                  icon: <MenuNoteIcon size={17} />,
                  onSelect: onAddChatNote,
                },
              ]
            : []),
        ]}
        onClose={() => setAttachAnchor(null)}
      />

      {/* Long-Press Message Context Menu + Reaction Pill */}
      <ContextMenuPopover
        open={Boolean(msgCtx)}
        anchor={msgCtx?.point ?? null}
        reactions={MESSAGE_REACTIONS}
        activeReaction={msgCtx?.msg.myReaction}
        onSelectReaction={(emoji) => {
          if (msgCtx) onReactMessage?.(msgCtx.msg.id, emoji);
        }}
        actions={
          msgCtx
            ? [
                {
                  id: 'reply',
                  label: 'Ответить',
                  icon: <ReplyIcon size={17} />,
                  onSelect: () => {
                    setReplyDraft({ sender: msgCtx.msg.sender, text: msgCtx.msg.text });
                    window.setTimeout(() => inputRef.current?.focus(), 60);
                  },
                },
                {
                  id: 'copy',
                  label: 'Скопировать текст',
                  icon: <CopyIcon size={17} />,
                  onSelect: () => {
                    try {
                      navigator.clipboard?.writeText(msgCtx.msg.text);
                    } catch {
                      /* ignore */
                    }
                    onNotify?.('Текст сообщения скопирован');
                  },
                },
                {
                  id: 'note',
                  label: 'Сохранить в Заметки',
                  icon: <MenuNoteIcon size={17} />,
                  onSelect: () => onSaveMessageNote?.(msgCtx.msg),
                },
                {
                  id: 'important',
                  label: msgCtx.msg.important ? 'Снять отметку «Важное»' : 'Пометить как «Важное»',
                  icon: <StarIcon size={17} />,
                  onSelect: () => onToggleImportantMessage?.(msgCtx.msg.id),
                },
              ]
            : []
        }
        onClose={() => setMsgCtx(null)}
      />

      {activePhotos && (
        <PhotoViewer
          photos={activePhotos.photos}
          initialIndex={activePhotos.index}
          onClose={() => setActivePhotos(null)}
        />
      )}

      <ChatSettingsSheet
        open={settingsSheetOpen}
        title={isAgent ? 'Агент Мост' : chat?.name ?? 'Диалог'}
        quickActions={[
          ...quickSheetActions,
          ...(!isAgent
            ? [
                {
                  id: "run-wedding-demo",
                  label: "✨ Демо: Автопилот «Свадьба»",
                  icon: <span style={{ fontSize: 16, lineHeight: 1 }}>✨</span>,
                  onSelect: () => {
                    onResetWeddingAutopilot?.();
                    setDemoChatId(chat?.id);
                  },
                },
                {
                  id: "freeze-chat",
                  label: isChatFrozen ? "Разморозить чат" : "Заморозить чат",
                  icon: <span style={{ fontSize: 16, lineHeight: 1 }}>{isChatFrozen ? "🔥" : "❄️"}</span>,
                  onSelect: toggleFreezeChat,
                },
              ]
            : []),
        ]}
        onClose={() => setSettingsSheetOpen(false)}
      />
    </div>
  );
};
