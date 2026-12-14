import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, PresenceContext, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { BottomDock } from './components/BottomDock';
import { ChatListPane } from './components/ChatListPane';
import { ChatView } from './components/ChatView';
import { FeedView } from './components/FeedView';
import { IPhoneFrame } from './components/IPhoneFrame';
import { FilesView } from './components/FilesView';
import {
  AgentMenuModal,
  BoardingPassScreen,
  CreateChatModal,
  MeetingPickerModal,
  ModeModal,
  NoteDetailModal,
} from './components/Modals';
import {
  IOS_POPOVER_SPRING,
  IOS_SPRING,
  SheetStackProvider,
  useSheetStack,
} from './components/MotionPrimitives';
import { NotesView } from './components/NotesView';
import { isInCall } from './components/Presence';
import { useWeddingAutopilot } from './components/WeddingAutopilotCard';
import { PlansView } from './components/PlansView';
import { DEFAULT_PROFILE_STATUS, ProfileView, type ProfileStatus } from './components/ProfileView';
import { VideoCallView } from './components/VideoCallView';
import { ASSETS } from './data/assets';
import {
  formatPlanDay,
  INITIAL_AGENT_MESSAGES_BY_MODE,
  INITIAL_CHATS,
  INITIAL_FOLDERS,
  INITIAL_NOTES,
  INITIAL_TASKS,
  MODES,
  QUICK_CONTACTS,
  RZD_TRAVEL_FOLDER_ID,
  RZD_TRIP,
  RZD_TRIP_PLAN,
} from './data/mockData';
import {
  AgentSection,
  AppModeConfig,
  AppModeId,
  BottomTab,
  CallTarget,
  ChatItem,
  ChatMessage,
  MaterialFolder,
  NoteItem,
  PlanTask,
} from './types';

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function todayDateStr(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

const TAB_ORDER: Record<BottomTab, number> = {
  feed: 0,
  chats: 1,
  profile: 2,
};

const RZD_SHARE_MESSAGE_ID = 'shared-rzd-758a';

const PROFILE_SKY_THEME_COLORS: Record<'light' | 'dark', Record<ProfileStatus['weather'], string>> = {
  light: {
    sunny: '#4EA8F6',
    sunset: '#FF8A5B',
    storm: '#263447',
    rainy: '#263447',
    night: '#0F172A',
  },
  dark: {
    sunny: '#162C46',
    sunset: '#39232C',
    storm: '#0D131D',
    rainy: '#0D131D',
    night: '#0F172A',
  },
};

const CHAT_SLIDE_SPRING = { type: 'spring', stiffness: 460, damping: 36, mass: 0.75 } as const;
const DETAIL_REST = { transform: 'translate3d(0%, 0, 0)' };
const DETAIL_OFFSCREEN = { transform: 'translate3d(100%, 0, 0)' };
const DETAIL_SWITCH = { transform: 'translate3d(12%, 0, 0)' };

function MobileDetailPane({ screenKey, children }: { screenKey: string; children: React.ReactNode }) {
  const isPresent = useIsPresent();
  const reduceMotion = useReducedMotion();
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
  }, []);

  return (
    <motion.main
      className="main-pane mobile-overlay-pane"
      inert={!isPresent}
      initial={reduceMotion ? false : DETAIL_OFFSCREEN}
      animate={DETAIL_REST}
      exit={reduceMotion ? DETAIL_REST : DETAIL_OFFSCREEN}
      transition={CHAT_SLIDE_SPRING}
    >
      {/* Only the slide determines when the pane is removed. */}
      <PresenceContext.Provider value={null}>
        <LayoutGroup id="mobile-agent-tabs">
          <motion.div
            key={screenKey}
            className="detail-screen-slot"
            initial={mounted.current && !reduceMotion ? DETAIL_SWITCH : false}
            animate={DETAIL_REST}
            transition={CHAT_SLIDE_SPRING}
          >
            {children}
          </motion.div>
        </LayoutGroup>
      </PresenceContext.Provider>
    </motion.main>
  );
}

const PRESET_SUMMARIES_BY_CHAT: Record<string, string[]> = {
  artem: [
    'Созвониться сегодня во второй половине дня, чтобы обсудить детали.',
    'Согласовать план поездки на выходные и время субботнего выезда.',
    'Определиться с подарками и бронью столика рядом с парком.',
  ],
  'dr-mashi': [
    'Веранда у парка забронирована на субботу в 18:00 (ответственный — Дедушка).',
    'Влад покупает торт и привозит гирлянды для украшения.',
    'Вам нужно проверить и подтвердить список подарков в заметках.',
  ],
  daria: [
    'Обсудить концепцию проекта «Плюх» на общем звонке в Телемосте.',
    'При отходе со звонка ставить статус — Агент Мост соберёт конспект.',
    'Сверить следующие шаги в чате после завершения встречи.',
  ],
  'work-daria': [
    'Провести ревью новых цветовых токенов дизайн-системы в Figma до 16:00.',
    'Подтвердить готовность токенов к передаче в веб-приложение.',
    'Провести короткий синк в Телемосте по итогам проверки.',
  ],
  'work-plyuh': [
    'Финальный питч готов: пакеты по 10, 20 и 30 часов без привязки к сеансам.',
    'Команде нужно посмотреть текст презентации перед общим созвоном.',
    'Концепция «Плюха» сохранена в рабочих Заметках проекта.',
  ],
  'work-sync': [
    'Идёт общая продуктовая встреча команды в открытой комнате Телемоста.',
    'Приоритеты дня: ревью токенов дизайн-системы и проверка питча «Плюх».',
    'Итоги встречи автоматически прикрепятся к рабочему пространству.',
  ],
  'hobby-cinema': [
    'Пятничный сбор киноклуба запланирован на вечер, голосование открыто.',
    'Основной вектор выбора — камерное уютное кино с тёплым светом.',
    'Шорт-лист из трёх фильмов сохранён в заметках режима «Увлечение».',
  ],
};

function buildChatSummaryBullets(chat: ChatItem | undefined, linkedNotes: NoteItem[]): string[] {
  if (!chat) {
    return [
      'Проверены активные задачи и напоминания текущего режима.',
      'Свободное окно для новых встреч сегодня — с 16:00 до 17:00.',
      'Все важные материалы и конспекты синхронизированы в пространстве Агента.',
    ];
  }

  const userMessages = chat.messages.filter((m) => !m.isAgent && !/@агент/i.test(m.text));
  const preset = PRESET_SUMMARIES_BY_CHAT[chat.id];

  // If user added fresh non-agent messages during this session, reflect the latest one cleanly
  if (preset) {
    const latestCustom = [...userMessages].reverse().find((m) => m.id.startsWith('u-msg-'));
    if (latestCustom) {
      const snippet =
        latestCustom.text.length > 84
          ? `${latestCustom.text.slice(0, 84).replace(/\s+\S*$/, '')}…`
          : latestCustom.text;
      return [preset[0], preset[1], `Обсудили в чате: «${snippet}».`];
    }
    return preset;
  }

  const bullets: string[] = [];
  for (const m of userMessages.slice(-3)) {
    const clean = m.text.replace(/\s+/g, ' ').trim();
    if (clean) {
      bullets.push(`${m.isMine ? 'Вы отметили' : `${m.sender}`}: ${clean}`);
    }
  }
  if (linkedNotes[0] && bullets.length < 3) {
    bullets.push(`В заметках закреплён контекст: «${linkedNotes[0].title}».`);
  }
  while (bullets.length < 3) {
    if (bullets.length === 1) {
      bullets.push(`Продолжить обсуждение в чате «${chat.name}» в рамках режима.`);
    } else {
      bullets.push('Открытых блокеров нет — при необходимости можно назначить звонок в 16:00.');
    }
  }
  return bullets.slice(0, 3);
}

function deriveMeetingTitle(rawQuery: string, chat: ChatItem | undefined, modeLabel: string): string {
  const stopWords = new Set([
    'поставь',
    'назначь',
    'создай',
    'сделай',
    'запланируй',
    'организуй',
    'давай',
    'пожалуйста',
    'плиз',
    'быстрый',
    'быструю',
    'короткий',
    'короткую',
    'встречу',
    'встреча',
    'созвон',
    'звонок',
    'колл',
    'телемосте',
    'телемост',
    'сегодня',
    'на',
    'в',
  ]);

  const tokens = rawQuery
    .replace(/@агент/gi, ' ')
    .replace(/[«»"?!.;,]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  // Strip leading command verbs/nouns so only an explicit topic remains (e.g. «по токенам»)
  let idx = 0;
  while (idx < tokens.length && stopWords.has(tokens[idx].toLowerCase())) {
    idx += 1;
  }
  const remaining = tokens.slice(idx).join(' ').trim();

  if (remaining.length >= 3) {
    const capitalized = remaining.charAt(0).toUpperCase() + remaining.slice(1);
    return chat ? `${capitalized} · ${chat.name.split(' ')[0]}` : capitalized;
  }
  if (!chat) return `Синк в Телемосте (${modeLabel})`;
  return chat.isGroup ? `Созвон · «${chat.name}»` : `Встреча · ${chat.name}`;
}

function buildContextualAgentReply(
  rawQuery: string,
  chat: ChatItem | undefined,
  mode: AppModeConfig,
  modeTasks: PlanTask[],
  modeNotes: NoteItem[],
  modeFolders: MaterialFolder[]
): { badge: string; answer: string } {
  const query = rawQuery.replace(/@агент/gi, '').trim();
  const lower = query.toLowerCase();
  const badge = chat ? `${chat.name} · ${mode.label}` : `Режим «${mode.label}»`;

  const qc = chat
    ? QUICK_CONTACTS.find((c) => c.chatId === chat.id && c.mode === mode.id) ??
      QUICK_CONTACTS.find((c) => c.chatId === chat.id)
    : undefined;
  const chatNotes = chat ? modeNotes.filter((n) => n.chatId === chat.id) : modeNotes.slice(0, 2);
  const todayTasks = modeTasks.filter((t) => t.day === '09' && !t.done);

  if (/(свобод|когд|врем|слот|распис|план|календар|сегодн)/i.test(lower)) {
    const busyStr =
      todayTasks.length > 0
        ? todayTasks.map((t) => `${t.timeLabel} («${t.title}»)`).join(', ')
        : 'запланированных слотов пока нет';
    const peerStatus =
      chat && !chat.isGroup && isInCall(chat.presence)
        ? ` ${chat.name.split(' ')[0]} сейчас занят(а) в звонке, поэтому оптимальное окно — 16:00–16:30 или после 18:00.`
        : ' Удобное свободное окно для разговора — сегодня с 16:00 до 16:30.';
    return {
      badge,
      answer: `В режиме «${mode.label}» на сегодня занято: ${busyStr}.${peerStatus}`,
    };
  }

  if (/(файл|документ|папк|материал|фото|шенген|токен|презентац|питч|референс)/i.test(lower)) {
    const folderNames = modeFolders
      .slice(0, 3)
      .map((f) => `«${f.title.replace(/\n/g, ' ')}»`)
      .join(', ');
    return {
      badge,
      answer: `В разделе «Файлы» режима «${mode.label}» доступны папки: ${
        folderNames || 'личные файлы'
      }.${
        qc ? ` По контексту диалога: ${qc.agentContext}.` : ''
      }`,
    };
  }

  if (/(подар|заметк|иде|список|фильм|кино|куп)/i.test(lower)) {
    const targetNote = chatNotes[0] ?? modeNotes[0];
    if (targetNote) {
      const flat = targetNote.body.replace(/\n+/g, ' ').trim();
      const excerpt = flat.length > 200 ? `${flat.slice(0, 200).replace(/\s+\S*$/, '')}…` : flat;
      return {
        badge,
        answer: `Нашёл в заметке «${targetNote.title}»: ${excerpt}`,
      };
    }
  }

  if (/(где|статус|звонк|онлайн|сейчас|занят)/i.test(lower) && chat) {
    const statusDesc =
      !chat.isGroup && isInCall(chat.presence)
        ? `${chat.name} сейчас занят(а) · в звонке. Могу маякнуть, как только звонок завершится.`
        : chat.isGroup && isInCall(chat.presence)
        ? `В групповом чате «${chat.name}» открыта комната Телемоста — можно подключиться в любой момент.`
        : chat.isOnline || chat.presence === 'online'
        ? `${chat.name} сейчас в сети и видит сообщения в режиме «${mode.label}».`
        : `${chat.name} был(а) в сети: ${chat.time.toLowerCase()}.`;
    return {
      badge,
      answer: `${statusDesc}${qc ? ` Контекст: ${qc.agentContext}.` : ''}`,
    };
  }

  const lastHuman = chat
    ? [...chat.messages].reverse().find((m) => !m.isAgent && !/@агент/i.test(m.text))
    : undefined;

  if (chat) {
    const contextLine = qc
      ? qc.agentContext
      : lastHuman
      ? `Последняя реплика от ${lastHuman.sender}: «${lastHuman.text.slice(0, 110)}»`
      : `Активный диалог в папке «${chat.folder}»`;
    const noteHint = chatNotes[0]
      ? ` Также к чату прикреплена заметка «${chatNotes[0].title}».`
      : '';
    return {
      badge,
      answer: `По контексту диалога с ${chat.name} (${mode.label}): ${contextLine}.${noteHint} Напишите «@агент поставь встречу» для слота в Телемосте или «@агент подведи итог» для краткого резюме.`,
    };
  }

  return {
    badge,
    answer: `Работаю в контексте режима «${mode.label}»: сегодня активны задачи (${todayTasks.length}) и заметки (${modeNotes.length}). Могу создать встречу в Телемосте или собрать выжимку по любому чату.`,
  };
}

function AppContent() {
  const { hasOpenSheet } = useSheetStack();

  const [modeId, setModeId] = useState<AppModeId>('personal');
  const [activeFolder, setActiveFolder] = useState<string>('Все');
  const [bottomTab, setBottomTab] = useState<BottomTab>('chats');
  const [tabDirection, setTabDirection] = useState<number>(0);

  // Detail screen state
  const [isAgentActive, setIsAgentActive] = useState<boolean>(false);
  const [agentSection, setAgentSection] = useState<AgentSection>('chat');
  const [agentHasUnread, setAgentHasUnread] = useState(true);
  const [openTripFolder, setOpenTripFolder] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState<string | null>('artem');
  const [mobileDetailOpen, setMobileDetailOpen] = useState<boolean>(false);

  // Domain state
  const [modes, setModes] = useState<AppModeConfig[]>(MODES);
  const [chats, setChats] = useState<ChatItem[]>(INITIAL_CHATS);
  const [agentMessagesByMode, setAgentMessagesByMode] = useState<
    Record<AppModeId, ChatMessage[]>
  >(INITIAL_AGENT_MESSAGES_BY_MODE);
  const [tasks, setTasks] = useState<PlanTask[]>(INITIAL_TASKS);
  const [selectedDay, setSelectedDay] = useState<string>('09');
  const [highlightedTaskId, setHighlightedTaskId] = useState<string | null>(null);
  const [folders, setFolders] = useState<MaterialFolder[]>(INITIAL_FOLDERS);
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);

  // @агент thinking indicator state + «Маякнуть после звонка» tracking
  const [thinkingByTarget, setThinkingByTarget] = useState<Record<string, boolean>>({});
  const [pingedChatIds, setPingedChatIds] = useState<Record<string, boolean>>({});

  // Settings & modals
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [profileStatusByMode, setProfileStatusByMode] = useState<Partial<Record<AppModeId, ProfileStatus>>>({});
  const [profileTopbarBackdrop, setProfileTopbarBackdrop] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
  );
  const [modeModalOpen, setModeModalOpen] = useState(false);
  const [agentMenuOpen, setAgentMenuOpen] = useState(false);
  const [boardingPassOpen, setBoardingPassOpen] = useState(false);
  const boardingPassTrigger = useRef<HTMLButtonElement | null>(null);
  const tripReminderDelivered = useRef(false);
  const [callOpen, setCallOpen] = useState(false);
  const [callTarget, setCallTarget] = useState<CallTarget | null>(null);
  const [callMinimized, setCallMinimized] = useState(false);
  const [callStartedAt, setCallStartedAt] = useState(0);
  const [myCallStatus, setMyCallStatus] = useState('');
  const [activeNote, setActiveNote] = useState<NoteItem | null>(null);
  const [meetingPickerMsgId, setMeetingPickerMsgId] = useState<string | null>(null);

  const mode = useMemo(
    () => modes.find((m) => m.id === modeId) ?? modes[0],
    [modes, modeId]
  );

  const agentMessages = agentMessagesByMode[modeId];
  const personalAgentChatOpen = modeId === 'personal' && mobileDetailOpen && isAgentActive && agentSection === 'chat';
  const unreadCount = useMemo(
    () => chats.reduce((total, chat) => total + (chat.mode === modeId ? chat.unreadCount ?? 0 : 0), Number(modeId === 'personal' && agentHasUnread)),
    [chats, modeId, agentHasUnread]
  );

  useEffect(() => {
    if (personalAgentChatOpen) setAgentHasUnread(false);
  }, [personalAgentChatOpen, agentHasUnread]);

  useEffect(() => {
    if (!notificationsEnabled || tripReminderDelivered.current || !RZD_TRIP_PLAN.reminderAt) return;
    const reminderAt = Date.parse(RZD_TRIP_PLAN.reminderAt);
    const departureAt = Date.parse(`${RZD_TRIP.date}T${RZD_TRIP.departure}:00+03:00`);

    let timer: number;
    function checkReminder() {
      const now = Date.now();
      if (now >= departureAt) return;
      if (now < reminderAt) {
        timer = window.setTimeout(checkReminder, Math.min(reminderAt - now, 2_147_483_647));
        return;
      }

      tripReminderDelivered.current = true;
      const reminder: ChatMessage = {
        id: 'ag-p-rzd-758a-reminder',
        sender: 'Агент Мост',
        isAgent: true,
        text: 'Напоминаю: «Сапсан» отправляется сегодня в 09:30 с Ленинградского вокзала. Билеты в папке «Путешествия».',
        time: nowTime(),
      };
      setAgentMessagesByMode((prev) => ({ ...prev, personal: [...prev.personal, reminder] }));
      setAgentHasUnread(true);
    }

    checkReminder();
    return () => window.clearTimeout(timer);
  }, [notificationsEnabled]);
  const modeTasks = useMemo(
    () => tasks.filter((t) => !t.mode || t.mode === modeId),
    [tasks, modeId]
  );
  const modeFolders = useMemo(
    () => folders.filter((f) => !f.mode || f.mode === modeId),
    [folders, modeId]
  );
  const modeNotes = useMemo(
    () => notes.filter((n) => !n.mode || n.mode === modeId),
    [notes, modeId]
  );

  const selectedChat = useMemo(
    () => chats.find((c) => c.id === selectedChatId),
    [chats, selectedChatId]
  );

  const resolvedTheme: 'light' | 'dark' =
    theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return;
    const handleChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedTheme);
  }, [resolvedTheme]);

  const activeProfileStatus = profileStatusByMode[modeId] ?? DEFAULT_PROFILE_STATUS;
  const isFullscreenCall = callOpen && !callMinimized;

  useLayoutEffect(() => {
    let themeColor: string;
    let topCapBg: string;

    if (boardingPassOpen) {
      themeColor = resolvedTheme === 'dark' ? '#0F3A6E' : '#1577E6';
      topCapBg = themeColor;
    } else if (isFullscreenCall) {
      themeColor = resolvedTheme === 'dark' ? '#252932' : '#F5F6F8';
      topCapBg = 'var(--bg-subpage)';
    } else if (mobileDetailOpen) {
      themeColor = resolvedTheme === 'dark' ? '#1C1F26' : '#FFFFFF';
      topCapBg = 'var(--bg-surface)';
    } else if (bottomTab === 'profile') {
      if (profileTopbarBackdrop) {
        themeColor = resolvedTheme === 'dark' ? '#1C1F26' : '#FFFFFF';
        topCapBg = 'var(--bg-surface)';
      } else {
        const skyColor = PROFILE_SKY_THEME_COLORS[resolvedTheme][activeProfileStatus.weather] ?? '#4EA8F6';
        themeColor = skyColor;
        topCapBg = skyColor;
      }
    } else if (bottomTab === 'feed') {
      themeColor = resolvedTheme === 'dark' ? '#111317' : '#F5F6F8';
      topCapBg = themeColor;
    } else {
      themeColor = resolvedTheme === 'dark' ? '#111317' : '#F2F3F5';
      topCapBg = themeColor;
    }

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', themeColor);
    document.documentElement.style.backgroundColor = themeColor;
    document.body.style.backgroundColor = themeColor;
    document.documentElement.style.setProperty('--ios-top-cap-bg', topCapBg);
    const statusBarAnchor = document.getElementById('ios-pwa-statusbar-anchor');
    if (statusBarAnchor) {
      statusBarAnchor.style.backgroundColor = themeColor;
    }
  }, [
    activeProfileStatus.weather,
    boardingPassOpen,
    bottomTab,
    isFullscreenCall,
    mobileDetailOpen,
    profileTopbarBackdrop,
    resolvedTheme,
  ]);

  useEffect(() => {
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    if (!isStandalone) return;
    document.documentElement.dataset.iosStandalone = 'true';
    // Trigger one compositor pass so iOS 26 WebKit samples the fixed top anchor immediately
    const anchor = document.getElementById('ios-pwa-statusbar-anchor');
    if (!anchor) return;
    const raf = window.requestAnimationFrame(() => {
      anchor.style.transform = 'translateZ(0)';
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Тост-уведомления полностью отключены. Действия (копирование, сохранение,
  // смена статуса и т.д.) работают как раньше, визуального информирования нет.
  const notify = (_msg: string) => {};

  /* ---------- «Маякнуть после звонка» ---------- */
  const handlePingAfterCall = (chatId: string, personName: string) => {
    const firstName = personName.split(' ')[0];
    setPingedChatIds((prev) => {
      const already = Boolean(prev[chatId]);
      if (already) {
        notify(`Напоминание для ${firstName} уже активно`);
        return prev;
      }
      notify(`Агент Мост маякнёт, когда ${firstName} освободится`);
      return { ...prev, [chatId]: true };
    });
  };

  /* ---------- Telemost calls ---------- */
  const startCall = (target?: CallTarget) => {
    if (callOpen) {
      setCallMinimized(false);
      if (myCallStatus === 'В фоне') setMyCallStatus('');
      return;
    }
    setCallTarget(target ?? null);
    setCallStartedAt(Date.now());
    setMyCallStatus('');
    setCallMinimized(false);
    setCallOpen(true);
    notify(target ? `Звонок в Телемосте: ${target.name}` : 'Звонок в Телемосте');
  };

  const minimizeCall = () => {
    setCallMinimized(true);
    if (!myCallStatus || myCallStatus === 'В фоне') {
      setMyCallStatus('В фоне');
      notify('Звонок свёрнут — участники видят статус «В фоне»');
    }
  };

  const restoreCall = () => {
    setCallMinimized(false);
    if (myCallStatus === 'В фоне') setMyCallStatus('');
  };

  const endCall = (durationSec: number) => {
    const target = callTarget;
    setCallOpen(false);
    setCallMinimized(false);
    setMyCallStatus('');
    setCallTarget(null);

    const minutes = Math.max(1, Math.round(durationSec / 60));
    const chatId = target?.chatId;
    const chat = chatId ? chats.find((c) => c.id === chatId) : undefined;
    if (!chat) {
      notify('Звонок завершён');
      return;
    }
    const date = todayDateStr();
    const summary: NoteItem = {
      id: `note-sum-${Date.now()}`,
      mode: chat.mode,
      title: `Итоги звонка · ${chat.name.split(' ')[0]}`,
      body: `Саммари Агента Мост · звонок ${nowTime()}, ${minutes} мин\n— Обсудили: ${chat.lastMessage}\n— Договорились продолжить в чате\n— Агент напомнит о следующем шаге завтра в 10:00`,
      date,
      tag: 'Саммари',
      tagColor: '#0bb552',
      chatId: chat.id,
      kind: 'summary',
    };
    setNotes((prev) => [summary, ...prev]);
    const agentMsg: ChatMessage = {
      id: `sum-${Date.now()}`,
      sender: 'Агент Мост',
      isAgent: true,
      text: `Звонок завершён (${minutes} мин). Сохранил итоги и прикрепил к диалогу:`,
      time: nowTime(),
      notePreview: {
        noteId: summary.id,
        title: summary.title,
        body: summary.body,
        date: summary.date,
        tag: summary.tag,
        tagColor: summary.tagColor,
      },
    };
    setChats((prev) =>
      prev.map((c) =>
        c.id === chat.id
          ? {
              ...c,
              messages: [...c.messages, agentMsg],
              lastMessage: 'Агент Мост: итоги звонка',
              lastSender: undefined,
              time: nowTime(),
            }
          : c
      )
    );
    notify('Агент Мост прикрепил итоги звонка к диалогу');
  };

  const handleAddChatNote = (forChatId?: string) => {
    const targetChat = forChatId ? chats.find((c) => c.id === forChatId) : selectedChat;
    if (!targetChat) return;
    const last = [...targetChat.messages].reverse().find((m) => !m.isAgent);
    const note: NoteItem = {
      id: `note-chat-${Date.now()}`,
      mode: targetChat.mode,
      title: `Заметка · ${targetChat.name.split(' ')[0]}`,
      body: last ? `${last.sender}: ${last.text}` : 'Новая заметка к диалогу',
      date: '09.03.2026',
      tag: 'Чат',
      tagColor: '#6f85f7',
      chatId: targetChat.id,
      kind: 'note',
    };
    setNotes((prev) => [note, ...prev]);
    setActiveNote(note);
    notify('Заметка прикреплена к диалогу');
  };

  const handleSelectMode = (nextMode: AppModeId) => {
    if (nextMode === modeId) return;
    setModeId(nextMode);
    setActiveFolder('Все');
    const firstChat = chats.find((c) => c.mode === nextMode);
    if (firstChat) {
      setSelectedChatId(firstChat.id);
    }
    const label = modes.find((m) => m.id === nextMode)?.label ?? '';
    notify(`Режим: ${label}`);
  };

  const handleUpdateModeFolders = (targetModeId: AppModeId, nextFolders: string[]) => {
    setModes((prev) =>
      prev.map((m) => (m.id === targetModeId ? { ...m, folders: nextFolders } : m))
    );
    if (targetModeId === modeId && !nextFolders.includes(activeFolder)) {
      setActiveFolder('Все');
    }
  };

  const handleSelectChat = (chatId: string) => {
    setIsAgentActive(false);
    setSelectedChatId(chatId);
    setBottomTab('chats');
    setMobileDetailOpen(true);
    setChats((prev) => {
      if (!prev.some((chat) => chat.id === chatId && chat.unreadCount)) return prev;
      return prev.map((chat) => (chat.id === chatId ? { ...chat, unreadCount: 0 } : chat));
    });
  };

  const handleToggleChatPin = (chatId: string) => {
    setChats((prev) => {
      const updated = prev.map((c) => (c.id === chatId ? { ...c, pinned: !c.pinned } : c));
      const target = updated.find((c) => c.id === chatId);
      notify(target?.pinned ? `Чат «${target.name}» закреплён` : `Чат «${target?.name}» откреплён`);
      return [...updated].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
    });
  };

  const handleToggleChatUnread = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        const nextUnread = c.unreadCount && c.unreadCount > 0 ? 0 : 1;
        notify(nextUnread ? 'Отмечено как непрочитанное' : 'Отмечено как прочитанное');
        return { ...c, unreadCount: nextUnread };
      })
    );
  };

  const handleToggleChatMute = (chatId: string) => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== chatId) return c;
        const nextMuted = !c.muted;
        notify(nextMuted ? `Уведомления от «${c.name}» отключены` : `Уведомления от «${c.name}» включены`);
        return { ...c, muted: nextMuted };
      })
    );
  };

  const handleSelectAgentSection = (section: AgentSection) => {
    setOpenTripFolder(false);
    setAgentSection(section);
  };

  const handleOpenAgent = (section: AgentSection = 'chat') => {
    setIsAgentActive(true);
    handleSelectAgentSection(section);
    setBottomTab('chats');
    setMobileDetailOpen(true);
  };

  const handleSelectBottomTab = (tab: BottomTab) => {
    if (tab !== bottomTab) {
      setTabDirection(TAB_ORDER[tab] > TAB_ORDER[bottomTab] ? 1 : -1);
      setBottomTab(tab);
      navigator.vibrate?.(10);
    }
    if (tab !== 'chats') {
      setMobileDetailOpen(false);
    }
  };

  /* ---------- Build Rich @агент Card Message ---------- */
  const createInlineAgentCardReply = (
    text: string,
    targetChat: ChatItem | undefined,
    activeMode: AppModeConfig
  ): { message: ChatMessage; previewLabel: string } => {
    const cleanPrompt = text.replace(/@агент/gi, '').trim();
    const lower = cleanPrompt.toLowerCase();

    // 1. Meeting / Call creation card
    if (/(встреч|созвон|звонок|колл|телемост|слот|поставь|назнач)/i.test(lower)) {
      const title = deriveMeetingTitle(cleanPrompt, targetChat, activeMode.label);
      const slug = (targetChat?.id ?? activeMode.id).replace(/[^a-z0-9]/gi, '').slice(0, 6);
      const code = String((Date.now() % 899) + 100);
      return {
        previewLabel: 'Агент Мост: встреча в Телемосте',
        message: {
          id: `ag-tm-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: '',
          time: nowTime(),
          telemostCard: {
            title,
            slotLabel: 'Сегодня, 16:00 — 16:30',
            link: `most.yandex.ru/j/${slug}-${code}`,
            addedToCalendar: false,
          },
        },
      };
    }

    // 2. Summary / 3-bullet agreements card
    if (/(итог|саммар|резюм|договорен|договорил|выжимк|главн|суть|сводк|о чем|о чём)/i.test(lower)) {
      const chatLinkedNotes = targetChat
        ? notes.filter((n) => n.chatId === targetChat.id)
        : modeNotes;
      const bullets = buildChatSummaryBullets(targetChat, chatLinkedNotes);
      return {
        previewLabel: 'Агент Мост: итоги переписки',
        message: {
          id: `ag-sum-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: '',
          time: nowTime(),
          summaryCard: {
            title: targetChat ? `Итоги чата · ${targetChat.name}` : `Итоги · ${activeMode.label}`,
            bullets,
          },
        },
      };
    }

    // 3. Contextual answer grounded in interlocutor & current mode
    const ctx = buildContextualAgentReply(
      cleanPrompt,
      targetChat,
      activeMode,
      tasks.filter((t) => !t.mode || t.mode === activeMode.id),
      notes.filter((n) => !n.mode || n.mode === activeMode.id),
      folders.filter((f) => !f.mode || f.mode === activeMode.id)
    );
    return {
      previewLabel: `Агент Мост: ${ctx.answer.slice(0, 44)}…`,
      message: {
        id: `ag-ctx-${Date.now()}`,
        sender: 'Агент Мост',
        isAgent: true,
        text: '',
        time: nowTime(),
        contextCard: ctx,
      },
    };
  };

  const sendAgentMessage = (text: string, replyTo?: { sender: string; text: string }) => {
    const time = nowTime();
    const mentionsInlineAgent = /@агент\b|@агент/i.test(text);
    const targetMode = modeId;
    const targetModeObj = mode;
    const targetKey = `agent-${targetMode}`;
    const modeChatsSnapshot = chats.filter((c) => c.mode === targetMode);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: targetModeObj.profileName,
      isMine: true,
      text,
      time,
      replyTo,
    };
    setAgentMessagesByMode((prev) => ({
      ...prev,
      [targetMode]: [...prev[targetMode], userMsg],
    }));

    if (mentionsInlineAgent) {
      setThinkingByTarget((prev) => ({ ...prev, [targetKey]: true }));
      window.setTimeout(() => {
        setThinkingByTarget((prev) => ({ ...prev, [targetKey]: false }));
        const { message } = createInlineAgentCardReply(text, undefined, targetModeObj);
        setAgentMessagesByMode((prev) => ({
          ...prev,
          [targetMode]: [...prev[targetMode], message],
        }));
      }, 1000);
      return;
    }

    setThinkingByTarget((prev) => ({ ...prev, [targetKey]: true }));
    window.setTimeout(() => {
      setThinkingByTarget((prev) => ({ ...prev, [targetKey]: false }));
      const lower = text.toLowerCase();
      const targetModeLabel = targetModeObj.label;
      let reply: ChatMessage;

      if (/(сводк|непрочитан|главн.*чат|чат.*сегодн|итог.*чат)/i.test(lower)) {
        const prioritized = [
          ...modeChatsSnapshot.filter((c) => (c.unreadCount ?? 0) > 0),
          ...modeChatsSnapshot.filter((c) => !(c.unreadCount ?? 0)),
        ].slice(0, 3);
        const bullets =
          prioritized.length > 0
            ? prioritized.map((c) => {
                const unreadTag = c.unreadCount ? ` (+${c.unreadCount})` : '';
                return `${c.name}${unreadTag}: ${c.lastMessage}`;
              })
            : [
                'Непрочитанных срочных сообщений в этом режиме сейчас нет.',
                'Все важные договорённости и файлы синхронизированы в Заметках.',
                'Свободное окно для звонков сегодня — с 16:00 до 16:30.',
              ];
        reply = {
          id: `a-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: '',
          time: nowTime(),
          summaryCard: {
            title: `Сводка чатов · ${targetModeLabel}`,
            bullets,
          },
        };
      } else if (/(иде|совет|лент|подборк|пост)/i.test(lower)) {
        const feedIdeasByMode: Record<AppModeId, string[]> = {
          personal: [
            'Дом и свет: добавьте тёплый рассеянный свет 2700K, фактурный текстиль и керамику — интерьер обновится за один день без ремонта.',
            'Весенний гардероб: базовая капсула из мягкого тренча, плотного денима и кроссовок с пружинящей подошвой для долгих прогулок.',
            'Идея на выходные: утренний фильтр в камерной кофейне и лёгкий хайк или выезд к озеру в часе от города.',
          ],
          work: [
            'Дизайн-система: внедрите единые токены движения и отступов из релиза 2.4 для быстрой передачи макетов во фронтенд.',
            'Встречи в Телемосте: используйте ИИ-саммари звонков и тихие часы до 18:00 — это экономит до 4 часов в неделю.',
            'Питч «Плюха»: сфокусируйтесь на модели подписки на часы (10/20/30 ч) и бронировании капсул в один тап.',
          ],
          hobby: [
            'Вечер пятницы: устройте просмотр камерного кино с тёплым плёночным светом и атмосферным саундтреком.',
            'Интерьер: присмотритесь к локальным настольным лампам из шамота с льняным абажуром и сочетанию светлого дуба с текстилем.',
            'Субботний маршрут: 14-километровая тропа вдоль соснового берега к пирсу на закате — возьмите термос и плёночную камеру.',
          ],
        };
        reply = {
          id: `a-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: '',
          time: nowTime(),
          summaryCard: {
            title: `Идеи из ленты · ${targetModeLabel}`,
            bullets: feedIdeasByMode[targetMode],
          },
        };
      } else if (lower.includes('встреч') || lower.includes('созвон') || lower.includes('план')) {
        reply = {
          id: `a-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: `Подобрал свободные слоты в режиме «${targetModeLabel}» на сегодня:`,
          time: nowTime(),
          meetingOffer: {
            title: text,
            slots: ['13:00', '15:00', '16:00', '17:00'],
          },
        };
      } else if (lower.includes('заметк') || lower.includes('запиш')) {
        const newNote: NoteItem = {
          id: `note-${Date.now()}`,
          mode: targetMode,
          title: 'Запись от Агента',
          body: text,
          date: '09.03.2026',
          tag: targetModeLabel,
          tagColor: targetMode === 'work' ? '#6f85f7' : targetMode === 'hobby' ? '#f0a14a' : '#72c2bb',
        };
        setNotes((prev) => [newNote, ...prev]);
        reply = {
          id: `a-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: `Готово! Сохранил это в Заметки режима «${targetModeLabel}»:`,
          time: nowTime(),
          notePreview: {
            noteId: newNote.id,
            title: newNote.title,
            body: newNote.body,
            date: newNote.date,
            tag: newNote.tag,
            tagColor: newNote.tagColor,
          },
        };
      } else {
        reply = {
          id: `a-${Date.now()}`,
          sender: 'Агент Мост',
          isAgent: true,
          text: `Принял в контекст «${targetModeLabel}»! Могу добавить это в Планы на 9 марта, сохранить в Заметки или прикрепить к папке в разделе «Файлы». Откройте «Меню» снизу, чтобы перейти в нужный раздел.`,
          time: nowTime(),
        };
      }
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [targetMode]: [...prev[targetMode], reply],
      }));
    }, 650);
  };

  const handleOpenAgentWithPrompt = (prompt: string) => {
    setIsAgentActive(true);
    setAgentSection('chat');
    setMobileDetailOpen(true);
    sendAgentMessage(prompt);
  };

  const handleSendMessage = (text: string, replyTo?: { sender: string; text: string }) => {
    const time = nowTime();
    const mentionsInlineAgent = /@агент\b|@агент/i.test(text);

    if (isAgentActive) {
      sendAgentMessage(text, replyTo);
    } else if (selectedChatId) {
      const targetChatId = selectedChatId;
      const activeModeSnapshot = mode;
      const msg: ChatMessage = {
        id: `u-msg-${Date.now()}`,
        sender: mode.profileName,
        isMine: true,
        text,
        time,
        replyTo,
      };

      const currentChatSnapshot = chats.find((c) => c.id === targetChatId);
      const updatedChatSnapshot: ChatItem | undefined = currentChatSnapshot
        ? {
            ...currentChatSnapshot,
            messages: [...currentChatSnapshot.messages, msg],
          }
        : undefined;

      setChats((prev) =>
        prev.map((c) =>
          c.id === targetChatId
            ? {
                ...c,
                lastSender: 'Вы:',
                lastMessage: text,
                isTyping: false,
                time,
                read: true,
                messages: [...c.messages, msg],
              }
            : c
        )
      );

      if (mentionsInlineAgent) {
        setThinkingByTarget((prev) => ({ ...prev, [targetChatId]: true }));
        window.setTimeout(() => {
          setThinkingByTarget((prev) => ({ ...prev, [targetChatId]: false }));
          const { message, previewLabel } = createInlineAgentCardReply(
            text,
            updatedChatSnapshot,
            activeModeSnapshot
          );
          setChats((prev) =>
            prev.map((c) =>
              c.id === targetChatId
                ? {
                    ...c,
                    lastSender: undefined,
                    lastMessage: previewLabel,
                    isTyping: false,
                    time: message.time,
                    messages: [...c.messages, message],
                  }
                : c
            )
          );
        }, 1000);
      }
    }
  };

  /* ---------- Actions inside @агент Interactive Cards ---------- */
  const handleJoinAgentMeeting = (msg: ChatMessage) => {
    const title = msg.telemostCard?.title ?? selectedChat?.name ?? 'Телемост';
    startCall({
      chatId: isAgentActive ? undefined : selectedChat?.id,
      name: title,
      avatar: selectedChat?.avatar,
    });
  };

  const handleAddAgentMeetingToCalendar = (messageId: string) => {
    const markCalendar = (list: ChatMessage[]) =>
      list.map((m) =>
        m.id === messageId && m.telemostCard
          ? { ...m, telemostCard: { ...m.telemostCard, addedToCalendar: true } }
          : m
      );

    let targetTitle = `Встреча (${mode.label})`;
    let alreadyAdded = false;

    if (isAgentActive) {
      const found = agentMessages.find((m) => m.id === messageId);
      if (found?.telemostCard) {
        targetTitle = found.telemostCard.title;
        alreadyAdded = Boolean(found.telemostCard.addedToCalendar);
      }
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [modeId]: markCalendar(prev[modeId]),
      }));
    } else if (selectedChatId) {
      const found = selectedChat?.messages.find((m) => m.id === messageId);
      if (found?.telemostCard) {
        targetTitle = found.telemostCard.title;
        alreadyAdded = Boolean(found.telemostCard.addedToCalendar);
      }
      setChats((prev) =>
        prev.map((c) =>
          c.id === selectedChatId ? { ...c, messages: markCalendar(c.messages) } : c
        )
      );
    }

    if (!alreadyAdded) {
      setTasks((prev) => [
        ...prev,
        {
          id: `task-tm-${Date.now()}`,
          mode: modeId,
          day: '09',
          title: targetTitle,
          startHour: 16,
          timeLabel: '16:00 - 16:30',
          accentColor: '#0bb552',
        },
      ]);
      setSelectedDay('09');
      notify('Добавлено в календарь · Сегодня, 16:00 — 16:30');
    } else {
      notify('Встреча уже есть в календаре на 16:00');
    }
  };

  const handleSaveSummaryToNotes = (messageId: string) => {
    const sourceList = isAgentActive ? agentMessages : selectedChat?.messages ?? [];
    const targetMsg = sourceList.find((m) => m.id === messageId);
    if (!targetMsg?.summaryCard) return;
    if (targetMsg.summaryCard.savedNoteId) {
      handleOpenNoteById(targetMsg.summaryCard.savedNoteId);
      return;
    }

    const newNoteId = `note-ag-sum-${Date.now()}`;
    const newNote: NoteItem = {
      id: newNoteId,
      mode: modeId,
      title: targetMsg.summaryCard.title,
      body: targetMsg.summaryCard.bullets.map((b) => `— ${b}`).join('\n'),
      date: todayDateStr(),
      tag: 'Итоги',
      tagColor: '#0bb552',
      chatId: isAgentActive ? undefined : selectedChatId ?? undefined,
      kind: 'summary',
    };
    setNotes((prev) => [newNote, ...prev]);

    const attachSaved = (list: ChatMessage[]) =>
      list.map((m) =>
        m.id === messageId && m.summaryCard
          ? { ...m, summaryCard: { ...m.summaryCard, savedNoteId: newNoteId } }
          : m
      );

    if (isAgentActive) {
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [modeId]: attachSaved(prev[modeId]),
      }));
    } else if (selectedChatId) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === selectedChatId ? { ...c, messages: attachSaved(c.messages) } : c
        )
      );
    }

    notify('Итоги чата сохранены в Заметки');
  };

  const handleReactMessage = (messageId: string, emoji: string) => {
    const toggle = (list: ChatMessage[]) =>
      list.map((m) => {
        if (m.id !== messageId) return m;
        const current = { ...(m.reactions ?? {}) };
        const prevMine = m.myReaction;
        if (prevMine) {
          current[prevMine] = Math.max(0, (current[prevMine] ?? 1) - 1);
          if (current[prevMine] === 0) delete current[prevMine];
        }
        if (prevMine === emoji) {
          return { ...m, reactions: current, myReaction: undefined };
        }
        current[emoji] = (current[emoji] ?? 0) + 1;
        return { ...m, reactions: current, myReaction: emoji };
      });

    if (isAgentActive) {
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [modeId]: toggle(prev[modeId]),
      }));
    } else if (selectedChatId) {
      setChats((prev) =>
        prev.map((c) => (c.id === selectedChatId ? { ...c, messages: toggle(c.messages) } : c))
      );
    }
  };

  const handleToggleImportantMessage = (messageId: string) => {
    const toggle = (list: ChatMessage[]) =>
      list.map((m) => (m.id === messageId ? { ...m, important: !m.important } : m));

    if (isAgentActive) {
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [modeId]: toggle(prev[modeId]),
      }));
    } else if (selectedChatId) {
      setChats((prev) =>
        prev.map((c) => (c.id === selectedChatId ? { ...c, messages: toggle(c.messages) } : c))
      );
    }
    notify('Обновлена отметка «Важное»');
  };

  const handleSaveMessageNote = (msg: ChatMessage) => {
    const fallbackBody =
      msg.text ||
      msg.summaryCard?.bullets.map((b) => `— ${b}`).join('\n') ||
      msg.contextCard?.answer ||
      msg.telemostCard?.title ||
      'Заметка из чата';
    const note: NoteItem = {
      id: `note-msg-${Date.now()}`,
      mode: modeId,
      title: `Из диалога · ${msg.sender}`,
      body: fallbackBody,
      date: '09.03.2026',
      tag: 'Чат',
      tagColor: '#6f85f7',
      chatId: isAgentActive ? undefined : selectedChatId ?? undefined,
      kind: 'note',
    };
    setNotes((prev) => [note, ...prev]);
    notify('Сообщение сохранено в Заметки');
  };

  const scheduleMeetingSlot = (messageId: string, day: string, slot: string) => {
    const startHour = parseInt(slot.split(':')[0], 10) || 15;
    const endHour = startHour + 1;
    const matchedAgentOffer = agentMessages.find((m) => m.id === messageId)?.meetingOffer;
    const updateMsg = (list: ChatMessage[]) =>
      list.map((m) =>
        m.id === messageId && m.meetingOffer
          ? { ...m, meetingOffer: { ...m.meetingOffer, selectedSlot: slot, cancelled: false } }
          : m
      );

    if (isAgentActive) {
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [modeId]: updateMsg(prev[modeId]),
      }));
    } else if (selectedChatId) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === selectedChatId ? { ...c, messages: updateMsg(c.messages) } : c
        )
      );
    }

    const title = isAgentActive
      ? matchedAgentOffer?.title ?? `Встреча (${mode.label})`
      : `Встреча: ${selectedChat?.name ?? 'Созвон'}`;
    setTasks((prev) => [
      ...prev,
      {
        id: `task-${Date.now()}`,
        mode: modeId,
        day,
        title,
        startHour,
        timeLabel: `${slot} - ${endHour}:00`,
        accentColor: '#0bb552',
      },
    ]);
    setSelectedDay(day);
    notify(`Встреча добавлена в Планы · ${formatPlanDay(day, { day: 'numeric', month: 'long' })} в ${slot}`);
  };

  const cancelMeetingOffer = (messageId: string) => {
    const updateMsg = (list: ChatMessage[]) =>
      list.map((m) =>
        m.id === messageId && m.meetingOffer
          ? { ...m, meetingOffer: { ...m.meetingOffer, cancelled: true } }
          : m
      );
    if (isAgentActive) {
      setAgentMessagesByMode((prev) => ({
        ...prev,
        [modeId]: updateMsg(prev[modeId]),
      }));
    } else if (selectedChatId) {
      setChats((prev) =>
        prev.map((c) =>
          c.id === selectedChatId ? { ...c, messages: updateMsg(c.messages) } : c
        )
      );
    }
    notify('Предложение встречи отменено');
  };

  const handleAddTask = (day: string, title: string, startHour: number) => {
    const palette = ['#4a98cd', '#f09a3e', '#0bb552', '#9797e7'];
    setTasks((prev) => [
      ...prev,
      {
        id: `t-${Date.now()}`,
        mode: modeId,
        day,
        title,
        startHour,
        timeLabel: `${startHour}:00 - ${startHour + 1}:00`,
        accentColor: palette[prev.length % palette.length],
      },
    ]);
    notify(`Задача «${title}» добавлена в Планы`);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddFolder = (title: string) => {
    setFolders((prev) => [
      {
        id: `mat-${Date.now()}`,
        mode: modeId,
        title,
        date: 'Сегодня',
        items: [],
      },
      ...prev,
    ]);
    notify(`Папка «${title}» создана`);
  };

  const handleCreateNote = (title: string, body: string, tag: string, tagColor: string) => {
    setNotes((prev) => [
      {
        id: `note-${Date.now()}`,
        mode: modeId,
        title,
        body,
        date: '09.03.2026',
        tag,
        tagColor,
      },
      ...prev,
    ]);
    notify(`Заметка «${title}» сохранена`);
  };

  const handleDeleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    notify('Заметка удалена');
  };

  const handleDuplicateNote = (note: NoteItem) => {
    const copy: NoteItem = {
      ...note,
      id: `note-copy-${Date.now()}`,
      title: `${note.title} (копия)`,
    };
    setNotes((prev) => [copy, ...prev]);
    notify('Создана копия заметки');
  };

  const handleOpenNoteById = (noteId: string) => {
    const found = notes.find((n) => n.id === noteId);
    if (found) setActiveNote(found);
  };

  const handleCycleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'system' ? 'light' : prev === 'light' ? 'dark' : 'system';
      notify(
        `Тема оформления: ${
          next === 'system' ? 'Системная' : next === 'light' ? 'Светлая' : 'Тёмная'
        }`
      );
      return next;
    });
  };

  const [createChatKind, setCreateChatKind] = useState<'chat' | 'group' | null>(null);

  const handleCreateChat = (name: string, isGroup: boolean) => {
    const newId = `chat-${Date.now()}`;
    const letter = name.trim().charAt(0).toUpperCase() || (isGroup ? 'Г' : 'Ч');
    const targetFolder =
      activeFolder !== 'Все' ? activeFolder : mode.folders.find((f) => f !== 'Все') ?? 'Все';
    const newChat: ChatItem = {
      id: newId,
      mode: modeId,
      folder: targetFolder,
      name,
      avatar: {
        type: 'monogram',
        shape: isGroup ? 'squircle' : 'circle',
        bg: isGroup ? '#e8f5e9' : '#e6f0ff',
        color: isGroup ? '#149e47' : '#2f6feb',
        letter,
      },
      presence: 'online',
      isOnline: true,
      isGroup,
      membersCount: isGroup ? 2 : undefined,
      lastMessage: isGroup ? 'Группа создана' : 'Диалог начат',
      time: nowTime(),
      messages: [],
    };
    setChats((prev) => [newChat, ...prev]);
    setSelectedChatId(newId);
    setIsAgentActive(false);
    setMobileDetailOpen(true);
    notify(isGroup ? `Группа «${name}» создана` : `Чат с ${name} создан`);
  };

  const detailScreenKey = isAgentActive
    ? `agent-${modeId}-${agentSection}`
    : `chat-${selectedChatId}`;

  // Sidebar inner view (switched smoothly underneath persistent BottomDock)
  const renderSidebarInner = () => {
    if (bottomTab === 'profile') {
      return (
        <ProfileView
          mode={mode}
          status={activeProfileStatus}
          onSelectStatus={(status) => setProfileStatusByMode((current) => ({ ...current, [modeId]: status }))}
          onTopbarBackdropChange={setProfileTopbarBackdrop}
          modeModalOpen={modeModalOpen}
          notificationsEnabled={notificationsEnabled}
          onToggleNotifications={() => setNotificationsEnabled((v) => !v)}
          theme={theme}
          onCycleTheme={handleCycleTheme}
          onOpenModeModal={() => setModeModalOpen(true)}
          onOpenAgentMenu={() => setAgentMenuOpen(true)}
          onStartCall={() => startCall()}
          onNotify={notify}
        />
      );
    }

    if (bottomTab === 'feed') {
      return (
        <FeedView
          mode={mode}
          modeModalOpen={modeModalOpen}
          tasks={modeTasks}
          notes={modeNotes}
          onOpenModeModal={() => setModeModalOpen(true)}
          onStartCall={() => startCall()}
          onOpenAgentSection={handleOpenAgent}
          onOpenAgentPrompt={handleOpenAgentWithPrompt}
          onOpenNote={(n) => setActiveNote(n)}
          onSavePostNote={(title, body) => handleCreateNote(title, body, 'Лента', '#16c65b')}
          onNotify={notify}
        />
      );
    }

    return (
      <ChatListPane
        mode={mode}
        modeModalOpen={modeModalOpen}
        mobileDetailOpen={mobileDetailOpen}
        chats={chats}
        notes={notes}
        activeFolder={activeFolder}
        onSelectFolder={setActiveFolder}
        selectedChatId={selectedChatId}
        onSelectChat={handleSelectChat}
        onOpenAgent={() => handleOpenAgent()}
        onOpenModeModal={() => setModeModalOpen(true)}
        onOpenNewChat={() => setCreateChatKind('chat')}
        onOpenNewGroup={() => setCreateChatKind('group')}
        onStartTelemostCall={() => startCall()}
        onStartCallWith={startCall}
        onPingAfterCall={handlePingAfterCall}
        pingedChatIds={pingedChatIds}
        onOpenNoteById={handleOpenNoteById}
        isAgentActive={isAgentActive}
        agentHasUnread={modeId === 'personal' && agentHasUnread}
        onTogglePin={handleToggleChatPin}
        onToggleUnread={handleToggleChatUnread}
        onToggleMute={handleToggleChatMute}
        onAddNoteForChat={(id) => handleAddChatNote(id)}
      />
    );
  };


  const handleCompleteWeddingAutopilot = useCallback((day: string) => {
    const newTaskId = 'wedding-autopilot-task';
    setTasks((prev) =>
      prev.some((t) => t.id === newTaskId)
        ? prev
        : [
            ...prev,
            {
              id: newTaskId,
              mode: 'personal',
              day,
              title: 'Подготовка к свадьбе · Смета и папка',
              startHour: 16,
              timeLabel: '16:00 – 17:00',
              accentColor: '#16a34a',
            },
          ]
    );
    setFolders((prev) =>
      prev.some((f) => f.id === 'wedding-disk-folder')
        ? prev
        : [
            {
              id: 'wedding-disk-folder',
              mode: 'personal',
              title: 'Свадьба · Яндекс Диск',
              date: 'Только что · Смета_свадьба.xlsx',
              previewSrc: ASSETS.matVacation,
              items: [],
            },
            ...prev,
          ]
    );
  }, []);
  const weddingAutopilot = useWeddingAutopilot(handleCompleteWeddingAutopilot);
  const clearTaskHighlight = useCallback(() => setHighlightedTaskId(null), []);

  const closeBoardingPass = useCallback(() => {
    setBoardingPassOpen(false);
    requestAnimationFrame(() => boardingPassTrigger.current?.focus({ preventScroll: true }));
  }, []);

  const handleShareTripTickets = () => {
    const time = nowTime();
    setChats((prev) => prev.map((chat) => {
      if (chat.id !== 'wedding' || chat.messages.some(({ id }) => id === RZD_SHARE_MESSAGE_ID)) return chat;
      const message: ChatMessage = {
        id: RZD_SHARE_MESSAGE_ID,
        sender: mode.profileName,
        isMine: true,
        text: 'Билеты на «Сапсан» · Москва → Санкт-Петербург · 18 декабря, 09:30',
        time,
        attachment: RZD_TRIP.tickets,
      };
      return { ...chat, lastSender: 'Вы:', lastMessage: message.text, time, messages: [...chat.messages, message] };
    }));
  };

  const handleNavigateToWeddingCalendar = () => {
    const task = tasks.find((item) => item.id === 'wedding-autopilot-task');
    if (!task) return;
    handleSelectMode(task.mode ?? 'personal');
    setSelectedDay(task.day);
    setHighlightedTaskId(task.id);
    setIsAgentActive(true);
    setAgentSection('plans');
    setMobileDetailOpen(true);
  };

  const handleResetWeddingAutopilot = () => {
    weddingAutopilot.reset();
    setFolders((prev) => prev.filter((f) => f.id !== 'wedding-disk-folder'));
    setHighlightedTaskId(null);
    setTasks((prev) => prev.filter((t) => t.id !== 'wedding-autopilot-task'));
  };

  // Detail pane renders Agent Workspace (Chat / Plans / Files / Notes) or Chat Detail
  const renderMainContent = () => {
    if (isAgentActive) {
      if (agentSection === 'files') {
        return (
          <FilesView
            modeLabel={mode.label}
            folders={modeFolders}
            initialFolderId={openTripFolder ? RZD_TRAVEL_FOLDER_ID : undefined}
            agentSection={agentSection}
            onSelectAgentSection={handleSelectAgentSection}
            onOpenAgentMenu={() => setAgentMenuOpen(true)}
            onBack={() => setMobileDetailOpen(false)}
            onAddFolder={handleAddFolder}
            onNotify={notify}
          />
        );
      }
      if (agentSection === 'plans') {
        return (
          <PlansView
            modeLabel={mode.label}
            tasks={modeTasks}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            agentSection={agentSection}
            onSelectAgentSection={handleSelectAgentSection}
            onOpenAgentMenu={() => setAgentMenuOpen(true)}
            onBack={() => setMobileDetailOpen(false)}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            highlightedTaskId={highlightedTaskId}
            onClearHighlight={clearTaskHighlight}
          />
        );
      }
      if (agentSection === 'notes') {
        return (
          <NotesView
            modeLabel={mode.label}
            notes={modeNotes}
            agentSection={agentSection}
            onSelectAgentSection={handleSelectAgentSection}
            onOpenAgentMenu={() => setAgentMenuOpen(true)}
            onBack={() => setMobileDetailOpen(false)}
            onOpenNote={(n) => setActiveNote(n)}
            onCreateNote={handleCreateNote}
            onDeleteNote={handleDeleteNote}
            onDuplicateNote={handleDuplicateNote}
          />
        );
      }
      return (
        <ChatView
          weddingAutopilotSteps={weddingAutopilot.completedSteps}
          onStartWeddingAutopilot={() => weddingAutopilot.start(selectedDay)}
          onNavigateToWeddingCalendar={handleNavigateToWeddingCalendar}
          onResetWeddingAutopilot={handleResetWeddingAutopilot}
          isAgent
          modeLabel={mode.label}
          messages={agentMessages}
          isAgentThinking={Boolean(thinkingByTarget[`agent-${modeId}`])}
          agentSection={agentSection}
          onSelectAgentSection={handleSelectAgentSection}
          onOpenAgentMenu={() => setAgentMenuOpen(true)}
          onBack={() => setMobileDetailOpen(false)}
          onSendMessage={handleSendMessage}
          onReactMessage={handleReactMessage}
          onToggleImportantMessage={handleToggleImportantMessage}
          onSaveMessageNote={handleSaveMessageNote}
          onSelectMeetingSlot={(msgId, slot) => scheduleMeetingSlot(msgId, selectedDay, slot)}
          onCancelMeetingOffer={cancelMeetingOffer}
          onOpenCustomDatePicker={(msgId) => setMeetingPickerMsgId(msgId)}
          onJoinAgentMeeting={handleJoinAgentMeeting}
          onAddAgentMeetingToCalendar={handleAddAgentMeetingToCalendar}
          onSaveSummaryToNotes={handleSaveSummaryToNotes}
          onOpenNoteById={handleOpenNoteById}
          onStartCall={() => startCall()}
          onNotify={notify}
          tripActions={{
            shared: chats.some((chat) => chat.id === 'wedding' && chat.messages.some(({ id }) => id === RZD_SHARE_MESSAGE_ID)),
            onOpenTickets: (trigger) => {
              boardingPassTrigger.current = trigger;
              setBoardingPassOpen(true);
            },
            onShareTickets: handleShareTripTickets,
            onOpenPlan: () => {
              setSelectedDay(RZD_TRIP_PLAN.day);
              setHighlightedTaskId(RZD_TRIP_PLAN.id);
              handleSelectAgentSection('plans');
            },
            onOpenFiles: () => {
              setOpenTripFolder(true);
              setAgentSection('files');
            },
          }}
        />
      );
    }

    return (
      <ChatView
          weddingAutopilotSteps={weddingAutopilot.completedSteps}
          onStartWeddingAutopilot={() => weddingAutopilot.start(selectedDay)}
          onNavigateToWeddingCalendar={handleNavigateToWeddingCalendar}
          onResetWeddingAutopilot={handleResetWeddingAutopilot}
        isAgent={false}
        chat={selectedChat}
        messages={selectedChat?.messages ?? []}
        isAgentThinking={Boolean(selectedChatId && thinkingByTarget[selectedChatId])}
        isPinged={Boolean(selectedChatId && pingedChatIds[selectedChatId])}
        onPingAfterCall={() => {
          if (selectedChat) handlePingAfterCall(selectedChat.id, selectedChat.name);
        }}
        agentSection={agentSection}
        onSelectAgentSection={setAgentSection}
        onOpenAgentMenu={() => setAgentMenuOpen(true)}
        onBack={() => setMobileDetailOpen(false)}
        onSendMessage={handleSendMessage}
        onReactMessage={handleReactMessage}
        onToggleImportantMessage={handleToggleImportantMessage}
        onSaveMessageNote={handleSaveMessageNote}
        onSelectMeetingSlot={(msgId, slot) => scheduleMeetingSlot(msgId, selectedDay, slot)}
        onCancelMeetingOffer={cancelMeetingOffer}
        onOpenCustomDatePicker={(msgId) => setMeetingPickerMsgId(msgId)}
        onJoinAgentMeeting={handleJoinAgentMeeting}
        onAddAgentMeetingToCalendar={handleAddAgentMeetingToCalendar}
        onSaveSummaryToNotes={handleSaveSummaryToNotes}
        onOpenNoteById={handleOpenNoteById}
        onStartCall={() =>
          startCall(
            selectedChat
              ? { chatId: selectedChat.id, name: selectedChat.name, avatar: selectedChat.avatar }
              : undefined
          )
        }
        linkedNotes={notes.filter((n) => n.chatId === selectedChatId)}
        onOpenNote={(n) => setActiveNote(n)}
        onAddChatNote={() => handleAddChatNote()}
        onNotify={notify}
      />
    );
  };

  // Scale background stage to 0.96 when any Bottom Sheet / Modal is open
  const isCallFullscreen = callOpen && !callMinimized;
  const stageScaled = hasOpenSheet && !isCallFullscreen;

  return (
    <IPhoneFrame callActive={callOpen}>
      <div className="app-viewport-frame">
        <motion.div
          className="app-shell"
          inert={boardingPassOpen}
          animate={
            stageScaled
              ? { scale: 0.96, borderRadius: 34, y: 4 }
              : { scale: 1, borderRadius: 0, y: 0 }
          }
          transition={IOS_SPRING}
          style={{ transformOrigin: '50% 42%' }}
        >
          {/* Phone Main Screen */}
          <div className="sidebar-pane" inert={mobileDetailOpen}>
            <AnimatePresence mode="popLayout" initial={false} custom={tabDirection}>
              <motion.div
                key={bottomTab}
                className="sidebar-screen-slot"
                initial={{ opacity: 0, scale: 0.96, x: tabDirection * 22 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.97, x: tabDirection * -18 }}
                transition={IOS_SPRING}
              >
                {renderSidebarInner()}
              </motion.div>
            </AnimatePresence>

            <BottomDock
              bottomTab={bottomTab}
              unreadCount={unreadCount}
              onSelectBottomTab={handleSelectBottomTab}
            />
          </div>

          <AnimatePresence>
            {mobileDetailOpen && (
              <MobileDetailPane key="mobile-main-pane" screenKey={detailScreenKey}>
                {renderMainContent()}
              </MobileDetailPane>
            )}
          </AnimatePresence>
        </motion.div>

        <BoardingPassScreen open={boardingPassOpen} trip={RZD_TRIP} onClose={closeBoardingPass} />

        {/* Bottom Sheets & Modals (portaled inside the iPhone screen) */}
        <ModeModal
          open={modeModalOpen}
          modes={modes}
          activeMode={modeId}
          onSelectMode={handleSelectMode}
          onUpdateModeFolders={handleUpdateModeFolders}
          onAddMode={() => {
            setModeModalOpen(false);
            notify('Создание пользовательских режимов скоро появится');
          }}
          onClose={() => setModeModalOpen(false)}
        />

        <AgentMenuModal
          open={agentMenuOpen}
          activeSection={agentSection}
          onSelectSection={(sec) => {
            setIsAgentActive(true);
            handleSelectAgentSection(sec);
            setMobileDetailOpen(true);
          }}
          onClose={() => setAgentMenuOpen(false)}
        />

        <MeetingPickerModal
          open={Boolean(meetingPickerMsgId)}
          onConfirm={(day, time) => {
            if (meetingPickerMsgId) {
              scheduleMeetingSlot(meetingPickerMsgId, day, time);
            }
            setMeetingPickerMsgId(null);
          }}
          onClose={() => setMeetingPickerMsgId(null)}
        />

        <NoteDetailModal
          note={activeNote}
          onSave={(updated) => {
            setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
            setActiveNote(updated);
            notify('Заметка обновлена');
          }}
          onDelete={(id) => {
            setNotes((prev) => prev.filter((n) => n.id !== id));
            setActiveNote(null);
            notify('Заметка удалена');
          }}
          onClose={() => setActiveNote(null)}
        />

        <CreateChatModal
          open={Boolean(createChatKind)}
          kind={createChatKind ?? 'chat'}
          modeLabel={mode.label}
          onCreate={handleCreateChat}
          onClose={() => setCreateChatKind(null)}
        />

        {/* Telemost Fullscreen Call <-> Dynamic Island Pill Shared-Element Morph */}
        <LayoutGroup id="telemost-call-group">
          <AnimatePresence>
            {callOpen && !callMinimized && (
              <>
                <motion.div
                  key="call-dim-backdrop"
                  className="call-dim-backdrop"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                />
                <VideoCallView
                  key="call-fullscreen"
                  target={callTarget}
                  myStatus={myCallStatus}
                  onChangeStatus={setMyCallStatus}
                  onMinimize={minimizeCall}
                  onEnd={endCall}
                  onNotify={notify}
                  startedAt={callStartedAt}
                  scaledBack={hasOpenSheet}
                />
              </>
            )}

            {callOpen && callMinimized && (
              <motion.div
                key="call-mini-pill"
                layoutId="telemost-call-surface"
                className="call-mini-pill"
                role="status"
                initial={{ opacity: 0, scale: 0.85, y: -16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.85, y: -16 }}
                transition={IOS_SPRING}
              >
                <span className="call-mini-pill-live" />
                <div className="call-mini-pill-text">
                  <strong>{callTarget?.name ?? 'Телемост'}</strong>
                  <span>Ваш статус: {myCallStatus || 'в звонке'}</span>
                </div>
                <motion.button
                  type="button"
                  className="return"
                  whileTap={{ scale: 0.94 }}
                  onClick={restoreCall}
                >
                  Вернуться
                </motion.button>
                <motion.button
                  type="button"
                  className="end"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => endCall(Math.floor((Date.now() - callStartedAt) / 1000))}
                >
                  Завершить
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </LayoutGroup>

      </div>
    </IPhoneFrame>
  );
}

export default function App() {
  return (
    <SheetStackProvider>
      <AppContent />
    </SheetStackProvider>
  );
}
