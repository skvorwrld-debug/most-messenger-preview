import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AgentSection, MaterialFolder } from '../types';
import { AgentHeader } from './AgentView';
import {
  ChevronRightIcon,
  CloseIcon,
  FolderIcon,
  HeartIcon,
  LinkIcon,
  MenuIcon,
  NoteIcon,
  PlusIcon,
  SearchIcon,
} from './Icons';
import {
  BottomSheet,
  ContextMenuPopover,
  ContextPoint,
  IOS_POPOVER_SPRING,
  useLongPress,
} from './MotionPrimitives';

interface FilesViewProps {
  modeLabel?: string;
  folders: MaterialFolder[];
  initialFolderId?: string;
  agentSection: AgentSection;
  onSelectAgentSection: (section: AgentSection) => void;
  onOpenAgentMenu: () => void;
  onBack: () => void;
  onAddFolder: (title: string) => void;
  onNotify?: (msg: string) => void;
}

const filePlural = new Intl.PluralRules('ru');

function fileCount(folder: MaterialFolder) {
  const count = folder.items.length;
  const plural = filePlural.select(count);
  const noun = plural === 'one' ? 'файл' : plural === 'few' ? 'файла' : 'файлов';
  return `${count} ${noun}`;
}

function DocumentCover() {
  return (
    <span className="files-document">
      <small>ЛИЧНЫЙ АРХИВ</small>
      <strong>Мои документы</strong>
      <span className="files-document-rule" />
      <span>Паспорт и удостоверения</span>
      <span>Справки и страховые полисы</span>
      <span>Доверенности и копии</span>
      <span className="files-document-lines" />
      <span className="files-document-lines files-document-lines--short" />
    </span>
  );
}

interface FolderStackProps extends Pick<MaterialFolder, 'title' | 'coverStyle' | 'previewSrc' | 'previewCrop' | 'sharedWith'> {
  countLabel: string;
}

export function FolderStack({ title, countLabel, coverStyle, previewSrc, previewCrop, sharedWith }: FolderStackProps) {
  const pocket = coverStyle === 'contracts' || coverStyle === 'travel' || coverStyle === 'birthday';

  return (
    <>
      <span className={`files-stack files-stack--${coverStyle ?? 'plain'}`} aria-hidden="true">
        <span className="files-stack-paper files-stack-paper--back" />
        <span className="files-stack-paper files-stack-paper--middle" />
        <span className="files-stack-cover">
          {coverStyle === 'documents' ? (
            <DocumentCover />
          ) : previewSrc ? (
            <img
              src={previewSrc}
              className={previewCrop ? 'avatar-img-crop' : 'avatar-img-fill'}
              style={previewCrop}
              alt=""
            />
          ) : (
            <FolderIcon size={34} />
          )}
        </span>
        {pocket && <span className="files-stack-pocket" />}
        {coverStyle === 'wedding' && (
          <span className="files-wedding-badge"><HeartIcon size={17} /></span>
        )}
        {coverStyle === 'design' && <span className="files-pdf-badge">PDF</span>}
        {sharedWith && <img className="files-friend-badge" src={sharedWith.avatarSrc} alt="" />}
      </span>
      <span className="files-folder-title">{title.replace(/\n/g, ' ')}</span>
      <span className="files-folder-count">
        {countLabel}
        {sharedWith && ` · +${sharedWith.count} друзей`}
      </span>
    </>
  );
}

interface FolderCardProps {
  folder: MaterialFolder;
  onOpen: (trigger: HTMLButtonElement) => void;
  onContext: (point: ContextPoint) => void;
}

function FolderCard({ folder, onOpen, onContext }: FolderCardProps) {
  const { pressing, handlers } = useLongPress(onContext);

  return (
    <button
      type="button"
      className={`files-folder${pressing ? ' is-pressing' : ''}`}
      aria-haspopup="dialog"
      onClick={(event) => onOpen(event.currentTarget)}
      {...handlers}
    >
      <FolderStack {...folder} countLabel={fileCount(folder)} />
    </button>
  );
}

type FilesSheet =
  | { kind: 'folders' }
  | { kind: 'create' }
  | { kind: 'detail'; folder: MaterialFolder };

export function FilesView({
  modeLabel,
  folders,
  initialFolderId,
  agentSection,
  onSelectAgentSection,
  onOpenAgentMenu,
  onBack,
  onAddFolder,
  onNotify,
}: FilesViewProps) {
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const sheetTrigger = useRef<HTMLButtonElement | null>(null);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sheet, setSheet] = useState<FilesSheet | null>(() => {
    const initialFolder = folders.find(({ id }) => id === initialFolderId);
    return initialFolder ? { kind: 'detail', folder: initialFolder } : null;
  });
  const [newTitle, setNewTitle] = useState('');
  const [context, setContext] = useState<{ folder: MaterialFolder; point: ContextPoint } | null>(null);

  const search = query.trim().toLowerCase();
  const filtered = folders.filter((folder) => folder.title.replace(/\n/g, ' ').toLowerCase().includes(search));
  const folder = sheet?.kind === 'detail' ? sheet.folder : null;
  const sheetTitle = folder?.title.replace(/\n/g, ' ') ?? (sheet?.kind === 'create' ? 'Новая папка' : 'Папки');

  function openSheet(next: FilesSheet, trigger: HTMLButtonElement) {
    sheetTrigger.current = trigger;
    setSheet(next);
  }

  function closeSheet() {
    setSheet(null);
    const trigger = sheetTrigger.current;
    sheetTrigger.current = null;
    requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
  }

  function createFolder(event: React.FormEvent) {
    event.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    onAddFolder(title);
    setQuery('');
    scrollRef.current?.scrollTo({ top: 0 });
    closeSheet();
  }

  return (
    <>
      <AgentHeader
        modeLabel={modeLabel}
        inert={Boolean(sheet)}
        activeSection={agentSection}
        onSelectSection={onSelectAgentSection}
        onBack={onBack}
      >
        <motion.button
          type="button"
          className="icon-circle-btn"
          whileTap={{ scale: 0.92 }}
          onClick={() => {
            setSearchOpen(!searchOpen);
            setQuery('');
            scrollRef.current?.scrollTo({ top: 0 });
          }}
          aria-label="Поиск папок"
          aria-expanded={searchOpen}
        >
          <SearchIcon size={20} />
        </motion.button>
      </AgentHeader>

      <section className="files-view" aria-labelledby="files-heading" inert={Boolean(sheet)}>
        <div ref={scrollRef} className="files-scroll">
          <div className="files-heading-row">
            <h1 id="files-heading">Файлы</h1>
              <button
                type="button"
                className="files-icon"
                onClick={onOpenAgentMenu}
                aria-label="Меню Агента Мост"
              >
              <MenuIcon size={20} />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {searchOpen && (
              <motion.div
                className="files-search"
                initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={IOS_POPOVER_SPRING}
              >
                <div className="search-bar-inline">
                  <SearchIcon size={16} aria-hidden="true" />
                  <input
                    type="search"
                    aria-label="Найти папку"
                    placeholder="Найти папку…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    autoFocus
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {filtered.length > 0 ? (
            <div className="files-grid">
              {filtered.map((item) => (
                <FolderCard
                  key={item.id}
                  folder={item}
                  onOpen={(trigger) => openSheet({ kind: 'detail', folder: item }, trigger)}
                  onContext={(point) => setContext({ folder: item, point })}
                />
              ))}
            </div>
          ) : (
            <p className="files-empty" role="status">{search ? 'Папки не найдены' : 'Пока нет папок'}</p>
          )}
        </div>

        <div className="files-action-bar" role="group" aria-label="Действия с папками">
          <button
            type="button"
            className="files-action files-action--primary"
            aria-haspopup="dialog"
            onClick={(event) => {
              setNewTitle('');
              openSheet({ kind: 'create' }, event.currentTarget);
            }}
          >
            <PlusIcon size={16} aria-hidden="true" />
            Новый
          </button>
          <button
            type="button"
            className="files-action"
            aria-haspopup="dialog"
            onClick={(event) => openSheet({ kind: 'folders' }, event.currentTarget)}
          >
            Папки
          </button>
        </div>
      </section>

      <BottomSheet open={Boolean(sheet)} onClose={closeSheet} ariaLabel={sheetTitle}>
        {sheet && (
          <div className="files-sheet" key={sheet.kind}>
            <div className="files-sheet-heading">
              <div>
                <h2>{sheetTitle}</h2>
                {folder && <p>{fileCount(folder)} · {folder.date}</p>}
              </div>
              <button
                type="button"
                className="files-icon"
                onClick={closeSheet}
                aria-label="Закрыть"
                autoFocus={sheet.kind !== 'create'}
              >
                <CloseIcon size={18} />
              </button>
            </div>

            {folder && (
              folder.items.length > 0 ? (
                <ul className="files-sheet-list">
                  {folder.items.map((item) => {
                    const content = (
                      <>
                        <span className="files-item-icon"><NoteIcon size={18} /></span>
                        <span className="files-item-info">
                          <span className="files-item-name">{item.name}</span>
                          <small>{item.type} · {item.size}</small>
                        </span>
                        <small className="files-item-date">{item.date}</small>
                      </>
                    );
                    return item.url ? (
                      <li key={item.name}>
                        <a className="files-sheet-row files-folder-link" href={item.url} download={item.name}>{content}</a>
                      </li>
                    ) : <li key={item.name} className="files-sheet-row">{content}</li>;
                  })}
                </ul>
              ) : (
                <p className="files-empty">В этой папке пока нет файлов</p>
              )
            )}

            {sheet.kind === 'folders' && (
              <ul className="files-sheet-list">
                {folders.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="files-sheet-row files-folder-link"
                      onClick={() => setSheet({ kind: 'detail', folder: item })}
                    >
                      <span className="files-item-icon"><FolderIcon size={18} /></span>
                      <span className="files-item-info">
                        <span className="files-item-name">{item.title.replace(/\n/g, ' ')}</span>
                        <small>{fileCount(item)}</small>
                      </span>
                      <ChevronRightIcon size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {sheet.kind === 'create' && (
              <form className="files-create-form" onSubmit={createFolder}>
                <label htmlFor="files-new-name">Название</label>
                <input
                  id="files-new-name"
                  className="field-input"
                  placeholder="Например, идеи для отпуска"
                  value={newTitle}
                  onChange={(event) => setNewTitle(event.target.value)}
                  autoFocus
                />
                <button type="submit" className="primary-green-btn" disabled={!newTitle.trim()}>
                  Создать папку
                </button>
              </form>
            )}
          </div>
        )}
      </BottomSheet>

      <ContextMenuPopover
        open={Boolean(context)}
        anchor={context?.point ?? null}
        title={context?.folder.title.replace(/\n/g, ' ')}
        actions={context ? [
          {
            id: 'open',
            label: 'Открыть папку',
            hint: fileCount(context.folder),
            icon: <FolderIcon size={17} />,
            onSelect: () => setSheet({ kind: 'detail', folder: context.folder }),
          },
          {
            id: 'share',
            label: 'Поделиться ссылкой',
            icon: <LinkIcon size={17} />,
            onSelect: () => onNotify?.(`Ссылка на папку «${context.folder.title.replace(/\n/g, ' ')}» скопирована`),
          },
        ] : []}
        onClose={() => setContext(null)}
      />
    </>
  );
}
