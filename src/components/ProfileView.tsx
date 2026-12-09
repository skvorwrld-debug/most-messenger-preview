import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  LayoutGroup,
  motion,
  useAnimate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ASSETS, assetUrl } from '../data/assets';
import { MOOD_OPTIONS } from '../data/mockData';
import { AppModeConfig } from '../types';
import { PhotoViewer } from './ChatView';
import {
  AgentIcon,
  BellIcon,
  BellOffIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CoffeeIcon,
  CopyIcon,
  FilmIcon,
  FolderIcon,
  HeadphonesIcon,
  IdBadgeIcon,
  LaptopIcon,
  LockIcon,
  MoreHorizontalIcon,
  PlaneIcon,
  ShareIcon,
  SlidersIcon,
  StarIcon,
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

type SettingsSheetKind = 'privacy' | 'contacts' | 'account' | 'mood' | null;

const PROFILE_STICKER_SPRITE = assetUrl('assets/profile/stickers.png');
const STICKER_IDLE_TRANSITION = { ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' } as const;
const STICKER_TAP_SPRING = { type: 'spring', stiffness: 480, damping: 20 } as const;
const STICKER_GESTURES = {
  hovered: { scale: 1.08 },
  pressed: { scale: 0.86, rotate: 10 },
};

// Trace the ink edge of each 240 × 240 sprite cell so the cutout follows the theme.
const PROFILE_STICKERS = [
  {
    id: 'chili',
    label: 'Перец и пламя',
    offset: [0, 0],
    scatter: { x: -32, y: 90, rotate: -14 },
    float: { y: [-3, 4], rotate: [-2.5, 2], duration: 3.6 },
    contour: `M124 23 L136 25 127 40 127 60 134 70 156 85 160 98 168 98 169 87 161 74
      149 68 149 61 164 51 175 52 185 59 192 74 189 103 203 115 207 135 199 142
      193 163 182 181 156 207 135 218 116 223 78 222 48 208 31 185 36 173 66 179
      57 159 68 162 68 158 45 136 42 111 53 88 67 74 71 75 74 93 80 94 84 90
      84 61 89 48 103 33 Z`,
    detail: (
      <g stroke="#111318" strokeWidth="5" strokeLinejoin="round">
        <path d="M99 145 C97 135 102 126 111 123 C115 121 119 125 115 128
          C108 131 105 137 107 145Z" fill="#64C867" />
        <path d="M100 141 C117 139 123 155 115 168 C101 192 76 202 49 190
          C45 188 46 184 51 185 C69 185 80 173 86 155 C88 148 93 143 100 141Z" fill="#F43B2C" />
        <path d="M99 151 C95 157 93 164 88 168" fill="none" stroke="#FFD3BD" strokeLinecap="round" />
      </g>
    ),
  },
  {
    id: 'spark',
    label: 'Бомбочка с искрой',
    offset: [240, 0],
    scatter: { x: 43, y: 83, rotate: 12 },
    float: { y: [3, -4], rotate: [2, -3], duration: 4.1 },
    contour: `M150 18 L156 20 168 51 203 36 204 42 188 70 213 77 216 83 187 93
      200 119 199 124 169 110 159 136 154 132 148 111 138 118 133 116 135 98
      126 104 123 110 132 119 129 130 143 145 149 162 146 194 127 219 111 228
      100 231 70 229 53 220 39 204 31 179 34 158 41 144 56 128 84 117 92 103
      104 103 115 88 91 79 93 74 121 66 107 36 113 34 140 50 Z`,
    detail: (
      <>
        <path d="M46 187 C57 210 86 220 113 212 C92 228 57 219 46 187Z" fill="#665278" />
        <path d="M153 27 165 55 196 43 181 72 207 81 182 91 194 117 168 104 156 125
          149 104 140 110 139 93 118 92 126 85 101 77 129 69 114 42 143 55Z"
          fill="#EF4338" stroke="#111318" strokeWidth="3" strokeLinejoin="round" />
        <motion.g
          className="profile-sticker-fuse"
          variants={{
            still: { scale: 1 },
            floating: { scale: [0.94, 1.1], transition: { ...STICKER_IDLE_TRANSITION, duration: 1.25 } },
          }}
        >
          <path d="M154 53 159 69 177 60 167 78 184 83 166 89 173 105 157 96 152 109
            149 93 133 95 143 84 127 78 145 75 138 61 151 69Z" fill="#FFD65A" />
          <path d="M154 70 157 80 167 82 157 87 154 97 151 87 142 84 151 80Z" fill="#FFF2C9" />
        </motion.g>
      </>
    ),
  },
  {
    id: 'cocktail',
    label: 'Рука с коктейлем',
    offset: [0, 240],
    scatter: { x: -47, y: 28, rotate: 10 },
    float: { y: [-4, 3], rotate: [-2, 2.5], duration: 4.4 },
    contour: `M125 22 L175 25 193 31 198 37 196 54 187 71 170 86 143 99 159 105
      166 115 165 127 158 133 164 139 165 151 159 159 144 162 145 189 169 196
      174 208 154 217 118 218 100 214 96 210 98 200 95 200 78 221 67 222 54 216
      41 204 34 190 34 177 44 164 60 156 65 133 81 114 99 105 124 103 121 96
      97 87 83 75 73 58 70 37 85 27 Z`,
    detail: (
      <g transform="translate(161 46) rotate(-17)">
        <path d="M-23 0 H23 A23 19 0 0 1 -23 0Z" fill="#81cf36" stroke="#172715" strokeWidth="5" />
        <path d="M-15 3 H15 A15 11 0 0 1 -15 3Z" fill="#e2f5a0" />
        <path d="M0 3 V14 M0 3 L-9 10 M0 3 L9 10" fill="none" stroke="#588d38" strokeWidth="2.5" />
      </g>
    ),
  },
  {
    id: 'design',
    label: 'Цветные блоки',
    offset: [240, 240],
    scatter: { x: 38, y: 49, rotate: -12 },
    float: { y: [2.5, -3.5], rotate: [1.5, -2], duration: 3.8 },
    contour: `M83 28 L164 29 185 44 191 61 187 81 170 96 183 107 189 119 190 135
      184 150 172 161 159 166 139 165 122 153 120 205 108 220 91 227 76 227
      61 221 51 211 46 196 51 176 65 162 49 149 44 125 52 107 66 95 50 82
      46 58 57 38 68 31 Z`,
    detail: (
      <>
        <path d="M117 34 H81 C65 34 53 47 53 63 C53 79 66 92 82 92 H117Z" fill="#F68070" />
        <path d="M117 34 H155 C172 34 186 45 186 63 C186 79 172 92 156 92 H117Z" fill="#FFAD9E" />
        <path d="M116 98 H82 C65 98 50 111 50 130 C50 148 65 162 82 162 H116Z" fill="#BA9AF0" />
        <ellipse cx="151" cy="130" rx="33" ry="31" fill="#83CEF2" />
        <path d="M116 166 H83 C66 166 51 179 51 196 C51 212 65 224 82 224 C101 224 116 211 116 193Z" fill="#85DFB7" />
        <path d="M64 53 Q69 45 82 44 M61 120 Q66 110 79 108 M133 116 Q139 107 151 107 M62 187 Q68 176 82 175"
          fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" opacity=".55" />
      </>
    ),
  },
] as const;

const PROFILE_SCROLL_SPRING = { stiffness: 520, damping: 46, restDelta: 0.01 };
const STICKER_SCROLL_RANGE = [0, 100];
const HERO_AVATAR_SCROLL_RANGE = [0, 130];
const COMPACT_IDENTITY_SCROLL_RANGE = [115, 155];

interface ProfileStickerProps {
  sticker: (typeof PROFILE_STICKERS)[number];
  clipId: string;
  scrollY: MotionValue<number>;
  reduceMotion: boolean;
}

const ProfileSticker: React.FC<ProfileStickerProps> = ({ sticker, clipId, scrollY, reduceMotion }) => {
  const { id, label, offset: [spriteX, spriteY], contour, detail, scatter, float } = sticker;
  const x = useTransform(scrollY, STICKER_SCROLL_RANGE, [0, scatter.x]);
  // The upper pair offsets most of the native scroll so it clears the navbar while fading.
  const y = useTransform(scrollY, STICKER_SCROLL_RANGE, [0, scatter.y]);
  const rotate = useTransform(scrollY, STICKER_SCROLL_RANGE, [0, scatter.rotate]);
  const scale = useTransform(scrollY, STICKER_SCROLL_RANGE, [1, 0.72]);
  const opacity = useTransform(scrollY, STICKER_SCROLL_RANGE, [1, 0]);
  const visibility = useTransform(opacity, (value) => value > 0 ? 'visible' : 'hidden');

  return (
    <motion.button
      type="button"
      className={`profile-sticker profile-sticker--${id}`}
      aria-label={label}
      style={reduceMotion ? { opacity, visibility } : { x, y, rotate, scale, opacity, visibility }}
      initial="still"
      animate={reduceMotion ? 'still' : 'floating'}
      whileHover={reduceMotion ? undefined : 'hovered'}
      whileTap={reduceMotion ? undefined : 'pressed'}
      onClick={() => navigator.vibrate?.(8)}
    >
      <motion.div
        className="profile-sticker-float"
        variants={{
          still: { y: 0, rotate: 0 },
          floating: {
            y: [...float.y],
            rotate: [...float.rotate],
            transition: { ...STICKER_IDLE_TRANSITION, duration: float.duration },
          },
        }}
      >
        <motion.svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          focusable="false"
          variants={STICKER_GESTURES}
          transition={STICKER_TAP_SPRING}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={contour} />
            </clipPath>
          </defs>
          <path className="profile-sticker-cutout" d={contour} vectorEffect="non-scaling-stroke" />
          <g clipPath={`url(#${clipId})`}>
            <image href={PROFILE_STICKER_SPRITE} x={-spriteX} y={-spriteY} width={480} height={480} />
            {detail}
          </g>
        </motion.svg>
      </motion.div>
    </motion.button>
  );
};

const PROFILE_INTERESTS = [
  { color: 'lilac', symbol: '✦', label: '24' },
  { color: 'amber', symbol: '🐾', label: 'Люблю собак' },
  { color: 'blue', symbol: '❖', label: 'Дизайн' },
  { color: 'pink', symbol: '♪', label: 'Музыка' },
] as const;

const PROFILE_SKY_MOODS = ['sunny', 'storm', 'sunset', 'night'] as const;
const PROFILE_STATUS_OPTIONS = [
  ...MOOD_OPTIONS.map((option) => ({
    ...option,
    weather: option.text === 'В отпуске' ? 'sunset' : 'sunny',
  })),
  { emoji: '☀️', text: 'На связи', weather: 'sunny' },
  { emoji: '☀️', text: 'Свободна', weather: 'sunny' },
  { emoji: '💻', text: 'Вся в задачах', weather: 'storm' },
  { emoji: '💻', text: 'В работе', weather: 'storm' },
  { emoji: '💻', text: 'Занята', weather: 'storm' },
  { emoji: '🌴', text: 'Отдыхаю', weather: 'sunset' },
  { emoji: '🔕', text: 'Не беспокоить', weather: 'night' },
  { emoji: '🌙', text: 'Сплю', weather: 'night' },
] as const;

const MOOD_ICONS: Record<string, typeof SunIcon> = {
  '🌴': SunIcon,
  '💻': LaptopIcon,
  '🎬': FilmIcon,
  '☕️': CoffeeIcon,
  '✈️': PlaneIcon,
  '🎧': HeadphonesIcon,
  '🔕': BellOffIcon,
  '🌙': StarIcon,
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
  const [hasTopbarBackdrop, setHasTopbarBackdrop] = useState(false);
  const memoriesTitleId = useId();
  const moodOptionsId = useId();
  const stickerClipPrefix = useId();
  const moodButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const topbarRef = useRef<HTMLDivElement>(null);
  const modeControlRef = useRef<HTMLDivElement>(null);
  const [profileRef, animateTap] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion() ?? false;
  const { scrollY } = useScroll({ container: profileRef });
  const smoothScrollY = useSpring(scrollY, PROFILE_SCROLL_SPRING);
  const heroAvatarY = useTransform(smoothScrollY, HERO_AVATAR_SCROLL_RANGE, [0, -58]);
  const heroAvatarScale = useTransform(smoothScrollY, HERO_AVATAR_SCROLL_RANGE, [1, 0.35]);
  const heroAvatarOpacity = useTransform(scrollY, [70, 130], [1, 0]);
  const compactIdentityY = useTransform(smoothScrollY, COMPACT_IDENTITY_SCROLL_RANGE, [6, 0]);
  const compactIdentityScale = useTransform(smoothScrollY, COMPACT_IDENTITY_SCROLL_RANGE, [0.85, 1]);
  const compactIdentityOpacity = useTransform(scrollY, COMPACT_IDENTITY_SCROLL_RANGE, [0, 1]);
  const topbarOpacity = useTransform(scrollY, [0, 110], [0, 1]);
  const skyY = useTransform(smoothScrollY, [0, 150], [0, -36]);
  const skyOpacity = useTransform(scrollY, [105, 150], [1, 0]);
  const leftMemoryTilt = useTransform(smoothScrollY, [0, 280], [0, 3.5]);
  const rightMemoryTilt = useTransform(smoothScrollY, [0, 280], [0, -3.5]);
  const leftMemoryY = useTransform(smoothScrollY, [0, 280], [0, -10]);
  const rightMemoryY = useTransform(smoothScrollY, [0, 280], [0, 8]);

  useMotionValueEvent(topbarOpacity, 'change', (opacity) => {
    const hasContrast = opacity >= 0.4;
    if (hasContrast !== hasTopbarBackdrop) setHasTopbarBackdrop(hasContrast);
  });

  const playTap = (target: HTMLElement, direction: number) => {
    if (reduceMotion) return;

    void animateTap([
      [target, { scale: 0.9, rotate: -8 * direction }, { type: 'spring', duration: 0.1, bounce: 0 }],
      [target, { scale: 1.12, rotate: 8 * direction }, { type: 'spring', duration: 0.14, bounce: 0 }],
      [target, { scale: 1, rotate: 0 }, { type: 'spring', duration: 0.24, bounce: 0.2 }],
    ]);
  };

  // Interactive toggles inside Settings Bottom Sheets
  const [callPresenceVisible, setCallPresenceVisible] = useState(true);
  const [modeIsolation, setModeIsolation] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [autoSyncContacts, setAutoSyncContacts] = useState(true);

  useEffect(() => {
    setMood(mode.defaultMood);
  }, [mode.id, mode.defaultMood]);

  useLayoutEffect(() => {
    const topbar = topbarRef.current;
    const modeControl = modeControlRef.current;
    if (!topbar || !modeControl) return;

    // Reserve the mode button's width on both sides so long labels cannot shift the center column.
    const measureModeControl = () => {
      topbar.style.setProperty('--profile-topbar-mode-width', getComputedStyle(modeControl).width);
    };
    measureModeControl();
    const observer = new ResizeObserver(measureModeControl);
    observer.observe(modeControl);
    return () => observer.disconnect();
  }, []);

  const themeLabel =
    theme === 'system' ? 'Системная' : theme === 'light' ? 'Светлая' : 'Тёмная';
  const activeStatusIndex = PROFILE_STATUS_OPTIONS.findIndex((option) => option.text === mood.text);
  const weather = PROFILE_STATUS_OPTIONS[activeStatusIndex]?.weather ?? 'sunny';
  const darkSkyBehindTopbar = !hasTopbarBackdrop && (weather === 'storm' || weather === 'night');

  const closeSettingsSheet = () => {
    setSettingsSheet(null);
    if (settingsSheet === 'mood') menuButtonRef.current?.focus({ preventScroll: true });
  };

  const renderMoodOptions = (inSheet: boolean) => PROFILE_STATUS_OPTIONS.map((option, index) => (
    <button
      key={option.text}
      type="button"
      className="profile-mood-option"
      aria-pressed={index === activeStatusIndex}
      autoFocus={inSheet && index === Math.max(0, activeStatusIndex)}
      onClick={() => {
        setMood(option);
        if (inSheet) {
          closeSettingsSheet();
        } else {
          setMoodOpen(false);
          moodButtonRef.current?.focus();
        }
        onNotify(`Статус обновлён: ${option.emoji} ${option.text}`);
      }}
    >
      <MoodIcon emoji={option.emoji} /> {option.text}
    </button>
  ));

  return (
    <div className="screen-column-root">
      <div className="profile-view" ref={profileRef} data-dark-sky={darkSkyBehindTopbar ? '' : undefined}>
        <div className="profile-topbar" ref={topbarRef}>
          <motion.div className="profile-topbar-backdrop" style={{ opacity: topbarOpacity }} aria-hidden="true" />
          <div className="profile-topbar-mode" ref={modeControlRef}>
            <ModeHeaderTrigger
              label={mode.label}
              open={modeModalOpen}
              showDot={false}
              onClick={onOpenModeModal}
            />
          </div>
          <motion.div
            className="profile-topbar-identity"
            style={{
              opacity: compactIdentityOpacity,
              y: reduceMotion ? 0 : compactIdentityY,
              scale: reduceMotion ? 1 : compactIdentityScale,
            }}
            aria-hidden="true"
          >
            <img className="profile-topbar-avatar" src={ASSETS.profileAvatar} alt="" />
            <span className="profile-topbar-name">{mode.profileName}</span>
          </motion.div>
          <TactileActionButton
            icon={MoreHorizontalIcon}
            accent="indigo"
            onClick={(e) => {
              menuButtonRef.current = e.currentTarget;
              const rect = e.currentTarget.getBoundingClientRect();
              setMenuAnchor({ x: rect.right - 12, y: rect.bottom + 6 });
            }}
            aria-label="Дополнительно"
            aria-expanded={Boolean(menuAnchor)}
            title="Меню профиля"
          />
        </div>

        <div className="profile-hero">
          <div className="profile-sky-anchor" aria-hidden="true">
            <motion.div
              className="profile-sky"
              data-weather={weather}
              style={{ y: reduceMotion ? 0 : skyY, opacity: skyOpacity }}
            >
              <div className="profile-sky-gradients">
                {PROFILE_SKY_MOODS.map((sky) => (
                  <div key={sky} className={`profile-sky-gradient profile-sky-gradient--${sky}`} />
                ))}
              </div>
              <div className="profile-sky-stars" />
              <div className="profile-clouds">
                {(['far', 'near'] as const).map((layer) => (
                  <div key={layer} className={`profile-cloud-band profile-cloud-band--${layer}`}>
                    <div className="profile-cloud-track">
                      <span />
                      <span />
                    </div>
                  </div>
                ))}
              </div>
              <div className="profile-sky-lightning" />
              <div className="profile-sky-rain" />
            </motion.div>
          </div>
          <div className="profile-hero-art">
            <motion.div
              className="profile-avatar-motion"
              style={{
                opacity: heroAvatarOpacity,
                y: reduceMotion ? 0 : heroAvatarY,
                scale: reduceMotion ? 1 : heroAvatarScale,
              }}
            >
              <motion.div
                key={mode.id}
                className="profile-avatar-wrap"
                initial={reduceMotion ? false : { scale: 0.94, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={IOS_POPOVER_SPRING}
              >
                <img src={ASSETS.profileAvatar} alt="" />
              </motion.div>
            </motion.div>

            {PROFILE_STICKERS.map((sticker) => (
              <ProfileSticker
                key={sticker.id}
                sticker={sticker}
                clipId={`${stickerClipPrefix}-${sticker.id}`}
                scrollY={scrollY}
                reduceMotion={reduceMotion}
              />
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
            {PROFILE_INTERESTS.map(({ color, symbol, label }, index) => (
              <li key={color}>
                <button
                  type="button"
                  className={`profile-interest profile-interest--${color}`}
                  onClick={(event) => playTap(event.currentTarget, index % 2 === 0 ? 1 : -1)}
                >
                  <span aria-hidden="true">{symbol}</span>{label}
                </button>
              </li>
            ))}
          </ul>
        </header>

        <section className="profile-memories" aria-labelledby={memoriesTitleId}>
          <h2 id={memoriesTitleId}>Воспоминания дня</h2>
          <p>Моменты из общих чатов с близкими</p>
          <div className="profile-memory-collage">
            {PROFILE_MEMORIES.map(({ src, label }, index) => (
              <motion.button
                key={src}
                type="button"
                className="profile-memory-card"
                aria-label={`Открыть фото: ${label}`}
                aria-haspopup="dialog"
                onClick={() => setMemoryIndex(index)}
                style={reduceMotion || index === 1 ? undefined : {
                  rotate: index === 0 ? leftMemoryTilt : rightMemoryTilt,
                  y: index === 0 ? leftMemoryY : rightMemoryY,
                }}
              >
                <img src={src} alt="" draggable={false} />
              </motion.button>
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
              {renderMoodOptions(false)}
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
            id: 'mood',
            label: 'Статус в Мосте',
            hint: mood.text,
            icon: <MoodIcon emoji={mood.emoji} />,
            onSelect: () => {
              setMoodOpen(false);
              setSettingsSheet('mood');
            },
          },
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

      <BottomSheet
        open={Boolean(settingsSheet)}
        onClose={closeSettingsSheet}
        ariaLabel={settingsSheet === 'mood' ? 'Статус в Мосте' : 'Настройки профиля'}
      >
        {settingsSheet === 'mood' && (
          <div>
            <h2 className="sheet-title">Статус в Мосте</h2>
            <div className="profile-mood-options">{renderMoodOptions(true)}</div>
          </div>
        )}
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
