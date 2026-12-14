import React from 'react';

export interface IconProps {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  strokeWidth?: number;
}

const SvgBase: React.FC<IconProps & { children: React.ReactNode }> = ({
  size = 20,
  className,
  style,
  strokeWidth = 2.2,
  children,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`ui-icon ${className ?? ''}`.trim()}
    style={{
      display: 'block',
      flexShrink: 0,
      ...style,
    }}
  >
    {children}
  </svg>
);

interface TactileActionButtonProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'children' | 'type'> {
  icon: React.ComponentType<IconProps>;
  accent?: 'emerald' | 'indigo';
  'aria-label': string;
}

export const TactileActionButton: React.FC<TactileActionButtonProps> = ({
  icon: Icon,
  accent,
  className = '',
  ...buttonProps
}) => (
  <button
    {...buttonProps}
    type="button"
    className={['tactile-action-btn', accent && `tactile-action-btn--${accent}`, className].filter(Boolean).join(' ')}
  >
    <Icon size={24} strokeWidth={2.4} />
  </button>
);

/* --- Navigation & Header Icons --- */

export const PlusIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 4.5v15M4.5 12h15" />
  </SvgBase>
);

export const SearchIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="10.3" cy="10.3" r="5.8" />
    <path d="m14.7 14.7 5.3 5.3" />
  </SvgBase>
);

export const CloseIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m6.8 6.8 10.4 10.4m0-10.4L6.8 17.2" />
  </SvgBase>
);

export const TrainIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="5" y="3" width="14" height="15" rx="4" />
    <path d="M5 10h14m-7-7v7m-4 8-2 3m10-3 2 3M9 14h.01M15 14h.01" />
  </SvgBase>
);

export const DownloadIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 3v11m-4-4 4 4 4-4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4" />
  </SvgBase>
);

export const ChevronDownIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m5 9 5.6 5.6a2 2 0 0 0 2.8 0L19 9" />
  </SvgBase>
);

export const ChevronLeftIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m5 9 5.6 5.6a2 2 0 0 0 2.8 0L19 9" transform="rotate(90 12 12)" />
  </SvgBase>
);

export const ChevronRightIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m5 9 5.6 5.6a2 2 0 0 0 2.8 0L19 9" transform="rotate(-90 12 12)" />
  </SvgBase>
);

export const MenuIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 6.5h15m-15 5.5h11.5m-11.5 5.5h7.5" />
  </SvgBase>
);

export const MoreHorizontalIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="5" cy="12" r="1.75" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.75" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12" r="1.75" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const CheckIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m4.5 12.5 4 4c.5.5 1.1.5 1.6 0l9.4-9.4" />
  </SvgBase>
);

export const ReadDoubleCheckIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m3 12.5 3.5 3.5a1 1 0 0 0 1.4 0L16 8m-4.1 8 8.1-8" />
  </SvgBase>
);

export const AtSignIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="11.5" cy="12" r="3.2" />
    <path d="M14.7 10v3.4a2.1 2.1 0 0 0 4.2.1 7.3 7.3 0 1 0-3.5 5" />
  </SvgBase>
);

/* --- Bottom Tab Bar Icons --- */

export const TabFeedIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M9 4.5h8A2.5 2.5 0 0 1 19.5 7v9A2.5 2.5 0 0 1 17 18.5H9A2.5 2.5 0 0 1 6.5 16V7A2.5 2.5 0 0 1 9 4.5Z" />
    <path d="M3.3 8.5v8.8a4.2 4.2 0 0 0 4.2 4.2h7.2m-4.5-8h5.5" />
    <circle cx="11" cy="9.2" r="1.45" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const TabChatsIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M9 18H5.4A2.4 2.4 0 0 1 3 15.6V9a3 3 0 0 1 3-3h3m8.6 10h-5.3A4.3 4.3 0 0 1 8 11.7V7.3A4.3 4.3 0 0 1 12.3 3h4.4A4.3 4.3 0 0 1 21 7.3v11.2Z" />
    <circle cx="12.5" cy="9.5" r="1.18" fill="currentColor" stroke="none" />
    <circle cx="16.7" cy="9.5" r="1.18" fill="currentColor" stroke="none" />
  </SvgBase>
);

/* --- Chat, Card & Context Action Icons --- */

export const SendIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 20V4m-6 6 6-6 6 6" />
  </SvgBase>
);

export const VideoIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3" y="6" width="12" height="12" rx="3.5" />
    <path d="m15 10 5.5-3.1a.9.9 0 0 1 1.3.8v8.6a.9.9 0 0 1-1.3.8L15 14Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const VideoOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M11 6h.5A3.5 3.5 0 0 1 15 9.5V10l5.5-3.1v7.6m-6.2 2.5a3.5 3.5 0 0 1-2.8 1.4h-5A3.5 3.5 0 0 1 3 15v-4" />
    <path d="M3.5 3.5 20.5 20.5" />
  </SvgBase>
);

export const ChatBubbleIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M7.5 4.5h9A4.5 4.5 0 0 1 21 9v3.5a4.5 4.5 0 0 1-4.5 4.5h-7L4 20v-3.9a4.5 4.5 0 0 1-1-2.8V9a4.5 4.5 0 0 1 4.5-4.5Z" />
    <path d="M8 10.8h8" />
  </SvgBase>
);

export const BellIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 4a5 5 0 0 1 5 5v2.8l1.6 2.9a1.3 1.3 0 0 1-1.1 1.9h-11a1.3 1.3 0 0 1-1.1-1.9L7 11.8V9a5 5 0 0 1 5-5Zm-2.5 15a2.8 2.8 0 0 0 5 0" />
  </SvgBase>
);

export const BellOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10 4.4A5 5 0 0 1 17 9v2.8l1.1 2M7 9v2.8l-1.6 2.9a1.3 1.3 0 0 0 1.1 1.9H16m-6.5 2.4a2.8 2.8 0 0 0 5 0" />
    <path d="M3.5 3.5 20.5 20.5" />
  </SvgBase>
);

export const PinIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m13 4.5 6.5 6.5m-4.9-4.9-4.7 4.7-3.4.4 6.3 6.3.4-3.4 4.7-4.7m-8.3 5L4 20" />
  </SvgBase>
);

export const CalendarIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="4" y="5.5" width="16" height="15" rx="3.5" />
    <path d="M4 10h16M8 4v3m8-3v3" />
    <circle cx="9" cy="15.4" r="1.25" fill="currentColor" stroke="none" />
    <circle cx="15" cy="15.4" r="1.25" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const LinkIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M9 8.5 12.5 5a4.6 4.6 0 0 1 6.5 6.5L16.5 14M15 15.5 11.5 19A4.6 4.6 0 0 1 5 12.5L7.5 10m1.7 4.8 5.6-5.6" />
  </SvgBase>
);

export const PaperclipIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m8.5 12.5 5.8-5.8a2.4 2.4 0 0 1 3.4 3.4l-7.5 7.5a4.2 4.2 0 0 1-5.9-5.9l8-8a5.8 5.8 0 0 1 8.2 8.2L13 19.4" />
  </SvgBase>
);

export const ImageIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3.2" y="4.2" width="17.6" height="15.6" rx="4" />
    <circle cx="9.2" cy="9.4" r="1.5" fill="currentColor" stroke="none" />
    <path d="m4.1 17 3.2-3.1a1.5 1.5 0 0 1 2.1 0l1.3 1.3 3.8-3.5a1.6 1.6 0 0 1 2.2 0l3.9 3.6" />
  </SvgBase>
);

export const NoteIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M8 3.8h7l4 4v9.7a2.7 2.7 0 0 1-2.7 2.7H8a2.7 2.7 0 0 1-2.7-2.7v-11A2.7 2.7 0 0 1 8 3.8Zm6.5 0v4.6H19M9 12.5h6m-6 4h3.5" />
  </SvgBase>
);

export const SparkIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10.8 2.7c.5 0 .7.3.8.8.8 4.6 2 5.8 6.6 6.6 1 .2 1 1.5 0 1.7-4.6.8-5.8 2-6.6 6.6-.2 1-1.5 1-1.7 0-.8-4.6-2-5.8-6.6-6.6-1-.2-1-1.5 0-1.7 4.6-.8 5.8-2 6.6-6.6.1-.5.4-.8.9-.8Z" fill="currentColor" stroke="none" />
    <path d="M19.2 15.5V21m-2.7-2.7H22" />
  </SvgBase>
);

export const FolderIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M3 8a3 3 0 0 1 3-3h3.5l2 2H18a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" />
    <path d="M3.5 10.5h17" />
  </SvgBase>
);

export const FolderPlusIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M3 8a3 3 0 0 1 3-3h3.5l2 2H18a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" />
    <path d="M12 10.2v5.6m-2.8-2.8h5.6" />
  </SvgBase>
);

export const PencilIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m5 15 9.6-9.6a2.8 2.8 0 0 1 4 4L9 19l-5 1Zm7.7-7.7 4 4" />
  </SvgBase>
);

export const ReplyIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m9 6-5 5 5 5m-5-5h9a6 6 0 0 1 6 6v1" />
  </SvgBase>
);

export const CopyIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="8" y="8" width="12" height="12" rx="3" />
    <path d="M5 15.5a2 2 0 0 1-1-1.7V7a3 3 0 0 1 3-3h6.8a2 2 0 0 1 1.7 1" />
  </SvgBase>
);

export const StarIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m12 4 2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.9Z" />
  </SvgBase>
);

export const TrashIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 7h15m-10.5 0V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7m-8.8 0 1 10.6A2.6 2.6 0 0 0 9.8 20h4.4a2.6 2.6 0 0 0 2.6-2.4l1-10.6M10 11v4.8m4-4.8v4.8" />
  </SvgBase>
);

export const ExpandIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
  </SvgBase>
);

export const UnreadDotIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
  </SvgBase>
);

/* --- Mode & Profile Settings Icons --- */

export const UserIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="7.5" r="3.5" />
    <path d="M4.5 19.5c.6-3.1 3.2-5 7.5-5s6.9 1.9 7.5 5" />
  </SvgBase>
);

export const UsersIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="8.7" cy="8.2" r="3.3" />
    <path d="M2.8 19.1c.5-2.7 2.5-4.5 5.9-4.5s5.4 1.8 5.9 4.5m.9-13.6a3.3 3.3 0 0 1 0 5.5m1.8 3.9a5 5 0 0 1 3.7 4.2" />
  </SvgBase>
);

export const BriefcaseIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3.5" y="7" width="17" height="12.5" rx="3.2" />
    <path d="M8.5 7V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8V7m-12 5h17M12 11v2.8" />
  </SvgBase>
);

export const ShareIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 14V3.5M7.5 8 12 3.5 16.5 8M5 13v3.8A3.2 3.2 0 0 0 8.2 20h7.6a3.2 3.2 0 0 0 3.2-3.2V13" />
  </SvgBase>
);

export const ThemeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M19.5 14.4A7.8 7.8 0 1 1 9.6 4.5a6.4 6.4 0 0 0 9.9 9.9Z" />
    <path d="M17.5 4v5m-2.5-2.5h5" />
  </SvgBase>
);

export const LockIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="5" y="10" width="14" height="10" rx="3.2" />
    <path d="M8.3 10V7.5a3.7 3.7 0 0 1 7.4 0V10" />
    <circle cx="12" cy="15.1" r="1.5" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const IdBadgeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3" y="5.5" width="18" height="13" rx="3" />
    <circle cx="8.5" cy="10" r="1.5" fill="currentColor" stroke="none" />
    <path d="M6.5 14.6a2.2 2.2 0 0 1 4 0m3-4.1h4m-4 3.5h3" />
  </SvgBase>
);

export const SlidersIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M6 4.5v6m0 4v5m6-15v2.3m0 4v8.7m6-15v8m0 4v3M4 10.5h4m2-3.7h4m2 5.7h4" />
  </SvgBase>
);

export const FilterSlidersIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 7.5h15m-15 9h15M9 5v5m6.5 4v5" />
  </SvgBase>
);

/* --- Telemost Call Controls Icons --- */

export const MinimizeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 10h6V4m10 10h-6v6M5 5l5 5m9 9-5-5" />
  </SvgBase>
);

export const FlipCameraIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 10a8.3 8.3 0 0 1 13.9-4.3L20 8m0-4v4h-4M20 14a8.3 8.3 0 0 1-13.9 4.3L4 16m0 4v-4h4" />
    <circle cx="12" cy="12" r="2.35" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const ReplayIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 9.5A7.8 7.8 0 1 1 4.7 15M4.5 4v5.5H10" />
  </SvgBase>
);

export const MicIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M8.6 6.4a3.4 3.4 0 0 1 6.8 0v4.8a3.4 3.4 0 0 1-6.8 0Z" fill="currentColor" stroke="none" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-2.8 0h5.6" />
  </SvgBase>
);

export const MicOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10.5 3.9a3.4 3.4 0 0 1 4.9 3v2.6m-6.8-.4v2.1a3.4 3.4 0 0 0 5.2 2.9m-8.3-2.6a6.5 6.5 0 0 0 11.1 4.6M12 18v3m-2.8 0h5.6" />
    <path d="M3.5 3.5 20.5 20.5" />
  </SvgBase>
);

export const SpeakerIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10.2 5.4 6 8.6H4a1.5 1.5 0 0 0-1.5 1.5v3.8A1.5 1.5 0 0 0 4 15.4h2l4.2 3.2a1.1 1.1 0 0 0 1.8-.9V6.3a1.1 1.1 0 0 0-1.8-.9Z" fill="currentColor" stroke="none" />
    <path d="M15.5 9a4.4 4.4 0 0 1 0 6m3-8.8a8.3 8.3 0 0 1 0 11.6" />
  </SvgBase>
);

export const SpeakerOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10.2 5.4 6 8.6H4a1.5 1.5 0 0 0-1.5 1.5v3.8A1.5 1.5 0 0 0 4 15.4h2l4.2 3.2a1.1 1.1 0 0 0 1.8-.9V6.3a1.1 1.1 0 0 0-1.8-.9Z" fill="currentColor" stroke="none" />
    <path d="m15.7 9.5 5 5m0-5-5 5" />
  </SvgBase>
);

export const PhoneHangupIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M2.9 14.2a15.4 15.4 0 0 1 18.2 0 1.8 1.8 0 0 1 .3 2.5l-1.2 1.5c-.6.7-1.6.9-2.4.4l-3.2-1.8c-.5-.3-.8-.8-.8-1.4v-1.5a10 10 0 0 0-3.6 0v1.5c0 .6-.3 1.1-.8 1.4l-3.2 1.8c-.8.5-1.8.3-2.4-.4l-1.2-1.5a1.8 1.8 0 0 1 .3-2.5Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

/* --- App Symbols & Illustrations --- */

export const AgentIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M3 17.6h18M5.8 17.6V7.4m12.4 10.2V7.4M5.8 9.4c3.4 5.4 9 5.4 12.4 0" />
    <path d="M12 2.3c.3 1.9.9 2.5 2.8 2.8-1.9.3-2.5.9-2.8 2.8-.3-1.9-.9-2.5-2.8-2.8 1.9-.3 2.5-.9 2.8-2.8Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const HeartIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 20c-5.2-3.5-8.7-6.7-8.7-10.3A4.4 4.4 0 0 1 12 8.4a4.4 4.4 0 0 1 8.7 1.3c0 3.6-3.5 6.8-8.7 10.3Z" />
  </SvgBase>
);

export const ArrowUpRightIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M5.5 18.5 18 6m-7 0h7v7" />
  </SvgBase>
);

export const CompareIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m8 7-5 5 5 5m8-10 5 5-5 5M3 12h5m8 0h5" />
  </SvgBase>
);

export const MailIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="3" />
    <path d="m4.3 8 6.2 4.4a2.6 2.6 0 0 0 3 0L19.7 8" />
  </SvgBase>
);

export const PlayIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M7 5.6c0-1 1.1-1.7 2-1.1l10.3 6.4a1.3 1.3 0 0 1 0 2.2L9 19.5a1.3 1.3 0 0 1-2-1.1Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const SnowflakeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 3.5v17m-7.4-4.3 14.8-8.4m0 8.4L4.6 7.8m5.1-2L12 8l2.3-2.2m-4.6 12.4L12 16l2.3 2.2M6.4 8.7l.7 2.7-2.7.7m15.2-.3-2.7 1 .7 2.7" />
  </SvgBase>
);

export const CakeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 20v-6a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v6m-17 0h19M4.5 15c2.5 2.5 5 2.5 7.5 0 2.5 2.5 5 2.5 7.5 0M12 11V8" />
    <path d="M12 2.3c1.7 1.7 2.3 2.7 2.3 3.6a2.3 2.3 0 0 1-4.6 0c0-.9.6-1.9 2.3-3.6Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const MedicalIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="4" y="6.5" width="16" height="13" rx="3.5" />
    <path d="M9 6.5V5.1a1.2 1.2 0 0 1 1.2-1.2h3.6A1.2 1.2 0 0 1 15 5.1v1.4m-3 3.9v5.2m-2.6-2.6h5.2" />
  </SvgBase>
);

export const DumbbellIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 8.5v7m4-9v11m8-11v11m4-9v7M8 12h8" />
  </SvgBase>
);

export const PawIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 10.3c2.3 0 3.7 2.2 5.4 3.9 2.7 2.7 1.5 5.6-.9 5.6-1.6 0-2.7-.9-4.5-.9s-2.9.9-4.5.9c-2.4 0-3.6-2.9-.9-5.6 1.7-1.7 3.1-3.9 5.4-3.9Z" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="9" r="1.9" fill="currentColor" stroke="none" />
    <circle cx="9" cy="5.8" r="1.9" fill="currentColor" stroke="none" />
    <circle cx="15" cy="5.8" r="1.9" fill="currentColor" stroke="none" />
    <circle cx="19.5" cy="9" r="1.9" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const DesignIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 3.5 20.5 12 12 20.5 3.5 12Z" />
    <path d="M12 7.5 16.5 12 12 16.5 7.5 12Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const MusicIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10 16V6.5l9-2V14" />
    <path d="M11 16.5c0 1.7-1.6 3.1-3.5 3.1S4 18.6 4 17.1 5.6 14 7.5 14s3.5 1 3.5 2.5Zm9-2c0 1.7-1.6 3.1-3.5 3.1S13 16.6 13 15.1s1.6-3.1 3.5-3.1 3.5 1 3.5 2.5Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const SunIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.8v2m0 14.4v2M2.8 12h2m14.4 0h2M5.5 5.5 7 7m10 10 1.5 1.5m0-13L17 7M7 17l-1.5 1.5" />
  </SvgBase>
);

export const LaptopIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M5.5 16V7.5A2.5 2.5 0 0 1 8 5h8a2.5 2.5 0 0 1 2.5 2.5V16m-15 0h17v1a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" />
  </SvgBase>
);

export const CoffeeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M5 9h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5ZM17 10h2a2 2 0 0 1 0 4h-2M3.5 20.5h15M9 4v2m4-3v3" />
  </SvgBase>
);

export const PlaneIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 4v15m0-9 7.5 5v2l-7.5-2-7.5 2v-2l7.5-5m-3 10 3-1 3 1" />
  </SvgBase>
);

export const HeadphonesIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 12v-1a8 8 0 0 1 16 0v1" />
    <rect x="4" y="12" width="4.5" height="7" rx="2" />
    <rect x="15.5" y="12" width="4.5" height="7" rx="2" />
  </SvgBase>
);

export const FilmIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="4" y="5" width="16" height="14" rx="3" />
    <path d="M8 5v14m8-14v14M4 12h4m8 0h4" />
    <path d="m10.5 9 4 3-4 3Z" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const FlameIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12.4 2.8c.3 4.1 3.9 5 5.9 8.1 2.6 4 .3 9.8-6 10.3-4.4.3-7.5-2.3-7.5-6.1 0-3.2 1.8-5.2 4-7.3-.1 2.4.6 3.5 1.8 4.2 1.9-2.1 2.3-4.8 1.8-9.2Zm-.2 10.7c-1.7 2-2.9 3.2-2.9 4.6 0 1.4 1.2 2.4 2.8 2.3 1.8-.1 3.1-1.5 2.7-3.1-.3-1.1-1.6-2.2-2.6-3.8Z" fillRule="evenodd" fill="currentColor" stroke="none" />
  </SvgBase>
);

export const CocktailIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 5h15L12 14Zm7.5 9v6m-4 0h8M8 9h8" />
  </SvgBase>
);

export const RabbitIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M6.5 11V5.5c0-2.9 4-2.9 4 0V9h3V5.5c0-2.9 4-2.9 4 0V11a5 5 0 0 1 2.5 4.4c0 3.2-3.5 5.1-8 5.1s-8-1.9-8-5.1A5 5 0 0 1 6.5 11Z" />
    <circle cx="9" cy="14.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="14.5" r="1" fill="currentColor" stroke="none" />
    <path d="M11.5 17h1" />
  </SvgBase>
);

export const EyesIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <ellipse cx="7.7" cy="12" rx="4.1" ry="6.4" />
    <ellipse cx="17" cy="12" rx="3.7" ry="6.4" />
    <g className="people-eyes-pupils">
      <circle cx="8.8" cy="12" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="18" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </g>
  </SvgBase>
);
