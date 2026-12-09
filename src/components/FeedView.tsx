import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ASSETS, assetUrl } from '../data/assets';
import { AgentSection, AppModeConfig, AppModeId, NoteItem, PlanTask } from '../types';
import {
  CheckIcon,
  CloseIcon,
  ExpandIcon,
  NoteIcon,
  PlusIcon,
  SendIcon,
  TabChatsIcon,
  TabFeedIcon,
} from './Icons';
import { Carousel } from './Carousel';
import { PhotoViewer } from './ChatView';
import { ImageCompare } from './ImageCompare';
import { SwipeDeck, type SwipePoll } from './SwipeDeck';
import {
  ContextMenuPopover,
  ContextPoint,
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
  onOpenAgentPrompt: (prompt: string) => void;
  onOpenNote: (note: NoteItem) => void;
  onSavePostNote: (title: string, body: string) => void;
  onNotify: (msg: string) => void;
}

interface FeedPostBase {
  id: string;
  mode: AppModeId;
  topic: string;
  channelName: string;
  channelMeta: string;
  channelAvatar: string;
  title: string;
  body: string;
}

interface FeedPost extends FeedPostBase {
  slides: string[];
}

interface CompareFeedPost extends FeedPostBase {
  community: string;
  before: string;
  after: string;
}

type FeedPublication = FeedPost | CompareFeedPost;

const FEATURED_COMPARE_BY_MODE: Record<AppModeId, CompareFeedPost> = {
  personal: {
    id: 'fp-compare-personal',
    mode: 'personal',
    topic: 'Дом',
    channelName: 'Дом и форма',
    channelMeta: '3 мин назад',
    community: 'Интерьеры',
    channelAvatar: ASSETS.alexandra,
    title: 'Свет и фактура: как интерьер меняется за один день',
    body: 'Сравните, как рассеянный свет и тёплые фактуры меняют комнату. Потяните ползунок, чтобы увидеть оба варианта.',
    before: ASSETS.feedCoffee,
    after: ASSETS.matInterior,
  },
  work: {
    id: 'fp-compare-work',
    mode: 'work',
    topic: 'Дизайн',
    channelName: 'Дизайн-система Мост',
    channelMeta: 'Только что',
    community: 'Дизайн-чат',
    channelAvatar: ASSETS.callDaria,
    title: 'Среда и фокус: обновление пространства команды',
    body: 'Переставили мебель и добавили мягкий свет в зоне для встреч. Потяните ползунок, чтобы сравнить варианты.',
    before: ASSETS.feedFashion,
    after: ASSETS.matInterior,
  },
  hobby: {
    id: 'fp-compare-hobby',
    mode: 'hobby',
    topic: 'Интерьер',
    channelName: 'Керамика и свет',
    channelMeta: 'Только что',
    community: 'Мастерская',
    channelAvatar: ASSETS.evgenia,
    title: 'Утренний дневной свет и тёплый вечерний сценарий 2700K',
    body: 'Днём свет подчёркивает фактуру керамики, вечером смягчает тени. Потяните ползунок, чтобы сравнить.',
    before: ASSETS.feedCoffee,
    after: ASSETS.matInterior,
  },
};

const FilterSlidersIcon: React.FC = () => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.85}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <line x1="4" y1="7" x2="20" y2="7" />
    <circle cx="9" cy="7" r="2.25" fill="var(--feed-filter-bg, #ffffff)" />
    <line x1="4" y1="17" x2="20" y2="17" />
    <circle cx="15" cy="17" r="2.25" fill="var(--feed-filter-bg, #ffffff)" />
  </svg>
);

const NotesBookmarkSticker: React.FC = () => (
  <svg viewBox="0 0 54 54" fill="none" aria-hidden="true">
    {/* Crisp 1px outer die-cut hairline border for flat separation */}
    <path
      d="M11 11.5C11 8.46 13.46 6 16.5 6H34.5C37.54 6 40 8.46 40 11.5V35.2L31.2 44H16.5C13.46 44 11 41.54 11 38.5V11.5Z"
      fill="none"
      stroke="var(--border-flat)"
      strokeWidth="7.4"
      strokeLinejoin="round"
    />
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
      fill="none"
      stroke="var(--border-flat)"
      strokeWidth="6.4"
      strokeLinejoin="round"
    />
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
    {/* Crisp 1px outer die-cut hairline border for flat separation */}
    <rect
      x="7"
      y="12"
      width="36"
      height="28"
      rx="14"
      fill="none"
      stroke="var(--border-flat)"
      strokeWidth="7.4"
    />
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
      fill="none"
      stroke="var(--border-flat)"
      strokeWidth="6.8"
      strokeLinejoin="round"
    />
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

const PromptArrowIcon: React.FC = () => (
  <svg
    width={14}
    height={14}
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4.5 11.5L11.5 4.5" />
    <path d="M6 4.5H11.5V10" />
  </svg>
);

const FEED_AI_PROMPT_CARDS = [
  {
    id: 'chats-summary',
    stickerClass: 'notes',
    Sticker: NotesBookmarkSticker,
    title: 'Собери главное из чатов',
    subtitle: 'Сводка непрочитанного',
    prompt: 'Собери краткую сводку самого важного из моих чатов за сегодня',
  },
  {
    id: 'feed-ideas',
    stickerClass: 'digest',
    Sticker: DigestSparkSticker,
    title: 'Найди идеи по подборке',
    subtitle: 'Разбор постов ленты',
    prompt: 'Подбери лучшие идеи и советы на основе свежих постов из моей ленты',
  },
] as const;

const COMMUNITY_STORIES = {
  wedding: {
    id: 'wedding-palette',
    community: 'Свадьба',
    topic: 'Опрос',
    photo: assetUrl('assets/chat-photos/wedding-4.jpg'),
    question: 'Белые цветы и оливковые салфетки?',
    description: 'Даша собирает финальные варианты сервировки для зала.',
    votesFor: 8,
    votesTotal: 11,
  },
  birthday: {
    id: 'masha-gift',
    community: 'ДР Маши',
    topic: 'Голосование',
    photo: assetUrl('assets/chat-photos/birthday-3.jpg'),
    question: 'Подарим Маше сертификат на керамику?',
    description: 'Людочка предлагает сложиться на мастер-класс в студии у парка.',
    votesFor: 3,
    votesTotal: 5,
  },
  neighbors: {
    id: 'neighbors-lobby',
    community: 'Соседи',
    topic: 'Дом',
    photo: ASSETS.matInterior,
    question: 'Поставим скамью и растения в холле?',
    description: 'Евгения предлагает начать с уголка рядом с консьержем.',
    votesFor: 15,
    votesTotal: 22,
  },
  design: {
    id: 'design-release',
    community: 'Дизайн-чат',
    topic: 'Релиз',
    photo: ASSETS.feedCoffee,
    question: 'Включаем новые токены в релиз 2.4?',
    description: 'Токены движения и отступов готовы к передаче во фронтенд.',
    votesFor: 7,
    votesTotal: 10,
  },
} satisfies Record<string, SwipePoll>;

const { wedding, birthday, design, neighbors } = COMMUNITY_STORIES;
const STORY_ORDER = [wedding, birthday, design, neighbors];
const COMMUNITY_POLLS = [wedding, birthday, neighbors, design];

const FEED_POSTS: FeedPost[] = [
  // ——— Личное ———
  {
    id: 'fp-1',
    mode: 'personal',
    topic: 'Стиль',
    channelName: 'The Blueprint',
    channelMeta: '2 ч назад',
    channelAvatar: ASSETS.anyaFilatova,
    title: 'Главные вещи этой недели: что носить весной',
    body: 'Собрали лаконичную капсулу на раннюю весну: мягкий тренч свободного кроя, плотный деним и тактильный трикотаж в спокойных оттенках.',
    slides: [ASSETS.feedFashion],
  },
  {
    id: 'fp-2',
    mode: 'personal',
    topic: 'Стиль',
    channelName: 'no panic',
    channelMeta: '4 ч назад',
    channelAvatar: ASSETS.antonPapilov,
    title: 'Кроссовки, в которых удобно не только бегать',
    body: 'Пять силуэтов с пружинящей подошвой для долгих прогулок по городу, путешествий и рабочих будней без усталости.',
    slides: [ASSETS.feedSneakers],
  },
  {
    id: 'fp-3',
    mode: 'personal',
    topic: 'Город',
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
    channelName: 'Кофе и точка',
    channelMeta: '6 ч назад',
    channelAvatar: ASSETS.daria,
    title: 'Где пить лучший фильтр в городе на выходных',
    body: 'Гид по камерным спешелти-кофейням со свежей обжаркой, утренней выпечкой и тихими столиками у окна.',
    slides: [ASSETS.feedCoffee],
  },
  {
    id: 'fp-5',
    mode: 'personal',
    topic: 'Дом',
    channelName: 'Дом и форма',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.alexandra,
    title: 'Пять деталей, которые сразу обновят комнату',
    body: 'Тёплый рассеянный свет, фактурный текстиль и керамика ручной работы — быстрые акценты без ремонта.',
    slides: [ASSETS.matInterior],
  },
  {
    id: 'fp-6',
    mode: 'personal',
    topic: 'Дом',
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
    channelName: 'Дизайн-система Мост',
    channelMeta: '1 ч назад',
    channelAvatar: ASSETS.callDaria,
    title: 'Новые токены движения и отступов в релизе 2.4',
    body: 'Как единая сетка и пружинная физика упростили передачу макетов между дизайном и фронтендом без потери деталей.',
    slides: [ASSETS.matInterior],
  },
  {
    id: 'fp-w-2',
    mode: 'work',
    topic: 'Продукт',
    channelName: 'Продуктовый радар',
    channelMeta: '3 ч назад',
    channelAvatar: ASSETS.callNastya,
    title: 'Как ИИ-саммари звонков экономят команде 4 часа в неделю',
    body: 'Разбираем реальные сценарии Телемоста и Агента Мост: быстрые итоги встреч и прозрачные статусы без лишних синков.',
    slides: [ASSETS.feedCoffee],
  },
  {
    id: 'fp-w-3',
    mode: 'work',
    topic: 'Продукт',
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
    channelName: 'Культура фокуса',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.antonBelyaev,
    title: 'Тихие часы до 18:00: правила асинхронной работы',
    body: 'Почему изоляция рабочих и личных уведомлений помогает удерживать глубокий фокус в течение спринта.',
    slides: [ASSETS.feedSneakers],
  },
  {
    id: 'fp-w-5',
    mode: 'work',
    topic: 'Дизайн',
    channelName: 'Интерфейсы будущего',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.daria,
    title: 'Микровзаимодействия, которые ощущаются тактильно',
    body: 'Пружинные переходы, общий контекст карточек и бережная работа со вниманием пользователя.',
    slides: [ASSETS.matTracks],
  },

  // ——— Увлечение ———
  {
    id: 'fp-h-1',
    mode: 'hobby',
    topic: 'Кино',
    channelName: 'Клуб медленного кино',
    channelMeta: '1 ч назад',
    channelAvatar: ASSETS.nastya,
    title: 'Пять камерных фильмов с безупречным светом в кадре',
    body: 'Что посмотреть в пятницу вечером: тёплая плёнка, неспешные диалоги и саундтреки, которые хочется переслушивать.',
    slides: [ASSETS.matTracks],
  },
  {
    id: 'fp-h-2',
    mode: 'hobby',
    topic: 'Интерьер',
    channelName: 'Керамика и свет',
    channelMeta: '3 ч назад',
    channelAvatar: ASSETS.evgenia,
    title: 'Локальные мастерские настольных ламп из шамота',
    body: 'Гид по небольшим студиям: матовая глазурь, льняные абажуры и мягкая температура 2700K для вечернего уюта.',
    slides: [ASSETS.matInterior],
  },
  {
    id: 'fp-h-3',
    mode: 'hobby',
    topic: 'Путешествия',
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
    channelName: 'Дом и форма',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.alexandra,
    title: 'Как сочетать светлый дуб и фактурный текстиль',
    body: 'Простые приёмы зонирования уголка для чтения без перегрузки пространства.',
    slides: [ASSETS.feedCoffee],
  },
  {
    id: 'fp-h-5',
    mode: 'hobby',
    topic: 'Путешествия',
    channelName: 'Уикенд налегке',
    channelMeta: 'вчера',
    channelAvatar: ASSETS.bella,
    title: 'Что взять в короткую поездку за город весной',
    body: 'Компактный чек-лист: термос, ветровка, плёночная камера и любимый плейлист в дорогу.',
    slides: [ASSETS.matVacation],
  },
];

const LIKE_REACTION = '❤️';
const COMMENTS_KEY = 'most:feed-comments:v1';

type CommentsByPost = Record<string, string[]>;

function readComments(): CommentsByPost {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(COMMENTS_KEY) ?? '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      return Object.fromEntries(
        Object.entries(saved).filter(([, values]) =>
          Array.isArray(values) && values.every((value) => typeof value === 'string')
        )
      );
    }
  } catch {
    // The composer still works in memory when storage is unavailable.
  }
  return {};
}

function buttonAnchor(button: HTMLButtonElement): ContextPoint {
  const { left, width, bottom } = button.getBoundingClientRect();
  return { x: left + width / 2, y: bottom };
}

function FeedAuthor({ post }: { post: FeedPublication }) {
  return (
    <header className="feed-author">
      <img className="feed-author-avatar" src={post.channelAvatar} alt="" loading="lazy" />
      <div className="feed-author-text">
        <div className="feed-author-name">
          <strong>{post.channelName}</strong>
          <svg
            className="feed-author-badge"
            role="img"
            aria-label="Подтверждённый канал"
            width="15"
            height="15"
            viewBox="0 0 16 16"
          >
            <path
              fill="currentColor"
              d="M8 0.9 10.1 2.2l2.5.2 1 2.3 1.6 1.9-.5 2.4.3 2.5-2 1.4-1.3 2.1-2.5-.2L7 15.1l-1.9-1.6-2.4-.7-.5-2.5L.8 8.2l1-2.2.2-2.5 2.4-.9L6.2 1z"
            />
            <path d="m5 8 2 2 4-4" fill="none" stroke="#fff" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="feed-author-meta">
          {post.channelMeta} · {'community' in post ? post.community : post.topic}
        </span>
      </div>
      <span className="feed-category">{post.topic}</span>
    </header>
  );
}

interface FeedMediaProps {
  post: FeedPublication;
  onOpenLightbox: (photos: string[], index: number) => void;
  onOpenPhoto?: () => void;
  photoHandlers?: ReturnType<typeof useLongPress>['handlers'];
}

function FeedMedia({ post, onOpenLightbox, onOpenPhoto, photoHandlers }: FeedMediaProps) {
  const title = post.title.replace(/\n/g, ' ');
  const slides = 'slides' in post ? post.slides : undefined;
  const carouselItems = useMemo(
    () => slides?.map((src, index) => ({ name: `${post.id}-${index}`, src })),
    [post.id, slides]
  );

  if ('before' in post) {
    return (
      <ImageCompare
        before={post.before}
        after={post.after}
        beforeAlt={`${title} — До`}
        afterAlt={`${title} — После`}
        labels={['До', 'После']}
        corner={20}
        aspectRatio={16 / 10.5}
      />
    );
  }

  if (post.slides.length > 1) {
    return (
      <Carousel
        items={carouselItems}
        spread={132}
        corner={20}
        float={0}
        ariaLabel={`${title} — карусель из ${post.slides.length} фото`}
        onSelect={(index) => onOpenLightbox(post.slides, index)}
      />
    );
  }

  return (
    <motion.button
      layoutId={`feed-photo-${post.id}`}
      transition={IOS_SPRING}
      type="button"
      className="feed-media-photo"
      aria-label={onOpenPhoto ? `Открыть публикацию: ${title}` : 'Открыть фотографию'}
      onClick={onOpenPhoto ?? (() => onOpenLightbox(post.slides, 0))}
      {...photoHandlers}
    >
      <img src={post.slides[0]} alt="" loading="lazy" draggable={false} />
    </motion.button>
  );
}

interface FeedCardProps {
  post: FeedPublication;
  reaction?: string;
  localCommentCount: number;
  onLike: () => void;
  onOpenPost: () => void;
  onOpenLightbox: FeedMediaProps['onOpenLightbox'];
  onOpenComments: (write: boolean) => void;
  onContext: (point: ContextPoint) => void;
}

function FeedCard({
  post,
  reaction,
  localCommentCount,
  onLike,
  onOpenPost,
  onOpenLightbox,
  onOpenComments,
  onContext,
}: FeedCardProps) {
  const { handlers } = useLongPress(onContext);
  const featured = 'before' in post;
  const liked = reaction === LIKE_REACTION;
  const likes = (featured ? 2100 : 0) + Number(liked);
  const comments = (featured ? 48 : 0) + localCommentCount;

  return (
    <article className="feed-post">
      <FeedAuthor post={post} />
      <div className="feed-media" onContextMenu={handlers.onContextMenu}>
        <FeedMedia
          post={post}
          onOpenLightbox={onOpenLightbox}
          onOpenPhoto={onOpenPost}
          photoHandlers={handlers}
        />
        <svg className="feed-media-notch" width="56" height="8" viewBox="0 0 56 8" aria-hidden="true">
          <path fill="currentColor" d="M0 0C13 0 14 8 28 8S43 0 56 0Z" />
        </svg>
        {reaction && !liked && <span className="feed-media-reaction">{reaction}</span>}
      </div>
      <button type="button" className="feed-post-copy" onClick={onOpenPost} {...handlers}>
        <span className="feed-post-title">{post.title.replace(/\n/g, ' ')}</span>
        <span className="feed-post-description">{post.body}</span>
      </button>
      <div className="feed-post-actions">
        <div className="feed-post-stats">
          <button
            type="button"
            className={`feed-stat feed-like${liked ? ' is-liked' : ''}`}
            aria-label={`Нравится: ${likes}`}
            aria-pressed={liked}
            onClick={onLike}
          >
            <TabFeedIcon size={16} style={liked ? { fill: 'currentColor' } : undefined} />
            <span>{featured ? `${(likes / 1000).toFixed(1)}к` : likes}</span>
          </button>
          <button
            type="button"
            className="feed-stat"
            aria-label={`Комментарии: ${comments}`}
            aria-haspopup="dialog"
            onClick={() => onOpenComments(false)}
          >
            <TabChatsIcon size={16} />
            <span>{comments}</span>
          </button>
        </div>
        <button
          type="button"
          className="feed-quick-comment"
          aria-label="Написать комментарий"
          aria-haspopup="dialog"
          onClick={() => onOpenComments(true)}
        >
          <TabChatsIcon size={16} />
          <span>Написать комментарий...</span>
        </button>
        <button
          type="button"
          className="feed-more"
          aria-label="Действия с публикацией"
          onClick={(event) => onContext(buttonAnchor(event.currentTarget))}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <circle cx="8" cy="3.5" r="1" />
            <circle cx="8" cy="8" r="1" />
            <circle cx="8" cy="12.5" r="1" />
          </svg>
        </button>
      </div>
    </article>
  );
}

function FeedDialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    dialog?.querySelector<HTMLElement>('[data-feed-autofocus]')?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      className="feed-dialog"
      ref={ref}
      aria-labelledby={titleId}
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close();
      }}
    >
      <div className="feed-dialog-content">
        <header className="feed-dialog-header">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="feed-more" aria-label="Закрыть" onClick={() => ref.current?.close()}>
            <CloseIcon size={18} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

function FeedComments({
  post,
  comments,
  autoFocus,
  onSend,
  onClose,
}: {
  post: FeedPublication;
  comments: string[];
  autoFocus: boolean;
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState('');

  return (
    <FeedDialog title="Комментарии" onClose={onClose}>
      <p className="feed-dialog-subtitle">{post.title.replace(/\n/g, ' ')}</p>
      <div className="feed-comment-history" aria-live="polite">
        {comments.length > 0 ? (
          <ul className="feed-comment-list" aria-label="Ваши комментарии">
            {comments.map((comment, index) => <li key={index}>{comment}</li>)}
          </ul>
        ) : (
          <p>Ваши комментарии появятся здесь.</p>
        )}
      </div>
      <form
        className="feed-comment-form"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          onSend(text);
          setDraft('');
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="Написать комментарий"
          placeholder="Написать комментарий..."
          maxLength={1000}
          data-feed-autofocus={autoFocus || undefined}
        />
        <button type="submit" className="feed-comment-send" aria-label="Отправить" disabled={!draft.trim()}>
          <SendIcon size={18} />
        </button>
      </form>
    </FeedDialog>
  );
}

export const FeedView: React.FC<FeedViewProps> = ({
  mode,
  modeModalOpen = false,
  onOpenModeModal,
  onOpenAgentSection,
  onOpenAgentPrompt,
  onSavePostNote,
  onNotify,
}) => {
  const [subscribedChannels, setSubscribedChannels] = useState<Record<string, boolean>>({});
  const [reactions, setReactions] = useState<Record<string, string>>({});
  const [comments, setComments] = useState(readComments);
  const [expandedPost, setExpandedPost] = useState<FeedPublication | null>(null);
  const [story, setStory] = useState<SwipePoll | null>(null);
  const [commentPost, setCommentPost] = useState<{ post: FeedPublication; write: boolean } | null>(null);
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null);
  const [menu, setMenu] = useState<{ point: ContextPoint; post?: FeedPublication } | null>(null);
  const [topic, setTopic] = useState('');

  useEffect(() => {
    setExpandedPost(null);
    setStory(null);
    setCommentPost(null);
    setLightbox(null);
    setMenu(null);
    setTopic('');
  }, [mode.id]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
    } catch {
      // Comments are still available in this feed session.
    }
  }, [comments]);

  const featured = FEATURED_COMPARE_BY_MODE[mode.id];
  const posts = FEED_POSTS.filter((post) => post.mode === mode.id);
  const topics = [...new Set([featured.topic, ...posts.map((post) => post.topic)])];
  const isVisible = (post: FeedPublication) => !topic || post.topic === topic;

  const toggleSubscribe = ({ channelName }: FeedPublication) => {
    const subscribed = !subscribedChannels[channelName];
    setSubscribedChannels((prev) => ({ ...prev, [channelName]: subscribed }));
    onNotify(subscribed ? `Вы подписались на «${channelName}»` : `Подписка на «${channelName}» отключена`);
  };

  const toggleReaction = (id: string, emoji: string) => {
    setReactions((prev) => ({ ...prev, [id]: prev[id] === emoji ? '' : emoji }));
  };

  const openLightbox = (photos: string[], index: number) => setLightbox({ photos, index });

  const savePost = (post: FeedPublication) =>
    onSavePostNote(post.title.replace(/\n/g, ' '), `${post.channelName}: ${post.body}`);

  const renderCard = (post: FeedPublication) => (
    <FeedCard
      key={post.id}
      post={post}
      reaction={reactions[post.id]}
      localCommentCount={comments[post.id]?.length ?? 0}
      onLike={() => toggleReaction(post.id, LIKE_REACTION)}
      onOpenPost={() => setExpandedPost(post)}
      onOpenLightbox={openLightbox}
      onOpenComments={(write) => setCommentPost({ post, write })}
      onContext={(point) => setMenu({ post, point })}
    />
  );

  const menuPost = menu?.post;
  const menuActions = menuPost
    ? [
        {
          id: 'open',
          label: 'Открыть на весь экран',
          icon: <ExpandIcon size={17} />,
          onSelect: () => setExpandedPost(menuPost),
        },
        {
          id: 'sub',
          label: subscribedChannels[menuPost.channelName] ? 'Отписаться от канала' : 'Подписаться на канал',
          icon: subscribedChannels[menuPost.channelName] ? <CheckIcon size={17} /> : <PlusIcon size={17} />,
          onSelect: () => toggleSubscribe(menuPost),
        },
        {
          id: 'save',
          label: 'В Заметки Агента Мост',
          icon: <NoteIcon size={17} />,
          onSelect: () => savePost(menuPost),
        },
      ]
    : ['', ...topics].map((value) => ({
        id: value || 'all',
        label: value || 'Все темы',
        icon: value === topic ? <CheckIcon size={17} /> : undefined,
        onSelect: () => setTopic(value),
      }));

  return (
    <LayoutGroup id={`feed-${mode.id}`}>
      <div className="screen-column-root feed-screen">
        <div className="chatlist-top feed-top">
          <div className="chatlist-header">
            <ModeHeaderTrigger label={mode.label} open={modeModalOpen} showDot={false} onClick={onOpenModeModal} />
            <button
              type="button"
              className={`feed-filter-btn${topic ? ' is-filtered' : ''}`}
              aria-label={topic ? `Фильтры: ${topic}` : 'Фильтры'}
              aria-expanded={Boolean(menu && !menuPost)}
              title="Фильтры"
              onClick={(event) => setMenu({ point: buttonAnchor(event.currentTarget) })}
            >
              <FilterSlidersIcon />
            </button>
          </div>
        </div>

        <div className="feed-view">
          <div className="feed-stories" role="group" aria-label="Истории сообществ">
            <button type="button" className="feed-story feed-story-agent" onClick={(event) => onOpenAgentSection('chat', event)}>
              <span className="feed-story-avatar">
                <img src={ASSETS.agentMost} alt="" />
                <span className="feed-story-add"><PlusIcon size={12} /></span>
              </span>
              <span>Агент Мост</span>
            </button>
            {STORY_ORDER.map((community) => (
              <button
                key={community.id}
                type="button"
                className="feed-story feed-story-cover"
                aria-haspopup="dialog"
                onClick={() => setStory(community)}
              >
                <img src={community.photo} alt="" draggable={false} />
                <span>{community.community}</span>
              </button>
            ))}
          </div>

          <div className="feed-top-banners" role="group" aria-label="Быстрые запросы для Агента Мост">
            {FEED_AI_PROMPT_CARDS.map(({ id, Sticker, stickerClass, title, subtitle, prompt }) => (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.97 }}
                className="feed-action-banner"
                onClick={() => onOpenAgentPrompt(prompt)}
              >
                <span className="feed-banner-head">
                  <span className={`feed-banner-sticker ${stickerClass}`} aria-hidden="true">
                    <Sticker />
                  </span>
                  <span className="feed-banner-prompt-cue" aria-hidden="true">
                    <PromptArrowIcon />
                  </span>
                </span>
                <span className="feed-banner-text">
                  <span className="feed-banner-title">{title}</span>
                  <span className="feed-banner-sub">{subtitle}</span>
                </span>
              </motion.button>
            ))}
          </div>

          {isVisible(featured) && renderCard(featured)}
          <SwipeDeck title="Опросы от сообществ" cards={COMMUNITY_POLLS} storageKey="most:community-polls:v1" />
          {posts.filter(isVisible).map(renderCard)}
        </div>

        <AnimatePresence>
          {expandedPost && (
            <motion.div
              className="feed-fullscreen-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setExpandedPost(null)}
            >
              <motion.article
                className="feed-fullscreen-card"
                role="dialog"
                aria-label={expandedPost.title.replace(/\n/g, ' ')}
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => { if (event.key === 'Escape') setExpandedPost(null); }}
                initial={{ y: 12 }}
                animate={{ y: 0 }}
                exit={{ y: 12 }}
                transition={IOS_SPRING}
              >
                <div className="feed-fullscreen-media">
                  <FeedMedia post={expandedPost} onOpenLightbox={openLightbox} />
                  <button
                    type="button"
                    className="feed-fullscreen-close"
                    onClick={() => setExpandedPost(null)}
                    aria-label="Закрыть публикацию"
                    autoFocus
                  >
                    <CloseIcon size={18} />
                  </button>
                </div>
                <div className="feed-fullscreen-body">
                  <FeedAuthor post={expandedPost} />
                  <h2 className="feed-fullscreen-heading">{expandedPost.title.replace(/\n/g, ' ')}</h2>
                  <p className="feed-fullscreen-text">{expandedPost.body}</p>
                  <div className="feed-fullscreen-actions">
                    <button type="button" className="pill-action-btn green" onClick={() => toggleSubscribe(expandedPost)}>
                      {subscribedChannels[expandedPost.channelName] ? 'Вы подписаны' : 'Подписаться'}
                    </button>
                    <button
                      type="button"
                      className="pill-action-btn subtle"
                      onClick={() => { savePost(expandedPost); setExpandedPost(null); }}
                    >
                      Сохранить в Заметки
                    </button>
                    <button
                      type="button"
                      className="pill-action-btn subtle"
                      onClick={(event) => { setExpandedPost(null); onOpenAgentSection('chat', event); }}
                    >
                      Обсудить с Агентом
                    </button>
                  </div>
                </div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>

        <ContextMenuPopover
          open={Boolean(menu)}
          anchor={menu?.point ?? null}
          title={menuPost?.channelName ?? 'Темы публикаций'}
          reactions={menuPost ? [LIKE_REACTION, '🔥', '✨', '👍', '😍', '🔖'] : undefined}
          activeReaction={menuPost ? reactions[menuPost.id] : undefined}
          onSelectReaction={(emoji) => { if (menuPost) toggleReaction(menuPost.id, emoji); }}
          actions={menuActions}
          onClose={() => setMenu(null)}
        />

        {story && (
          <FeedDialog title={story.community} onClose={() => setStory(null)}>
            <img className="feed-story-hero" src={story.photo} alt="" />
            <h3 className="feed-story-heading">{story.question}</h3>
            <p className="feed-dialog-subtitle">{story.description}</p>
          </FeedDialog>
        )}

        {commentPost && (
          <FeedComments
            key={commentPost.post.id}
            post={commentPost.post}
            comments={comments[commentPost.post.id] ?? []}
            autoFocus={commentPost.write}
            onSend={(text) => {
              const { id } = commentPost.post;
              setComments((prev) => ({ ...prev, [id]: [...(prev[id] ?? []), text] }));
            }}
            onClose={() => setCommentPost(null)}
          />
        )}

        {lightbox && (
          <PhotoViewer photos={lightbox.photos} initialIndex={lightbox.index} onClose={() => setLightbox(null)} />
        )}
      </div>
    </LayoutGroup>
  );
};
