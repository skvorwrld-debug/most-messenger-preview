import React, { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ASSETS } from '../data/assets';
import { CALL_CATCHUP_TEXT, CALL_STATUS_PRESETS } from '../data/mockData';
import { AvatarSpec, CallTarget } from '../types';
import { Avatar } from './Avatar';
import {
  ChatBubbleIcon,
  CheckIcon,
  CloseIcon,
  FlipCameraIcon,
  MicIcon,
  MicOffIcon,
  MinimizeIcon,
  MoreHorizontalIcon,
  PhoneHangupIcon,
  PlusIcon,
  SparkIcon,
  SpeakerIcon,
  SpeakerOffIcon,
  UsersIcon,
  VideoIcon,
  VideoOffIcon,
} from './Icons';
import { BottomSheet, IOS_LAYOUT_SPRING, IOS_SPRING } from './MotionPrimitives';

interface VideoCallViewProps {
  target?: CallTarget | null;
  myStatus: string;
  onChangeStatus: (status: string) => void;
  onMinimize: () => void;
  onEnd: (durationSec: number) => void;
  onNotify: (msg: string) => void;
  startedAt: number;
  scaledBack?: boolean;
}

interface Participant {
  id: string;
  name: string;
  avatar: AvatarSpec;
}

const ME: Participant = {
  id: 'me',
  name: 'Вы',
  avatar: {
    type: 'image',
    src: ASSETS.callLyudmila,
    shape: 'circle',
    crop: { width: '132.98%', height: '178.1%', left: '-16.49%', top: '-13.65%' },
  },
};

const DEFAULT_PEER: Participant = {
  id: 'peer',
  name: 'Дарья',
  avatar: {
    type: 'image',
    src: ASSETS.callDaria,
    shape: 'circle',
    crop: { width: '100%', height: '177.72%', left: '0.64%', top: '0.05%' },
  },
};

const formatDuration = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

export const VideoCallView: React.FC<VideoCallViewProps> = ({
  target,
  myStatus,
  onChangeStatus,
  onMinimize,
  onEnd,
  onNotify,
  startedAt,
  scaledBack = false,
}) => {
  const peer: Participant =
    target && target.avatar ? { id: 'peer', name: target.name, avatar: target.avatar } : DEFAULT_PEER;
  const PARTICIPANTS = [ME, peer];
  const [spotlightId, setSpotlightId] = useState<string>('peer');
  const [speakerOn, setSpeakerOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusDraft, setStatusDraft] = useState('');
  const [catchupOpen, setCatchupOpen] = useState(false);
  const [elapsed, setElapsed] = useState(() => Math.floor((Date.now() - startedAt) / 1000));

  useEffect(() => {
    const t = window.setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => window.clearInterval(t);
  }, [startedAt]);

  const spotlight = PARTICIPANTS.find((p) => p.id === spotlightId) ?? PARTICIPANTS[1];

  const applyStatus = (text: string) => {
    const clean = text.trim();
    onChangeStatus(clean);
    setStatusDraft('');
    setStatusModalOpen(false);
    if (clean) {
      onNotify(`Статус в звонке: «${clean}»`);
    } else {
      onNotify('Статус в звонке снят');
    }
  };

  return (
    <motion.div
      layoutId="telemost-call-surface"
      className="call-overlay"
      role="dialog"
      aria-label="Видеозвонок Телемост"
      initial={{ opacity: 0, scale: 0.86, borderRadius: 36 }}
      animate={
        scaledBack
          ? { opacity: 1, scale: 0.96, borderRadius: 28, y: 4 }
          : { opacity: 1, scale: 1, borderRadius: 0, y: 0 }
      }
      exit={{ opacity: 0, scale: 0.86, borderRadius: 36 }}
      transition={IOS_SPRING}
    >
      {/* Top Floating Controls */}
      <div className="call-topbar">
        <div className="call-topbar-group">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn"
            onClick={onMinimize}
            title="Свернуть звонок (статус «В фоне»)"
            aria-label="Свернуть звонок"
          >
            <MinimizeIcon size={20} />
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn"
            onClick={() => onNotify('Камера переключена')}
            title="Переключить камеру"
            aria-label="Переключить камеру"
          >
            <FlipCameraIcon size={20} />
          </motion.button>
        </div>

        <div className="call-title">
          {target?.name ?? 'Телемост'}
          <span>Телемост · {formatDuration(elapsed)}</span>
        </div>

        <div className="call-topbar-group">
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn call-btn-badged"
            onClick={() => setStatusModalOpen(true)}
            title="Добавить статус в звонке"
            aria-label="Участники и статусы"
          >
            <UsersIcon size={20} />
            <span className="call-green-dot" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn call-btn-badged"
            onClick={() => setCatchupOpen(true)}
            title="Сводка: Пока вас не было"
            aria-label="Пока вас не было"
          >
            <ChatBubbleIcon size={20} />
            <span className="call-green-dot" />
          </motion.button>
        </div>
      </div>

      {/* Stage: 2 mini tiles + active speaker spotlight */}
      <div className="call-stage">
        <LayoutGroup id="call-participants-tiles">
          <div className="call-mini-row">
            {PARTICIPANTS.map((p) => {
              const isActive = p.id === spotlightId;
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  className={`call-mini-tile ${isActive ? 'active' : ''}`}
                  onClick={() => setSpotlightId(p.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="call-tile-ring"
                      className="call-tile-active-outline"
                      transition={IOS_LAYOUT_SPRING}
                    />
                  )}
                  {p.id === 'me' && myStatus && (
                    <span className="call-status-tag">{myStatus}</span>
                  )}
                  <Avatar spec={p.avatar} size={82} alt={p.name} />
                  <span className="call-name-pill">
                    <span>{p.name}</span>
                    <MicIcon size={12} />
                  </span>
                </motion.button>
              );
            })}
          </div>
        </LayoutGroup>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={spotlight.id}
            className="call-spotlight-card"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={IOS_SPRING}
          >
            {spotlight.id === 'me' && myStatus && (
              <span
                className="call-status-tag"
                style={{ top: 12, left: 16, right: 'auto', fontSize: 12, padding: '5px 12px' }}
              >
                {myStatus}
              </span>
            )}
            <Avatar spec={spotlight.avatar} size={200} alt={spotlight.name} />
            <span className="call-name-pill">
              <span>{spotlight.name}</span>
              <MicIcon size={16} />
            </span>
          </motion.div>
        </AnimatePresence>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            className="status-chip-mint"
            style={{ fontSize: 13, padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            onClick={() => setStatusModalOpen(true)}
          >
            <PlusIcon size={15} />
            <span>Изменить статус</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            className="agent-slot-chip"
            style={{ fontSize: 13, padding: '6px 12px', background: 'var(--bg-surface)', display: 'inline-flex', alignItems: 'center', gap: 5 }}
            onClick={() => setCatchupOpen(true)}
          >
            <SparkIcon size={15} />
            <span>Пока вас не было</span>
          </motion.button>
        </div>
      </div>

      {/* Bottom Floating Call Toolbar */}
      <div className="call-toolbar">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className={`call-ctrl-btn ${!speakerOn ? 'toggled-off' : ''}`}
          onClick={() => setSpeakerOn((v) => !v)}
          aria-label="Динамик"
          aria-pressed={speakerOn}
          title={speakerOn ? 'Выключить звук' : 'Включить звук'}
        >
          {speakerOn ? <SpeakerIcon size={22} /> : <SpeakerOffIcon size={22} />}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className={`call-ctrl-btn ${!micOn ? 'toggled-off' : ''}`}
          onClick={() => setMicOn((v) => !v)}
          aria-label="Микрофон"
          aria-pressed={micOn}
          title={micOn ? 'Выключить микрофон' : 'Включить микрофон'}
        >
          {micOn ? <MicIcon size={22} /> : <MicOffIcon size={22} />}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className={`call-ctrl-btn ${!camOn ? 'toggled-off' : ''}`}
          onClick={() => {
            setCamOn((v) => !v);
            onNotify(!camOn ? 'Камера включена' : 'Камера выключена');
          }}
          aria-label="Камера"
          aria-pressed={camOn}
          title={camOn ? 'Выключить камеру' : 'Включить камеру'}
        >
          {camOn ? <VideoIcon size={22} /> : <VideoOffIcon size={22} />}
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className="call-ctrl-btn"
          onClick={() => setStatusModalOpen(true)}
          aria-label="Добавить статус"
          title="Добавить статус"
        >
          <MoreHorizontalIcon size={22} />
        </motion.button>

        <span className="call-divider" />

        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className="call-ctrl-btn end"
          onClick={() => onEnd(elapsed)}
          aria-label="Завершить звонок"
          title="Завершить звонок"
        >
          <PhoneHangupIcon size={24} />
        </motion.button>
      </div>

      {/* Добавление статуса Bottom Sheet */}
      <BottomSheet
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        ariaLabel="Добавление статуса в звонке"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn"
            onClick={() => setStatusModalOpen(false)}
            aria-label="Закрыть"
          >
            <CloseIcon size={18} />
          </motion.button>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>Добавление статуса</h2>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn green"
            onClick={() => applyStatus(statusDraft || myStatus)}
            aria-label="Применить статус"
          >
            <CheckIcon size={20} />
          </motion.button>
        </div>

        <input
          type="text"
          className="field-input"
          placeholder="Введите текст"
          value={statusDraft}
          onChange={(e) => setStatusDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') applyStatus(statusDraft);
          }}
          autoFocus
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
          {CALL_STATUS_PRESETS.map((preset) => (
            <motion.button
              key={preset}
              type="button"
              whileTap={{ scale: 0.94 }}
              className="status-chip-mint"
              onClick={() => applyStatus(preset)}
            >
              {preset}
            </motion.button>
          ))}
          {myStatus && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              className="agent-slot-chip cancel"
              onClick={() => applyStatus('')}
            >
              Убрать статус
            </motion.button>
          )}
        </div>
      </BottomSheet>

      {/* Пока вас не было AI Summary Bottom Sheet */}
      <BottomSheet
        open={catchupOpen}
        onClose={() => setCatchupOpen(false)}
        ariaLabel="Пока вас не было"
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Пока вас не было</h2>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="icon-circle-btn"
            style={{ width: 34, height: 34, background: 'var(--bg-subpage)', boxShadow: 'none' }}
            onClick={() => setCatchupOpen(false)}
            aria-label="Закрыть"
          >
            <CloseIcon size={18} />
          </motion.button>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            fontSize: 14,
            lineHeight: '21px',
            color: 'var(--ink-primary)',
          }}
        >
          {CALL_CATCHUP_TEXT.map((p, idx) => (
            <p key={idx} style={{ margin: 0, whiteSpace: 'pre-line' }}>
              {p}
            </p>
          ))}
        </div>
      </BottomSheet>
    </motion.div>
  );
};
