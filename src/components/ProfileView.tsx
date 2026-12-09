import React, { useEffect, useId, useRef, useState } from 'react';
import { LayoutGroup, motion, useAnimate, useReducedMotion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { MOOD_OPTIONS } from '../data/mockData';
import { AppModeConfig } from '../types';
import { PhotoViewer } from './ChatView';
import {
  AgentIcon,
  BellIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CocktailIcon,
  CoffeeIcon,
  CopyIcon,
  DesignIcon,
  FilmIcon,
  FlameIcon,
  FolderIcon,
  HeadphonesIcon,
  IdBadgeIcon,
  LaptopIcon,
  LockIcon,
  MoreHorizontalIcon,
  MusicIcon,
  PawIcon,
  PlaneIcon,
  ShareIcon,
  SlidersIcon,
  SparkIcon,
  SunIcon,
  TactileActionButton,
  ThemeIcon,
  UsersIcon,
  VideoIcon,
} from './Icons';
import {
  BottomSheet,
  ContextMenuPopover,
  ContextPoint,
  IOS_LAYOUT_SPRING,
  IOS_POPOVER_SPRING,
  ModeHeaderTrigger,
} from './MotionPrimitives';

interface ProfileViewProps {
  mode: AppModeConfig;
  modeModalOpen?: boolean;
  notificationsEnabled: boolean;
  onToggleNotifications: () => void;
  theme: 'system' | 'light' | 'dark';
  onCycleTheme: () => void;
  onOpenModeModal: () => void;
  onOpenAgentMenu: () => void;
  onStartCall: () => void;
  onNotify: (msg: string) => void;
}

type SettingsSheetKind = 'privacy' | 'contacts' | 'account' | null;

const PROFILE_STICKERS = [
  { id: 'chili', label: 'Пламя', Icon: FlameIcon },
  { id: 'spark', label: 'Искра', Icon: SparkIcon },
  { id: 'cocktail', label: 'Коктейль', Icon: CocktailIcon },
  { id: 'design', label: 'Цветные блоки', Icon: DesignIcon },
] as const;

const PROFILE_INTERESTS = [
  { color: 'lilac', Icon: SparkIcon, label: '24' },
  { color: 'amber', Icon: PawIcon, label: 'Люблю собак' },
  { color: 'blue', Icon: DesignIcon, label: 'Дизайн' },
  { color: 'pink', Icon: MusicIcon, label: 'Музыка' },
] as const;

const MOOD_ICONS: Record<string, typeof SunIcon> = {
  '🌴': SunIcon,
  '💻': LaptopIcon,
  '🎬': FilmIcon,
  '☕️': CoffeeIcon,
  '✈️': PlaneIcon,
  '🎧': HeadphonesIcon,
};

const MoodIcon: React.FC<{ emoji: string }> = ({ emoji }) => {
  const Icon = MOOD_ICONS[emoji] ?? SunIcon;
  return <Icon size={18} />;
};

const PROFILE_MEMORIES = [
  { src: ASSETS.feedCoffee, label: 'Кофе' },
  { src: ASSETS.feedMountains, label: 'Горы' },
  { src: ASSETS.feedFashion, label: 'Уличная мода' },
] as const;
const PROFILE_MEMORY_PHOTOS = PROFILE_MEMORIES.map(({ src }) => src);

export const ProfileView: React.FC<ProfileViewProps> = ({
  mode,
  modeModalOpen = false,
  notificationsEnabled,
  onToggleNotifications,
  theme,
  onCycleTheme,
  onOpenModeModal,
  onOpenAgentMenu,
  onStartCall,
  onNotify,
}) => {
  const [mood, setMood] = useState(mode.defaultMood);
  const [moodOpen, setMoodOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<ContextPoint | null>(null);
  const [settingsSheet, setSettingsSheet] = useState<SettingsSheetKind>(null);
  const [memoryIndex, setMemoryIndex] = useState<number | null>(null);
  const memoriesTitleId = useId();
  const moodOptionsId = useId();
  const moodButtonRef = useRef<HTMLButtonElement>(null);
  const [stickerScope, animateSticker] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();

  // Interactive toggles inside Settings Bottom Sheets
  const [callPresenceVisible, setCallPresenceVisible] = useState(true);
  const [modeIsolation, setModeIsolation] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [autoSyncContacts, setAutoSyncContacts] = useState(true);

  useEffect(() => {
    setMood(mode.defaultMood);
  }, [mode.id, mode.defaultMood]);

  const themeLabel =
    theme === 'system' ? 'Системная' : theme === 'light' ? 'Светлая' : 'Тёмная';

  return (
    <div className="screen-column-root">
      <div className="profile-view">
        <div className="profile-hero">
          <div className="profile-hero-topbar">
            <ModeHeaderTrigger
              label={mode.label}
              open={modeModalOpen}
              showDot={false}
              onClick={onOpenModeModal}
            />

            <TactileActionButton
              icon={MoreHorizontalIcon}
              accent="indigo"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setMenuAnchor({ x: rect.right - 12, y: rect.bottom + 6 });
              }}
              aria-label="Дополнительно"
              aria-expanded={Boolean(menuAnchor)}
              title="Меню профиля"
            />
          </div>

          <div className="profile-hero-art" ref={stickerScope}>
            <motion.div
              key={mode.id}
              className="profile-avatar-wrap"
              initial={reduceMotion ? false : { scale: 0.94, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={IOS_POPOVER_SPRING}
            >
              <img src={ASSETS.profileAvatar} alt="" />
            </motion.div>

            {PROFILE_STICKERS.map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                className={`profile-sticker profile-sticker--${id}`}
                aria-label={label}
                onClick={(event) => {
                  if (reduceMotion) return;
                  void animateSticker(
                    event.currentTarget,
                    { scale: [1, 0.92, 1.1, 1], rotate: [0, -5, 6, 0] },
                    { duration: 0.42, times: [0, 0.2, 0.52, 1] },
                  );
                }}
              >
                <Icon size={38} />
              </button>
            ))}
          </div>
        </div>

        <header className="profile-identity">
          <motion.h1
            key={`name-${mode.id}`}
            className="profile-name"
            initial={reduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {mode.profileName}
          </motion.h1>
          <p className="profile-stats">345 контактов · 28 общих чатов</p>
          <p className="profile-bio">Дизайн интерфейсов · Путешествия и кино</p>
          <ul className="profile-interests" aria-label="Интересы">
            {PROFILE_INTERESTS.map(({ color, Icon, label }) => (
              <li key={color} className={`profile-interest profile-interest--${color}`}>
                <Icon size={14} />{label}
              </li>
            ))}
          </ul>
        </header>

        <section className="profile-memories" aria-labelledby={memoriesTitleId}>
          <h2 id={memoriesTitleId}>Воспоминания дня</h2>
          <p>Моменты из общих чатов с близкими</p>
          <div className="profile-memory-collage">
            {PROFILE_MEMORIES.map(({ src, label }, index) => (
              <button
                key={src}
                type="button"
                className="profile-memory-card"
                aria-label={`Открыть фото: ${label}`}
                aria-haspopup="dialog"
                onClick={() => setMemoryIndex(index)}
              >
                <img src={src} alt="" draggable={false} />
              </button>
            ))}
          </div>
        </section>

        <div className="profile-cards-wrap">
          <div className="settings-card">
            <button
              ref={moodButtonRef}
              type="button"
              className="settings-row profile-status-row"
              aria-expanded={moodOpen}
              aria-controls={moodOptionsId}
              onClick={() => setMoodOpen((open) => !open)}
            >
              <span className="settings-icon"><MoodIcon emoji={mood.emoji} /></span>
              <span className="settings-label">
                Статус в Мосте
                <span className="profile-status-value">{mood.text}</span>
              </span>
              <ChevronDownIcon size={16} className="settings-chevron" />
            </button>
            <div className="profile-mood-options" id={moodOptionsId} hidden={!moodOpen}>
              {MOOD_OPTIONS.map((option) => (
                <button
                  key={option.text}
                  type="button"
                  className="profile-mood-option"
                  aria-pressed={option.text === mood.text}
                  onClick={() => {
                    setMood(option);
                    setMoodOpen(false);
                    moodButtonRef.current?.focus();
                    onNotify(`Статус обновлён: ${option.emoji} ${option.text}`);
                  }}
                >
                  <MoodIcon emoji={option.emoji} /> {option.text}
                </button>
              ))}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={onOpenAgentMenu}
              aria-haspopup="dialog"
            >
              <span className="settings-icon">
                <AgentIcon />
              </span>
              <span className="settings-label">Агент Мост</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={onCycleTheme}
            >
              <span className="settings-icon">
                <ThemeIcon size={20} />
              </span>
              <span className="settings-label">Тёмная тема</span>
              <span className="settings-value">{themeLabel}</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>

            <motion.button
              type="button"
              role="switch"
              aria-checked={notificationsEnabled}
              whileTap={{ scale: 0.985 }}
              className="settings-row"
              onClick={onToggleNotifications}
            >
              <span className="settings-icon">
                <BellIcon size={20} />
              </span>
              <span className="settings-label">Уведомления</span>
              <span className={`ios-toggle ${notificationsEnabled ? 'on' : ''}`} aria-hidden="true">
                <motion.span layout transition={IOS_LAYOUT_SPRING} className="ios-toggle-knob" />
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={() => setSettingsSheet('privacy')}
            >
              <span className="settings-icon">
                <LockIcon size={20} />
              </span>
              <span className="settings-label">Конфиденциальность</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>
          </div>

          <div className="settings-card">
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={() => onNotify(`Контакт (${mode.contactLabel}) скопирован`)}
            >
              <span className="settings-icon">
                <ShareIcon size={20} />
              </span>
              <span className="settings-label">Поделиться контактом</span>
              <span className="settings-value">{mode.contactLabel}</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={onOpenModeModal}
            >
              <span className="settings-icon">
                <FolderIcon size={20} />
              </span>
              <span className="settings-label">Папки с чатами</span>
              <span className="settings-value">{mode.folders.length}</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={onStartCall}
            >
              <span className="settings-icon">
                <VideoIcon size={20} />
              </span>
              <span className="settings-label">Настройки звонков</span>
              <span className="settings-value" style={{ color: 'var(--accent-green)' }}>
                Телемост
              </span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={() => setSettingsSheet('contacts')}
            >
              <span className="settings-icon">
                <UsersIcon size={20} />
              </span>
              <span className="settings-label">Настройки контактов</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              className="settings-row"
              onClick={() => setSettingsSheet('account')}
            >
              <span className="settings-icon">
                <IdBadgeIcon size={20} />
              </span>
              <span className="settings-label">Яндекс ID</span>
              <ChevronRightIcon size={16} className="settings-chevron" />
            </motion.button>
          </div>
        </div>
      </div>

      {memoryIndex !== null && (
        <PhotoViewer
          photos={PROFILE_MEMORY_PHOTOS}
          initialIndex={memoryIndex}
          onClose={() => setMemoryIndex(null)}
        />
      )}

      {/* Top-right Context Menu Popover */}
      <ContextMenuPopover
        open={Boolean(menuAnchor)}
        anchor={menuAnchor}
        title={`${mode.profileName} · ${mode.label}`}
        actions={[
          {
            id: 'copy',
            label: 'Скопировать визитку',
            hint: `Режим «${mode.contactLabel}»`,
            icon: <CopyIcon size={17} />,
            onSelect: () => onNotify(`Визитка (${mode.contactLabel}) скопирована`),
          },
          {
            id: 'modes',
            label: 'Настроить режимы',
            icon: <SlidersIcon size={17} />,
            onSelect: onOpenModeModal,
          },
          {
            id: 'theme',
            label: `Тема: ${themeLabel}`,
            icon: <ThemeIcon size={17} />,
            onSelect: onCycleTheme,
          },
          {
            id: 'privacy',
            label: 'Конфиденциальность',
            icon: <LockIcon size={17} />,
            onSelect: () => setSettingsSheet('privacy'),
          },
        ]}
        onClose={() => setMenuAnchor(null)}
      />

      {/* Settings Bottom Sheet (Конфиденциальность / Контакты / Яндекс ID) */}
      <BottomSheet
        open={Boolean(settingsSheet)}
        onClose={() => setSettingsSheet(null)}
        ariaLabel="Настройки профиля"
      >
        {settingsSheet === 'privacy' && (
          <div>
            <h2 className="sheet-title">Конфиденциальность</h2>
            <div className="sheet-settings-group">
              <div
                className="sheet-toggle-row"
                onClick={() => setCallPresenceVisible((v) => !v)}
              >
                <div>
                  <div className="sheet-toggle-title">Статус в Телемосте</div>
                  <div className="sheet-toggle-desc">
                    Показывать «в звонке / отошёл» контактам режима «{mode.label}»
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={callPresenceVisible}
                  className={`ios-toggle ${callPresenceVisible ? 'on' : ''}`}
                >
                  <motion.span layout transition={IOS_LAYOUT_SPRING} className="ios-toggle-knob" />
                </button>
              </div>

              <div className="sheet-toggle-row" onClick={() => setModeIsolation((v) => !v)}>
                <div>
                  <div className="sheet-toggle-title">Изоляция по режимам</div>
                  <div className="sheet-toggle-desc">
                    Скрывать рабочие чаты и уведомления в режиме «Личное»
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={modeIsolation}
                  className={`ios-toggle ${modeIsolation ? 'on' : ''}`}
                >
                  <motion.span layout transition={IOS_LAYOUT_SPRING} className="ios-toggle-knob" />
                </button>
              </div>

              <div className="sheet-toggle-row" onClick={() => setReadReceipts((v) => !v)}>
                <div>
                  <div className="sheet-toggle-title">Отметки о прочтении</div>
                  <div className="sheet-toggle-desc">Двойные галочки в личных переписках</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={readReceipts}
                  className={`ios-toggle ${readReceipts ? 'on' : ''}`}
                >
                  <motion.span layout transition={IOS_LAYOUT_SPRING} className="ios-toggle-knob" />
                </button>
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="primary-green-btn"
              onClick={() => {
                setSettingsSheet(null);
                onNotify('Настройки конфиденциальности сохранены');
              }}
            >
              Готово
            </motion.button>
          </div>
        )}

        {settingsSheet === 'contacts' && (
          <div>
            <h2 className="sheet-title">Настройки контактов</h2>
            <div className="sheet-settings-group">
              <div className="sheet-toggle-row" onClick={() => setAutoSyncContacts((v) => !v)}>
                <div>
                  <div className="sheet-toggle-title">Синхронизация книги контактов</div>
                  <div className="sheet-toggle-desc">
                    Автоматически распределять контакты по режимам с помощью Агента Мост
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={autoSyncContacts}
                  className={`ios-toggle ${autoSyncContacts ? 'on' : ''}`}
                >
                  <motion.span layout transition={IOS_LAYOUT_SPRING} className="ios-toggle-knob" />
                </button>
              </div>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="primary-green-btn"
              onClick={() => {
                setSettingsSheet(null);
                onNotify('Контакты синхронизированы');
              }}
            >
              Синхронизировать сейчас
            </motion.button>
          </div>
        )}

        {settingsSheet === 'account' && (
          <div>
            <h2 className="sheet-title">Яндекс ID</h2>
            <LayoutGroup id="account-sheet-modes">
              <div className="sheet-settings-group" style={{ padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 999,
                      overflow: 'hidden',
                      flexShrink: 0,
                    }}
                  >
                    <img
                      src={ASSETS.profileAvatar}
                      alt=""
                      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                    />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{mode.profileName}</div>
                    <div style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                      lyudmila.petrova@yandex.ru · Единый вход активен
                    </div>
                  </div>
                </div>
              </div>
            </LayoutGroup>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              className="primary-green-btn"
              onClick={() => {
                setSettingsSheet(null);
                onNotify('Аккаунт Яндекс ID синхронизирован');
              }}
            >
              Закрыть
            </motion.button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
