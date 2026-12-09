import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CALENDAR_DAYS } from '../data/mockData';
import { AgentSection, PlanTask } from '../types';
import {
  AgentIcon,
  CakeIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DumbbellIcon,
  MedicalIcon,
  MenuIcon,
  PlusIcon,
  SparkIcon,
  TactileActionButton,
} from './Icons';
import { BottomSheet } from './MotionPrimitives';

interface PlansViewProps {
  modeLabel?: string;
  tasks: PlanTask[];
  selectedDay: string;
  onSelectDay: (day: string) => void;
  agentSection: AgentSection;
  onSelectAgentSection: (section: AgentSection) => void;
  onOpenAgentMenu: () => void;
  onBack: () => void;
  onAddTask: (day: string, title: string, startHour: number) => void;
  onToggleTask: (taskId: string) => void;
  highlightedTaskId?: string | null;
  onClearHighlight?: () => void;
}

const AGENT_TABS: { id: AgentSection; label: string }[] = [
  { id: 'chat', label: 'Чат' },
  { id: 'plans', label: 'Планы' },
  { id: 'materials', label: 'Материалы' },
  { id: 'notes', label: 'Заметки' },
];

const MONTH = 'Март';
const YEAR = 2026;
const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
const HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const DEMO_NOW = { day: '09', hour: 13, minute: 7 };
const DEMO_NOW_LABEL = `${DEMO_NOW.hour}:${String(DEMO_NOW.minute).padStart(2, '0')}`;
const WEDDING_TASK_ID = 'wedding-autopilot-task';
const TEMPLATES = [
  { title: 'День рождения', Icon: CakeIcon, color: 'pink', hour: 10 },
  { title: 'Запись к врачу', Icon: MedicalIcon, color: 'blue', hour: 15 },
  { title: 'Не забыть', Icon: CalendarIcon, color: 'yellow', hour: 12 },
  { title: 'Тренировка', Icon: DumbbellIcon, color: 'mint', hour: 18 },
];

function getWeekStart(day: number) {
  const weekday = new Date(Date.UTC(YEAR, 2, day)).getUTCDay();
  return day - ((weekday + 6) % 7);
}

const FIRST_WEEK = getWeekStart(Number(CALENDAR_DAYS[0].day));
const LAST_WEEK = getWeekStart(Number(CALENDAR_DAYS[CALENDAR_DAYS.length - 1].day));

export const PlansView: React.FC<PlansViewProps> = ({
  modeLabel,
  tasks,
  selectedDay,
  onSelectDay,
  agentSection,
  onSelectAgentSection,
  onOpenAgentMenu,
  onBack,
  onAddTask,
  onToggleTask,
  highlightedTaskId,
  onClearHighlight,
}) => {
  const highlightedRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();
  const [creating, setCreating] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(true);
  const [title, setTitle] = useState('');
  const [hour, setHour] = useState(DEMO_NOW.hour);
  const dayTasks = tasks.filter((task) => task.day === selectedDay);
  const weekStart = getWeekStart(Number(selectedDay));

  useEffect(() => {
    if (!highlightedTaskId) return;
    const scrollTimer = window.setTimeout(() => {
      highlightedRef.current?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'center' });
    }, 180);
    const clearTimer = window.setTimeout(() => onClearHighlight?.(), 4200);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [highlightedTaskId, onClearHighlight, reducedMotion]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onAddTask(selectedDay, title.trim(), hour);
    setTitle('');
    setCreating(false);
  };

  return (
    <div className="plans-view">
      <header className="detail-header plans-header">
        <div className="detail-header-left">
          <button
            type="button"
            className="mobile-back-btn mobile-only"
            onClick={onBack}
            aria-label="Назад"
          >
            <ChevronLeftIcon size={20} />
          </button>
          <div className="detail-header-center">
            <AgentIcon size={24} />
            <div className="detail-title-group">
              <span className="detail-title">Агент Мост</span>
              {modeLabel && <span className="detail-subtitle">Контекст: {modeLabel}</span>}
            </div>
          </div>
        </div>

        <div className="agent-desktop-tabs" role="tablist">
          {AGENT_TABS.map((tab) => {
            const isActive = agentSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`agent-desktop-tab ${isActive ? 'active' : ''}`}
                onClick={() => onSelectAgentSection(tab.id)}
              >
                {isActive && <span className="agent-desktop-tab-pill" />}
                <span style={{ position: 'relative', zIndex: 1 }}>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="icon-circle-btn plans-menu"
          onClick={onOpenAgentMenu}
          aria-label="Меню Агента Мост"
        >
          <MenuIcon size={20} />
        </button>
      </header>

      <div className="workspace-scroll plans-scroll">
        <section className="plans-week" aria-label={`${MONTH} ${YEAR}`}>
          <div className="plans-month-row">
            <h1>{MONTH} <span>{YEAR}</span></h1>
            <div className="plans-week-nav">
              <button
                type="button"
                aria-label="Предыдущая неделя"
                disabled={weekStart <= FIRST_WEEK}
                onClick={() => onSelectDay(String(weekStart - 7).padStart(2, '0'))}
              >
                <ChevronLeftIcon size={16} />
              </button>
              <button
                type="button"
                aria-label="Следующая неделя"
                disabled={weekStart >= LAST_WEEK}
                onClick={() => onSelectDay(String(weekStart + 7).padStart(2, '0'))}
              >
                <ChevronRightIcon size={16} />
              </button>
            </div>
          </div>
          <div className="plans-week-strip" role="group" aria-label="Дни недели">
            {WEEKDAYS.map((weekday, index) => {
              const date = weekStart + index;
              const day = String(date).padStart(2, '0');
              return (
                <button
                  key={day}
                  type="button"
                  className="plans-day"
                  aria-pressed={day === selectedDay}
                  aria-label={`${weekday}, ${date} марта`}
                  onClick={() => onSelectDay(day)}
                >
                  <span className="plans-weekday">{weekday}</span>
                  <span className="plans-date">{date}</span>
                </button>
              );
            })}
          </div>
        </section>

        {templatesOpen && (
          <section className="plans-templates" aria-labelledby="plans-templates-heading">
            <div className="plans-templates-header">
              <h2 id="plans-templates-heading">Шаблоны событий</h2>
              <button
                type="button"
                className="plans-templates-close"
                aria-label="Закрыть шаблоны событий"
                onClick={() => setTemplatesOpen(false)}
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <div className="plans-template-grid">
              {TEMPLATES.map((template) => (
                <button
                  key={template.title}
                  type="button"
                  className={`plans-template plans-template--${template.color}`}
                  onClick={() => onAddTask(selectedDay, template.title, template.hour)}
                >
                  <template.Icon size={22} />
                  <span>
                    <strong>{template.title}</strong>
                    <span className="plans-template-time">{template.hour}:00–{template.hour + 1}:00</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="plans-timeline" aria-label={`Расписание на ${Number(selectedDay)} марта`}>
          {HOURS.map((slot) => {
            const showNow = selectedDay === DEMO_NOW.day && slot === DEMO_NOW.hour;
            return (
              <div key={slot} className={`plans-hour-row${showNow ? ' plans-hour-row--now' : ''}`}>
                <span className="plans-hour-label">{slot}:00</span>
                {showNow && (
                  <div
                    className="plans-now"
                    style={{ top: `calc(var(--plans-hour-height) * ${DEMO_NOW.minute / 60})` }}
                  >
                    <time
                      className="plans-now-label"
                      aria-label={`Текущее время ${DEMO_NOW_LABEL}`}
                      dateTime={DEMO_NOW_LABEL}
                    >
                      {DEMO_NOW_LABEL}
                    </time>
                  </div>
                )}
                {dayTasks.filter((task) => task.startHour === slot).map((task) => {
                  const highlighted = task.id === highlightedTaskId;
                  return (
                    <button
                      key={task.id}
                      ref={highlighted ? highlightedRef : undefined}
                      type="button"
                      aria-pressed={Boolean(task.done)}
                      className={`plans-event${highlighted ? ' agent-created-highlight' : ''}`}
                      style={{ '--plans-event-accent': task.accentColor } as React.CSSProperties}
                      onClick={() => onToggleTask(task.id)}
                    >
                      <span className="plans-event-title">{task.title}</span>
                      <span className="plans-event-time">{task.timeLabel}</span>
                      {task.id === WEDDING_TASK_ID && (
                        <span className="plans-agent-badge"><SparkIcon size={12} /> Создано Агентом Мост</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </section>
      </div>

      <TactileActionButton
        icon={PlusIcon}
        accent="emerald"
        className="plans-add-fab"
        onClick={() => setCreating(true)}
        aria-label="Добавить задачу"
      />

      <BottomSheet open={creating} onClose={() => setCreating(false)} ariaLabel="Новая задача">
        <form className="plans-task-form" onSubmit={handleSubmit}>
          <h2 className="sheet-title">Новая задача · {Number(selectedDay)} марта</h2>
          <input
            type="text"
            className="field-input"
            aria-label="Название задачи или встречи"
            placeholder="Название задачи или встречи"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            autoFocus
          />
          <div>
            <div id="plans-start-time" className="plans-start-time">Время начала</div>
            <div className="plans-time-slots" role="group" aria-labelledby="plans-start-time">
              {HOURS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={`agent-slot-chip ${hour === slot ? 'selected' : ''}`}
                  aria-pressed={hour === slot}
                  onClick={() => setHour(slot)}
                >
                  {slot}:00
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="primary-green-btn">
            Добавить в Планы
          </button>
        </form>
      </BottomSheet>
    </div>
  );
};
