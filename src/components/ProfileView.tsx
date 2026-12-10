import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  LayoutGroup,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
  type Variants,
} from 'framer-motion';
import { ASSETS, assetUrl } from '../data/assets';
import { AppModeConfig } from '../types';
import { FolderStack } from './FilesView';
import {
  AgentIcon,
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  FolderIcon,
  IdBadgeIcon,
  LockIcon,
  MoreHorizontalIcon,
  ShareIcon,
  SlidersIcon,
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

const PROFILE_STICKER_SPRITE = assetUrl('assets/profile/stickers.png');
const STICKER_IDLE_TRANSITION = { ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' } as const;
const STICKER_FLOAT_DISTANCE = 2.5;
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
    floatDirection: -1,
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
    floatDirection: -1,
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
    floatDirection: 1,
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
    floatDirection: 1,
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
const PROFILE_NAME_FADE_DISTANCE = 18;
const AVATAR_APPROACH_DISTANCE = 16;
const DOCKED_AVATAR_REVEAL_DISTANCE = 24;

interface ProfileStickerProps {
  sticker: (typeof PROFILE_STICKERS)[number];
  clipId: string;
  scrollY: MotionValue<number>;
  reduceMotion: boolean;
}

const ProfileStickerArtwork: React.FC<Pick<ProfileStickerProps, 'sticker' | 'clipId'>> = ({ sticker, clipId }) => {
  const { offset: [spriteX, spriteY], contour, detail } = sticker;
  return (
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
  );
};

const ProfileSticker: React.FC<ProfileStickerProps> = ({ sticker, clipId, scrollY, reduceMotion }) => {
  const { id, label, scatter, floatDirection } = sticker;
  const floatY = floatDirection * STICKER_FLOAT_DISTANCE;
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
          still: { y: 0 },
          floating: {
            y: [0, floatY, 0, -floatY, 0],
            transition: { ease: ['easeOut', 'easeIn', 'easeOut', 'easeIn'], duration: 8, repeat: Infinity },
          },
        }}
      >
        <ProfileStickerArtwork sticker={sticker} clipId={clipId} />
      </motion.div>
    </motion.button>
  );
};

const PROFILE_SKY_MOODS = ['sunny', 'storm', 'sunset', 'night'] as const;
type ProfileWeather = (typeof PROFILE_SKY_MOODS)[number] | 'rainy';

const PROFILE_CLOUD_TEXTURE = assetUrl('assets/profile/clouds.png');

const ProfileCloudBand: React.FC<{ layer: 'far' | 'near' }> = ({ layer }) => {
  const cloudBankId = useId();
  const cloudPuffId = useId();

  return (
    <div className={`profile-cloud-band profile-cloud-band--${layer}`}>
      <svg className="profile-cloud-track" viewBox="0 0 3600 450" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <radialGradient id={cloudPuffId}>
            <stop stopColor="#edf4ff" stopOpacity="0.44" />
            <stop offset="1" stopColor="#dce8f8" stopOpacity="0" />
          </radialGradient>
          <g id={cloudBankId}>
            <g fill={`url(#${cloudPuffId})`}>
              <ellipse cx="154" cy="142" rx="154" ry="108" />
              <ellipse cx="279" cy="168" rx="148" ry="77" />
              <ellipse cx="551" cy="384" rx="169" ry="66" />
              <ellipse cx="706" cy="355" rx="181" ry="95" />
            </g>
            {/* Overlap the mirrored image edges to prevent a hairline at fractional positions. */}
            <image
              href={PROFILE_CLOUD_TEXTURE}
              x="-2"
              y="-1"
              width="904"
              height="452"
              preserveAspectRatio="xMidYMid slice"
            />
          </g>
        </defs>
        {/* Mirror each bank at the join and repeat the pair for a seamless loop. */}
        <use href={`#${cloudBankId}`} />
        <use href={`#${cloudBankId}`} transform="translate(1800 0) scale(-1 1)" />
        <use href={`#${cloudBankId}`} x="1800" />
        <use href={`#${cloudBankId}`} transform="translate(3600 0) scale(-1 1)" />
      </svg>
    </div>
  );
};

interface ProfileStatus {
  id: string;
  text: string;
  emoji?: string;
  weather: ProfileWeather;
  dotColor?: string;
}

const DEFAULT_PROFILE_STATUS: ProfileStatus = {
  id: 'online',
  text: 'В сети',
  weather: 'sunny',
};
const PROFILE_STATUS_GROUPS: ProfileStatus[][] = [
  [
    DEFAULT_PROFILE_STATUS,
    { id: 'away', text: 'Нет на месте', emoji: '🟡', weather: 'sunset', dotColor: '#f5bc19' },
    { id: 'later', text: 'Отвечу позже', emoji: '🔴', weather: 'storm', dotColor: '#e94465' },
    { id: 'busy', text: 'Не беспокоить', emoji: '⛔', weather: 'night' },
  ],
  [
    { id: 'meeting', text: 'На встрече', emoji: '📞', weather: 'storm' },
    { id: 'tasks', text: 'Вся в задачах', emoji: '⚡', weather: 'storm' },
  ],
  [
    { id: 'vacation', text: 'Отпуск', emoji: '🌴', weather: 'sunset' },
    { id: 'lunch', text: 'Обед', emoji: '🍔', weather: 'sunny' },
    { id: 'sick', text: 'Болею', emoji: '🤒', weather: 'rainy' },
  ],
];
const PROFILE_CUSTOM_STATUS = { id: 'custom', emoji: '😊', weather: 'sunny' } as const;
const PROFILE_CUSTOM_STATUS_PREFIX = 'custom:';
const PROFILE_STATUS_TEXT_LIMIT = 60;

const profileStatusStorageKey = (modeId: string) => `most:profile-status:${modeId}`;

function readProfileStatus(modeId: string): ProfileStatus {
  try {
    const saved = window.localStorage.getItem(profileStatusStorageKey(modeId));
    if (saved?.startsWith(PROFILE_CUSTOM_STATUS_PREFIX)) {
      const text = saved.slice(PROFILE_CUSTOM_STATUS_PREFIX.length).trim().slice(0, PROFILE_STATUS_TEXT_LIMIT);
      if (text) return { ...PROFILE_CUSTOM_STATUS, text };
    }
    return PROFILE_STATUS_GROUPS.flat().find(({ id }) => id === saved) ?? DEFAULT_PROFILE_STATUS;
  } catch {
    return DEFAULT_PROFILE_STATUS;
  }
}

const StatusIndicator: React.FC<Pick<ProfileStatus, 'emoji' | 'dotColor'>> = ({ emoji, dotColor }) => {
  if (dotColor) {
    return <span className="profile-status-dot" style={{ backgroundColor: dotColor }} aria-hidden="true" />;
  }
  return emoji ? <span aria-hidden="true">{emoji}</span> : null;
};

const MOMENT_ALBUMS = [
  { src: ASSETS.feedCoffee, title: 'Кофе и утро', count: 12 },
  { src: ASSETS.feedMountains, title: 'Горы', count: 18, coverStyle: 'travel' },
  { src: assetUrl('assets/chat-photos/birthday-4.jpg'), title: 'Встречи', count: 24, coverStyle: 'wedding' },
  { src: ASSETS.feedSneakers, title: 'Прогулки', count: 9 },
  { src: ASSETS.matDog, title: 'Питомцы', count: 16 },
  { src: ASSETS.matInterior, title: 'Дома', count: 10, coverStyle: 'contracts' },
] as const;

const DISK_LOGO = assetUrl('assets/yandex-disk-logo.png');
const MOMENTS_SCROLL_RANGE = [40, 190];
const MOMENTS_FAN = [
  { left: 0.07, top: 0.06, width: 0.4, rotate: -1.5 },
  { left: 0.24, top: 0, width: 0.52, rotate: -2.5 },
  { left: 0.53, top: 0.06, width: 0.4, rotate: 1.5 },
];

interface MomentsLayout {
  fanHeight: number;
  featuredHeight: number;
  gridHeight: number;
  poses: { x: number; y: number; scale: number; rotate: number }[];
}

const ProfileMomentFolder: React.FC<{
  album: (typeof MOMENT_ALBUMS)[number];
  index: number;
  layout: MotionValue<MomentsLayout | null>;
  travel: MotionValue<number>;
}> = ({ album, index, layout, travel }) => {
  const transform = useTransform(() => {
    const pose = layout.get()?.poses[index];
    const fan = 1 - travel.get();
    if (!pose || fan === 0) return 'none';

    return `translate3d(${pose.x * fan}px, ${pose.y * fan}px, 0) rotate(${pose.rotate * fan}deg) scale(${1 + (pose.scale - 1) * fan})`;
  });

  return (
    <div className="profile-moments-slot" role="listitem" aria-label={album.title}>
      <motion.div className="files-folder" style={{ transform }}>
        <FolderStack
          title={album.title}
          previewSrc={album.src}
          countLabel={`${album.count} фото`}
          coverStyle={'coverStyle' in album ? album.coverStyle : undefined}
        />
      </motion.div>
    </div>
  );
};

const ProfileMoments: React.FC<{ scrollY: MotionValue<number>; reduceMotion: boolean }> = ({ scrollY, reduceMotion }) => {
  const titleId = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const layout = useMotionValue<MomentsLayout | null>(null);
  const progress = useTransform(scrollY, MOMENTS_SCROLL_RANGE, [0, 1], {
    ease: reduceMotion ? (value) => Number(value >= 1) : undefined,
  });
  const travel = useTransform(progress, [0, 0.72], [0, 1], { ease: (value) => 1 - (1 - value) ** 3 });
  const detailOpacity = useTransform(progress, [0.55, 1], [0, 1]);
  const detailVisibility = useTransform(detailOpacity, (opacity) => opacity > 0 ? 'visible' : 'hidden');
  const gridVisibility = useTransform(layout, (bounds) => bounds ? 'visible' : 'hidden');
  const stageHeight = useTransform(() => {
    const bounds = layout.get();
    if (!bounds) return 'calc(56cqi + 4px)';

    const height = bounds.fanHeight + (bounds.gridHeight - bounds.fanHeight) * progress.get();
    const artworkHeight = bounds.fanHeight + (bounds.featuredHeight - bounds.fanHeight) * travel.get();
    return `${Math.max(height, artworkHeight)}px`;
  });

  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const slots = Array.from(grid.children);
    const measure = () => {
      const gridRect = grid.getBoundingClientRect();
      const width = parseFloat(getComputedStyle(grid).width);
      if (!gridRect.width || !width) return;

      // Read the fixed grid slots so in-flight card transforms cannot affect the next measurement.
      const zoom = gridRect.width / width;
      let fanHeight = 0;
      let featuredHeight = 0;
      const poses = MOMENTS_FAN.map((fan, index) => {
        const slot = slots[index].getBoundingClientRect();
        const stackHeight = slots[index].querySelector<HTMLElement>('.files-stack')?.offsetHeight ?? 0;
        const gridTop = (slot.top - gridRect.top) / zoom;
        const scale = width * fan.width * zoom / slot.width;
        fanHeight = Math.max(fanHeight, width * fan.top + stackHeight * scale);
        featuredHeight = Math.max(featuredHeight, gridTop + stackHeight);
        return {
          x: width * fan.left - (slot.left - gridRect.left) / zoom,
          y: width * fan.top - gridTop,
          scale,
          rotate: fan.rotate,
        };
      });
      layout.set({ fanHeight: fanHeight + 4, featuredHeight: featuredHeight + 4, gridHeight: gridRect.height / zoom, poses });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    slots.forEach((slot) => observer.observe(slot));
    return () => observer.disconnect();
  }, [layout]);

  return (
    <section className="profile-moments" aria-labelledby={titleId}>
      <h2 id={titleId}><img src={DISK_LOGO} width={22} height={22} alt="" />Моменты</h2>
      <p className="profile-moments-subtitle">Подборки фото из Яндекс Диска и чатов</p>
      <div className="profile-moments-panel">
        <motion.div className="profile-moments-stage" style={{ height: stageHeight }}>
          <motion.div
            ref={gridRef}
            className="files-grid profile-moments-folders"
            role="list"
            aria-label="Альбомы с фотографиями"
            style={{
              visibility: gridVisibility,
              '--moments-detail-opacity': detailOpacity,
              '--moments-detail-visibility': detailVisibility,
            } as MotionStyle}
          >
            {MOMENT_ALBUMS.map((album, index) => (
              <ProfileMomentFolder key={album.src} album={album} index={index} layout={layout} travel={travel} />
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

const WEEKLY_DIGEST = [
  { sticker: PROFILE_STICKERS[3], title: '142 сообщения разобрано', detail: '3 задачи в Планах' },
  { sticker: PROFILE_STICKERS[2], title: 'Свадьба', detail: 'Утверждены смета и площадка' },
  { sticker: PROFILE_STICKERS[0], title: '4 заметки сохранено', detail: 'Из Ленты' },
] as const;

const DIGEST_ITEM_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 7 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: 'easeOut' } },
};

const ProfileWeeklyDigest: React.FC<{ scrollRoot: React.RefObject<HTMLDivElement | null>; reduceMotion: boolean }> = ({
  scrollRoot,
  reduceMotion,
}) => {
  const titleId = useId();
  return (
    <section className="profile-weekly-digest" aria-labelledby={titleId}>
      <h2 id={titleId}>Итоги недели от Моста</h2>
      <motion.ul
        className="profile-digest-list"
        initial={reduceMotion ? false : 'hidden'}
        animate={reduceMotion ? 'visible' : undefined}
        whileInView={reduceMotion ? undefined : 'visible'}
        viewport={{ root: scrollRoot, once: true, amount: 0.18 }}
        variants={{ visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.075 } } }}
      >
        {WEEKLY_DIGEST.map(({ sticker, title, detail }) => (
          <motion.li key={title} className="profile-digest-card" variants={DIGEST_ITEM_VARIANTS}>
            <div className="profile-digest-sticker">
              <ProfileStickerArtwork sticker={sticker} clipId={`${titleId}-${sticker.id}`} />
            </div>
            <div><h3>{title}</h3><p>{detail}</p></div>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  );
};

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
  const [status, setStatus] = useState(() => readProfileStatus(mode.id));
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  const [customStatusDraft, setCustomStatusDraft] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<ContextPoint | null>(null);
  const [settingsSheet, setSettingsSheet] = useState<SettingsSheetKind>(null);
  const [hasTopbarBackdrop, setHasTopbarBackdrop] = useState(false);
  const stickerClipPrefix = useId();
  const statusTriggerRef = useRef<HTMLButtonElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const topbarRef = useRef<HTMLDivElement>(null);
  const heroNameRef = useRef<HTMLHeadingElement>(null);
  const heroAvatarRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const { scrollY } = useScroll({ container: profileRef });
  const smoothScrollY = useSpring(scrollY, PROFILE_SCROLL_SPRING);
  const avatarBounds = useMotionValue({ exit: Infinity, height: 0 });
  const scrollPastAvatar = useTransform(() => scrollY.get() - avatarBounds.get().exit);
  const heroAvatarProgress = useTransform(() => {
    const fadeDistance = avatarBounds.get().height + AVATAR_APPROACH_DISTANCE;
    return Math.min(1, Math.max(0, 1 + scrollPastAvatar.get() / fadeDistance));
  });
  const heroAvatarScale = useTransform(heroAvatarProgress, [0, 1], [1, 0.88]);
  const heroAvatarOpacity = useTransform(() => reduceMotion ? Number(scrollPastAvatar.get() < 0) : 1 - heroAvatarProgress.get());
  const dockedAvatarProgress = useTransform(scrollPastAvatar, [0, DOCKED_AVATAR_REVEAL_DISTANCE], [0, 1]);
  const dockedAvatarOpacity = useTransform(() => reduceMotion ? Number(scrollPastAvatar.get() >= 0) : dockedAvatarProgress.get());
  const dockedAvatarScale = useTransform(dockedAvatarProgress, [0, 1], [0.72, 1]);
  const dockedAvatarY = useTransform(dockedAvatarProgress, [0, 1], [4, 0]);
  const heroNameGap = useMotionValue(PROFILE_NAME_FADE_DISTANCE);
  const heroNameOpacity = useTransform(heroNameGap, [0, PROFILE_NAME_FADE_DISTANCE], [0, 1]);
  const topbarOpacity = useTransform(() => {
    const { exit, height } = avatarBounds.get();
    // Finish the backdrop fade before the hero avatar passes under the bar.
    const opaqueBy = Math.max(1, Math.min(110, exit - height));
    return Math.min(1, Math.max(0, scrollY.get() / opaqueBy));
  });
  const skyDrift = useTransform(smoothScrollY, [0, 150], [0, -36]);
  // Keep the sky behind the sticky controls while the profile content scrolls over it.
  const skyY = useTransform(() => Math.max(0, scrollY.get()) + (reduceMotion ? 0 : skyDrift.get()));
  const skyOpacity = useTransform(scrollY, [105, 150], [1, 0]);

  const measureHeroName = useCallback(() => {
    const heroName = heroNameRef.current;
    const topbar = topbarRef.current;
    if (!heroName || !topbar) return;

    heroNameGap.set(heroName.getBoundingClientRect().top - topbar.getBoundingClientRect().bottom);
  }, [heroNameGap]);

  useMotionValueEvent(scrollY, 'change', measureHeroName);

  useMotionValueEvent(topbarOpacity, 'change', (opacity) => {
    const hasContrast = opacity >= 0.4;
    if (hasContrast !== hasTopbarBackdrop) setHasTopbarBackdrop(hasContrast);
  });

  // Interactive toggles inside Settings Bottom Sheets
  const [callPresenceVisible, setCallPresenceVisible] = useState(true);
  const [modeIsolation, setModeIsolation] = useState(true);
  const [readReceipts, setReadReceipts] = useState(true);
  const [autoSyncContacts, setAutoSyncContacts] = useState(true);

  useEffect(() => {
    setStatus(readProfileStatus(mode.id));
  }, [mode.id]);

  useLayoutEffect(() => {
    const topbar = topbarRef.current;
    const heroName = heroNameRef.current;
    const heroAvatar = heroAvatarRef.current;
    const profile = profileRef.current;
    if (!topbar || !heroName || !heroAvatar || !profile) return;

    const measureHeader = () => {
      measureHeroName();
      const hero = heroAvatar.getBoundingClientRect();
      const height = heroAvatar.offsetHeight;
      if (!hero.height || !height) return;

      // Measure the untransformed anchor and account for any scale on the surrounding app shell.
      const viewportScale = hero.height / height;
      const barBottom = topbar.getBoundingClientRect().bottom;
      const exit = (hero.bottom - barBottom) / viewportScale + profile.scrollTop;
      avatarBounds.set({ exit: Math.round(exit * 100) / 100, height });
    };
    measureHeader();
    const observer = new ResizeObserver(measureHeader);
    observer.observe(topbar);
    observer.observe(heroName);
    observer.observe(heroAvatar);
    if (heroAvatar.parentElement) observer.observe(heroAvatar.parentElement);
    return () => observer.disconnect();
  }, [avatarBounds, measureHeroName]);

  const themeLabel =
    theme === 'system' ? 'Системная' : theme === 'light' ? 'Светлая' : 'Тёмная';
  const { weather } = status;
  const darkSkyBehindTopbar = !hasTopbarBackdrop && (weather === 'storm' || weather === 'rainy' || weather === 'night');
  const isCustomStatus = status.id === PROFILE_CUSTOM_STATUS.id;

  const openStatusSheet = (trigger: HTMLButtonElement | null) => {
    statusTriggerRef.current = trigger;
    setCustomStatusDraft(null);
    setStatusSheetOpen(true);
  };

  const closeStatusSheet = () => {
    setStatusSheetOpen(false);
    statusTriggerRef.current?.focus({ preventScroll: true });
  };

  const selectStatus = (next: ProfileStatus) => {
    setStatus(next);
    try {
      const value = next.id === PROFILE_CUSTOM_STATUS.id ? `${PROFILE_CUSTOM_STATUS_PREFIX}${next.text}` : next.id;
      window.localStorage.setItem(profileStatusStorageKey(mode.id), value);
    } catch {
      // The selected status still works when storage is disabled.
    }
    closeStatusSheet();
    const statusText = next.emoji ? `${next.emoji} ${next.text}` : next.text;
    onNotify(`Статус обновлён: ${statusText}`);
  };

  const editCustomStatus = () => setCustomStatusDraft(isCustomStatus ? status.text : '');

  const renderStatusOption = (option: ProfileStatus) => (
    <button
      key={option.id}
      type="button"
      className="profile-status-option"
      aria-pressed={status.id === option.id}
      onClick={() => selectStatus(option)}
    >
      <span className="profile-status-option-icon"><StatusIndicator {...option} /></span>
      <span className="profile-status-label">{option.text}</span>
      {status.id === option.id && <CheckIcon size={20} />}
    </button>
  );

  return (
    <div className="screen-column-root">
      <motion.div className="profile-view" ref={profileRef} layoutScroll data-dark-sky={darkSkyBehindTopbar ? '' : undefined}>
        <div className="profile-topbar" ref={topbarRef}>
          <motion.div className="profile-topbar-backdrop" style={{ opacity: topbarOpacity }} aria-hidden="true" />
          <div className="profile-topbar-mode">
            <ModeHeaderTrigger
              label={mode.label}
              open={modeModalOpen}
              showDot={false}
              onClick={onOpenModeModal}
            />
            <motion.div
              className="profile-topbar-avatar-slot"
              style={{ opacity: dockedAvatarOpacity, scale: reduceMotion ? 1 : dockedAvatarScale, y: reduceMotion ? 0 : dockedAvatarY }}
              aria-hidden="true"
            >
              <img src={ASSETS.profileAvatar} alt="" />
            </motion.div>
          </div>
          <TactileActionButton
            icon={MoreHorizontalIcon}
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

        <div className="profile-upper">
          <div className="profile-sky-hero" aria-hidden="true">
            <motion.div
              className="profile-sky"
              data-weather={weather}
              style={{ y: skyY, opacity: skyOpacity }}
            >
              <div className="profile-sky-gradients">
                {PROFILE_SKY_MOODS.map((sky) => (
                  <div key={sky} className={`profile-sky-gradient profile-sky-gradient--${sky}`} />
                ))}
              </div>
              <div className="profile-sky-stars" />
              <div className="profile-clouds">
                <ProfileCloudBand layer="far" />
                <ProfileCloudBand layer="near" />
              </div>
              <div className="profile-sky-lightning" />
              <div className="profile-sky-rain" />
            </motion.div>
          </div>
          <div className="profile-hero">
            <div className="profile-avatar-anchor" ref={heroAvatarRef}>
              <motion.div
                className="profile-avatar-wrap"
                style={{ scale: reduceMotion ? 1 : heroAvatarScale, opacity: heroAvatarOpacity }}
              >
                <img src={ASSETS.profileAvatar} alt="" />
              </motion.div>
            </div>
            <div className="profile-hero-art">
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
              ref={heroNameRef}
              className="profile-name"
              style={{ opacity: heroNameOpacity }}
            >
              <motion.span
                key={mode.id}
                initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                {mode.profileName}
              </motion.span>
            </motion.h1>
            <p className="profile-stats">345 контактов</p>
            <button
              type="button"
              className="profile-status-pill"
              aria-haspopup="dialog"
              aria-expanded={statusSheetOpen}
              aria-label={`Статус: ${status.text}`}
              onClick={(event) => openStatusSheet(event.currentTarget)}
            >
              <StatusIndicator {...status} />
              <span className="profile-status-label">{status.text}</span>
              <ChevronDownIcon size={14} className="profile-status-chevron" />
            </button>
          </header>
        </div>

        <ProfileMoments scrollY={scrollY} reduceMotion={reduceMotion} />
        <ProfileWeeklyDigest scrollRoot={profileRef} reduceMotion={reduceMotion} />

        <div className="profile-cards-wrap">
          <div className="settings-card">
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
      </motion.div>

      {/* Top-right Context Menu Popover */}
      <ContextMenuPopover
        open={Boolean(menuAnchor)}
        anchor={menuAnchor}
        title={`${mode.profileName} · ${mode.label}`}
        actions={[
          {
            id: 'status',
            label: 'Статус',
            hint: status.text,
            icon: status.emoji && <StatusIndicator {...status} />,
            onSelect: () => openStatusSheet(menuButtonRef.current),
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

      <BottomSheet open={statusSheetOpen} onClose={closeStatusSheet} ariaLabel="Статус">
        <div
          className="profile-status-sheet"
          onKeyDown={(event) => {
            if (event.key !== 'Tab') return;
            const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input');
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey ? event.target === first : event.target === last) {
              event.preventDefault();
              (event.shiftKey ? last : first).focus();
            }
          }}
        >
          <div className="profile-status-sheet-header">
            <button
              type="button"
              className="profile-status-close"
              aria-label="Закрыть"
              autoFocus
              onClick={closeStatusSheet}
            >
              <CloseIcon size={20} />
            </button>
            <h2>Статус</h2>
          </div>
          {customStatusDraft === null ? (
            <>
              {PROFILE_STATUS_GROUPS.map((options) => (
                <div key={options[0].id} className="profile-status-group">
                  {options.map(renderStatusOption)}
                </div>
              ))}
              <button
                type="button"
                className="profile-status-option"
                aria-pressed={isCustomStatus ? true : undefined}
                aria-label={isCustomStatus ? `Изменить статус: ${status.text}` : undefined}
                onClick={editCustomStatus}
              >
                <span className="profile-status-option-icon"><StatusIndicator {...PROFILE_CUSTOM_STATUS} /></span>
                <span className="profile-status-label">{isCustomStatus ? status.text : 'Создать статус'}</span>
                {isCustomStatus && <CheckIcon size={20} />}
              </button>
            </>
          ) : (
            <form
              className="profile-status-form"
              onSubmit={(event) => {
                event.preventDefault();
                const text = customStatusDraft.trim();
                if (text) selectStatus({ ...PROFILE_CUSTOM_STATUS, text });
              }}
            >
              <label>
                Текст статуса
                <input
                  type="text"
                  value={customStatusDraft}
                  onChange={(event) => setCustomStatusDraft(event.target.value)}
                  maxLength={PROFILE_STATUS_TEXT_LIMIT}
                  autoFocus
                  required
                />
              </label>
              <button type="submit" className="primary-green-btn" disabled={!customStatusDraft.trim()}>
                Сохранить
              </button>
            </form>
          )}
        </div>
      </BottomSheet>

      <BottomSheet open={Boolean(settingsSheet)} onClose={() => setSettingsSheet(null)} ariaLabel="Настройки профиля">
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
