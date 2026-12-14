export type AppModeId = 'personal' | 'work' | 'hobby';

export type BottomTab = 'feed' | 'chats' | 'profile';

export type AgentSection = 'chat' | 'plans' | 'files' | 'notes';

export interface CropStyle {
  width?: string;
  height?: string;
  left?: string;
  top?: string;
  objectPosition?: string;
}

export interface AvatarSpec {
  type: 'image' | 'monogram';
  src?: string;
  crop?: CropStyle;
  shape: 'circle' | 'squircle';
  bg?: string;
  color?: string;
  letter?: string;
}

/**
 * Presence of a person. «away» / «background» are Telemost in-call states:
 * the person is in a call but stepped away or switched the app to background.
 */
export type PresenceState = 'online' | 'offline' | 'in-call' | 'away' | 'background';

export interface QuickContact {
  id: string;
  chatId: string;
  mode: AppModeId;
  name: string;
  avatar: AvatarSpec;
  badge?: string;
  isAgent?: boolean;
  /** True when this card represents an open group event/room of the mode */
  isOpenRoom?: boolean;
  presence: PresenceState;
  /** Human readable status, e.g. «Занят · в звонке» */
  statusText: string;
  /** Short context prepared by Агент Мост for this person */
  agentContext: string;
  /** Id of a note/summary linked to the dialog */
  linkedNoteId?: string;
}

export interface CallTarget {
  chatId?: string;
  name: string;
  avatar?: AvatarSpec;
}

export interface TrainTrip {
  train: string;
  coverUrl: string;
  from: string;
  fromStation: string;
  to: string;
  toStation: string;
  date: string;
  departure: string;
  arrival: string;
  carriage: string;
  passengers: { name: string; seat: string; qrUrl: string; barcodeUrl: string }[];
  tickets: { name: string; url: string };
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRole?: string;
  isMine?: boolean;
  isAgent?: boolean;
  text: string;
  time: string;
  photos?: string[];
  attachment?: { name: string; url: string };
  tripCard?: TrainTrip;
  extraPhotosCount?: number;
  replyTo?: {
    sender: string;
    text: string;
  };
  repliesCount?: number;
  important?: boolean;
  reactions?: Record<string, number>;
  myReaction?: string;
  meetingOffer?: {
    title: string;
    slots: string[];
    selectedSlot?: string;
    cancelled?: boolean;
  };
  notePreview?: {
    noteId: string;
    title: string;
    body: string;
    date: string;
    tag: string;
    tagColor: string;
  };
  /** Interactive Telemost meeting card created by @агент inside a chat */
  telemostCard?: {
    title: string;
    slotLabel: string;
    link: string;
    addedToCalendar?: boolean;
  };
  /** Interactive 3-bullet chat summary card created by @агент */
  summaryCard?: {
    title: string;
    bullets: string[];
    savedNoteId?: string;
  };
  /** Contextual @агент answer card grounded in interlocutor & mode */
  contextCard?: {
    badge: string;
    answer: string;
  };
}

export interface ChatItem {
  id: string;
  mode: AppModeId;
  folder: string;
  name: string;
  avatar: AvatarSpec;
  isGroup?: boolean;
  membersCount?: number;
  isOnline?: boolean;
  isTyping?: boolean;
  lastSender?: string;
  lastMessage: string;
  time: string;
  read?: boolean;
  unreadCount?: number;
  hasMention?: boolean;
  pinned?: boolean;
  muted?: boolean;
  /** Telemost presence of the interlocutor (1:1 chats) */
  presence?: PresenceState;
  /** Status text shown in chat header while the person is in a call */
  callStatus?: string;
  messages: ChatMessage[];
}

export interface PlanTask {
  id: string;
  mode?: AppModeId;
  day: string; // Legacy March demo day ('07'..'13') or an ISO calendar date.
  title: string;
  startHour: number;
  timeLabel: string;
  accentColor: string;
  reminderAt?: string;
  done?: boolean;
}

export interface MaterialFolder {
  id: string;
  mode?: AppModeId;
  title: string;
  date: string;
  previewSrc?: string;
  previewCrop?: CropStyle;
  coverStyle?: 'wedding' | 'design' | 'contracts' | 'documents' | 'birthday' | 'travel';
  sharedWith?: { count: number; avatarSrc: string };
  items: { name: string; type: string; size: string; date: string; url?: string }[];
}

export interface NoteItem {
  id: string;
  mode?: AppModeId;
  title: string;
  body: string;
  date: string;
  tag: string;
  tagColor: string;
  /** Dialog this note / call summary is attached to */
  chatId?: string;
  kind?: 'note' | 'summary';
}

export interface AppModeConfig {
  id: AppModeId;
  label: string;
  folders: string[];
  profileName: string;
  contactLabel: string;
  defaultMood: { emoji: string; text: string };
}
