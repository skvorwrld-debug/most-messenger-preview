import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarIcon, CheckIcon, FolderIcon, SparkIcon } from './Icons';
import { IOS_POPOVER_SPRING } from './MotionPrimitives';

export interface WeddingAutopilotCardProps {
  completedSteps: number | null;
  onStart: () => void;
  onNavigateToCalendar: () => void;
  onResetDemo?: () => void;
}

const MailIcon = () => (
  <svg width="11" height="11" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" aria-hidden="true">
    <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
    <path d="m2 4.5 6 4 6-4" />
  </svg>
);

const STEPS = [
  { id: 'disk', pending: 'Создать папку «Свадьба»', done: 'Папка «Свадьба» создана', service: 'Диск', ServiceIcon: FolderIcon },
  { id: 'mail', pending: 'Прикрепить смету из Почты', done: 'Смета прикреплена', service: 'Почта', ServiceIcon: MailIcon },
  { id: 'calendar', pending: 'Добавить задачу в Календарь', done: 'Задача в Календаре', service: 'Календарь', ServiceIcon: CalendarIcon },
] as const;

const playStepChime = (stepIndex: number) => {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const freqs = [523.25, 659.25, 783.99];
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqs[stepIndex] || 523.25, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => { void ctx.close(); };
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {}
};

const triggerHaptic = (ms = 12) => {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(ms);
    }
  } catch {}
};

export function useWeddingAutopilot(onComplete: (day: string) => void) {
  const [day, setDay] = useState<string | null>(null);
  const [completedSteps, setCompletedSteps] = useState<number | null>(null);

  useEffect(() => {
    if (day === null) return;
    const timers = STEPS.map((_, index) => window.setTimeout(() => {
      const count = index + 1;
      setCompletedSteps(count);
      playStepChime(index);
      triggerHaptic(count === STEPS.length ? 22 : 10);
      if (count === STEPS.length) onComplete(day);
    }, (index + 1) * 1000));
    return () => timers.forEach(window.clearTimeout);
  }, [day, onComplete]);

  return {
    completedSteps,
    start(selectedDay: string) {
      if (completedSteps !== null) return;
      setCompletedSteps(0);
      setDay(selectedDay);
    },
    reset() {
      setDay(null);
      setCompletedSteps(null);
    },
  };
}

export const WeddingAutopilotCard: React.FC<WeddingAutopilotCardProps> = ({
  completedSteps,
  onStart,
  onNavigateToCalendar,
  onResetDemo,
}) => {
  const reduceMotion = useReducedMotion();
  const started = completedSteps !== null;
  const doneCount = completedSteps ?? 0;
  const allDone = doneCount === STEPS.length;
  const running = started && !allDone;
  const progressPct = (doneCount / STEPS.length) * 100;

  return (
    <motion.section
      aria-label="Экосистемный автопилот"
      layout={reduceMotion ? false : 'position'}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={IOS_POPOVER_SPRING}
      className="autopilot-demo-card"
    >
      <div className="autopilot-card-head">
        <div className="autopilot-card-sender">
          <SparkIcon size={14} />
          <span>Агент Мост · Яндекс 360</span>
        </div>
        {onResetDemo && (
          <button
            type="button"
            className="autopilot-replay-btn"
            title="Сбросить автопилот"
            aria-label="Сбросить автопилот"
            disabled={!started}
            onClick={onResetDemo}
          >
            ↻
          </button>
        )}
      </div>
      <p className="autopilot-lead-text">
        Соберу всё по свадьбе: создам папку на Диске, прикреплю смету из Почты и поставлю задачу в Календарь
      </p>
      <ul className="autopilot-steps-list" aria-label="Шаги автопилота">
        {STEPS.map((step, index) => {
          const done = index < doneCount;
          const active = running && index === doneCount;
          const clickable = step.id === 'calendar' && allDone;
          const Row = clickable ? 'button' : 'span';
          const ServiceIcon = step.ServiceIcon;

          return (
            <li key={step.id}>
              <Row
                className="autopilot-step-row"
                type={clickable ? 'button' : undefined}
                onClick={clickable ? onNavigateToCalendar : undefined}
              >
                <span className="autopilot-step-icon" aria-hidden="true">
                  {done ? <CheckIcon size={14} /> : <span className={active ? 'autopilot-spinner' : 'autopilot-dot'} />}
                </span>
                <span className="autopilot-step-label" aria-live="polite">
                  <span key={done ? 'done' : 'pending'} className={done ? 'autopilot-step-done' : undefined}>
                    {done ? step.done : step.pending}
                  </span>
                </span>
                <span className="autopilot-step-service">
                  <ServiceIcon size={11} />
                  {step.service}
                </span>
              </Row>
            </li>
          );
        })}
      </ul>
      {running && (
        <div
          className="autopilot-progress-track"
          role="progressbar"
          aria-label="Выполнение автопилота"
          aria-valuenow={doneCount}
          aria-valuemax={STEPS.length}
        >
          <div className="autopilot-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      )}
      <button
        type="button"
        disabled={running}
        onClick={allDone ? onNavigateToCalendar : onStart}
        className={`autopilot-cta-bar${allDone ? ' is-done' : ''}`}
      >
        {allDone ? 'Открыть в Календаре' : running ? 'Выполняю шаги…' : 'Запустить автопилот'}
      </button>
    </motion.section>
  );
};
