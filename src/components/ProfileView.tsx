import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { MOOD_OPTIONS } from '../data/mockData';
import { AppModeConfig } from '../types';
import {
  BellIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  FolderIcon,
  IdBadgeIcon,
  LockIcon,
  MoreHorizontalIcon,
  ShareIcon,
  SlidersIcon,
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
  onStartCall: () => void;
  onNotify: (msg: string) => void;
}

type SettingsSheetKind = 'privacy' | 'contacts' | 'account' | null;

export const ProfileView: React.FC<ProfileViewProps> = ({
  mode,
  modeModalOpen = false,
  notificationsEnabled,
  onToggleNotifications,
  theme,
  onCycleTheme,
  onOpenModeModal,
  onStartCall,
  onNotify,
}) => {
  const [mood, setMood] = useState(mode.defaultMood);
  const [moodOpen, setMoodOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<ContextPoint | null>(null);
  const [settingsSheet, setSettingsSheet] = useState<SettingsSheetKind>(null);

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
        <div className="profile-hero" style={{ paddingTop: 0, paddingBottom: 20 }}>
          <div
            className="profile-hero-topbar"
            style={{ paddingTop: 'calc(var(--safe-top, 50px) + 4px)', marginBottom: 12 }}
          >
            <ModeHeaderTrigger
              label={mode.label}
              open={modeModalOpen}
              showDot={false}
              onClick={onOpenModeModal}
            />

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              className="icon-circle-btn"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setMenuAnchor({ x: rect.right - 12, y: rect.bottom + 6 });
              }}
              aria-label="Дополнительно"
              title="Меню профиля"
            >
              <MoreHorizontalIcon size={20} />
            </motion.button>
          </div>

          <motion.div
            key={mode.id}
            className="profile-avatar-wrap"
            initial={{ scale: 0.92, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={IOS_POPOVER_SPRING}
          >
            <img
              src={ASSETS.profileAvatar}
              alt={mode.profileName}
              className="avatar-img-crop"
              style={{ width: '100%', height: '163.17%', left: '-0.04%', top: '0.08%' }}
            />
          </motion.div>

          <motion.h1
            key={`name-${mode.id}`}
            className="profile-name"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {mode.profileName}
          </motion.h1>

          <div className="mood-anchor-wrap">
          {moodOpen && <div className="mood-backdrop-dismiss" onClick={() => setMoodOpen(false)} />}
          {/* Tactile Mood Pill Trigger */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            className="mood-pill-btn profile-status-pill"
            aria-expanded={moodOpen}
            onClick={() => setMoodOpen((v) => !v)}
          >
            <span>{mood.emoji}</span>
            <span>{mood.text}</span>
            <motion.span
              style={{ display: 'inline-flex', alignItems: 'center' }}
              animate={{ rotate: moodOpen ? 180 : 0 }}
              transition={IOS_POPOVER_SPRING}
            >
              <ChevronDownIcon size={16} />
            </motion.span>
          </motion.button>

          {/* Animated Mood Pills Popover (scale + opacity) */}
          <AnimatePresence>
            {moodOpen && (
              <motion.div
                className="mood-pills-popover"
                initial={{ opacity: 0, scale: 0.86, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.88, y: -6 }}
                transition={IOS_POPOVER_SPRING}
              >
                {MOOD_OPTIONS.map((m, idx) => {
                  const active = m.text === mood.text;
                  return (
                    <motion.button
                      key={m.text}
                      type="button"
                      initial={{ opacity: 0, scale: 0.8, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 450,
                        damping: 28,
                        delay: idx * 0.025,
                      }}
                      whileTap={{ scale: 0.94 }}
                      className={`mood-pill-btn option ${active ? 'selected' : ''}`}
                      onClick={() => {
                        setMood(m);
                        setMoodOpen(false);
                        onNotify(`Статус обновлён: ${m.emoji} ${m.text}`);
                      }}
                    >
                      <span>{m.emoji}</span>
                      <span>{m.text}</span>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>

        <div className="profile-cards-wrap">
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
          </div>

          <div className="settings-card">
            <motion.div
              whileTap={{ scale: 0.985 }}
              className="settings-row"
              style={{ cursor: 'pointer' }}
              onClick={onToggleNotifications}
            >
              <span className="settings-icon">
                <BellIcon size={20} />
              </span>
              <span className="settings-label">Уведомления</span>
              <button
                type="button"
                role="switch"
                aria-checked={notificationsEnabled}
                className={`ios-toggle ${notificationsEnabled ? 'on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleNotifications();
                }}
              >
                <motion.span
                  layout
                  transition={IOS_LAYOUT_SPRING}
                  className="ios-toggle-knob"
                />
              </button>
            </motion.div>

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
              onClick={onCycleTheme}
            >
              <span className="settings-icon">
                <ThemeIcon size={20} />
              </span>
              <span className="settings-label">Тема оформления</span>
              <span className="settings-value">{themeLabel}</span>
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
              onClick={() => setSettingsSheet('privacy')}
            >
              <span className="settings-icon">
                <LockIcon size={20} />
              </span>
              <span className="settings-label">Конфиденциальность</span>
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
