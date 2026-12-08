import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface ImageCompareProps {
  before: string;
  after: string;
  beforeAlt?: string;
  afterAlt?: string;
  labels?: [string, string];
  initial?: number;
  corner?: number;
  aspectRatio?: number;
  className?: string;
}

interface VelocitySample {
  x: number;
  t: number;
}

const MIN_POS = 0.03;
const MAX_POS = 0.97;
const PARALLAX_PX = 14;
const MAX_BEND_PX = 24;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const ImageCompare: React.FC<ImageCompareProps> = ({
  before,
  after,
  beforeAlt = 'До',
  afterAlt = 'После',
  labels = ['До', 'После'],
  initial = 0.5,
  corner = 19,
  aspectRatio = 16 / 10.5,
  className = '',
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const beforeWrapRef = useRef<HTMLDivElement>(null);
  const beforeImgRef = useRef<HTMLImageElement>(null);
  const afterImgRef = useRef<HTMLImageElement>(null);
  const svgPathRef = useRef<SVGPathElement>(null);
  const svgShadowRef = useRef<SVGPathElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const beforeTagRef = useRef<HTMLSpanElement>(null);
  const afterTagRef = useRef<HTMLSpanElement>(null);

  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [dragging, setDragging] = useState(false);
  const [ariaValue, setAriaValue] = useState(() => Math.round(clamp(initial, 0, 1) * 100));

  const sizeRef = useRef(size);
  sizeRef.current = size;

  const stateRef = useRef({
    pos: clamp(initial, MIN_POS, MAX_POS),
    target: clamp(initial, MIN_POS, MAX_POS),
    vel: 0,
    bend: 0,
    bendTarget: 0,
    bendVel: 0,
    grabY: 0.5,
    isDragging: false,
    rafId: 0,
    lastTime: 0,
  });

  const gestureRef = useRef<{
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    locked: boolean;
    samples: VelocitySample[];
  } | null>(null);

  const reducedMotionRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const renderFrame = useCallback(() => {
    const { w, h } = sizeRef.current;
    const s = stateRef.current;
    const pos = clamp(s.pos, 0, 1);
    const bend = reducedMotionRef.current ? 0 : s.bend;

    const delta = pos - 0.5;
    if (beforeImgRef.current) {
      beforeImgRef.current.style.transform = `translate3d(${(delta * PARALLAX_PX).toFixed(2)}px, 0, 0) scale(1.06)`;
    }
    if (afterImgRef.current) {
      afterImgRef.current.style.transform = `translate3d(${(-delta * PARALLAX_PX).toFixed(2)}px, 0, 0) scale(1.06)`;
    }

    if (beforeTagRef.current) {
      const beforeOpacity = clamp((pos - 0.14) / 0.12, 0, 1);
      beforeTagRef.current.style.opacity = beforeOpacity.toFixed(3);
    }
    if (afterTagRef.current) {
      const afterOpacity = clamp((0.86 - pos) / 0.12, 0, 1);
      afterTagRef.current.style.opacity = afterOpacity.toFixed(3);
    }

    if (w <= 0 || h <= 0) {
      if (beforeWrapRef.current) {
        beforeWrapRef.current.style.clipPath = `inset(0 ${((1 - pos) * 100).toFixed(2)}% 0 0)`;
      }
      return;
    }

    const x = pos * w;
    const cy = clamp(s.grabY, 0.18, 0.82) * h;
    const cx = clamp(x + bend * 1.35, 0, w);
    const y1 = clamp(cy - h * 0.22, h * 0.08, h * 0.45);
    const y2 = clamp(cy + h * 0.22, h * 0.55, h * 0.92);

    const curveD = `M ${x.toFixed(2)} 0 C ${cx.toFixed(2)} ${y1.toFixed(2)}, ${cx.toFixed(2)} ${y2.toFixed(2)}, ${x.toFixed(2)} ${h.toFixed(2)}`;
    const clipD = `M 0 0 L ${x.toFixed(2)} 0 C ${cx.toFixed(2)} ${y1.toFixed(2)}, ${cx.toFixed(2)} ${y2.toFixed(2)}, ${x.toFixed(2)} ${h.toFixed(2)} L 0 ${h.toFixed(2)} Z`;

    if (beforeWrapRef.current) {
      beforeWrapRef.current.style.clipPath = `path('${clipD}')`;
    }
    if (svgPathRef.current) {
      svgPathRef.current.setAttribute('d', curveD);
    }
    if (svgShadowRef.current) {
      svgShadowRef.current.setAttribute('d', curveD);
    }
    if (handleRef.current) {
      // Midpoint of cubic Bezier at t=0.5: 0.25*x + 0.75*cx
      const midX = 0.25 * x + 0.75 * cx;
      const tilt = clamp(bend * 0.55, -13, 13);
      handleRef.current.style.transform = `translate3d(${midX.toFixed(2)}px, ${(h * 0.5).toFixed(2)}px, 0) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg)`;
    }
  }, []);

  const stepLoop = useCallback(
    (now: number) => {
      const s = stateRef.current;
      const dt = s.lastTime ? Math.min(0.032, (now - s.lastTime) / 1000) : 1 / 60;
      s.lastTime = now;

      if (reducedMotionRef.current) {
        s.pos = s.target;
        s.vel = 0;
        s.bend = 0;
        s.bendVel = 0;
        renderFrame();
        s.rafId = 0;
        return;
      }

      // Position spring
      if (!s.isDragging) {
        const posStiffness = 260;
        const posDamping = 26;
        const acc = (s.target - s.pos) * posStiffness - s.vel * posDamping;
        s.vel += acc * dt;
        s.pos += s.vel * dt;

        // Soft bounce clamp at walls
        if (s.pos < MIN_POS) {
          s.pos = MIN_POS;
          if (s.vel < 0) {
            s.bendVel += s.vel * 220;
            s.vel = -s.vel * 0.22;
          }
        } else if (s.pos > MAX_POS) {
          s.pos = MAX_POS;
          if (s.vel > 0) {
            s.bendVel += s.vel * 220;
            s.vel = -s.vel * 0.22;
          }
        }
      } else {
        // Gentle decay of bendTarget when pointer pauses mid-drag
        s.bendTarget *= Math.pow(0.08, dt);
      }

      // Under-damped jelly belly spring
      const bendStiffness = 340;
      const bendDamping = 13.5;
      const bAcc = (s.bendTarget - s.bend) * bendStiffness - s.bendVel * bendDamping;
      s.bendVel += bAcc * dt;
      s.bend += s.bendVel * dt;
      s.bend = clamp(s.bend, -MAX_BEND_PX * 1.25, MAX_BEND_PX * 1.25);

      renderFrame();

      const settled =
        !s.isDragging &&
        Math.abs(s.target - s.pos) < 0.0006 &&
        Math.abs(s.vel) < 0.002 &&
        Math.abs(s.bend) < 0.08 &&
        Math.abs(s.bendVel) < 0.25;

      if (settled) {
        s.pos = s.target;
        s.vel = 0;
        s.bend = 0;
        s.bendVel = 0;
        renderFrame();
        s.rafId = 0;
        s.lastTime = 0;
      } else {
        s.rafId = window.requestAnimationFrame(stepLoop);
      }
    },
    [renderFrame]
  );

  const kickLoop = useCallback(() => {
    const s = stateRef.current;
    if (!s.rafId) {
      s.lastTime = performance.now();
      s.rafId = window.requestAnimationFrame(stepLoop);
    }
  }, [stepLoop]);

  // Responsive ResizeObserver for crisp path() & SVG viewBox geometry
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (w > 0 && h > 0) {
        sizeRef.current = { w, h };
        setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        renderFrame();
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [renderFrame]);

  useEffect(() => {
    renderFrame();
  }, [size.w, size.h, renderFrame]);

  useEffect(() => {
    return () => {
      if (stateRef.current.rafId) {
        window.cancelAnimationFrame(stateRef.current.rafId);
      }
    };
  }, []);

  const updatePointerToPos = useCallback(
    (clientX: number, clientY: number, now: number) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;

      const s = stateRef.current;
      const nextPos = clamp((clientX - rect.left) / rect.width, MIN_POS, MAX_POS);
      const nextGrabY = clamp((clientY - rect.top) / Math.max(1, rect.height), 0.16, 0.84);
      const prevPx = s.pos * rect.width;
      const nextPx = nextPos * rect.width;
      const dxPx = nextPx - prevPx;

      s.pos = nextPos;
      s.target = nextPos;
      s.grabY = nextGrabY;
      s.bendTarget = clamp(-dxPx * 0.85, -MAX_BEND_PX, MAX_BEND_PX);

      const g = gestureRef.current;
      if (g) {
        g.samples.push({ x: nextPos, t: now });
        const cutoff = now - 90;
        while (g.samples.length > 2 && g.samples[0].t < cutoff) {
          g.samples.shift();
        }
      }

      kickLoop();
    },
    [kickLoop]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const isHandle = Boolean((e.target as HTMLElement | null)?.closest('.cmp-handle'));
    const lockImmediately = e.pointerType === 'mouse' || isHandle;
    const now = performance.now();

    gestureRef.current = {
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      locked: lockImmediately,
      samples: [{ x: stateRef.current.pos, t: now }],
    };

    if (lockImmediately) {
      stateRef.current.isDragging = true;
      setDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      if (!isHandle) {
        // Clicking anywhere on the stage smoothly springs to that spot with a subtle jelly bow
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0) {
          const clickedPos = clamp((e.clientX - rect.left) / rect.width, MIN_POS, MAX_POS);
          const diffPx = (clickedPos - stateRef.current.pos) * rect.width;
          stateRef.current.pos = clickedPos;
          stateRef.current.target = clickedPos;
          stateRef.current.grabY = clamp((e.clientY - rect.top) / Math.max(1, rect.height), 0.16, 0.84);
          stateRef.current.bendVel += clamp(-diffPx * 3.4, -220, 220);
          gestureRef.current.samples = [{ x: clickedPos, t: now }];
          kickLoop();
        }
      }
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g || g.pointerId !== e.pointerId) return;

    if (!g.locked) {
      const dx = Math.abs(e.clientX - g.startX);
      const dy = Math.abs(e.clientY - g.startY);
      if (dx < 5 && dy < 5) return;
      if (dy > dx) {
        // Vertical scroll wins — release gesture cleanly
        gestureRef.current = null;
        return;
      }
      g.locked = true;
      stateRef.current.isDragging = true;
      setDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }

    updatePointerToPos(e.clientX, e.clientY, performance.now());
  };

  const finishGesture = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g || g.pointerId !== e.pointerId) return;
    gestureRef.current = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }

    const s = stateRef.current;
    if (!g.locked) return;

    s.isDragging = false;
    s.bendTarget = 0;
    setDragging(false);

    // Compute flick velocity from recent samples
    let vx = 0;
    if (g.samples.length >= 2) {
      const first = g.samples[0];
      const last = g.samples[g.samples.length - 1];
      const dtSec = (last.t - first.t) / 1000;
      if (dtSec > 0.008) {
        vx = (last.x - first.x) / dtSec;
      }
    }

    // Flick-to-edge inertia
    if (Math.abs(vx) > 1.35) {
      s.target = vx > 0 ? MAX_POS : MIN_POS;
      s.vel = clamp(vx * 0.72, -5.5, 5.5);
      s.bendVel += clamp(-vx * 110, -240, 240);
    } else {
      s.target = clamp(s.pos + vx * 0.075, MIN_POS, MAX_POS);
      s.vel = vx * 0.5;
    }

    setAriaValue(Math.round(s.target * 100));
    kickLoop();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    const step = e.shiftKey ? 0.12 : 0.05;
    let next: number | null = null;
    if (e.key === 'ArrowLeft') next = clamp(s.target - step, MIN_POS, MAX_POS);
    else if (e.key === 'ArrowRight') next = clamp(s.target + step, MIN_POS, MAX_POS);
    else if (e.key === 'Home') next = MIN_POS;
    else if (e.key === 'End') next = MAX_POS;
    if (next === null) return;

    e.preventDefault();
    const dir = next - s.target;
    s.target = next;
    s.grabY = 0.5;
    s.bendVel += clamp(-dir * 520, -180, 180);
    setAriaValue(Math.round(next * 100));
    kickLoop();
  };

  return (
    <div
      ref={rootRef}
      className={`cmp ${dragging ? 'is-dragging' : ''} ${className}`.trim()}
      style={
        {
          '--cmp-corner': `${corner}px`,
          aspectRatio: `${aspectRatio}`,
        } as React.CSSProperties
      }
      role="slider"
      tabIndex={0}
      aria-label={`Сравнение: ${labels[0]} и ${labels[1]}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={ariaValue}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishGesture}
      onPointerCancel={finishGesture}
      onLostPointerCapture={finishGesture}
      onKeyDown={onKeyDown}
    >
      {/* After layer (base) */}
      <div className="cmp-layer cmp-after">
        <img
          ref={afterImgRef}
          src={after}
          alt={afterAlt}
          className="cmp-img"
          draggable={false}
        />
      </div>

      {/* Before layer (clipped by dynamic curved SVG path()) */}
      <div ref={beforeWrapRef} className="cmp-layer cmp-before">
        <img
          ref={beforeImgRef}
          src={before}
          alt={beforeAlt}
          className="cmp-img"
          draggable={false}
        />
      </div>

      {/* Corner Tags («До» / «После») */}
      <span ref={beforeTagRef} className="cmp-tag cmp-tag-before" aria-hidden="true">
        {labels[0]}
      </span>
      <span ref={afterTagRef} className="cmp-tag cmp-tag-after" aria-hidden="true">
        {labels[1]}
      </span>

      {/* Curved Jelly SVG Divider Line */}
      {size.w > 0 && size.h > 0 && (
        <svg
          className="cmp-divider-svg"
          viewBox={`0 0 ${size.w} ${size.h}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path ref={svgShadowRef} className="cmp-divider-shadow" />
          <path ref={svgPathRef} className="cmp-divider-line" />
        </svg>
      )}

      {/* Tactile Pill Handle */}
      <div ref={handleRef} className="cmp-handle" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 7-5 5 5 5" />
          <path d="m15 7 5 5-5 5" />
        </svg>
      </div>
    </div>
  );
};
