import { useEffect, useId, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { CheckIcon, CloseIcon } from './Icons';

const DEPTH_SCALE = 0.05;
const DEPTH_OFFSET = 12;
const ROTATE_PER_PX = 0.07;
const MAX_SHEAR = 7;
const FLICK_VELOCITY = 600;
const SWIPE_DISTANCE = 86;
const VISIBLE_CARDS = 3;
const STACK_SPRING = { type: 'spring', stiffness: 340, damping: 27 } as const;
const WOBBLE_SPRING = { stiffness: 285, damping: 13 };

type Direction = -1 | 1;

export interface SwipePoll {
  id: string;
  community: string;
  topic: string;
  photo: string;
  question: string;
  description: string;
  votesFor: number;
  votesTotal: number;
}

interface SwipeDeckProps {
  title: string;
  cards: readonly SwipePoll[];
  storageKey?: string;
}

interface Flight {
  direction: Direction;
  velocity: number;
}

interface DeckCardProps {
  card: SwipePoll;
  depth: number;
  interactive: boolean;
  outgoing?: Flight;
  returning?: Direction;
  reduced: boolean;
  onLift: () => void;
  onSwipe: (direction: Direction, velocity: number) => void;
  onExit: () => void;
}

function readHistory(storageKey: string | undefined, length: number): Direction[] {
  if (!storageKey) return [];
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(stored) && stored.every((direction) => direction === -1 || direction === 1)) {
      return stored.slice(0, length);
    }
  } catch {
    // Storage can be unavailable in private or embedded browsers.
  }
  return [];
}

function DeckCard({ card, depth, interactive, outgoing, returning, reduced, onLift, onSwipe, onExit }: DeckCardProps) {
  const grab = useRef(1);
  const offsetX = useMotionValue(0);
  const lift = useSpring(0, STACK_SPRING);
  const rotation = useSpring(0, WOBBLE_SPRING);
  const shear = useSpring(0, WOBBLE_SPRING);
  const skipStamp = useTransform(offsetX, [-SWIPE_DISTANCE, -18], [1, 0]);
  const voteStamp = useTransform(offsetX, [18, SWIPE_DISTANCE], [0, 1]);

  const reset = () => {
    void animate(offsetX, 0, reduced ? { duration: 0 } : STACK_SPRING);
    lift.set(0);
    rotation.set(0);
    shear.set(0);
  };

  const handlePanStart = (event: PointerEvent, { offset }: PanInfo) => {
    offsetX.stop();
    const bounds = (event.target as Element).closest('.swipe-deck-card')?.getBoundingClientRect();
    grab.current = bounds && event.clientY - offset.y > bounds.top + bounds.height / 2 ? -1 : 1;
    onLift();
  };

  const handlePan = (_: PointerEvent, { offset, velocity }: PanInfo) => {
    offsetX.set(offset.x);
    if (reduced) return;
    const verticalResistance = 42 / (42 + Math.abs(offset.y));
    lift.set(offset.y * verticalResistance - Math.min(Math.abs(offset.x) * 0.11, 18));
    rotation.set(Math.max(-24, Math.min(24, offset.x * ROTATE_PER_PX * grab.current)));
    shear.set(Math.max(-MAX_SHEAR, Math.min(MAX_SHEAR, velocity.x / 130)));
  };

  const handlePanEnd = (event: PointerEvent, { offset, velocity }: PanInfo) => {
    const travelled = Math.abs(offset.x) >= SWIPE_DISTANCE && Math.abs(offset.x) > Math.abs(offset.y);
    const flicked = Math.abs(velocity.x) >= FLICK_VELOCITY && Math.abs(velocity.x) > Math.abs(velocity.y);
    if (event.type !== 'pointercancel' && (travelled || flicked)) {
      const direction = (travelled ? offset.x : velocity.x) > 0 ? 1 : -1;
      onSwipe(direction, velocity.x);
      return;
    }
    reset();
  };

  return (
    <motion.div
      className="swipe-deck-layer"
      aria-hidden={depth !== 0 || Boolean(outgoing)}
      style={{ zIndex: VISIBLE_CARDS - depth, pointerEvents: interactive ? 'auto' : 'none' }}
      initial={returning && !reduced ? { x: `${returning * 140}%`, rotate: returning * 18 } : false}
      animate={{
        x: outgoing && !reduced ? `${outgoing.direction * 150}%` : '0%',
        y: outgoing && !reduced ? -16 : Math.max(0, depth) * DEPTH_OFFSET,
        rotate: outgoing && !reduced ? outgoing.direction * 18 : 0,
        scale: 1 - Math.max(0, depth) * DEPTH_SCALE,
        opacity: outgoing ? 0 : 1,
      }}
      transition={reduced ? { duration: 0 } : outgoing ? {
        type: 'spring',
        bounce: 0,
        duration: 0.34 - Math.min(Math.abs(outgoing.velocity), 1600) / 16000,
      } : STACK_SPRING}
      onAnimationComplete={outgoing ? onExit : undefined}
    >
      <motion.article
        className={`swipe-deck-card${interactive ? ' is-active' : ''}`}
        style={{ x: reduced ? 0 : offsetX, y: lift, rotate: rotation, skewX: shear }}
        onPanStart={interactive ? handlePanStart : undefined}
        onPan={interactive ? handlePan : undefined}
        onPanEnd={interactive ? handlePanEnd : undefined}
      >
        <div className="swipe-deck-photo">
          <img src={card.photo} alt="" draggable={false} />
          <span className="swipe-deck-community">{card.community} · {card.topic}</span>
          <motion.span className="swipe-deck-stamp skip" style={{ opacity: skipStamp }} aria-hidden="true">
            <CloseIcon size={16} /> Пропустить
          </motion.span>
          <motion.span className="swipe-deck-stamp vote" style={{ opacity: voteStamp }} aria-hidden="true">
            <CheckIcon size={16} /> За
          </motion.span>
        </div>
        <div className="swipe-deck-copy">
          <h3>{card.question}</h3>
          <p>{card.description}</p>
        </div>
      </motion.article>
    </motion.div>
  );
}

export function SwipeDeck({ title, cards, storageKey }: SwipeDeckProps) {
  const titleId = useId();
  const reduced = Boolean(useReducedMotion());
  const [history, setHistory] = useState(() => readHistory(storageKey, cards.length));
  const [flight, setFlight] = useState<Flight | null>(null);
  const [returning, setReturning] = useState<Direction>();
  const audio = useRef<AudioContext | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const next = history.length;
  const lastDirection = history[next - 1];
  const lastCard = cards[next - 1];
  const finished = next >= cards.length;

  useEffect(() => {
    if (!storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(history));
    } catch {
      // Voting still works in memory if storage is unavailable.
    }
  }, [history, storageKey]);

  useEffect(() => () => {
    const context = audio.current;
    audio.current = null;
    if (context) void context.close().catch(() => undefined);
  }, []);

  const playSound = (lift: boolean) => {
    try {
      const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Audio) return;
      const context = audio.current ?? (audio.current = new Audio());
      if (context.state === 'suspended') void context.resume().catch(() => undefined);

      const now = context.currentTime;
      const length = lift ? 0.13 : 0.23;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
      const noise = buffer.getChannelData(0);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;

      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(lift ? 400 : 1550, now);
      filter.frequency.exponentialRampToValueAtTime(lift ? 950 : 320, now + length);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(lift ? 0.055 : 0.12, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + length);
      source.connect(filter).connect(gain).connect(context.destination);
      source.start(now);
    } catch {
      // Audio support and autoplay policies vary by browser.
    }
  };

  const swipe = (direction: Direction, velocity = 0) => {
    if (flight || finished) return;
    playSound(false);
    setReturning(undefined);
    setFlight({ direction, velocity });
    setHistory([...history, direction]);
  };

  const undo = () => {
    if (flight || lastDirection === undefined) return;
    playSound(true);
    stage.current?.focus({ preventScroll: true });
    setReturning(lastDirection);
    setHistory(history.slice(0, -1));
  };

  if (cards.length === 0) return null;

  const firstLayer = flight ? next - 1 : next;
  const percent = lastCard && lastDirection === 1
    ? Math.round(100 * (lastCard.votesFor + 1) / (lastCard.votesTotal + 1))
    : null;

  return (
    <section className="swipe-deck" aria-labelledby={titleId}>
      <div className="swipe-deck-header">
        <h2 id={titleId}>{title}</h2>
        <span className="swipe-deck-progress" aria-live="polite" aria-atomic="true">
          {Math.min(next + 1, cards.length)} из {cards.length}
        </span>
      </div>

      <div
        ref={stage}
        className="swipe-deck-stage"
        role="group"
        aria-label="Карточки опросов. Стрелка влево — пропустить, стрелка вправо — проголосовать"
        aria-keyshortcuts="ArrowLeft ArrowRight"
        tabIndex={finished ? -1 : 0}
        onKeyDown={(event) => {
          if (finished || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            if (!event.repeat) swipe(event.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        {finished && (
          <div className="swipe-deck-empty">
            <span><CheckIcon size={22} /></span>
            <h3>Все опросы просмотрены</h3>
          </div>
        )}
        {cards.slice(firstLayer, next + VISIBLE_CARDS).map((card, index) => {
          const depth = firstLayer + index - next;
          return (
            <DeckCard
              key={card.id}
              card={card}
              depth={depth}
              interactive={depth === 0 && !flight}
              outgoing={depth === -1 ? flight ?? undefined : undefined}
              returning={depth === 0 ? returning : undefined}
              reduced={reduced}
              onLift={() => playSound(true)}
              onSwipe={swipe}
              onExit={() => setFlight(null)}
            />
          );
        })}
      </div>

      <div className="swipe-deck-feedback">
        <div className="swipe-deck-result" role="status" aria-atomic="true">
          {lastCard ? (
            <>
              <span>{lastCard.community} · {lastDirection === 1 ? 'Голос учтён' : 'Пропущено'}</span>
              {percent !== null && <strong>{percent}% за</strong>}
            </>
          ) : <span>Влево — пропустить · Вправо — за</span>}
        </div>
        {lastCard && (
          <button
            type="button"
            className="swipe-deck-undo"
            aria-label="Отменить последнее действие"
            title="Отменить последнее действие"
            aria-disabled={Boolean(flight)}
            onClick={undo}
          >
            ↺
          </button>
        )}
      </div>
    </section>
  );
}
