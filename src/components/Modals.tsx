import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { CALENDAR_DAYS, formatPlanDay, MODES } from '../data/mockData';
import { AgentSection, AppModeConfig, AppModeId, NoteItem, TrainTrip } from '../types';
import {
  AgentIcon,
  BriefcaseIcon,
  CalendarIcon,
  ChevronLeftIcon,
  CloseIcon,
  DownloadIcon,
  FolderIcon,
  MoreHorizontalIcon,
  NoteIcon,
  ShareIcon,
  StarIcon,
  TrainIcon,
  TrashIcon,
  UserIcon,
} from './Icons';
import { BottomSheet, IOS_LAYOUT_SPRING, IOS_SPRING, usePhonePortal } from './MotionPrimitives';

function tripDuration(departure: string, arrival: string) {
  const [departureHours, departureMinutes] = departure.split(':').map(Number);
  const [arrivalHours, arrivalMinutes] = arrival.split(':').map(Number);
  const minutes = ((arrivalHours - departureHours) * 60 + arrivalMinutes - departureMinutes + 1440) % 1440;
  return `${Math.floor(minutes / 60)} ч ${minutes % 60} м в пути`;
}

function TicketCodeControl({ expanded, controls, onToggle, onReveal }: {
  expanded: boolean;
  controls: string;
  onToggle: () => void;
  onReveal: () => void;
}) {
  const start = useRef<{ id: number; x: number } | null>(null);
  const dragged = useRef(false);
  const [offset, setOffset] = useState(0);

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    if (expanded) return;
    start.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (start.current?.id !== event.pointerId) return;
    const distance = event.clientX - start.current.x;
    setOffset(Math.max(0, Math.min(distance, event.currentTarget.clientWidth - 48)));
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (start.current?.id !== event.pointerId) return;
    const distance = event.clientX - start.current.x;
    dragged.current = Math.abs(distance) > 8;
    start.current = null;
    setOffset(0);
    if (distance >= Math.min(72, event.currentTarget.clientWidth * 0.35)) onReveal();
  };

  return (
    <button
      type="button"
      className="boarding-code-control"
      aria-expanded={expanded}
      aria-controls={controls}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onLostPointerCapture={() => { start.current = null; setOffset(0); }}
      onClick={(event) => {
        if (event.detail === 0 || !dragged.current) onToggle();
        dragged.current = false;
      }}
    >
      <span className="boarding-code-thumb" style={{ transform: `translateX(${offset}px)` }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14v4h4v3h3m0-7v3m-7 4h1" />
          <path d="M6 6h1v1H6zM17 6h1v1h-1zM6 17h1v1H6z" />
        </svg>
      </span>
      <span className="boarding-code-label" style={{ opacity: offset > 8 ? 0.35 : 1 }}>
        {expanded ? 'Показать штрихкод' : 'Показать QR-код'}
      </span>
      <span className="boarding-code-chevrons" aria-hidden="true">{expanded ? '‹‹‹' : '›››'}</span>
    </button>
  );
}

function BoardingPass({ trip, onClose }: { trip: TrainTrip; onClose: () => void }) {
  const [passengerIndex, setPassengerIndex] = useState(0);
  const [showQr, setShowQr] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const backRef = useRef<HTMLButtonElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const passenger = trip.passengers[passengerIndex];
  const titleId = useId();
  const codeId = useId();
  const reducedMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const date = formatPlanDay(trip.date, { weekday: 'short', day: 'numeric', month: 'long' });

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (showQr) codeRef.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [showQr]);

  const shareTicket = async () => {
    const url = new URL(trip.tickets.url, window.location.href).href;
    setShareStatus('');
    if (navigator.share) {
      try {
        await navigator.share({ title: trip.train, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus('Ссылка на PDF скопирована');
    } catch {
      setShareStatus('Не удалось скопировать ссылку');
    }
  };

  const handleNavigationKey = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, a[href]');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <motion.section
      className="boarding-screen"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      inert={!isPresent}
      initial={reducedMotion ? false : { x: '100%' }}
      animate={{ x: 0 }}
      exit={reducedMotion ? undefined : { x: '100%' }}
      transition={reducedMotion ? { duration: 0 } : IOS_SPRING}
      onKeyDown={handleNavigationKey}
    >
      <header className="boarding-toolbar">
        <button ref={backRef} type="button" className="boarding-toolbar-button" aria-label="Назад к чату" onClick={onClose}>
          <span className="boarding-back-arrow" aria-hidden="true">←</span>
        </button>
        <h2 id={titleId}>Билет</h2>
        <button type="button" className="boarding-toolbar-button" aria-label="Поделиться билетом" onClick={shareTicket}>
          <ShareIcon size={19} />
        </button>
      </header>

      <div className="boarding-passenger-switch" role="group" aria-label="Выбрать пассажира">
        {trip.passengers.map(({ seat }, index) => (
          <button key={seat} type="button" aria-pressed={index === passengerIndex} onClick={() => setPassengerIndex(index)}>
            Место {seat}
          </button>
        ))}
      </div>

      <div className="boarding-scroll">
        <article className={`boarding-pass${showQr ? ' is-qr' : ''}`} aria-label="Билет на Сапсан">
          <img className="boarding-cover" src={trip.coverUrl} alt="Зимний Санкт-Петербург" width={960} height={320} />
          <div className="boarding-route" role="group" aria-label={`${trip.from} → ${trip.to}`}>
            <strong>{trip.from}</strong>
            <div className="boarding-route-arc" aria-hidden="true">
              <svg viewBox="0 0 112 39" width="112" height="39" fill="none" preserveAspectRatio="none">
                <path d="M2 5h50c24 0 42 9 55 31" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" strokeLinecap="round" />
              </svg>
              <TrainIcon size={17} />
            </div>
            <strong>{trip.to}</strong>
          </div>

          <div className="boarding-tear" aria-hidden="true" />
          <div className="boarding-schedule">
            <div className="boarding-schedule-times">
              <time dateTime={`${trip.date}T${trip.departure}:00+03:00`}>{trip.departure}</time>
              <span>{tripDuration(trip.departure, trip.arrival)}</span>
              <time dateTime={`${trip.date}T${trip.arrival}:00+03:00`}>{trip.arrival}</time>
            </div>
            <div className="boarding-schedule-stations">
              <div><time dateTime={trip.date}>{date}</time><span>{trip.fromStation}</span></div>
              <div><time dateTime={trip.date}>{date}</time><span>{trip.toStation}</span></div>
            </div>
          </div>

          <div className="boarding-tear" aria-hidden="true" />
          <div className="boarding-holder" aria-live="polite">
            <div><strong>{passenger.name}</strong><small>{trip.train}</small></div>
            <span>Вагон {trip.carriage} · Место {passenger.seat}</span>
          </div>

          <div className="boarding-tear" aria-hidden="true" />
          <div className="boarding-code" id={codeId} ref={codeRef}>
            {showQr ? (
              <img className="boarding-qr" src={passenger.qrUrl} alt={`QR-код билета на место ${passenger.seat}`} width={296} height={296} />
            ) : (
              <img className="boarding-barcode" src={passenger.barcodeUrl} alt={`Штрихкод билета на место ${passenger.seat}`} width={990} height={168} />
            )}
            <small>Демо-билет</small>
          </div>
        </article>
      </div>

      <footer className="boarding-footer">
        <output className="boarding-share-status">{shareStatus}</output>
        <a className="boarding-download" href={trip.tickets.url} download={trip.tickets.name} aria-label="Скачать PDF">
          <DownloadIcon size={21} />
        </a>
        <TicketCodeControl expanded={showQr} controls={codeId} onToggle={() => setShowQr((value) => !value)} onReveal={() => setShowQr(true)} />
      </footer>
    </motion.section>
  );
}

export function BoardingPassScreen({ open, trip, onClose }: { open: boolean; trip: TrainTrip; onClose: () => void }) {
  const phonePortal = usePhonePortal();
  return phonePortal && createPortal(
    <AnimatePresence>{open && <BoardingPass trip={trip} onClose={onClose} />}</AnimatePresence>,
    phonePortal,
  );
}

/* Вспомогательные для мягких бейджей тегов: подложка rgba(tagColor, 0.12) + темный текст тега */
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

/* 1. Мои режимы Bottom Sheet (17:1618) */
interface ModeModalProps {
  open: boolean;
  modes?: AppModeConfig[];
  activeMode: AppModeId;
  onSelectMode: (id: AppModeId) => void;
  onUpdateModeFolders?: (id: AppModeId, folders: string[]) => void;
  onAddMode: () => void;
  onClose: () => void;
}

const MODE_ICONS: Record<AppModeId, React.ReactNode> = {
  personal: <UserIcon size={20} />,
  work: <BriefcaseIcon size={20} />,
  hobby: <StarIcon size={20} />,
};

export const ModeModal: React.FC<ModeModalProps> = ({
  open,
  modes = MODES,
  activeMode,
  onSelectMode,
  onUpdateModeFolders,
  onAddMode,
  onClose,
}) => {
  const [editingModeId, setEditingModeId] = useState<AppModeId | null>(null);
  const [newFolderDraft, setNewFolderDraft] = useState('');

  useEffect(() => {
    if (!open) {
      setEditingModeId(null);
      setNewFolderDraft('');
    }
  }, [open]);

  const editingMode = editingModeId ? modes.find((m) => m.id === editingModeId) ?? null : null;

  const handleAddSubfolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMode || !onUpdateModeFolders) return;
    const clean = newFolderDraft.trim();
    if (!clean || editingMode.folders.includes(clean)) return;
    onUpdateModeFolders(editingMode.id, [...editingMode.folders, clean]);
    setNewFolderDraft('');
  };

  const handleRemoveSubfolder = (folder: string) => {
    if (!editingMode || !onUpdateModeFolders || folder === 'Все') return;
    onUpdateModeFolders(
      editingMode.id,
      editingMode.folders.filter((f) => f !== folder)
    );
  };

  return (
    <BottomSheet open={open} onClose={onClose} ariaLabel="Мои режимы">
      {editingMode ? (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              className="icon-circle-btn"
              style={{ width: 34, height: 34, background: 'var(--bg-subpage)', boxShadow: 'none' }}
              onClick={() => {
                setEditingModeId(null);
                setNewFolderDraft('');
              }}
              aria-label="Назад к режимам"
            >
              <ChevronLeftIcon size={18} />
            </motion.button>
            <h2 className="sheet-title" style={{ margin: 0 }}>
              Режим «{editingMode.label}»
            </h2>
            <span style={{ width: 34 }} />
          </div>

          <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginBottom: 10 }}>
            Подкатегории чатов внутри режима
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {editingMode.folders.map((folder) => {
              const isDefaultAll = folder === 'Все';
              return (
                <span
                  key={folder}
                  className="agent-slot-chip selected"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    cursor: 'default',
                  }}
                >
                  <span>{folder}</span>
                  {!isDefaultAll && onUpdateModeFolders && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSubfolder(folder)}
                      aria-label={`Удалить подкатегорию ${folder}`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        opacity: 0.7,
                        fontSize: 13,
                        lineHeight: 1,
                      }}
                    >
                      <CloseIcon size={14} />
                    </button>
                  )}
                </span>
              );
            })}
          </div>

          {onUpdateModeFolders && (
            <form
              onSubmit={handleAddSubfolder}
              style={{ display: 'flex', gap: 8, marginBottom: 12 }}
            >
              <input
                type="text"
                className="field-input"
                placeholder="Новая подкатегория…"
                value={newFolderDraft}
                onChange={(e) => setNewFolderDraft(e.target.value)}
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.95 }}
                className="pill-action-btn green"
                style={{ height: 42, padding: '0 16px', flexShrink: 0 }}
              >
                Добавить
              </motion.button>
            </form>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="primary-green-btn"
            onClick={() => setEditingModeId(null)}
          >
            Готово
          </motion.button>
        </div>
      ) : (
        <>
          <h2 className="sheet-title">Мои режимы</h2>

          <LayoutGroup id="mode-sheet-cards">
            {modes.map((m) => {
              const selected = m.id === activeMode;
              return (
                <motion.div
                  key={m.id}
                  role="button"
                  tabIndex={0}
                  whileTap={{ scale: 0.98 }}
                  className={`mode-option-card ${selected ? 'selected' : ''}`}
                  onClick={() => {
                    onSelectMode(m.id);
                    window.setTimeout(onClose, 120);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectMode(m.id);
                      window.setTimeout(onClose, 120);
                    }
                  }}
                >
                  {selected && (
                    <motion.span
                      layoutId="mode-card-active-bg"
                      className="sheet-card-active-indicator"
                      transition={IOS_LAYOUT_SPRING}
                    />
                  )}
                  <span className="mode-option-left" style={{ position: 'relative', zIndex: 1 }}>
                    <span className="mode-option-icon">{MODE_ICONS[m.id]}</span>
                    <div className="mode-option-label">{m.label}</div>
                  </span>
                  <span
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <button
                      type="button"
                      className="mode-card-more-btn"
                      aria-label={`Редактировать режим «${m.label}»`}
                      title={`Редактировать режим «${m.label}»`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingModeId(m.id);
                      }}
                    >
                      <MoreHorizontalIcon size={18} style={{ opacity: 0.65 }} />
                    </button>
                  </span>
                </motion.div>
              );
            })}
          </LayoutGroup>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="primary-green-btn"
            onClick={onAddMode}
          >
            Добавить режим
          </motion.button>
        </>
      )}
    </BottomSheet>
  );
};

/* 2. Агент Мост Menu Bottom Sheet (17:3557: Чат / Планы / Файлы / Заметки) */
interface AgentMenuModalProps {
  open: boolean;
  activeSection: AgentSection;
  onSelectSection: (section: AgentSection) => void;
  onClose: () => void;
}

const MENU_ITEMS: { id: AgentSection; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    id: 'chat',
    label: 'Чат',
    desc: 'Диалог с ИИ-ассистентом Мост',
    icon: <AgentIcon size={20} />,
  },
  {
    id: 'plans',
    label: 'Планы',
    desc: 'Календарь и расписание задач',
    icon: <CalendarIcon size={20} />,
  },
  {
    id: 'files',
    label: 'Файлы',
    desc: 'Папки с документами и фото',
    icon: <FolderIcon size={20} />,
  },
  {
    id: 'notes',
    label: 'Заметки',
    desc: 'Личные записи, идеи и теги',
    icon: <NoteIcon size={20} />,
  },
];

export const AgentMenuModal: React.FC<AgentMenuModalProps> = ({
  open,
  activeSection,
  onSelectSection,
  onClose,
}) => (
  <BottomSheet open={open} onClose={onClose} ariaLabel="Агент Мост">
    <h2 className="sheet-title">Агент Мост</h2>

    <LayoutGroup id="agent-menu-sheet-cards">
      {MENU_ITEMS.map((item) => {
        const selected = item.id === activeSection;
        return (
          <motion.button
            key={item.id}
            type="button"
            whileTap={{ scale: 0.97 }}
            className={`mode-option-card ${selected ? 'selected' : ''}`}
            onClick={() => {
              onSelectSection(item.id);
              window.setTimeout(onClose, 180);
            }}
          >
            {selected && (
              <motion.span
                layoutId="agent-menu-active-bg"
                className="sheet-card-active-indicator"
                transition={IOS_LAYOUT_SPRING}
              />
            )}
            <span className="mode-option-left" style={{ position: 'relative', zIndex: 1 }}>
              <span className="mode-option-icon">{item.icon}</span>
              <span style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 500 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{item.desc}</div>
              </span>
            </span>
            {selected && (
              <span
                style={{
                  position: 'relative',
                  zIndex: 1,
                  color: 'var(--accent-green)',
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                Открыто
              </span>
            )}
          </motion.button>
        );
      })}
    </LayoutGroup>
  </BottomSheet>
);

/* 3. Custom Meeting Date/Time Picker Bottom Sheet (17:16227 / 17:17062) */
interface MeetingPickerModalProps {
  open: boolean;
  onConfirm: (day: string, time: string) => void;
  onClose: () => void;
}

const TIME_SLOTS = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

export const MeetingPickerModal: React.FC<MeetingPickerModalProps> = ({
  open,
  onConfirm,
  onClose,
}) => {
  const [day, setDay] = useState('09');
  const [time, setTime] = useState('15:00');

  return (
    <BottomSheet open={open} onClose={onClose} ariaLabel="Календарь встречи">
      <h2 className="sheet-title">Календарь · Март 2026</h2>

      <LayoutGroup id="meeting-picker-dates">
        <div className="date-strip" style={{ justifyContent: 'center', marginBottom: 16 }}>
          {CALENDAR_DAYS.map((d) => {
            const isActive = day === d.day;
            return (
              <motion.button
                key={d.day}
                type="button"
                whileTap={{ scale: 0.94 }}
                className={`date-cell ${isActive ? 'active' : ''}`}
                style={{ padding: '10px 12px', minWidth: 46, position: 'relative' }}
                onClick={() => setDay(d.day)}
              >
                {isActive && (
                  <motion.span
                    layoutId="meeting-picker-date-bg"
                    className="date-cell-active-pill"
                    transition={IOS_LAYOUT_SPRING}
                  />
                )}
                <span className="date-num" style={{ fontSize: 16, position: 'relative', zIndex: 1 }}>
                  {d.day}
                </span>
                <span className="date-weekday" style={{ position: 'relative', zIndex: 1 }}>
                  {d.weekday}
                </span>
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>

      <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginBottom: 8 }}>
        Выберите удобное время
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {TIME_SLOTS.map((slot) => (
          <motion.button
            key={slot}
            type="button"
            whileTap={{ scale: 0.94 }}
            className={`agent-slot-chip ${time === slot ? 'selected' : ''}`}
            onClick={() => setTime(slot)}
          >
            {slot}
          </motion.button>
        ))}
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        className="primary-green-btn"
        onClick={() => onConfirm(day, time)}
      >
        Назначить на {day} марта в {time}
      </motion.button>
    </BottomSheet>
  );
};

/* 4. Note Detail / Editor Bottom Sheet (17:9427 / 17:10269) */
interface NoteDetailModalProps {
  note: NoteItem | null;
  onSave: (updated: NoteItem) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const NoteDetailModal: React.FC<NoteDetailModalProps> = ({
  note,
  onSave,
  onDelete,
  onClose,
}) => {
  const lastNoteRef = useRef<NoteItem | null>(note);
  if (note) lastNoteRef.current = note;
  const active = note ?? lastNoteRef.current;

  const [title, setTitle] = useState(active?.title ?? '');
  const [body, setBody] = useState(active?.body ?? '');
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setBody(note.body);
      setEditing(false);
    }
  }, [note]);

  return (
    <BottomSheet open={Boolean(note)} onClose={onClose} ariaLabel="Заметка">
      {active && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 12,
            }}
          >
            {editing ? (
              <input
                type="text"
                className="field-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{ fontWeight: 600 }}
              />
            ) : (
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>{title}</h2>
            )}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              className="icon-circle-btn"
              style={{ width: 34, height: 34, background: 'var(--bg-subpage)', boxShadow: 'none' }}
              onClick={onClose}
              aria-label="Закрыть"
            >
              <CloseIcon size={18} />
            </motion.button>
          </div>

          {editing ? (
            <textarea
              className="field-input"
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ lineHeight: '21px', resize: 'vertical' }}
            />
          ) : (
            <p
              style={{
                margin: '0 0 18px',
                fontSize: 15,
                lineHeight: '22px',
                color: 'var(--ink-primary)',
                whiteSpace: 'pre-line',
              }}
            >
              {body}
            </p>
          )}

          <div className="note-card-footer" style={{ marginTop: 14 }}>
            <span className="note-card-date">{active.date}</span>
            <span className="note-tag-pill" style={tagPillStyle(active.tagColor)}>
              {active.tag}
            </span>
          </div>

          <div className="sheet-actions-row">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              className="sheet-btn-delete"
              onClick={() => {
                onDelete(active.id);
                onClose();
              }}
              aria-label="Удалить заметку"
            >
              <TrashIcon size={20} />
            </motion.button>
            {editing ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="primary-green-btn"
                style={{ flex: 1, height: 48 }}
                onClick={() => {
                  onSave({ ...active, title: title.trim() || active.title, body: body.trim() });
                  setEditing(false);
                }}
              >
                Сохранить
              </motion.button>
            ) : (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="primary-green-btn"
                style={{ flex: 1, height: 48 }}
                onClick={() => setEditing(true)}
              >
                Редактировать
              </motion.button>
            )}
          </div>
        </div>
      )}
    </BottomSheet>
  );
};

/* 5. Создание нового чата или группы */
interface CreateChatModalProps {
  open: boolean;
  kind: 'chat' | 'group';
  modeLabel: string;
  onCreate: (name: string, isGroup: boolean) => void;
  onClose: () => void;
}

export const CreateChatModal: React.FC<CreateChatModalProps> = ({
  open,
  kind,
  modeLabel,
  onCreate,
  onClose,
}) => {
  const [name, setName] = useState('');
  const isGroup = kind === 'group';

  useEffect(() => {
    if (open) setName('');
  }, [open, kind]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;
    onCreate(clean, isGroup);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      ariaLabel={isGroup ? 'Создать группу' : 'Новый чат'}
    >
      <div className="modal-header-row" style={{ marginBottom: 14 }}>
        <div>
          <h3 className="modal-title" style={{ margin: 0 }}>
            {isGroup ? 'Создать группу' : 'Новый чат'}
          </h3>
          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
            Режим «{modeLabel}»
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Закрыть"
        >
          <CloseIcon size={18} />
        </motion.button>
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          className="field-input"
          placeholder={isGroup ? 'Название группы…' : 'Имя собеседника…'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        <motion.button
          type="submit"
          whileTap={{ scale: 0.97 }}
          className="primary-green-btn"
          disabled={!name.trim()}
          style={{ opacity: name.trim() ? 1 : 0.5 }}
        >
          {isGroup ? 'Создать группу' : 'Начать чат'}
        </motion.button>
      </form>
    </BottomSheet>
  );
};
