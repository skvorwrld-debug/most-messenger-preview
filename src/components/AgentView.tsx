import React from 'react';
import { motion } from 'framer-motion';
import { formatPlanDay, RZD_TRIP_PLAN } from '../data/mockData';
import { AgentSection, TrainTrip } from '../types';
import { AgentIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon } from './Icons';
import { IOS_LAYOUT_SPRING } from './MotionPrimitives';

const AGENT_TABS: { id: AgentSection; label: string }[] = [
  { id: 'chat', label: 'Чат' },
  { id: 'plans', label: 'Планы' },
  { id: 'files', label: 'Файлы' },
  { id: 'notes', label: 'Заметки' },
];

interface AgentTabsProps {
  activeSection: AgentSection;
  onSelectSection: (section: AgentSection) => void;
}

export function AgentTabs({ activeSection, onSelectSection }: AgentTabsProps) {
  return (
    <div className="agent-desktop-tabs" role="tablist" aria-label="Разделы Агента Мост">
      {AGENT_TABS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={activeSection === id}
          className={`agent-desktop-tab ${activeSection === id ? 'active' : ''}`}
          onClick={() => onSelectSection(id)}
        >
          {activeSection === id && (
            <motion.span
              layoutId="agent-workspace-tab-pill"
              className="agent-desktop-tab-pill"
              transition={IOS_LAYOUT_SPRING}
            />
          )}
          <span style={{ position: 'relative', zIndex: 1 }}>{label}</span>
        </button>
      ))}
    </div>
  );
}

interface AgentHeaderProps extends AgentTabsProps {
  modeLabel?: string;
  inert?: boolean;
  onBack: () => void;
  children: React.ReactNode;
}

export function AgentHeader({ modeLabel, inert, onBack, children, ...tabs }: AgentHeaderProps) {
  return (
    <header className="detail-header" inert={inert}>
      <div className="detail-header-left">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className="mobile-back-btn mobile-only"
          onClick={onBack}
          aria-label="Назад"
        >
          <ChevronLeftIcon size={20} />
        </motion.button>
        <div className="detail-header-center">
          <AgentIcon size={24} />
          <div className="detail-title-group">
            <span className="detail-title">Агент Мост</span>
            {modeLabel && <span className="detail-subtitle online">Контекст: {modeLabel}</span>}
          </div>
        </div>
      </div>
      <AgentTabs {...tabs} />
      {children}
    </header>
  );
}

interface TripSmartCardProps {
  trip: TrainTrip;
  shared: boolean;
  onOpenTickets: (trigger: HTMLButtonElement) => void;
  onShareTickets: () => void;
  onOpenPlan: () => void;
  onOpenFiles: () => void;
}

export function TripSmartCard({ trip, shared, onOpenTickets, onShareTickets, onOpenPlan, onOpenFiles }: TripSmartCardProps) {
  const date = formatPlanDay(trip.date, { day: 'numeric', month: 'short' }).replace(/\.$/, '');

  return (
    <section className="trip-card" aria-label="Поездка на Сапсане" onPointerDown={(event) => event.stopPropagation()}>
      <header className="trip-card-header">
        <span className="trip-train-badge">{trip.train}</span>
        <h2>{trip.from} → {trip.to}</h2>
        <p>{date} · {trip.departure} – {trip.arrival}</p>
        <p>Вагон {trip.carriage} · Места {trip.passengers.map(({ seat }) => seat).join(', ')}</p>
      </header>

      <ul className="trip-checklist">
        <li>
          <button type="button" className="trip-check-row" onClick={onOpenPlan}>
            <CheckIcon size={16} className="trip-check-icon" />
            <span><strong>Событие в Календаре</strong><small>{date}, {RZD_TRIP_PLAN.timeLabel} · {RZD_TRIP_PLAN.title}</small></span>
            <ChevronRightIcon size={14} className="trip-check-chevron" />
          </button>
        </li>
        <li>
          <button type="button" className="trip-check-row" onClick={onOpenFiles}>
            <CheckIcon size={16} className="trip-check-icon" />
            <span><strong>Сохранено в Файлы</strong><small>Папка «Путешествия» · {trip.tickets.name}</small></span>
            <ChevronRightIcon size={14} className="trip-check-chevron" />
          </button>
        </li>
        <li className="trip-check-row">
          <CheckIcon size={16} className="trip-check-icon" />
          <span><strong>Умное напоминание</strong><small>Предупрежу за 2 часа до отправления</small></span>
        </li>
      </ul>

      <div className="trip-actions">
        <button type="button" className="trip-pill trip-pill-primary" aria-haspopup="dialog" onClick={(event) => onOpenTickets(event.currentTarget)}>Открыть билеты</button>
        <button type="button" className="trip-pill" onClick={onShareTickets} aria-disabled={shared}>Отправить попутчику</button>
      </div>
      <div className="trip-share-status" role="status">{shared && '✓ Отправлено в чат «Свадьба»'}</div>
    </section>
  );
}
