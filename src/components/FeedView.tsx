import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { AgentSection, AppModeConfig, AppModeId, NoteItem, PlanTask } from '../types';
import {
  CheckIcon,
  CloseIcon,
  ExpandIcon,
  NoteIcon,
  PlusIcon,
} from './Icons';
import { Carousel } from './Carousel';
import { PhotoViewer } from './ChatView';
import { ImageCompare } from './ImageCompare';
import {
  ContextMenuPopover,
  ContextPoint,
  IOS_LAYOUT_SPRING,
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
  onOpenAgentSection,
  onSavePostNote,
  onNotify,
}) => {
  const [activeTopic, setActiveTopic] = useState('Все');
  const [subscribedIds, setSubscribedIds] = useState<Record<string, boolean>>({});
  const [slideIndexes, setSlideIndexes] = useState<Record<string, number>>({});
  const [reactions, setReactions] = useState<Record<string, string>>({});
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ photos: string[]; index: number } | null>(null);

  const [ctxState, setCtxState] = useState<{
    post: FeedPost;
    point: ContextPoint;
  } | null>(null);

  useEffect(() => {
    setActiveTopic('Все');
    setExpandedPostId(null);
    setLightbox(null);
  }, [mode.id]);

  const topics = FEED_TOPICS_BY_MODE[mode.id];
  const featuredCompare = FEATURED_COMPARE_BY_MODE[mode.id];
  const showFeaturedCompare =
    activeTopic === 'Все' || activeTopic === featuredCompare.topic;

  const expandedPost = useMemo(
    () => FEED_POSTS.find((p) => p.id === expandedPostId) ?? null,
    [expandedPostId]
  );

  const filteredPosts = useMemo(() => {
    return FEED_POSTS.filter((p) => {
      if (p.mode !== mode.id) return false;
      if (activeTopic !== 'Все' && p.topic !== activeTopic) return false;
      return true;
    });
  }, [mode.id, activeTopic]);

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

  return (
    <LayoutGroup id="feed-bento-group">
      <div className="screen-column-root">
        {/* Top Bar with Single Global Mode Trigger («Личное ▾») & Agent Most Capsule */}
        <div className="chatlist-top feed-top">
          <div className="feed-header-row">
            <ModeHeaderTrigger
              label={mode.label}
              open={modeModalOpen}
              showDot={false}
              onClick={onOpenModeModal}
            />

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              className="feed-agent-pill"
              onClick={(e) => onOpenAgentSection('chat', e)}
              aria-label="Открыть Агент Мост"
              title="Агент Мост"
            >
              <img
                src={ASSETS.agentMost}
                alt=""
                className="feed-agent-pill-avatar"
              />
              <span className="feed-agent-pill-label">Агент Мост</span>
              <span className="feed-agent-pill-dot" aria-hidden="true" />
            </motion.button>
          </div>

          {/* Local Topic Sub-tabs strictly inside the Feed screen */}
          <LayoutGroup id={`feed-topics-${mode.id}`}>
            <div className="folder-tabs" role="tablist" style={{ marginTop: 6 }}>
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
                    {isActive && (
                      <motion.span
                        layoutId={`feed-topic-underline-${mode.id}`}
                        className="folder-tab-underline"
                        transition={IOS_LAYOUT_SPRING}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </LayoutGroup>
        </div>

        {/* Scrollable Feed with Top Action Banners & Bento Grid */}
        <div className="feed-view feed-bento-scroll">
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
      </div>
    </LayoutGroup>
  );
};
