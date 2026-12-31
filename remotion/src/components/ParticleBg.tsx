import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {StudioTheme} from '../lib/themes';

const PARTICLES = Array.from({length: 28}, (_, i) => ({
  id: i,
  x: ((i * 37.3) % 100),
  y: ((i * 53.7) % 100),
  size: 2 + (i % 4) * 1.4,
  speedX: ((i % 5) - 2) * 0.14,
  speedY: -0.18 - (i % 3) * 0.1,
  phase: i * 0.85,
  opacity: 0.15 + (i % 5) * 0.08,
}));

export const ParticleBg: React.FC<{theme: StudioTheme; accent?: string}> = ({theme, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const glowColor = accent || theme.primary;

  const orb1X = 18 + Math.sin(t * 0.35) * 8;
  const orb1Y = 20 + Math.cos(t * 0.28) * 6;
  const orb2X = 82 + Math.cos(t * 0.3) * 7;
  const orb2Y = 76 + Math.sin(t * 0.24) * 6;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${theme.bg} 0%, ${theme.bgSecondary} 55%, ${theme.bg} 100%)`,
        overflow: 'hidden',
      }}
    >
      {/* Subtle Radial Glows */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `
            radial-gradient(circle at ${orb1X}% ${orb1Y}%, ${glowColor}26 0%, transparent 45%),
            radial-gradient(circle at ${orb2X}% ${orb2Y}%, ${theme.secondary}28 0%, transparent 48%)
          `,
        }}
      />

      {/* Precision Tech Grid */}
      <div
        style={{
          position: 'absolute',
          inset: -56,
          backgroundImage: `
            linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px),
            linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)
          `,
          backgroundSize: '56px 56px',
          transform: `translate3d(${(t * 6) % 56}px, ${(t * 4) % 56}px, 0)`,
        }}
      />

      {/* Deterministic Drifting Particles */}
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        {PARTICLES.map((p) => {
          const px = (p.x + t * p.speedX * 10 + 200) % 100;
          const py = (p.y + t * p.speedY * 10 + 200) % 100;
          const pulse = 0.65 + 0.35 * Math.sin(t * 2 + p.phase);
          return (
            <circle
              key={p.id}
              cx={px}
              cy={py}
              r={p.size * 0.14}
              fill={p.id % 3 === 0 ? glowColor : theme.secondary}
              opacity={p.opacity * pulse}
            />
          );
        })}
      </svg>

      {/* Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: theme.isLight
            ? 'radial-gradient(circle at center, transparent 55%, rgba(15,23,42,0.08) 100%)'
            : 'radial-gradient(circle at center, transparent 48%, rgba(2,6,23,0.65) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
