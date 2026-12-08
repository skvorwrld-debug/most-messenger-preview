import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ASSETS, assetUrl } from '../data/assets';
import { AgentSection, AppModeConfig, AppModeId, AvatarSpec, NoteItem, PlanTask } from '../types';
import { Avatar } from './Avatar';
import {
  ChatBubbleIcon,
  CheckIcon,
  CloseIcon,
  ExpandIcon,
  ImageIcon,
  NoteIcon,
  PlusIcon,
  VideoIcon,
} from './Icons';
import { Carousel } from './Carousel';
import { PhotoViewer } from './ChatView';
import { ImageCompare } from './ImageCompare';
import {
  ContextMenuPopover,
  ContextPoint,
  IOS_POPOVER_SPRING,
  IOS_SPRING,
  ModeHeaderTrigger,
  useLongPress,
} from './MotionPrimitives';

interface FeedViewProps {
  mode: AppModeConfig;
  modeModalOpen?: boolean;
  tasks: PlanTask[];
  notes: NoteItem[];
  onOpenModeModal: () => void;
  onStartCall: () => void;
  onOpenAgentSection: (section: AgentSection, e?: React.MouseEvent) => void;
  onOpenNote: (note: NoteItem) => void;
  onSavePostNote: (title: string, body: string) => void;
  onNotify: (msg: string) => void;
}

interface FeedPost {
  id: string;
  mode: AppModeId;
  topic: string;
  layout: 'square' | 'wide';
  channelName: string;
  channelMeta: string;
  channelAvatar: string;
  title: string;
  body: string;
  slides: string[];
}

interface CompareFeedPost {
  id: string;
  mode: AppModeId;
  topic: string;
  channelName: string;
  channelMeta: string;
  channelAvatar: string;
  title: string;
  hint: string;
  before: string;
  after: string;
  labels: [string, string];
}

const FEATURED_COMPARE_BY_MODE: Record<AppModeId, CompareFeedPost> = {
  personal: {
    id: 'fp-compare-personal',
    mode: 'personal',
    topic: 'Дом',
    channelName: 'Дом и форма',
    channelMeta: 'Только что',
    channelAvatar: ASSETS.alexandra,
    title: 'Свет и фактура: как интерьер меняется за один день',
    hint: 'Потяните ползунок влево или вправо, чтобы сравнить',
    before: ASSETS.feedCoffee,
    after: ASSETS.matInterior,
    labels: ['До', 'После'],
  },
  work: {
    id: 'fp-compare-work',
    mode: 'work',
    topic: 'Дизайн',
    channelName: 'Дизайн-система Мост',
    channelMeta: 'Только что',
    channelAvatar: ASSETS.callDaria,
    title: 'Среда и фокус: обновление пространства команды',
    hint: 'Потяните ползунок, чтобы сравнить варианты оформления',
    before: ASSETS.feedFashion,
    after: ASSETS.matInterior,
    labels: ['До', 'После'],
  },
  hobby: {
    id: 'fp-compare-hobby',
    mode: 'hobby',
    topic: 'Интерьер',
    channelName: 'Керамика и свет',
    channelMeta: 'Только что',
    channelAvatar: ASSETS.evgenia,
    title: 'Утренний дневной свет и тёплый вечерний сценарий 2700K',
    hint: 'Потяните ползунок, чтобы сравнить атмосферу',
    before: ASSETS.feedCoffee,
    after: ASSETS.matInterior,
    labels: ['До', 'После'],
  },
};

const NotesBookmarkSticker: React.FC = () => (
  <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
    {/* Thick 2.5px die-cut white sticker silhouette */}
    <path
      d="M11 11.5C11 8.46 13.46 6 16.5 6H34.5C37.54 6 40 8.46 40 11.5V35.2L31.2 44H16.5C13.46 44 11 41.54 11 38.5V11.5Z"
      fill="#FFF4B8"
      stroke="#FFFFFF"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M11 11.5C11 8.46 13.46 6 16.5 6H34.5C37.54 6 40 8.46 40 11.5V35.2L31.2 44H16.5C13.46 44 11 41.54 11 38.5V11.5Z"
      fill="#FFF2A8"
      stroke="#E5B946"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    {/* Coral bookmark ribbon peeking at top */}
    <path
      d="M27.5 6H34.5V17.5L31 15L27.5 17.5V6Z"
      fill="#FF7AA8"
      stroke="#FFFFFF"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    <path
      d="M27.5 6H34.5V17.5L31 15L27.5 17.5V6Z"
      fill="#FF7AA8"
    />
    {/* Curled note corner */}
    <path
      d="M31.2 44V37.6C31.2 36.27 32.27 35.2 33.6 35.2H40L31.2 44Z"
      fill="#F7D560"
      stroke="#E5B946"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Note doodle lines */}
    <path
      d="M16.5 23.5H29M16.5 28.5H26.5M16.5 33.5H23"
      stroke="#7C5C20"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Glossy yellow 4-point sparkle die-cut badge */}
    <path
      d="M42.5 16.5C43.2 20.1 45.4 22.3 49 23C45.4 23.7 43.2 25.9 42.5 29.5C41.8 25.9 39.6 23.7 36 23C39.6 22.3 41.8 20.1 42.5 16.5Z"
      fill="#FFE600"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path
      d="M42.5 16.5C43.2 20.1 45.4 22.3 49 23C45.4 23.7 43.2 25.9 42.5 29.5C41.8 25.9 39.6 23.7 36 23C39.6 22.3 41.8 20.1 42.5 16.5Z"
      fill="#FFE600"
    />
  </svg>
);

const DigestSparkSticker: React.FC = () => (
  <svg viewBox="0 0 58 52" fill="none" aria-hidden="true">
    {/* Emerald AI pill cloud with thick die-cut white border */}
    <rect
      x="7"
      y="12"
      width="36"
      height="28"
      rx="14"
      fill="#19B266"
      stroke="#FFFFFF"
      strokeWidth="5"
    />
    <rect
      x="7"
      y="12"
      width="36"
      height="28"
      rx="14"
      fill="#19B266"
      stroke="#139454"
      strokeWidth="1.2"
    />
    {/* Cute peeking cartoon eyes */}
    <ellipse cx="19.5" cy="25.5" rx="5.2" ry="6.8" fill="#FFFDF7" />
    <ellipse cx="30.5" cy="25.5" rx="5.2" ry="6.8" fill="#FFFDF7" />
    <circle cx="20.7" cy="26.2" r="2.6" fill="#231F20" />
    <circle cx="31.7" cy="26.2" r="2.6" fill="#231F20" />
    <circle cx="19.8" cy="24.8" r="0.95" fill="#FFFFFF" />
    <circle cx="30.8" cy="24.8" r="0.95" fill="#FFFFFF" />
    {/* Yellow lightning / AI spark sticker overlapping top-right */}
    <path
      d="M45 4.5L38.2 16.2H44L41.8 25.5L51.2 13.5H45.2L47.6 4.5H45Z"
      fill="#FFE600"
      stroke="#FFFFFF"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />
    <path
      d="M45 4.5L38.2 16.2H44L41.8 25.5L51.2 13.5H45.2L47.6 4.5H45Z"
      fill="#FFE600"
    />
  </svg>
);

const FEED_TOPICS_BY_MODE: Record<AppModeId, string[]> = {
  personal: ['Все', 'Стиль', 'Город', 'Дом'],
  work: ['Все', 'Продукт', 'Дизайн', 'Команда'],
  hobby: ['Все', 'Кино', 'Интерьер', 'Путешествия'],
};

interface FeedInsightGroup {
  id: string;
  name: string;
  badge: string;
  unreadCount: number;
  isAgent?: boolean;
  avatar: AvatarSpec;
  headline: string;
  summary: string;
  bullets: string[];
  photos: string[];
  postIds: string[];
}

const FEED_INSIGHT_GROUPS: FeedInsightGroup[] = [
  {
    id: 'wedding',
    name: 'Свадьба',
    badge: '+5',
    unreadCount: 5,
    avatar: {
      type: 'image',
      src: assetUrl('assets/chat-photos/wedding-1.jpg'),
      shape: 'circle',
    },
    headline: 'Смета −15%',
    summary:
      'Подрядчик подтвердил скидку на флористику и тёплый свет 2700K, а гости выбрали площадку у воды.',
    bullets: [
      'Смета сократилась на 15% после обновления флористики и меню',
      '4 новых референса декора и сервировки собраны в общую папку',
      'Финальное согласование площадки перенесено на четверг, 18:00',
    ],
    photos: [
      assetUrl('assets/chat-photos/wedding-1.jpg'),
      assetUrl('assets/chat-photos/wedding-2.jpg'),
      assetUrl('assets/chat-photos/wedding-3.jpg'),
      assetUrl('assets/chat-photos/wedding-4.jpg'),
    ],
    postIds: ['fp-5', 'fp-6', 'fp-1', 'fp-w-1', 'fp-w-3', 'fp-h-2', 'fp-h-4'],
  },
  {
    id: 'dr-mashi',
    name: 'ДР Маши',
    badge: '+3',
    unreadCount: 3,
    avatar: {
      type: 'image',
      src: ASSETS.drMashi,
      shape: 'circle',
    },
    headline: 'Топ-идея дня',
    summary:
      'Друзья проголосовали за камерный субботний бранч и фотозону с мгновенными снимками на плёнку.',
    bullets: [
      'Топ-идея дня: утренний бранч на террасе и полароид-альбом пожеланий',
      'Бюджет на общий подарок собран на 85% — осталось подписать открытку',
      'Дресс-код: светлый текстиль и спокойные весенние оттенки',
    ],
    photos: [ASSETS.feedFashion, ASSETS.feedCoffee, ASSETS.matVacation, ASSETS.feedSneakers],
    postIds: ['fp-1', 'fp-2', 'fp-4', 'fp-w-2', 'fp-w-4', 'fp-h-1', 'fp-h-5'],
  },
  {
    id: 'design-chat',
    name: 'Дизайн-чат',
    badge: '+4',
    unreadCount: 4,
    avatar: {
      type: 'image',
      src: ASSETS.callDaria,
      shape: 'circle',
      crop: { width: '100%', height: '177.72%', left: '0.64%', top: '0.05%' },
    },
    headline: 'Свет и сетка',
    summary:
      'Собрали 4 визуальных инсайта: плоские непрозрачные карточки, тёплый свет 2700K и пружинная физика.',
    bullets: [
      'Согласованы токены анимаций и плоская сетка карточек без размытия',
      'Отобрана свежая папка фото-референсов по свету и фактуре',
      'Ревью обновлённых экранов запланировано сегодня на 16:00',
    ],
    photos: [ASSETS.matInterior, ASSETS.feedCoffee, ASSETS.feedFashion, ASSETS.feedMountains],
    postIds: ['fp-5', 'fp-4', 'fp-2', 'fp-w-1', 'fp-w-5', 'fp-h-2', 'fp-h-4'],
  },
  {
    id: 'neighbors',
    name: 'Соседи',
    badge: '+2',
    unreadCount: 2,
    avatar: {
      type: 'image',
      src: ASSETS.evgenia,
      shape: 'circle',
    },
    headline: 'Выходные рядом',
    summary:
      'У арки открылась новая спешелти-кофейня со скидкой соседям, а на субботу собран маршрут к озеру.',
    bullets: [
      'Новая кофейня во дворе работает с 08:30 — фильтр и свежая выпечка',
      'Субботняя прогулка к сосновому озеру: старт в 10:00 от северного входа',
      'Согласованы тихие часы во дворе на предстоящие выходные',
    ],
    photos: [ASSETS.feedMountains, ASSETS.feedCoffee, ASSETS.matVacation, ASSETS.matDog],
    postIds: ['fp-3', 'fp-4', 'fp-6', 'fp-w-3', 'fp-w-4', 'fp-h-3', 'fp-h-5'],
  },
  {
    id: 'agent-most',
    name: 'Агент Мост',
    badge: '14',
    unreadCount: 14,
    isAgent: true,
    avatar: {
      type: 'image',
      src: ASSETS.agentMost,
      shape: 'circle',
      crop: { width: '300.14%', height: '157.58%', left: '-101.49%', top: '-29.81%' },
    },
    headline: '14 инсайтов',
    summary:
      'Единая сводка по всем группам: экономия −15% по смете свадьбы, топ-идея для ДР Маши и новые подборки.',
    bullets: [
      'Свадьба: смета снижена на 15%, добавлены 4 референса декора',
      'ДР Маши: утверждена топ-идея дня — камерный бранч и фотозона',
      'Дизайн-чат и Соседи: 6 инсайтов готовы к сохранению в Заметки',
    ],
    photos: [
      assetUrl('assets/chat-photos/wedding-1.jpg'),
      ASSETS.matInterior,
      ASSETS.feedFashion,
      ASSETS.feedCoffee,
    ],
    postIds: [],
  },
];

const FEED_FOLDER_PHOTOS = [
  assetUrl('assets/chat-photos/wedding-1.jpg'),
  ASSETS.feedFashion,
  ASSETS.matInterior,
  ASSETS.feedCoffee,
];

const AVATAR_SIZE = 54;
const AVATAR_ROW_HEIGHT = 80;
const SHEET_TRAVEL = 84;
const SCRAPBOOK_START = 0.15;
const DRAG_THRESHOLD = 6;
const PEOPLE_SCROLL_THRESHOLD = 24;
const PEOPLE_REVEAL_THRESHOLD = 16;
const WHEEL_PULL_IDLE = 140;
const PEOPLE_COLLAPSE_SPRING = { stiffness: 420, damping: 32 };
const AVATAR_NAV_MORPH_SPRING = { type: 'spring' as const, stiffness: 430, damping: 33 };
const COLLAGE_SHEET_SPRING = { stiffness: 300, damping: 31 };
const FOLDER_UNDERLINE_SPRING = { stiffness: 520, damping: 36, mass: 0.6 };
const FOLDER_UNDERLINE_WIDTH = 32;
const LEFT_HERO = 0;
const RIGHT_HERO = 3;
const FEED_SCRAPBOOK_AVATARS = [
  [0.205, 66, 92],   // Свадьба (left hero)
  [0.305, 126, 46],  // ДР Маши (bottom left)
  [0.485, 120, 50],  // Дизайн-чат (bottom center)
  [0.785, 98, 92],   // Соседи (right hero)
  [0.855, 26, 44],   // Агент Мост (top right)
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
        event.currentTarget.animate(
          [
            { transform: 'scale(0.82)', easing: 'ease-out' },
            { transform: 'scale(1.12)', offset: 0.49, easing: 'ease-in-out' },
            { transform: 'scale(1)' },
          ],
          320
        );
      }
      onActivate?.();
    }}
  />
);

const FeedIdeaMascotSticker: React.FC = () => (
  <svg aria-hidden="true" viewBox="0 0 116 74" fill="none">
    <g transform="translate(2, 0) scale(0.72)">
      <path
        d="M22 30C16 26 9 15 13 9c5-7 15 1 19 13 1-12 6-20 12-17 7 3 4 16 1 23 11 2 17 9 18 18 1 7-2 12-7 16 3 5-1 10-7 10-4 0-7-2-9-5-7 2-13 0-18-3-7 5-13 1-12-5l3-6c-6-4-7-11-3-15 3-3 6-2 8 0l4-8Z"
        fill="#F8A9CE"
        stroke="#FFFFFF"
        strokeWidth="4.2"
        strokeLinejoin="round"
      />
      <path d="M24 24c-4-4-9-12-6-13 3-1 7 6 9 12m12-1c0-6 2-13 5-12 3 1 0 9-2 13" fill="#ED79A8" />
      <path d="M25 35c3-4 9-6 16-5 11 1 17 8 16 16-1 8-8 12-18 12-11 0-18-5-18-12 0-4 1-8 4-11Z" fill="#FFDAE9" />
      <path d="M35 41v3m14-3v3m-12 6c2 2 5 2 7-1" stroke="#352437" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="29" cy="48" rx="3.1" ry="1.8" fill="#ED79A8" />
      <ellipse cx="51" cy="48" rx="3.1" ry="1.8" fill="#ED79A8" />
      <path
        d="M64 14c.8 3.2 2.8 5 6 5.7-3.1.9-5 2.8-5.8 6-.8-3.2-2.7-5-6-5.7 3.2-.9 5-2.9 5.8-6Z"
        fill="#FFE600"
        stroke="#FFFFFF"
        strokeWidth="3.2"
      />
    </g>
    <rect
      x="10"
      y="43"
      width="98"
      height="25"
      rx="12.5"
      fill="#F48BB9"
      stroke="#FFFFFF"
      strokeWidth="3"
    />
  </svg>
);

const FEED_POSTS: FeedPost[] = [
  // ——— Личное ———
  {
    id: 'fp-1',
    mode: 'personal',
    topic: 'Стиль',
    layout: 'square',
    channelName: 'The Blueprint',
    channelMeta: '2 ч назад',
    channelAvatar: ASSETS.anyaFilatova,
    title: 'Главные вещи этой недели: что носить весной',
    body: 'Собрали лаконичную капсулу на раннюю весну: мягкий тренч свободного кроя, плотный деним и тактильный трикотаж в спокойных оттенках.',
    slides: [ASSETS.feedFashion, ASSETS.matInterior, ASSETS.feedCoffee],
  },
  {
    id: 'fp-2',
    mode: 'personal',
    topic: 'Стиль',
    layout: 'square',
    channelName: 'no panic',
    channelMeta: '4 ч назад',
    channelAvatar: ASSETS.antonPapilov,
    title: 'Кроссовки, в которых удобно не только бегать',
    body: 'Пять силуэтов с пружинящей подошвой для долгих прогулок по городу, путешествий и рабочих будней без усталости.',
    slides: [ASSETS.feedSneakers, ASSETS.matTracks, ASSETS.feedFashion],
  },
  {
    id: 'fp-3',
    mode: 'personal',
    topic: 'Город',
    layout: 'wide',
    channelName: 'Горы ближе',
    channelMeta: '5 ч назад',
    channelAvatar: ASSETS.artemPapilov,
    title: 'Лёгкий хайк на деле: красиво\nи без подготовки',
    body: 'Маршруты выходного дня с плавным набором высоты, панорамными смотровыми точками и уютными кофейнями на финише.',
    slides: [ASSETS.feedMountains, ASSETS.matVacation, ASSETS.feedCoffee],
  },
  {
    id: 'fp-4',
    mode: 'personal',
    topic: 'Город',
    layout: 'square',
    channelName: 'Кофе и точка',
    channelMeta: '6 ч назад',
    channelAvatar: ASSETS.daria,
    title: 'Где пить лучший фильтр в городе на выходных',
    body: 'Гид по камерным спешелти-кофейням со свежей обжаркой, утренней выпечкой и тихими столиками у окна.',
    slides: [ASSETS.feedCoffee, ASSETS.matInterior, ASSETS.feedFashion],
  },
  {
    id: 'fp-5',
    mode: 'personal',
    topic: 'Дом',
    layout: 'square',
    channelName: 'Дом и форма',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.alexandra,
    title: 'Пять деталей, которые сразу обновят комнату',
    body: 'Тёплый рассеянный свет, фактурный текстиль и керамика ручной работы — быстрые акценты без ремонта.',
    slides: [ASSETS.matInterior, ASSETS.feedCoffee, ASSETS.matVacation],
  },
  {
    id: 'fp-6',
    mode: 'personal',
    topic: 'Дом',
    layout: 'wide',
    channelName: 'Маршруты',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.evgenia,
    title: 'Уикенд у воды: тихие места\nв часе от города',
    body: 'Подборка деревянных пирсов, сосновых троп и загородных домиков у озера, куда легко выбраться на два дня.',
    slides: [ASSETS.matVacation, ASSETS.feedMountains, ASSETS.matDog],
  },

  // ——— Рабочее ———
  {
    id: 'fp-w-1',
    mode: 'work',
    topic: 'Дизайн',
    layout: 'square',
    channelName: 'Дизайн-система Мост',
    channelMeta: '1 ч назад',
    channelAvatar: ASSETS.callDaria,
    title: 'Новые токены движения и отступов в релизе 2.4',
    body: 'Как единая сетка и пружинная физика упростили передачу макетов между дизайном и фронтендом без потери деталей.',
    slides: [ASSETS.matInterior, ASSETS.feedFashion, ASSETS.feedSneakers],
  },
  {
    id: 'fp-w-2',
    mode: 'work',
    topic: 'Продукт',
    layout: 'square',
    channelName: 'Продуктовый радар',
    channelMeta: '3 ч назад',
    channelAvatar: ASSETS.callNastya,
    title: 'Как ИИ-саммари звонков экономят команде 4 часа в неделю',
    body: 'Разбираем реальные сценарии Телемоста и Агента Мост: быстрые итоги встреч и прозрачные статусы без лишних синков.',
    slides: [ASSETS.feedCoffee, ASSETS.matShengen, ASSETS.feedMountains],
  },
  {
    id: 'fp-w-3',
    mode: 'work',
    topic: 'Продукт',
    layout: 'wide',
    channelName: 'Плюх · Внутри запуска',
    channelMeta: 'сегодня',
    channelAvatar: ASSETS.callLyudmila,
    title: 'Презентация «Плюха»: подписка на часы\nвместо расписания сеансов',
    body: 'Ключевые тезисы питча перед пятничным демо: пакеты по 10, 20 и 30 часов, бронирование капсул в один тап и меню по мотивам фильма.',
    slides: [ASSETS.feedFashion, ASSETS.feedCoffee, ASSETS.matInterior],
  },
  {
    id: 'fp-w-4',
    mode: 'work',
    topic: 'Команда',
    layout: 'square',
    channelName: 'Культура фокуса',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.antonBelyaev,
    title: 'Тихие часы до 18:00: правила асинхронной работы',
    body: 'Почему изоляция рабочих и личных уведомлений помогает удерживать глубокий фокус в течение спринта.',
    slides: [ASSETS.feedSneakers, ASSETS.feedCoffee, ASSETS.matTracks],
  },
  {
    id: 'fp-w-5',
    mode: 'work',
    topic: 'Дизайн',
    layout: 'square',
    channelName: 'Интерфейсы будущего',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.daria,
    title: 'Микровзаимодействия, которые ощущаются тактильно',
    body: 'Пружинные переходы, общий контекст карточек и бережная работа со вниманием пользователя.',
    slides: [ASSETS.matTracks, ASSETS.matInterior, ASSETS.feedFashion],
  },

  // ——— Увлечение ———
  {
    id: 'fp-h-1',
    mode: 'hobby',
    topic: 'Кино',
    layout: 'square',
    channelName: 'Клуб медленного кино',
    channelMeta: '1 ч назад',
    channelAvatar: ASSETS.nastya,
    title: 'Пять камерных фильмов с безупречным светом в кадре',
    body: 'Что посмотреть в пятницу вечером: тёплая плёнка, неспешные диалоги и саундтреки, которые хочется переслушивать.',
    slides: [ASSETS.matTracks, ASSETS.feedCoffee, ASSETS.feedFashion],
  },
  {
    id: 'fp-h-2',
    mode: 'hobby',
    topic: 'Интерьер',
    layout: 'square',
    channelName: 'Керамика и свет',
    channelMeta: '3 ч назад',
    channelAvatar: ASSETS.evgenia,
    title: 'Локальные мастерские настольных ламп из шамота',
    body: 'Гид по небольшим студиям: матовая глазурь, льняные абажуры и мягкая температура 2700K для вечернего уюта.',
    slides: [ASSETS.matInterior, ASSETS.matVacation, ASSETS.feedCoffee],
  },
  {
    id: 'fp-h-3',
    mode: 'hobby',
    topic: 'Путешествия',
    layout: 'wide',
    channelName: 'Тропы и озёра',
    channelMeta: '5 ч назад',
    channelAvatar: ASSETS.artemPapilov,
    title: 'Маршрут на субботу: сосновый берег\nи панорамная тропа',
    body: 'Проверенный трек на 14 километров без резких подъёмов, точки для плёночных кадров и деревянный пирс на закате.',
    slides: [ASSETS.feedMountains, ASSETS.matVacation, ASSETS.matDog],
  },
  {
    id: 'fp-h-4',
    mode: 'hobby',
    topic: 'Интерьер',
    layout: 'square',
    channelName: 'Дом и форма',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.alexandra,
    title: 'Как сочетать светлый дуб и фактурный текстиль',
    body: 'Простые приёмы зонирования уголка для чтения без перегрузки пространства.',
    slides: [ASSETS.feedCoffee, ASSETS.matInterior, ASSETS.matVacation],
  },
  {
    id: 'fp-h-5',
    mode: 'hobby',
    topic: 'Путешествия',
    layout: 'square',
    channelName: 'Уикенд налегке',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.bella,
    title: 'Что взять в короткую поездку за город весной',
    body: 'Компактный чек-лист: термос, ветровка, плёночная камера и любимый плейлист в дорогу.',
    slides: [ASSETS.matVacation, ASSETS.feedSneakers, ASSETS.feedMountains],
  },
];

interface BentoCardItemProps {
  post: FeedPost;
  activeSlide: number;
  isSubscribed: boolean;
  reaction?: string;
  onToggleSubscribe: (id: string, e: React.MouseEvent) => void;
  onOpenPost: (post: FeedPost) => void;
  onOpenLightbox: (photos: string[], index: number) => void;
  onSelectSlide: (post: FeedPost, index: number) => void;
  onContext: (post: FeedPost, point: ContextPoint) => void;
}

const BentoCardItem: React.FC<BentoCardItemProps> = ({
  post,
  activeSlide,
  isSubscribed,
  reaction,
  onToggleSubscribe,
  onOpenPost,
  onOpenLightbox,
  onSelectSlide,
  onContext,
}) => {
  const isWide = post.layout === 'wide';
  const hasCarousel = post.slides.length > 1;
  const { pressing, handlers } = useLongPress((pt) => onContext(post, pt));
  const carouselItems = useMemo(
    () =>
      post.slides.map((src, index) => ({
        name: `${post.id}-${index}`,
        src,
      })),
    [post.id, post.slides]
  );

  return (
    <article className="feed-bento-item">
      <div className="feed-bento-author">
        <div className="feed-bento-author-left">
          <img
            src={post.channelAvatar}
            alt={post.channelName}
            className="feed-bento-avatar"
          />
          <div className="feed-bento-author-text">
            <span className="feed-bento-channel">{post.channelName}</span>
            <span className="feed-bento-meta">{post.channelMeta}</span>
          </div>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          className={`feed-sub-btn ${isSubscribed ? 'subscribed' : ''}`}
          onClick={(e) => onToggleSubscribe(post.id, e)}
          aria-label={
            isSubscribed
              ? `Отписаться от ${post.channelName}`
              : `Подписаться на ${post.channelName}`
          }
          title={isSubscribed ? 'Вы подписаны' : 'Подписаться'}
        >
          {isSubscribed ? <CheckIcon size={16} /> : <PlusIcon size={16} />}
        </motion.button>
      </div>

      {hasCarousel ? (
        <div
          className={`feed-carousel-card ${pressing ? 'is-pressing' : ''}`}
          onContextMenu={handlers.onContextMenu}
        >
          {reaction && (
            <motion.span
              key={reaction}
              className="feed-card-reaction-badge"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={IOS_POPOVER_SPRING}
            >
              {reaction}
            </motion.span>
          )}
          <div className="feed-carousel-stage">
            <Carousel
              items={carouselItems}
              spread={132}
              ariaLabel={`${post.title.replace(/\n/g, ' ')} — карусель из ${post.slides.length} фото`}
              onSelect={(index) => onOpenLightbox(post.slides, index)}
            />
          </div>
          <button
            type="button"
            className="feed-carousel-caption"
            onClick={() => onOpenPost(post)}
            {...handlers}
          >
            <h3 className="feed-compare-title">{post.title.replace(/\n/g, ' ')}</h3>
            <p className="feed-carousel-excerpt">{post.body}</p>
            <span className="feed-carousel-meta-row">
              <span>{post.slides.length} фото · листайте карточки</span>
              <span className="feed-carousel-read-more">Открыть</span>
            </span>
          </button>
        </div>
      ) : (
        <motion.div
          layoutId={`feed-card-${post.id}`}
          transition={IOS_SPRING}
          role="button"
          tabIndex={0}
          className={`feed-bento-card ${isWide ? 'wide' : 'square'} ${pressing ? 'is-pressing' : ''}`}
          whileTap={{ scale: 0.96 }}
          onClick={() => onOpenPost(post)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenPost(post);
            }
          }}
          {...handlers}
        >
          <motion.img
            key={post.slides[activeSlide]}
            src={post.slides[activeSlide]}
            alt={post.title}
            className="feed-bento-img"
            initial={{ opacity: 0.65, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.26 }}
          />
          <div className="feed-bento-scrim" />

          {reaction && (
            <motion.span
              key={reaction}
              className="feed-card-reaction-badge"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={IOS_POPOVER_SPRING}
            >
              {reaction}
            </motion.span>
          )}

          <div className={`feed-bento-overlay ${isWide ? 'wide' : 'square'}`}>
            <h3 className="feed-bento-title">{post.title}</h3>
            <div
              className={`feed-dots ${isWide ? 'wide' : 'square'}`}
              onClick={(e) => e.stopPropagation()}
            >
              {post.slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`feed-dot ${idx === activeSlide ? 'active' : ''}`}
                  onClick={() => onSelectSlide(post, idx)}
                  aria-label={`Слайд ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </article>
  );
};

export const FeedView: React.FC<FeedViewProps> = ({
  mode,
  modeModalOpen = false,
  onOpenModeModal,
  onStartCall,
  onOpenAgentSection,
  onSavePostNote,
  onNotify,
}) => {
  const [activeTopic, setActiveTopic] = useState('Все');
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [activeDigestGroupId, setActiveDigestGroupId] = useState<string | null>(null);
  const [plusMenuAnchor, setPlusMenuAnchor] = useState<ContextPoint | null>(null);
  const [subscribedIds, setSubscribedIds] = useState<Record<string, boolean>>({});
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});
  const [reactions, setReactions] = useState<Record<string, string>>({});
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null);

  const [ctxState, setCtxState] = useState<{
    post: FeedPost;
    point: ContextPoint;
  } | null>(null);

  // 3-state group avatar & Group Insights Scrapbook choreography (mirrors ChatListPane)
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [stageW, setStageW] = useState(393);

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
  const collapseOffset = useTransform(compactSpring, (amount) => `${-clamp(amount) * AVATAR_ROW_HEIGHT}px`);
  const sheetOffset = useTransform([compactSpring, collageSheetSpring], ([collapsed, pulled]: number[]) =>
    `${clamp(pulled) * SHEET_TRAVEL - clamp(collapsed) * AVATAR_ROW_HEIGHT}px`,
  );
  const gazeX = useTransform(() => 2.4 * Math.sin(stickerSpring.get() * 2.6 + listScroll.get() / 34));
  const gazeY = useTransform(() => 1.8 * Math.sin(stickerSpring.get() * 2.1 + listScroll.get() / 45));

  const topics = FEED_TOPICS_BY_MODE[mode.id];
  const featuredCompare = FEATURED_COMPARE_BY_MODE[mode.id];
  const activeGroup = useMemo(
    () => FEED_INSIGHT_GROUPS.find((group) => group.id === activeGroupId) ?? null,
    [activeGroupId]
  );
  const activeDigestGroup = useMemo(
    () => FEED_INSIGHT_GROUPS.find((group) => group.id === activeDigestGroupId) ?? null,
    [activeDigestGroupId]
  );

  useLayoutEffect(() => {
    if (reduceMotion) compactSpring.jump(Number(compact));
    else compactSpring.set(Number(compact));
  }, [compact, compactSpring, reduceMotion]);

  useLayoutEffect(() => {
    scrapbookProgress.set(progress);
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
  }, [activeTopic, topics, reduceMotion, underlineX, underlineScale]);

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

  const drag = useRef<{
    startY: number;
    startX: number;
    startP: number;
    active: boolean;
    pointerId: number;
  } | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    setActiveTopic('Все');
    setActiveGroupId(null);
    setActiveDigestGroupId(null);
    setExpandedPostId(null);
    setLightbox(null);
  }, [mode.id]);

  useLayoutEffect(() => {
    drag.current = null;
    setDragging(false);
    setProgress(0);
    setScrolled(false);
    listRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    listScroll.set(0);
  }, [activeTopic, activeGroupId, mode.id, listScroll]);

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
  }, [activeTopic, activeGroupId, mode.id]);

  const expanded = progress > 0.5;

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && collapse();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  const showFeaturedCompare =
    (!activeGroup || activeGroup.id === 'wedding' || activeGroup.id === 'design-chat') &&
    (activeTopic === 'Все' || activeTopic === featuredCompare.topic);

  const expandedPost = useMemo(
    () => FEED_POSTS.find((p) => p.id === expandedPostId) ?? null,
    [expandedPostId]
  );

  const filteredPosts = useMemo(() => {
    return FEED_POSTS.filter((p) => {
      if (p.mode !== mode.id) return false;
      if (activeTopic !== 'Все' && p.topic !== activeTopic) return false;
      if (activeGroup && activeGroup.postIds.length > 0 && !activeGroup.postIds.includes(p.id)) {
        return false;
      }
      return true;
    });
  }, [mode.id, activeTopic, activeGroup]);

  const bentoRows = useMemo(() => {
    const rows: Array<
      | { type: 'pair'; items: FeedPost[] }
      | { type: 'wide'; item: FeedPost }
    > = [];
    let i = 0;
    while (i < filteredPosts.length) {
      const current = filteredPosts[i];
      if (current.slides.length > 1 || current.layout === 'wide') {
        rows.push({ type: 'wide', item: current });
        i += 1;
      } else {
        const next = filteredPosts[i + 1];
        if (next && next.slides.length <= 1 && next.layout === 'square') {
          rows.push({ type: 'pair', items: [current, next] });
          i += 2;
        } else {
          rows.push({ type: 'pair', items: [current] });
          i += 1;
        }
      }
    }
    return rows;
  }, [filteredPosts]);

  const handleActivateGroup = (group: FeedInsightGroup) => {
    if (group.isAgent) {
      setActiveDigestGroupId(group.id);
      collapse();
      return;
    }
    if (activeGroupId === group.id) {
      setActiveDigestGroupId(group.id);
    } else {
      setActiveGroupId(group.id);
      setActiveTopic('Все');
      onNotify(`Лента: инсайты группы «${group.name}»`);
    }
    collapse();
  };

  const openGroupDigest = (groupId: string) => {
    setActiveDigestGroupId(groupId);
    collapse();
  };

  const toggleSubscribe = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSubscribedIds((prev) => {
      const next = !prev[id];
      const ch =
        FEED_POSTS.find((p) => p.id === id)?.channelName ??
        (featuredCompare.id === id ? featuredCompare.channelName : 'канал');
      onNotify(next ? `Вы подписались на «${ch}»` : `Подписка на «${ch}» отключена`);
      return { ...prev, [id]: next };
    });
  };

  const advanceSlide = (post: FeedPost, index?: number) => {
    setSlideIndexes((prev) => {
      const cur = prev[post.id] ?? 0;
      const next = typeof index === 'number' ? index : (cur + 1) % post.slides.length;
      return { ...prev, [post.id]: next };
    });
  };

  const renderCardBlock = (post: FeedPost) => (
    <BentoCardItem
      key={post.id}
      post={post}
      activeSlide={slideIndexes[post.id] ?? 0}
      isSubscribed={Boolean(subscribedIds[post.id])}
      reaction={reactions[post.id]}
      onToggleSubscribe={toggleSubscribe}
      onOpenPost={(p) => setExpandedPostId(p.id)}
      onOpenLightbox={(photos, index) => setLightbox({ photos, index })}
      onSelectSlide={(p, idx) => advanceSlide(p, idx)}
      onContext={(p, point) => setCtxState({ post: p, point })}
    />
  );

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
  const rowSpacing = Math.min(72, (collageWidth - AVATAR_SIZE - 4) / Math.max(1, FEED_INSIGHT_GROUPS.length - 1));
  const avatarSlots = FEED_SCRAPBOOK_AVATARS.map(([x, y, diameter], index) => ({
    x: stageW / 2 + (index - (FEED_INSIGHT_GROUPS.length - 1) / 2) * rowSpacing,
    endX: clamp(stageX(x), diameter / 2 + 3, stageW - diameter / 2 - 3),
    endY: y,
    endDiameter: diameter,
  }));
  const leftHero = avatarSlots[LEFT_HERO];
  const rightHero = avatarSlots[RIGHT_HERO];
  const avatarMorphTransition = reduceMotion ? { duration: 0 } : AVATAR_NAV_MORPH_SPRING;
  const useSharedLayout = progress === 0 && !dragging;

  const zoneMotion = {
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
    <LayoutGroup id={`feed-bento-group-${mode.id}`}>
      <div className={`screen-column-root chats-screen feed-screen ${expanded ? 'people-expanded' : ''}`}>
        {/* Top Bar with Mode Trigger, 5-Avatar Navbar Grid (State 1), and "+" Button */}
        <div className="chatlist-top">
          <div className="chatlist-header">
            <ModeHeaderTrigger
              label={mode.label}
              open={modeModalOpen}
              showDot={false}
              onClick={onOpenModeModal}
            />

            <div className="navbar-avatars-slot" aria-label={compact ? 'Группы и инсайты' : undefined}>
              {compact && (
                <div className="navbar-avatars-row">
                  {FEED_INSIGHT_GROUPS.map((group) => {
                    const isSelected = activeGroupId === group.id;
                    return (
                      <motion.button
                        key={group.id}
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        className={`navbar-avatar-btn ${isSelected ? 'active-group' : ''}`}
                        onClick={() => handleActivateGroup(group)}
                        aria-label={`${group.name} · ${group.headline}`}
                        title={`${group.name} · ${group.headline}`}
                      >
                        <motion.span
                          layoutId={`feed-group-avatar-${mode.id}-${group.id}`}
                          transition={avatarMorphTransition}
                          style={{ borderRadius: 9999 }}
                          className={`navbar-avatar-ring ${isSelected ? 'active-group' : ''}`}
                        >
                          <Avatar spec={{ ...group.avatar, shape: 'circle' }} size={30} />
                        </motion.span>
                        {group.unreadCount > 0 && (
                          <motion.span
                            className="navbar-avatar-unread-dot"
                            initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { delay: 0.08, type: 'spring', stiffness: 520, damping: 28 }
                            }
                            aria-hidden="true"
                          />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              className="icon-circle-btn green"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setPlusMenuAnchor({ x: rect.left + rect.width / 2, y: rect.bottom + 6 });
              }}
              title="Действия ленты"
              aria-label="Действия ленты"
            >
              <PlusIcon size={20} />
            </motion.button>
          </div>
        </div>

        {/* 3-State Stage: Group Avatars Row (State 2) + Group Insights Scrapbook (State 3) + Feed Sheet */}
        <motion.div className={`people-stage ${dragging ? 'is-dragging' : ''}`} ref={stageRef} style={stageStyle}>
          <motion.section
            className="people-zone"
            style={zoneMotion as React.ComponentProps<typeof motion.section>['style']}
            aria-label="Группы и инсайты"
            inert={compact}
            {...dragHandlers}
          >
            {/* Central folder fan with photo previews (State 3) */}
            <ScrapbookButton
              className="scrapbook-button scrapbook-reveal people-photo-folder"
              {...revealPiece(
                SCRAPBOOK_REVEALS.folder,
                scrapbookPosition(stageX(0.505), folderY + 28, stageX(0.505), folderY)
              )}
              reduceMotion={reduceMotion}
              aria-label="Открыть фото-инсайты групп"
              onActivate={() => openGroupDigest('design-chat')}
            >
              <span className="people-folder-back" />
              {FEED_FOLDER_PHOTOS.map((src, index) => (
                <img
                  key={`${src}-${index}`}
                  src={src}
                  alt=""
                  draggable={false}
                  style={{ '--fan-index': index - 1.5 } as React.CSSProperties}
                />
              ))}
              <span className="people-photo-folder-front">
                <span className="people-folder-icon">
                  <ImageIcon size={20} />
                </span>
              </span>
            </ScrapbookButton>

            {/* 5 Group Avatars (State 2 & State 3, morphing via layoutId to State 1 navbar) */}
            {!compact &&
              FEED_INSIGHT_GROUPS.map((group, index) => {
                const slot = avatarSlots[index];
                const isSelected = activeGroupId === group.id;

                return (
                  <ScrapbookButton
                    key={group.id}
                    className="scrapbook-button people-chip-fixed"
                    data-anchor={group.isAgent ? 'agent' : index === LEFT_HERO ? 'left-hero' : undefined}
                    style={{
                      ...scrapbookPosition(slot.x, rowY, slot.endX, slot.endY),
                      '--scrap-diameter': `${AVATAR_SIZE}px`,
                      '--scrap-grow': `${slot.endDiameter - AVATAR_SIZE}px`,
                      '--scrap-float-delay': `${-index * 0.77}s`,
                    } as React.CSSProperties}
                    reduceMotion={reduceMotion}
                    onActivate={() => handleActivateGroup(group)}
                    aria-label={`${group.name} · ${group.headline}`}
                    title={`${group.name} · ${group.headline}`}
                  >
                    <span className="people-avatar-float">
                      <motion.span
                        layoutId={useSharedLayout ? `feed-group-avatar-${mode.id}-${group.id}` : undefined}
                        transition={avatarMorphTransition}
                        style={{ borderRadius: 9999 }}
                        className={`people-avatar-ring ${isSelected ? 'active-group' : ''}`}
                      >
                        <Avatar spec={{ ...group.avatar, shape: 'circle' }} size={slot.endDiameter} />
                      </motion.span>
                      <span className="people-badge">{group.badge}</span>
                    </span>
                  </ScrapbookButton>
                );
              })}

            {/* Pink die-cut mascot/badge sticker: «Топ-идея дня» */}
            <ScrapbookButton
              className="scrapbook-button scrapbook-reveal people-art-sticker feed-scrap-mascot-sticker"
              {...revealPiece(
                SCRAPBOOK_REVEALS.mascot,
                scrapbookPosition(
                  Math.max(58, leftHero.x - 10),
                  rowY + 18,
                  Math.max(66, leftHero.endX - 10),
                  leftHero.endY + 46
                )
              )}
              reduceMotion={reduceMotion}
              aria-label="Топ-идея дня — дайджест ДР Маши"
              onActivate={() => openGroupDigest('dr-mashi')}
            >
              <FeedIdeaMascotSticker />
              <span className="feed-scrap-mascot-label" aria-hidden="true">
                Топ-идея дня
              </span>
            </ScrapbookButton>

            {/* Peeking eyes sticker: «14 инсайтов» */}
            <ScrapbookButton
              className="scrapbook-button scrapbook-reveal people-art-sticker feed-scrap-eyes-sticker"
              {...revealPiece(
                SCRAPBOOK_REVEALS.eyes,
                scrapbookPosition(
                  Math.min(stageW - 48, rightHero.x + 12),
                  rowY + 17,
                  Math.min(stageW - 52, rightHero.endX + 20),
                  rightHero.endY + 34
                )
              )}
              reduceMotion={reduceMotion}
              aria-label="14 инсайтов — сводка Агента Мост"
              onActivate={() => openGroupDigest('agent-most')}
            >
              <svg aria-hidden="true" viewBox="0 0 92 64" fill="none">
                <g transform="translate(18, 0) scale(0.84)">
                  <ellipse cx="22" cy="24" rx="13" ry="19" transform="rotate(-16 22 24)" fill="#FFF8EC" stroke="#FFFFFF" strokeWidth="3.5" />
                  <ellipse cx="40" cy="28" rx="12.5" ry="19" transform="rotate(13 40 28)" fill="#FFF8EC" stroke="#FFFFFF" strokeWidth="3.5" />
                  <ellipse cx="22" cy="24" rx="11.5" ry="17.5" transform="rotate(-16 22 24)" stroke="#745346" strokeWidth="1.4" />
                  <ellipse cx="40" cy="28" rx="11" ry="17.5" transform="rotate(13 40 28)" fill="#FFF8EC" stroke="#745346" strokeWidth="1.4" />
                  <g className="people-eyes-pupils">
                    <ellipse cx="20" cy="27" rx="5.6" ry="6.8" fill="#573725" />
                    <ellipse cx="37" cy="30" rx="5.6" ry="6.8" fill="#573725" />
                    <circle cx="18.2" cy="24.8" r="1.7" fill="#FFFFFF" />
                    <circle cx="35.2" cy="27.8" r="1.7" fill="#FFFFFF" />
                  </g>
                </g>
                <rect
                  x="4"
                  y="37"
                  width="84"
                  height="22"
                  rx="11"
                  fill="#19B266"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                />
              </svg>
              <span className="feed-scrap-eyes-label" aria-hidden="true">
                14 инсайтов
              </span>
            </ScrapbookButton>

            {/* Yellow die-cut pill sticker: «Смета −15%» */}
            <ScrapbookButton
              className="scrapbook-button scrapbook-reveal people-art-sticker feed-scrap-pill-sticker"
              {...revealPiece(
                SCRAPBOOK_REVEALS.speech,
                scrapbookPosition(
                  rightHero.x - 24,
                  rowY - 12,
                  rightHero.endX - 30,
                  rightHero.endY - 40
                )
              )}
              reduceMotion={reduceMotion}
              aria-label="Смета −15% — дайджест Свадьбы"
              onActivate={() => openGroupDigest('wedding')}
            >
              <svg aria-hidden="true" viewBox="0 0 124 44" fill="none">
                <path
                  d="M21 5h82a16 16 0 0 1 9.5 28.8l1 6.2c.2 1.3-1.2 2.2-2.4 1.6L102 37H21a16 16 0 1 1 0-32Z"
                  fill="#FFE600"
                  stroke="#FFFFFF"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="feed-scrap-pill-label" aria-hidden="true">
                Смета −15%
              </span>
            </ScrapbookButton>
          </motion.section>

          {/* Rounded Sheet with Local Topic Sub-tabs & Scrollable Feed */}
          <div
            className="chatlist-sheet feed-sheet"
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
              {topics.map((topic) => {
                const isActive = activeTopic === topic;
                return (
                  <motion.button
                    key={topic}
                    type="button"
                    role="tab"
                    whileTap={{ scale: 0.94 }}
                    aria-selected={isActive}
                    className={`folder-tab ${isActive ? 'active' : ''}`}
                    onClick={() => setActiveTopic(topic)}
                  >
                    <span>{topic}</span>
                  </motion.button>
                );
              })}
              <motion.span
                aria-hidden="true"
                className="folder-tab-underline"
                style={{ width: FOLDER_UNDERLINE_WIDTH, x: underlineX, scaleX: underlineScale }}
              />
            </div>

            {/* Scrollable Feed with Optional Active Group Bar, Top Action Banners & Bento Grid */}
            <div className="chatlist-scroll feed-view feed-bento-scroll feed-sheet-scroll" ref={listRef} onScroll={onListScroll}>
              {activeGroup && (
                <div className="feed-group-filter-bar">
                  <div className="feed-group-filter-left">
                    <Avatar spec={{ ...activeGroup.avatar, shape: 'circle' }} size={34} alt={activeGroup.name} />
                    <div className="feed-group-filter-text">
                      <span className="feed-group-filter-title">
                        {activeGroup.name} · {activeGroup.headline}
                      </span>
                      <span className="feed-group-filter-sub">{activeGroup.summary}</span>
                    </div>
                  </div>
                  <div className="feed-group-filter-actions">
                    <button
                      type="button"
                      className="feed-group-digest-btn"
                      onClick={() => setActiveDigestGroupId(activeGroup.id)}
                    >
                      Дайджест
                    </button>
                    <button
                      type="button"
                      className="feed-group-clear-btn"
                      onClick={() => setActiveGroupId(null)}
                      aria-label="Сбросить фильтр группы"
                      title="Показать всю ленту"
                    >
                      <CloseIcon size={14} />
                    </button>
                  </div>
                </div>
              )}

              <div className="feed-top-banners">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className="feed-action-banner"
                  onClick={(e) => onOpenAgentSection('notes', e)}
                >
                  <span className="feed-banner-sticker notes" aria-hidden="true">
                    <NotesBookmarkSticker />
                  </span>
                  <span className="feed-banner-icon" aria-hidden="true">
                    <NoteIcon size={18} />
                  </span>
                  <span className="feed-banner-text">
                    <span className="feed-banner-title">Сохранённые заметки</span>
                    <span className="feed-banner-sub">Статьи и идеи</span>
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  className="feed-action-banner"
                  onClick={(e) => onOpenAgentSection('chat', e)}
                >
                  <span className="feed-banner-sticker digest" aria-hidden="true">
                    <DigestSparkSticker />
                  </span>
                  <span className="feed-banner-icon emerald" aria-hidden="true">
                    <img
                      src={ASSETS.icons.agentLogo}
                      alt=""
                      className="feed-banner-agent-logo"
                    />
                  </span>
                  <span className="feed-banner-text">
                    <span className="feed-banner-title">Дайджест Моста</span>
                    <span className="feed-banner-sub">Главное за день</span>
                  </span>
                </motion.button>
              </div>

              <div className="feed-bento-rows">
                {showFeaturedCompare && (
                  <article className="feed-bento-item">
                    <div className="feed-bento-author">
                      <div className="feed-bento-author-left">
                        <img
                          src={featuredCompare.channelAvatar}
                          alt={featuredCompare.channelName}
                          className="feed-bento-avatar"
                        />
                        <div className="feed-bento-author-text">
                          <span className="feed-bento-channel">
                            {featuredCompare.channelName}
                          </span>
                          <span className="feed-bento-meta">
                        {featuredCompare.channelMeta}
                      </span>
                    </div>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    className={`feed-sub-btn ${
                      subscribedIds[featuredCompare.id] ? 'subscribed' : ''
                    }`}
                    onClick={(e) => toggleSubscribe(featuredCompare.id, e)}
                    aria-label={
                      subscribedIds[featuredCompare.id]
                        ? `Отписаться от ${featuredCompare.channelName}`
                        : `Подписаться на ${featuredCompare.channelName}`
                    }
                    title={
                      subscribedIds[featuredCompare.id]
                        ? 'Вы подписаны'
                        : 'Подписаться'
                    }
                  >
                    {subscribedIds[featuredCompare.id] ? (
                      <CheckIcon size={16} />
                    ) : (
                      <PlusIcon size={16} />
                    )}
                  </motion.button>
                </div>

                <div className="feed-compare-card">
                  <ImageCompare
                    key={featuredCompare.id}
                    before={featuredCompare.before}
                    after={featuredCompare.after}
                    beforeAlt={`${featuredCompare.title} — ${featuredCompare.labels[0]}`}
                    afterAlt={`${featuredCompare.title} — ${featuredCompare.labels[1]}`}
                    labels={featuredCompare.labels}
                    corner={19}
                    aspectRatio={16 / 10.5}
                  />
                  <div className="feed-compare-caption">
                    <h3 className="feed-compare-title">{featuredCompare.title}</h3>
                    <span className="feed-compare-hint">{featuredCompare.hint}</span>
                  </div>
                </div>
              </article>
            )}

            {bentoRows.map((row, idx) => {
              if (row.type === 'pair') {
                return (
                  <div key={`pair-${idx}`} className="feed-bento-row-pair">
                    {row.items.map(renderCardBlock)}
                  </div>
                );
              }
              return (
                <div key={`wide-${row.item.id}`} className="feed-bento-row-wide">
                  {renderCardBlock(row.item)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>

        {/* Group Insights Digest Modal (Flat Opaque Telemost Card) */}
        <AnimatePresence>
          {activeDigestGroup && (
            <motion.div
              key="feed-digest-scrim"
              className="feed-fullscreen-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setActiveDigestGroupId(null)}
            >
              <motion.article
                className="feed-digest-modal"
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 14 }}
                transition={IOS_SPRING}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="feed-digest-modal-head">
                  <div className="feed-digest-modal-title-row">
                    <Avatar spec={{ ...activeDigestGroup.avatar, shape: 'circle' }} size={42} alt={activeDigestGroup.name} />
                    <div className="feed-digest-modal-meta">
                      <span className="feed-digest-modal-name">{activeDigestGroup.name}</span>
                      <span className="feed-digest-modal-pill">{activeDigestGroup.headline}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="feed-digest-close"
                    onClick={() => setActiveDigestGroupId(null)}
                    aria-label="Закрыть дайджест"
                  >
                    <CloseIcon size={16} />
                  </button>
                </div>

                <p className="feed-digest-summary">{activeDigestGroup.summary}</p>

                <ul className="feed-digest-bullets">
                  {activeDigestGroup.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>

                {activeDigestGroup.photos.length > 0 && (
                  <div className="feed-digest-photos">
                    {activeDigestGroup.photos.map((src, idx) => (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        className="feed-digest-photo-btn"
                        onClick={() => setLightbox({ photos: activeDigestGroup.photos, index: idx })}
                        aria-label={`Открыть фото ${idx + 1}`}
                      >
                        <img src={src} alt="" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="feed-digest-actions">
                  {!activeDigestGroup.isAgent && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      className="pill-action-btn green"
                      onClick={() => {
                        setActiveGroupId(activeDigestGroup.id);
                        setActiveTopic('Все');
                        setActiveDigestGroupId(null);
                        onNotify(`Фильтр ленты: ${activeDigestGroup.name}`);
                      }}
                    >
                      Показать в ленте
                    </motion.button>
                  )}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className={`pill-action-btn ${activeDigestGroup.isAgent ? 'green' : 'subtle'}`}
                    onClick={(e) => {
                      setActiveDigestGroupId(null);
                      onOpenAgentSection('chat', e);
                    }}
                  >
                    Обсудить с Агентом
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    className="pill-action-btn subtle"
                    onClick={() => {
                      onSavePostNote(
                        `Дайджест · ${activeDigestGroup.name}`,
                        `${activeDigestGroup.headline}: ${activeDigestGroup.summary}`
                      );
                      setActiveDigestGroupId(null);
                    }}
                  >
                    В Заметки
                  </motion.button>
                </div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Shared-Element Fullscreen Post View (App Store / iOS Card Zoom + Dimming) */}
        <AnimatePresence>
          {expandedPost && (
            <motion.div
              key="feed-post-scrim"
              className="feed-fullscreen-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setExpandedPostId(null)}
            >
              <motion.article
                layoutId={expandedPost.slides.length > 1 ? undefined : `feed-card-${expandedPost.id}`}
                initial={expandedPost.slides.length > 1 ? { opacity: 0, scale: 0.94, y: 14 } : undefined}
                animate={expandedPost.slides.length > 1 ? { opacity: 1, scale: 1, y: 0 } : undefined}
                exit={expandedPost.slides.length > 1 ? { opacity: 0, scale: 0.95, y: 12 } : undefined}
                transition={IOS_SPRING}
                className="feed-fullscreen-card"
                onClick={(e) => e.stopPropagation()}
              >
                {expandedPost.slides.length > 1 ? (
                  <div className="feed-fullscreen-carousel">
                    <Carousel
                      items={expandedPost.slides.map((src, idx) => ({
                        name: `${expandedPost.id}-full-${idx}`,
                        src,
                      }))}
                      spread={132}
                      ariaLabel={`${expandedPost.title.replace(/\n/g, ' ')} — галерея`}
                      onSelect={(index) =>
                        setLightbox({ photos: expandedPost.slides, index })
                      }
                    />
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      className="feed-fullscreen-close"
                      onClick={() => setExpandedPostId(null)}
                      aria-label="Закрыть публикацию"
                    >
                      <CloseIcon size={18} style={{ color: '#ffffff' }} />
                    </motion.button>
                  </div>
                ) : (
                  <div
                    className="feed-fullscreen-media"
                    onClick={() => advanceSlide(expandedPost)}
                  >
                    <motion.img
                      key={expandedPost.slides[slideIndexes[expandedPost.id] ?? 0]}
                      src={expandedPost.slides[slideIndexes[expandedPost.id] ?? 0]}
                      alt={expandedPost.title}
                      className="feed-bento-img"
                      initial={{ opacity: 0.7, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.25 }}
                    />
                    <div className="feed-bento-scrim" />

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      className="feed-fullscreen-close"
                      onClick={() => setExpandedPostId(null)}
                      aria-label="Закрыть публикацию"
                    >
                      <CloseIcon size={18} style={{ color: '#ffffff' }} />
                    </motion.button>

                    <div className="feed-fullscreen-media-bottom">
                      <div className="feed-dots wide">
                        {expandedPost.slides.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            className={`feed-dot ${
                              idx === (slideIndexes[expandedPost.id] ?? 0) ? 'active' : ''
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              advanceSlide(expandedPost, idx);
                            }}
                            aria-label={`Слайд ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <motion.div
                  className="feed-fullscreen-body"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: 0.05, duration: 0.2 }}
                >
                  <div className="feed-fullscreen-channel-row">
                    <div className="feed-bento-author-left">
                      <img
                        src={expandedPost.channelAvatar}
                        alt={expandedPost.channelName}
                        className="feed-bento-avatar"
                        style={{ width: 32, height: 32 }}
                      />
                      <div className="feed-bento-author-text">
                        <span className="feed-bento-channel" style={{ fontSize: 14 }}>
                          {expandedPost.channelName}
                        </span>
                        <span className="feed-bento-meta" style={{ fontSize: 12 }}>
                          {expandedPost.channelMeta}
                        </span>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      className={`pill-action-btn ${
                        subscribedIds[expandedPost.id] ? 'subtle' : 'green'
                      }`}
                      onClick={() => toggleSubscribe(expandedPost.id)}
                    >
                      {subscribedIds[expandedPost.id] ? 'Вы подписаны' : 'Подписаться'}
                    </motion.button>
                  </div>

                  <h2 className="feed-fullscreen-heading">
                    {expandedPost.title.replace(/\n/g, ' ')}
                  </h2>
                  <p className="feed-fullscreen-text">{expandedPost.body}</p>

                  <div className="feed-fullscreen-actions">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      className="pill-action-btn subtle"
                      onClick={() => {
                        onSavePostNote(
                          expandedPost.title.replace(/\n/g, ' '),
                          `${expandedPost.channelName}: ${expandedPost.body}`
                        );
                        setExpandedPostId(null);
                      }}
                    >
                      Сохранить в Заметки
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      className="pill-action-btn subtle"
                      onClick={(e) => {
                        setExpandedPostId(null);
                        onOpenAgentSection('chat', e);
                      }}
                    >
                      Обсудить с Агентом
                    </motion.button>
                  </div>
                </motion.div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Long-press / Context Menu for Feed Posts */}
        <ContextMenuPopover
          open={Boolean(ctxState)}
          anchor={ctxState?.point ?? null}
          title={ctxState?.post.channelName}
          reactions={['❤️', '🔥', '✨', '👍', '😍', '🔖']}
          activeReaction={ctxState ? reactions[ctxState.post.id] : undefined}
          onSelectReaction={(emoji) => {
            if (!ctxState) return;
            setReactions((prev) => ({
              ...prev,
              [ctxState.post.id]: prev[ctxState.post.id] === emoji ? '' : emoji,
            }));
          }}
          actions={
            ctxState
              ? [
                  {
                    id: 'open',
                    label: 'Открыть на весь экран',
                    icon: <ExpandIcon size={17} />,
                    onSelect: () => setExpandedPostId(ctxState.post.id),
                  },
                  {
                    id: 'sub',
                    label: subscribedIds[ctxState.post.id] ? 'Отписаться от канала' : 'Подписаться на канал',
                    icon: subscribedIds[ctxState.post.id] ? <CheckIcon size={17} /> : <PlusIcon size={17} />,
                    onSelect: () => toggleSubscribe(ctxState.post.id),
                  },
                  {
                    id: 'save',
                    label: 'В Заметки Агента Мост',
                    icon: <NoteIcon size={17} />,
                    onSelect: () =>
                      onSavePostNote(
                        ctxState.post.title.replace(/\n/g, ' '),
                        `${ctxState.post.channelName}: ${ctxState.post.body}`
                      ),
                  },
                ]
              : []
          }
          onClose={() => setCtxState(null)}
        />

        {lightbox && (
          <PhotoViewer
            photos={lightbox.photos}
            initialIndex={lightbox.index}
            onClose={() => setLightbox(null)}
          />
        )}

        {/* Compact "+" Header Action Menu */}
        <ContextMenuPopover
          open={Boolean(plusMenuAnchor)}
          anchor={plusMenuAnchor}
          actions={[
            {
              id: 'digest',
              label: 'Дайджест 14 инсайтов',
              icon: <ChatBubbleIcon size={17} />,
              onSelect: () => setActiveDigestGroupId('agent-most'),
            },
            {
              id: 'notes',
              label: 'Сохранённые заметки',
              icon: <NoteIcon size={17} />,
              onSelect: () => onOpenAgentSection('notes'),
            },
            {
              id: 'call',
              label: 'Быстрый звонок в Телемосте',
              icon: <VideoIcon size={17} />,
              onSelect: onStartCall,
            },
          ]}
          onClose={() => setPlusMenuAnchor(null)}
        />
      </div>
    </LayoutGroup>
  );
};
