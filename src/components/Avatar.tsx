import React from 'react';
import { AvatarSpec } from '../types';

interface AvatarProps {
  spec: AvatarSpec;
  size: number;
  alt?: string;
  className?: string;
}

const parsePct = (v?: string): number | null => {
  if (!v || !v.endsWith('%')) return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

export const Avatar: React.FC<AvatarProps> = ({ spec, size, alt = '', className = '' }) => {
  const w = parsePct(spec.crop?.width);
  const h = parsePct(spec.crop?.height);
  const l = parsePct(spec.crop?.left) ?? 0;
  const t = parsePct(spec.crop?.top) ?? 0;

  const isZoomCrop = w !== null && h !== null && w > 112 && h > 112;

  let objPos = spec.crop?.objectPosition || '50% 20%';
  if (!spec.crop?.objectPosition && spec.crop && !isZoomCrop) {
    const posX = w && w > 100.5 ? Math.min(100, Math.max(0, (-l / (w - 100)) * 100)) : 50;
    const posY = h && h > 100.5 ? Math.min(100, Math.max(0, (-t / (h - 100)) * 100)) : 20;
    objPos = `${Math.round(posX)}% ${Math.round(posY)}%`;
  }

  return (
    <div
      className={`avatar-box ${spec.shape} ${className}`}
      style={{
        width: size,
        height: size,
        minWidth: size,
        minHeight: size,
        flexShrink: 0,
      }}
    >
      {spec.type === 'monogram' ? (
        <div
          className="avatar-monogram"
          style={{
            backgroundColor: spec.bg || '#e1b1de',
            color: spec.color || '#90378a',
            fontSize: Math.round(size * 0.36),
          }}
        >
          {spec.letter}
        </div>
      ) : isZoomCrop ? (
        <img
          src={spec.src}
          alt={alt}
          className="avatar-img-crop"
          style={{
            width: spec.crop?.width ?? '100%',
            height: spec.crop?.height ?? '100%',
            left: spec.crop?.left ?? '0',
            top: spec.crop?.top ?? '0',
            objectFit: 'cover',
          }}
        />
      ) : (
        <img
          src={spec.src}
          alt={alt}
          className="avatar-img-fill"
          style={{ objectPosition: objPos }}
        />
      )}
    </div>
  );
};
