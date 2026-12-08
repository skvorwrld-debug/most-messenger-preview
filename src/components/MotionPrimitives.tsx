import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  AnimatePresence,
  PanInfo,
  Transition,
  motion,
  useDragControls,
} from 'framer-motion';
import { ChevronDownIcon } from './Icons';

/* =========================================================
   iOS SPRING PHYSICS PRESETS
   ========================================================= */

/** Screen & card-to-fullscreen zoom spring (Requirement 1: stiffness 350, damping 30) */
export const IOS_SPRING: Transition = {
  type: 'spring',
  stiffness: 350,
  damping: 30,
  mass: 0.9,
};

/** Crisp bottom sheet slide-up spring */
export const IOS_SHEET_SPRING: Transition = {
  type: 'spring',
  stiffness: 370,
  damping: 34,
  mass: 0.88,
};

/** Snappy popover, context menu & pill spring */
export const IOS_POPOVER_SPRING: Transition = {
  type: 'spring',
  stiffness: 440,
  damping: 30,
  mass: 0.72,
};

/** Liquid layoutId indicator spring (no harsh jumps) */
export const IOS_LAYOUT_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

/* =========================================================
   PHONE SCREEN PORTAL CONTEXT (keeps sheets & menus inside iPhone)
   ========================================================= */

const PhonePortalContext = createContext<HTMLElement | null>(null);

export const PhonePortalProvider = PhonePortalContext.Provider;
export const usePhonePortal = () => useContext(PhonePortalContext);

/* =========================================================
   SHEET STACK CONTEXT (scales background screen to 0.96)
   ========================================================= */

interface SheetStackContextValue {
  openCount: number;
  hasOpenSheet: boolean;
  registerOpen: () => () => void;
}

const SheetStackContext = createContext<SheetStackContextValue>({
  openCount: 0,
  hasOpenSheet: false,
  registerOpen: () => () => {},
});

export const SheetStackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [openCount, setOpenCount] = useState(0);

  const registerOpen = useCallback(() => {
    setOpenCount((c) => c + 1);
    return () => {
      setOpenCount((c) => Math.max(0, c - 1));
    };
  }, []);

  const value = useMemo(
    () => ({
      openCount,
      hasOpenSheet: openCount > 0,
      registerOpen,
    }),
    [openCount, registerOpen]
  );

  return <SheetStackContext.Provider value={value}>{children}</SheetStackContext.Provider>;
};

export const useSheetStack = () => useContext(SheetStackContext);

/* =========================================================
   iOS BOTTOM SHEET (slides bottom -> top, blur + 0.96 bg scale)
   ========================================================= */

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
  maxWidth?: number;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  open,
  onClose,
  children,
  ariaLabel,
  maxWidth = 440,
}) => {
  const { registerOpen } = useSheetStack();
  const phonePortal = usePhonePortal();
  const dragControls = useDragControls();

  // Register immediately while `open` is true so background scales 1 <-> 0.96 in sync
  useEffect(() => {
    if (!open) return;
    return registerOpen();
  }, [open, registerOpen]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 88 || info.velocity.y > 420) {
      onClose();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="ios-sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            className="ios-bottom-sheet"
            style={{ maxWidth }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '104%' }}
            transition={IOS_SHEET_SPRING}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.72 }}
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="ios-sheet-grabber-zone"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="ios-sheet-grabber-pill" />
            </div>
            <div className="ios-sheet-body">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    phonePortal ?? document.body
  );
};

/* =========================================================
   LONG PRESS + CONTEXT MENU & REACTION PILL
   ========================================================= */

export interface ContextPoint {
  x: number;
  y: number;
}

export function useLongPress(
  onOpen: (point: ContextPoint) => void,
  delay = 390
) {
  const timerRef = useRef<number | null>(null);
  const startPos = useRef<{ x: number; y: number } | null>(null);
  const triggeredRef = useRef(false);
  const [pressing, setPressing] = useState(false);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    startPos.current = null;
    setPressing(false);
  }, []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      triggeredRef.current = false;
      const x = e.clientX;
      const y = e.clientY;
      startPos.current = { x, y };
      setPressing(true);

      timerRef.current = window.setTimeout(() => {
        triggeredRef.current = true;
        setPressing(false);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate(12);
          } catch {
            /* ignore */
          }
        }
        onOpen({ x, y });
      }, delay);
    },
    [delay, onOpen]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!startPos.current) return;
      const dx = Math.abs(e.clientX - startPos.current.x);
      const dy = Math.abs(e.clientY - startPos.current.y);
      if (dx > 9 || dy > 9) {
        clear();
      }
    },
    [clear]
  );

  const onPointerUp = useCallback(() => {
    clear();
  }, [clear]);

  const onContextMenu = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.preventDefault();
      e.stopPropagation();
      clear();
      triggeredRef.current = true;
      onOpen({ x: e.clientX, y: e.clientY });
      window.setTimeout(() => {
        triggeredRef.current = false;
      }, 60);
    },
    [clear, onOpen]
  );

  const onClickCapture = useCallback((e: React.MouseEvent<HTMLElement>) => {
    if (triggeredRef.current) {
      e.preventDefault();
      e.stopPropagation();
      triggeredRef.current = false;
    }
  }, []);

  useEffect(() => clear, [clear]);

  return {
    pressing,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave: onPointerUp,
      onContextMenu,
      onClickCapture,
    },
  };
}

export interface ContextMenuAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  hint?: string;
  danger?: boolean;
  onSelect: () => void;
}

interface ContextMenuPopoverProps {
  open: boolean;
  anchor: ContextPoint | null;
  title?: string;
  reactions?: string[];
  activeReaction?: string;
  onSelectReaction?: (emoji: string) => void;
  actions: ContextMenuAction[];
  onClose: () => void;
}

export const ContextMenuPopover: React.FC<ContextMenuPopoverProps> = ({
  open,
  anchor,
  title,
  reactions,
  activeReaction,
  onSelectReaction,
  actions,
  onClose,
}) => {
  const phonePortal = usePhonePortal();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const containerRect = phonePortal?.getBoundingClientRect() ?? null;
  const vw = phonePortal
    ? phonePortal.clientWidth || 400
    : typeof window !== 'undefined'
    ? window.innerWidth
    : 390;
  const vh = phonePortal
    ? phonePortal.clientHeight || 852
    : typeof window !== 'undefined'
    ? window.innerHeight
    : 844;

  const menuW = 246;
  const estH = (reactions?.length ? 58 : 0) + (title ? 34 : 0) + actions.length * 46 + 16;

  const rawX = anchor
    ? containerRect
      ? anchor.x - containerRect.left
      : anchor.x
    : vw / 2;
  const rawY = anchor
    ? containerRect
      ? anchor.y - containerRect.top
      : anchor.y
    : vh / 2;

  const safeTop = phonePortal ? 56 : 16;
  const safeBottom = phonePortal ? 30 : 16;

  const left = Math.max(12, Math.min(rawX - menuW / 2, vw - menuW - 12));
  const openUpward = rawY + estH > vh - safeBottom && rawY > estH + safeTop;
  const top = openUpward
    ? Math.max(safeTop, rawY - estH - 8)
    : Math.max(safeTop, Math.min(rawY + 8, vh - estH - safeBottom));

  const originX = Math.round(Math.max(16, Math.min(rawX - left, menuW - 16)));
  const originY = openUpward ? '100%' : '0%';

  return createPortal(
    <AnimatePresence>
      {open && anchor && (
        <motion.div
          className="ios-context-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          onContextMenu={(e) => {
            e.preventDefault();
            onClose();
          }}
        >
          <div
            className="ios-context-stack"
            style={{ left, top, width: menuW }}
            onClick={(e) => e.stopPropagation()}
          >
            {reactions && reactions.length > 0 && onSelectReaction && (
              <motion.div
                className="ios-reaction-pill-bar"
                initial={{ opacity: 0, scale: 0.72, y: openUpward ? 10 : -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.78, y: 4 }}
                transition={IOS_POPOVER_SPRING}
              >
                {reactions.map((emoji, idx) => {
                  const isCurrent = activeReaction === emoji;
                  return (
                    <motion.button
                      key={emoji}
                      type="button"
                      className={`ios-reaction-btn ${isCurrent ? 'active' : ''}`}
                      initial={{ opacity: 0, scale: 0.4, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 480,
                        damping: 24,
                        delay: idx * 0.025,
                      }}
                      whileTap={{ scale: 0.85 }}
                      whileHover={{ scale: 1.2 }}
                      onClick={() => {
                        onSelectReaction(emoji);
                        onClose();
                      }}
                    >
                      {emoji}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}

            <motion.div
              className="ios-context-menu"
              style={{ transformOrigin: `${originX}px ${originY}` }}
              initial={{ opacity: 0, scale: 0.82, y: openUpward ? 8 : -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.86, y: openUpward ? 6 : -6 }}
              transition={IOS_POPOVER_SPRING}
            >
              {title && <div className="ios-context-title">{title}</div>}
              {actions.map((act) => (
                <motion.button
                  key={act.id}
                  type="button"
                  className={`ios-context-item ${act.danger ? 'danger' : ''}`}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    act.onSelect();
                    onClose();
                  }}
                >
                  <span className="ios-context-item-label">
                    {act.label}
                    {act.hint && <small>{act.hint}</small>}
                  </span>
                  {act.icon && <span className="ios-context-item-icon">{act.icon}</span>}
                </motion.button>
              ))}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    phonePortal ?? document.body
  );
};

/* =========================================================
   GLOBAL MODE HEADER TRIGGER («Личное ▾»)
   Single entry point in the top bar across screens
   ========================================================= */

interface ModeHeaderTriggerProps {
  label: string;
  open?: boolean;
  showDot?: boolean;
  onClick: () => void;
}

export const ModeHeaderTrigger: React.FC<ModeHeaderTriggerProps> = ({
  label,
  open = false,
  showDot = true,
  onClick,
}) => {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      className={`mode-trigger ${open ? 'open' : ''}`}
      onClick={onClick}
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label={`Текущий режим: ${label}. Выбрать режим`}
    >
      {showDot && <span className="mode-active-dot" aria-hidden="true" />}
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={label}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
        >
          {label}
        </motion.span>
      </AnimatePresence>
      <motion.span
        className="mode-trigger-chevron"
        animate={{ rotate: open ? 180 : 0 }}
        transition={IOS_POPOVER_SPRING}
      >
        <ChevronDownIcon size={16} />
      </motion.span>
    </motion.button>
  );
};

/** Helper to compute zoom origin relative to an ancestor container or viewport */
export function computeZoomOrigin(
  e?: React.MouseEvent | React.PointerEvent | { clientX: number; clientY: number } | null,
  container?: HTMLElement | null
): { x: string; y: string } {
  if (!e || typeof window === 'undefined') {
    return { x: '50%', y: '50%' };
  }
  if (container) {
    const rect = container.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const rx = Math.round(((e.clientX - rect.left) / rect.width) * 100);
      const ry = Math.round(((e.clientY - rect.top) / rect.height) * 100);
      return {
        x: `${Math.max(10, Math.min(90, rx))}%`,
        y: `${Math.max(10, Math.min(90, ry))}%`,
      };
    }
  }
  const rx = Math.round((e.clientX / window.innerWidth) * 100);
  const ry = Math.round((e.clientY / window.innerHeight) * 100);
  return {
    x: `${Math.max(10, Math.min(90, rx))}%`,
    y: `${Math.max(10, Math.min(90, ry))}%`,
  };
}
