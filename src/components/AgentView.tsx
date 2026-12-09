import React from 'react';
import { motion } from 'framer-motion';
import { AgentSection } from '../types';
import { AgentIcon, ChevronLeftIcon } from './Icons';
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
