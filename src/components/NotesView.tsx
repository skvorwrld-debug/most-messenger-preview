import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { AgentSection, NoteItem } from '../types';
import {
  ChevronLeftIcon,
  CopyIcon,
  MenuIcon,
  NoteIcon,
  PencilIcon,
  SearchIcon,
  TrashIcon,
} from './Icons';
import {
  BottomSheet,
  ContextMenuPopover,
  ContextPoint,
  IOS_LAYOUT_SPRING,
  IOS_POPOVER_SPRING,
  useLongPress,
} from './MotionPrimitives';

interface NotesViewProps {
  modeLabel?: string;
  notes: NoteItem[];
  agentSection: AgentSection;
  onSelectAgentSection: (section: AgentSection) => void;
  onOpenAgentMenu: () => void;
  onBack: () => void;
  onOpenNote: (note: NoteItem) => void;
  onCreateNote: (title: string, body: string, tag: string, tagColor: string) => void;
  onDeleteNote?: (noteId: string) => void;
  onDuplicateNote?: (note: NoteItem) => void;
}

const AGENT_TABS: { id: AgentSection; label: string }[] = [
  { id: 'chat', label: 'Чат' },
  { id: 'plans', label: 'Планы' },
  { id: 'materials', label: 'Материалы' },
  { id: 'notes', label: 'Заметки' },
];

const TAG_PRESETS = [
  { label: 'Семья', color: '#9797e7' },
  { label: 'Личное', color: '#72c2bb' },
  { label: 'Здоровье', color: '#3cabf7' },
  { label: 'Еда', color: '#f0a14a' },
  { label: 'Работа', color: '#6f85f7' },
];

/* Мягкий бейдж тега: подложка rgba(color, 0.12) + darkened текст тега */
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

interface NoteGridCardProps {
  note: NoteItem;
  onOpen: (note: NoteItem) => void;
  onContext: (note: NoteItem, point: ContextPoint) => void;
}

const NoteGridCard: React.FC<NoteGridCardProps> = ({ note, onOpen, onContext }) => {
  const { pressing, handlers } = useLongPress((pt) => onContext(note, pt));

  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={IOS_POPOVER_SPRING}
      whileTap={{ scale: 0.95 }}
      className={`note-card ${pressing ? 'is-pressing' : ''}`}
      onClick={() => onOpen(note)}
      {...handlers}
    >
      <h3 className="note-card-title">{note.title}</h3>
      <p className="note-card-body">{note.body}</p>
      <div className="note-card-footer">
        <span className="note-card-date">{note.date}</span>
        <span className="note-tag-pill" style={tagPillStyle(note.tagColor)}>
          {note.tag}
        </span>
      </div>
    </motion.button>
  );
};

export const NotesView: React.FC<NotesViewProps> = ({
  modeLabel,
  notes,
  agentSection,
  onSelectAgentSection,
  onOpenAgentMenu,
  onBack,
  onOpenNote,
  onCreateNote,
  onDeleteNote,
  onDuplicateNote,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagIdx, setTagIdx] = useState(1);
  const [ctxNote, setCtxNote] = useState<{ note: NoteItem; point: ContextPoint } | null>(null);

  const filtered = query.trim()
    ? notes.filter(
        (n) =>
          n.title.toLowerCase().includes(query.trim().toLowerCase()) ||
          n.body.toLowerCase().includes(query.trim().toLowerCase()) ||
          n.tag.toLowerCase().includes(query.trim().toLowerCase())
      )
    : notes;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const tag = TAG_PRESETS[tagIdx];
    onCreateNote(title.trim(), body.trim() || 'Новая заметка', tag.label, tag.color);
    setTitle('');
    setBody('');
    setCreating(false);
  };

  return (
    <>
      <header className="detail-header">
        <div className="detail-header-left">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="mobile-back-btn mobile-only"
            onClick={onBack}
            aria-label="Назад"
          >
            <ChevronLeftIcon size={20} />
          </motion.button>
          <div className="detail-header-center">
            <img src={ASSETS.icons.agentLogo} alt="" className="icon-24 svg-adapt" />
            <div className="detail-title-group">
              <span className="detail-title">Агент Мост</span>
              {modeLabel && (
                <span className="detail-subtitle online">Контекст: {modeLabel}</span>
              )}
            </div>
          </div>
        </div>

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

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className="icon-circle-btn"
          onClick={() => {
            setSearchOpen((v) => !v);
            if (searchOpen) setQuery('');
          }}
          aria-label="Поиск заметок"
        >
          <SearchIcon size={20} />
        </motion.button>
      </header>

      <div className="workspace-scroll">
        <AnimatePresence initial={false}>
          {searchOpen && (
            <motion.div
              style={{ padding: '10px 16px 0', overflow: 'hidden' }}
              initial={{ opacity: 0, scale: 0.94, height: 0 }}
              animate={{ opacity: 1, scale: 1, height: 'auto' }}
              exit={{ opacity: 0, scale: 0.94, height: 0 }}
              transition={IOS_POPOVER_SPRING}
            >
              <div className="search-bar-inline" style={{ marginTop: 0 }}>
                <SearchIcon size={16} style={{ opacity: 0.55 }} />
                <input
                  type="text"
                  placeholder="Поиск по заметкам и тегам…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="section-heading-row">
          <h1 className="section-heading">Заметки</h1>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn green"
            onClick={() => setCreating(true)}
            title="Новая заметка"
            aria-label="Создать заметку"
          >
            <PencilIcon size={20} />
          </motion.button>
        </div>

        <div className="notes-grid">
          <AnimatePresence initial={false}>
            {filtered.map((note) => (
              <NoteGridCard
                key={note.id}
                note={note}
                onOpen={onOpenNote}
                onContext={(n, point) => setCtxNote({ note: n, point })}
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="workspace-bottom-fab">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            className="menu-green-pill"
            onClick={onOpenAgentMenu}
          >
            <MenuIcon size={20} />
            <span>Меню</span>
          </motion.button>
        </div>
      </div>

      {/* Create Note Bottom Sheet */}
      <BottomSheet
        open={creating}
        onClose={() => setCreating(false)}
        ariaLabel="Новая заметка"
      >
        <form onSubmit={handleSubmit}>
          <h2 className="sheet-title" style={{ marginBottom: 14 }}>
            Новая заметка
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              type="text"
              className="field-input"
              placeholder="Заголовок"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
            <textarea
              className="field-input"
              rows={4}
              placeholder="Текст заметки…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{ resize: 'vertical' }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {TAG_PRESETS.map((t, i) => (
                <motion.button
                  key={t.label}
                  type="button"
                  whileTap={{ scale: 0.93 }}
                  className="note-tag-pill"
                  style={{
                    ...tagPillStyle(t.color),
                    padding: '5px 12px',
                  }}
                  onClick={() => setTagIdx(i)}
                >
                  {t.label}
                </motion.button>
              ))}
            </div>
            <motion.button type="submit" whileTap={{ scale: 0.96 }} className="primary-green-btn">
              Сохранить заметку
            </motion.button>
          </div>
        </form>
      </BottomSheet>

      {/* Long-press Note Context Menu */}
      <ContextMenuPopover
        open={Boolean(ctxNote)}
        anchor={ctxNote?.point ?? null}
        title={ctxNote?.note.title}
        actions={
          ctxNote
            ? [
                {
                  id: 'open',
                  label: 'Открыть заметку',
                  icon: <NoteIcon size={17} />,
                  onSelect: () => onOpenNote(ctxNote.note),
                },
                ...(onDuplicateNote
                  ? [
                      {
                        id: 'dup',
                        label: 'Дублировать',
                        icon: <CopyIcon size={17} />,
                        onSelect: () => onDuplicateNote(ctxNote.note),
                      },
                    ]
                  : []),
                ...(onDeleteNote
                  ? [
                      {
                        id: 'del',
                        label: 'Удалить заметку',
                        icon: <TrashIcon size={17} />,
                        danger: true,
                        onSelect: () => onDeleteNote(ctxNote.note.id),
                      },
                    ]
                  : []),
              ]
            : []
        }
        onClose={() => setCtxNote(null)}
      />
    </>
  );
};
