import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { AgentSection, MaterialFolder } from '../types';
import {
  ChevronLeftIcon,
  CloseIcon,
  FolderIcon,
  FolderPlusIcon,
  LinkIcon,
  MenuIcon,
  SearchIcon,
} from './Icons';
import {
  BottomSheet,
  ContextMenuPopover,
  ContextPoint,
  IOS_LAYOUT_SPRING,
  IOS_POPOVER_SPRING,
  useLongPress,
} from './MotionPrimitives';

interface MaterialsViewProps {
  modeLabel?: string;
  folders: MaterialFolder[];
  agentSection: AgentSection;
  onSelectAgentSection: (section: AgentSection) => void;
  onOpenAgentMenu: () => void;
  onBack: () => void;
  onAddFolder: (title: string) => void;
  onNotify?: (msg: string) => void;
}

const AGENT_TABS: { id: AgentSection; label: string }[] = [
  { id: 'chat', label: 'Чат' },
  { id: 'plans', label: 'Планы' },
  { id: 'materials', label: 'Материалы' },
  { id: 'notes', label: 'Заметки' },
];

interface FolderCardBtnProps {
  folder: MaterialFolder;
  onOpen: (folder: MaterialFolder) => void;
  onContext: (folder: MaterialFolder, point: ContextPoint) => void;
}

const FolderCardBtn: React.FC<FolderCardBtnProps> = ({ folder, onOpen, onContext }) => {
  const hasCrop = Boolean(folder.previewCrop);
  const { pressing, handlers } = useLongPress((pt) => onContext(folder, pt));

  return (
    <motion.button
      type="button"
      layout
      whileTap={{ scale: 0.94 }}
      className={`folder-card ${pressing ? 'is-pressing' : ''}`}
      onClick={() => onOpen(folder)}
      {...handlers}
    >
      <div className="folder-graphic">
        <img src={ASSETS.icons.folderTab} alt="" className="folder-tab-svg" />
        <div className="folder-preview-box">
          {hasCrop ? (
            <img
              src={folder.previewSrc}
              alt=""
              className="avatar-img-crop"
              style={{
                width: folder.previewCrop?.width,
                height: folder.previewCrop?.height,
                left: folder.previewCrop?.left,
                top: folder.previewCrop?.top,
              }}
            />
          ) : (
            <img src={folder.previewSrc} alt="" className="avatar-img-fill" />
          )}
        </div>
        <div className="folder-front" />
      </div>
      <p className="folder-title">{folder.title}</p>
      <span className="folder-date">{folder.date}</span>
    </motion.button>
  );
};

export const MaterialsView: React.FC<MaterialsViewProps> = ({
  modeLabel,
  folders,
  agentSection,
  onSelectAgentSection,
  onOpenAgentMenu,
  onBack,
  onAddFolder,
  onNotify,
}) => {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeFolder, setActiveFolder] = useState<MaterialFolder | null>(null);
  const lastFolderRef = useRef<MaterialFolder | null>(null);
  if (activeFolder) lastFolderRef.current = activeFolder;
  const shownFolder = activeFolder ?? lastFolderRef.current;

  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [ctxFolder, setCtxFolder] = useState<{
    folder: MaterialFolder;
    point: ContextPoint;
  } | null>(null);

  const filtered = query.trim()
    ? folders.filter((f) => f.title.toLowerCase().includes(query.trim().toLowerCase()))
    : folders;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddFolder(newTitle.trim());
    setNewTitle('');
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
          aria-label="Поиск материалов"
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
                  placeholder="Найти папку…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoFocus
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="section-heading-row">
          <h1 className="section-heading">Материалы</h1>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn green"
            onClick={() => setCreating(true)}
            title="Создать папку"
            aria-label="Новая папка"
          >
            <FolderPlusIcon size={20} />
          </motion.button>
        </div>

        <div className="materials-grid">
          {filtered.map((folder) => (
            <FolderCardBtn
              key={folder.id}
              folder={folder}
              onOpen={setActiveFolder}
              onContext={(f, point) => setCtxFolder({ folder: f, point })}
            />
          ))}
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

      {/* Folder Preview Bottom Sheet */}
      <BottomSheet
        open={Boolean(activeFolder)}
        onClose={() => setActiveFolder(null)}
        ariaLabel="Содержимое папки"
      >
        {shownFolder && (
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 19, fontWeight: 600 }}>
                  {shownFolder.title.replace(/\n/g, ' ')}
                </h2>
                <div style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
                  Обновлено: {shownFolder.date} · {shownFolder.items.length} файлов
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                className="icon-circle-btn"
                onClick={() => setActiveFolder(null)}
              >
                <CloseIcon size={18} />
              </motion.button>
            </div>

            <div
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                height: 140,
                marginBottom: 14,
                position: 'relative',
              }}
            >
              <img src={shownFolder.previewSrc} alt="" className="avatar-img-fill" />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {shownFolder.items.map((item) => (
                <motion.div
                  key={item.name}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'var(--bg-subpage)',
                    cursor: 'pointer',
                  }}
                  onClick={() => onNotify?.(`Открыт файл «${item.name}»`)}
                >
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {item.type} · {item.size}
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{item.date}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </BottomSheet>

      {/* Create Folder Bottom Sheet */}
      <BottomSheet
        open={creating}
        onClose={() => setCreating(false)}
        ariaLabel="Новая папка"
      >
        <form onSubmit={handleCreate}>
          <h2 className="sheet-title" style={{ marginBottom: 12 }}>
            Новая папка
          </h2>
          <input
            type="text"
            className="field-input"
            placeholder="Например: Идеи для отпуска"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            autoFocus
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            className="primary-green-btn"
            style={{ marginTop: 14 }}
          >
            Создать папку
          </motion.button>
        </form>
      </BottomSheet>

      {/* Folder Long-Press Context Menu */}
      <ContextMenuPopover
        open={Boolean(ctxFolder)}
        anchor={ctxFolder?.point ?? null}
        title={ctxFolder?.folder.title.replace(/\n/g, ' ')}
        actions={
          ctxFolder
            ? [
                {
                  id: 'open',
                  label: 'Открыть папку',
                  hint: `${ctxFolder.folder.items.length} файлов`,
                  icon: <FolderIcon size={17} />,
                  onSelect: () => setActiveFolder(ctxFolder.folder),
                },
                {
                  id: 'share',
                  label: 'Поделиться ссылкой',
                  icon: <LinkIcon size={17} />,
                  onSelect: () =>
                    onNotify?.(
                      `Ссылка на папку «${ctxFolder.folder.title.replace(/\n/g, ' ')}» скопирована`
                    ),
                },
              ]
            : []
        }
        onClose={() => setCtxFolder(null)}
      />
    </>
  );
};
