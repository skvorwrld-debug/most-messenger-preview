import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { CALENDAR_DAYS, formatPlanDay, RZD_TRIP_PLAN } from '../data/mockData';
import { AgentSection, PlanTask } from '../types';
import { AgentTabs } from './AgentView';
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

const MARCH = '2026-03';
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

function toCalendarDate(day: string) {
  return day.length === 2 ? `${MARCH}-${day}` : day;
}

function shiftDate(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

function getWeekStart(date: string) {
  return shiftDate(date, -((new Date(date).getUTCDay() + 6) % 7));
}

function toSelectedDay(date: string) {
  return date.startsWith(MARCH) ? date.slice(-2) : date;
}

const FIRST_WEEK = getWeekStart(toCalendarDate(CALENDAR_DAYS[0].day));
const MARCH_LAST_WEEK = getWeekStart(toCalendarDate(CALENDAR_DAYS[CALENDAR_DAYS.length - 1].day));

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
  const selectedDate = toCalendarDate(selectedDay);
  const selectedDateLabel = formatPlanDay(selectedDay, { day: 'numeric', month: 'long' });
  const dayTasks = tasks.filter((task) => toCalendarDate(task.day) === selectedDate);
  const hours = dayTasks.some((task) => task.startHour < HOURS[0]) ? [8, 9, ...HOURS] : HOURS;
  const weekStart = getWeekStart(selectedDate);
  const lastWeek = tasks.reduce((latest, task) => {
    const taskWeek = getWeekStart(toCalendarDate(task.day));
    return taskWeek > latest ? taskWeek : latest;
  }, MARCH_LAST_WEEK);
  const month = formatPlanDay(selectedDay, { month: 'long' });
  const year = selectedDate.slice(0, 4);
  const tripTask = tasks.find((task) => task.id === RZD_TRIP_PLAN.id);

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

        <AgentTabs activeSection={agentSection} onSelectSection={onSelectAgentSection} />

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
        <section className="plans-week" aria-label={`${month} ${year}`}>
          <div className="plans-month-row">
            <h1>{month.charAt(0).toUpperCase() + month.slice(1)} <span>{year}</span></h1>
            <div className="plans-week-nav">
              <button
                type="button"
                aria-label="Предыдущая неделя"
                disabled={weekStart <= FIRST_WEEK}
                onClick={() => onSelectDay(toSelectedDay(shiftDate(weekStart, -7)))}
              >
                <ChevronLeftIcon size={16} />
              </button>
              <button
                type="button"
                aria-label="Следующая неделя"
                disabled={weekStart >= lastWeek}
                onClick={() => onSelectDay(toSelectedDay(shiftDate(weekStart, 7)))}
              >
                <ChevronRightIcon size={16} />
              </button>
            </div>
          </div>
          <div className="plans-week-strip" role="group" aria-label="Дни недели">
            {WEEKDAYS.map((weekday, index) => {
              const date = shiftDate(weekStart, index);
              const day = toSelectedDay(date);
              return (
                <button
                  key={day}
                  type="button"
                  className="plans-day"
                  aria-pressed={day === selectedDay}
                  aria-label={`${weekday}, ${formatPlanDay(date, { day: 'numeric', month: 'long' })}`}
                  onClick={() => onSelectDay(day)}
                >
                  <span className="plans-weekday">{weekday}</span>
                  <span className="plans-date">{Number(date.slice(-2))}</span>
                </button>
              );
            })}
          </div>
        </section>

        {tripTask && selectedDate !== tripTask.day && (
          <button type="button" className="plans-trip-shortcut" onClick={() => onSelectDay(tripTask.day)}>
            <CalendarIcon size={16} /> {formatPlanDay(tripTask.day, { day: 'numeric', month: 'long' })} · {tripTask.title}
            <ChevronRightIcon size={15} />
          </button>
        )}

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

        <section className="plans-timeline" aria-label={`Расписание на ${selectedDateLabel}`}>
          {hours.map((slot) => {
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
                      className={`plans-event${task.id === RZD_TRIP_PLAN.id ? ' plans-trip-event' : ''}${highlighted ? ' agent-created-highlight' : ''}`}
                      style={{ '--plans-event-accent': task.accentColor } as React.CSSProperties}
                      onClick={() => onToggleTask(task.id)}
                    >
                      <span className="plans-event-title">{task.title}</span>
                      <span className="plans-event-time">{task.timeLabel}</span>
                      {(task.id === WEDDING_TASK_ID || task.id === RZD_TRIP_PLAN.id) && (
                        <span className="plans-agent-badge"><SparkIcon size={12} /> Создано Агентом Мост</span>
                      )}
                      {task.reminderAt && (
                        <time className="plans-event-time" dateTime={task.reminderAt}>
                          Напоминание в {new Date(task.reminderAt).toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Moscow' })}
                        </time>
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
          <h2 className="sheet-title">Новая задача · {selectedDateLabel}</h2>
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
              {hours.map((slot) => (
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
