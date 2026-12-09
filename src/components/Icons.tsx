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
  strokeWidth = 1.75,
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
  watermark: string;
  accent?: 'emerald' | 'indigo';
  'aria-label': string;
}

export const TactileActionButton: React.FC<TactileActionButtonProps> = ({
  icon: Icon,
  watermark,
  accent = 'emerald',
  className = '',
  ...buttonProps
}) => (
  <button
    {...buttonProps}
    type="button"
    className={`tactile-action-btn tactile-action-btn--${accent} ${className}`.trim()}
  >
    <span className="tactile-action-watermark" aria-hidden="true">{watermark}</span>
    <Icon size={24} strokeWidth={2.4} />
  </button>
);

/* --- Navigation & Header Icons --- */

export const PlusIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 5v14M5 12h14" />
  </SvgBase>
);

export const SearchIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="11" cy="11" r="6.75" />
    <path d="m16.2 16.2 3.8 3.8" />
  </SvgBase>
);

export const CloseIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M18 6 6 18M6 6l12 12" />
  </SvgBase>
);

export const ChevronDownIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m6 9 6 6 6-6" />
  </SvgBase>
);

export const ChevronLeftIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m15 18-6-6 6-6" />
  </SvgBase>
);

export const ChevronRightIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m9 18 6-6-6-6" />
  </SvgBase>
);

export const MenuIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </SvgBase>
);

export const MoreHorizontalIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="5.5" cy="12" r="1.15" fill="currentColor" />
    <circle cx="12" cy="12" r="1.15" fill="currentColor" />
    <circle cx="18.5" cy="12" r="1.15" fill="currentColor" />
  </SvgBase>
);

export const CheckIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M20 6.5 9.5 17 4.5 12" />
  </SvgBase>
);

export const ReadDoubleCheckIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m2.5 12.5 4.2 4.2L15.5 8" />
    <path d="m10.5 14.5 2.2 2.2 8.8-8.7" />
  </SvgBase>
);

export const AtSignIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="12" r="3.5" />
    <path d="M15.5 12v1.5a2.25 2.25 0 0 0 4.5 0V12a8 8 0 1 0-3.2 6.4" />
  </SvgBase>
);

/* --- Bottom Tab Bar Icons (22px) --- */

export const TabFeedIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M19.5 12.6 12 20l-7.5-7.4A5 5 0 0 1 12 6.1a5 5 0 0 1 7.5 6.5Z" />
  </SvgBase>
);

export const TabChatsIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M7.8 18.4 3.5 20l1.4-4.2A8 8 0 1 1 7.8 18.4Z" />
    <path d="M8.5 11h7M8.5 14.2h4.5" />
  </SvgBase>
);

/* --- Chat, Card & Context Action Icons --- */

export const SendIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m20.5 3.5-9.2 9.2" />
    <path d="m20.5 3.5-6 17-3.2-7.8-7.8-3.2 17-6Z" />
  </SvgBase>
);

export const VideoIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="2.75" y="6.25" width="12.75" height="11.5" rx="3" />
    <path d="m15.5 10.2 4.6-2.5a.8.8 0 0 1 1.15.72v7.16a.8.8 0 0 1-1.15.72l-4.6-2.5" />
  </SvgBase>
);

export const VideoOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10.5 6.25h2a3 3 0 0 1 3 3v1.5m0 4.25a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3v-5.75a3 3 0 0 1 2.2-2.9" />
    <path d="m15.5 10.2 4.6-2.5a.8.8 0 0 1 1.15.72v7.16" />
    <path d="m3 3 18 18" />
  </SvgBase>
);

export const ChatBubbleIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 12.2C4 8.2 7.6 5 12 5s8 3.2 8 7.2-3.6 7.3-8 7.3c-1.15 0-2.25-.22-3.22-.62L4.5 20l1.15-3.45A6.8 6.8 0 0 1 4 12.2Z" />
  </SvgBase>
);

export const BellIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M18 9.5a6 6 0 1 0-12 0c0 5-2.2 6.5-2.2 6.5h16.4S18 14.5 18 9.5Z" />
    <path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
  </SvgBase>
);

export const BellOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M8.7 4.5A6 6 0 0 1 18 9.5c0 1.9.35 3.35.8 4.4M16 16H3.8S6 14.5 6 9.5c0-.65.1-1.28.3-1.86" />
    <path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
    <path d="m3.5 3.5 17 17" />
  </SvgBase>
);

export const PinIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m15 4.5 4.5 4.5-3.8 3.8.5 3.7-7.7-7.7 3.7.5 2.8-4.8Z" />
    <path d="M9.5 14.5 4.5 19.5" />
  </SvgBase>
);

export const CalendarIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3.25v3.25M16 3.25v3.25M3.5 9.75h17" />
  </SvgBase>
);

export const LinkIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M10 14a4.2 4.2 0 0 0 6 0l2.8-2.8a4.24 4.24 0 0 0-6-6L11.5 6.5" />
    <path d="M14 10a4.2 4.2 0 0 0-6 0l-2.8 2.8a4.24 4.24 0 0 0 6 6l1.3-1.3" />
  </SvgBase>
);

export const PaperclipIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m20.4 11.1-8.5 8.5a5.5 5.5 0 0 1-7.78-7.78l8.84-8.84a3.65 3.65 0 0 1 5.16 5.16l-8.85 8.84a1.82 1.82 0 0 1-2.58-2.57l8.13-8.13" />
  </SvgBase>
);

export const ImageIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
    <circle cx="9" cy="9.5" r="1.5" />
    <path d="m20.5 15.2-4.4-4.2a1.4 1.4 0 0 0-1.95.03L6.5 19.5" />
  </SvgBase>
);

export const NoteIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M6 3.75h8.25L18.75 8.25v11.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5.25A1.5 1.5 0 0 1 6 3.75Z" />
    <path d="M14 3.75v4.5h4.5M8.5 12.5h7M8.5 16h4.5" />
  </SvgBase>
);

export const SparkIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 3.5 13.85 8.65 19 10.5l-5.15 1.85L12 17.5l-1.85-5.15L5 10.5l5.15-1.85L12 3.5Z" />
    <path d="M18.5 15.5v3.5M16.75 17.25h3.5" />
  </SvgBase>
);

export const FolderIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M3.5 7A2.25 2.25 0 0 1 5.75 4.75h3.9l2 2.25h6.6A2.25 2.25 0 0 1 20.5 9.25v8.5A2.25 2.25 0 0 1 18.25 20H5.75A2.25 2.25 0 0 1 3.5 17.75V7Z" />
  </SvgBase>
);

export const FolderPlusIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M3.5 7A2.25 2.25 0 0 1 5.75 4.75h3.9l2 2.25h6.6A2.25 2.25 0 0 1 20.5 9.25v8.5A2.25 2.25 0 0 1 18.25 20H5.75A2.25 2.25 0 0 1 3.5 17.75V7Z" />
    <path d="M12 11v5M9.5 13.5h5" />
  </SvgBase>
);

export const PencilIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M16.25 4.25a2.12 2.12 0 0 1 3 3L8 18.5l-4 1 1-4L16.25 4.25Z" />
  </SvgBase>
);

export const ReplyIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M9 14 4 9l5-5" />
    <path d="M20 19v-3a7 7 0 0 0-7-7H4" />
  </SvgBase>
);

export const CopyIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
    <path d="M5.5 15.5h-1A1.75 1.75 0 0 1 2.75 13.75v-9A1.75 1.75 0 0 1 4.5 3h9a1.75 1.75 0 0 1 1.75 1.75v1" />
  </SvgBase>
);

export const StarIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="m12 3.5 2.55 5.18 5.7.83-4.12 4.02.97 5.68L12 16.52l-5.1 2.69.97-5.68-4.12-4.02 5.7-.83L12 3.5Z" />
  </SvgBase>
);

export const TrashIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4.5 6.5h15M9.5 6.5V4.75A1.25 1.25 0 0 1 10.75 3.5h2.5a1.25 1.25 0 0 1 1.25 1.25V6.5" />
    <path d="M6.5 6.5 7.3 18.8a2 2 0 0 0 2 1.85h5.4a2 2 0 0 0 2-1.85L17.5 6.5" />
    <path d="M10 11v5M14 11v5" />
  </SvgBase>
);

export const ExpandIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M15 4h5v5M20 4l-6 6M9 20H4v-5M4 20l6-6" />
  </SvgBase>
);

export const UnreadDotIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="12" r="5" />
  </SvgBase>
);

/* --- Mode & Profile Settings Icons --- */

export const UserIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="12" cy="8" r="3.75" />
    <path d="M5 19.75a7 7 0 0 1 14 0" />
  </SvgBase>
);

export const UsersIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <circle cx="9.5" cy="8" r="3.25" />
    <path d="M3.5 19.5a6 6 0 0 1 12 0" />
    <path d="M15.8 5.2a3 3 0 0 1 0 5.6M17.5 14.2a5.2 5.2 0 0 1 3 5.3" />
  </SvgBase>
);

export const BriefcaseIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3" y="6.75" width="18" height="13" rx="2.75" />
    <path d="M8.75 6.75V5A1.75 1.75 0 0 1 10.5 3.25h3A1.75 1.75 0 0 1 15.25 5v1.75" />
    <path d="M3 12.25h18" />
  </SvgBase>
);

export const ShareIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M12 15V4M8 8l4-4 4 4" />
    <path d="M5 13.5v4.25A2.25 2.25 0 0 0 7.25 20h9.5A2.25 2.25 0 0 0 19 17.75V13.5" />
  </SvgBase>
);

export const ThemeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M20.2 14.6A8.25 8.25 0 1 1 9.4 3.8a6.5 6.5 0 0 0 10.8 10.8Z" />
  </SvgBase>
);

export const LockIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.75" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    <path d="M12 14.5v2.25" />
  </SvgBase>
);

export const IdBadgeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="3" y="5.25" width="18" height="13.5" rx="2.75" />
    <circle cx="8.75" cy="11" r="2" />
    <path d="M6.25 16a2.8 2.8 0 0 1 5 0M13.75 10h4M13.75 13.5h3" />
  </SvgBase>
);

export const SlidersIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 7h9M17 7h3M14 5v4M4 17h3M11 17h9M10 15v4" />
  </SvgBase>
);

export const FilterSlidersIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 7h2.5m5 0H20M4 17h8.5m5 0H20" />
    <circle cx="9" cy="7" r="2.5" />
    <circle cx="15" cy="17" r="2.5" />
  </SvgBase>
);

/* --- Telemost Call Controls Icons --- */

export const MinimizeIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M4 14h6v6M10 14l-6 6M20 10h-6V4M14 10l6-6" />
  </SvgBase>
);

export const FlipCameraIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M20 11A8 8 0 0 0 6.3 6.3L4 8.5M4 4.5v4h4" />
    <path d="M4 13a8 8 0 0 0 13.7 4.7L20 15.5M20 19.5v-4h-4" />
  </SvgBase>
);

export const MicIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <rect x="9" y="3.25" width="6" height="10.5" rx="3" />
    <path d="M5.75 11a6.25 6.25 0 0 0 12.5 0M12 17.25v3.5M9 20.75h6" />
  </SvgBase>
);

export const MicOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M9 9v1.75a3 3 0 0 0 5.1 2.15M15 9.5V6.25a3 3 0 0 0-5.4-1.8" />
    <path d="M5.75 11a6.25 6.25 0 0 0 10.6 4.5M12 17.25v3.5M9 20.75h6M3.5 3.5l17 17" />
  </SvgBase>
);

export const SpeakerIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M11 5.5 6.5 9H3.75v6H6.5L11 18.5v-13Z" />
    <path d="M15.2 8.8a4.5 4.5 0 0 1 0 6.4M18 6.2a8 8 0 0 1 0 11.6" />
  </SvgBase>
);

export const SpeakerOffIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M11 5.5 6.5 9H3.75v6H6.5L11 18.5v-13Z" />
    <path d="m16 9.5 4.5 5M20.5 9.5l-4.5 5" />
  </SvgBase>
);

export const PhoneHangupIcon: React.FC<IconProps> = (props) => (
  <SvgBase {...props}>
    <path d="M3.2 15.2c4.8-3.8 12.8-3.8 17.6 0a1.4 1.4 0 0 1 .2 2l-1.9 2a1.5 1.5 0 0 1-1.9.15l-2.3-1.6a1.4 1.4 0 0 1-.6-1.15v-1.5a11.5 11.5 0 0 0-4.6 0v1.5a1.4 1.4 0 0 1-.6 1.15l-2.3 1.6a1.5 1.5 0 0 1-1.9-.15l-1.9-2a1.4 1.4 0 0 1 .2-2Z" />
  </SvgBase>
);
