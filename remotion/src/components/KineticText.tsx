import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {StudioTheme} from '../lib/themes';

interface KineticTextProps {
  text: string;
  theme: StudioTheme;
  highlightWords?: string[];
  fontSize?: number;
  startFrame?: number;
  staggerFrames?: number;
  align?: 'left' | 'center';
  accent?: string;
  weight?: number;
}

export const KineticText: React.FC<KineticTextProps> = ({
  text,
  theme,
  highlightWords = [],
  fontSize = 58,
  startFrame = 0,
  staggerFrames = 3,
  align = 'center',
  accent,
  weight = 800,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const hlSet = new Set(highlightWords.map((w) => w.toLowerCase()));
  const accentColor = accent || theme.primary;

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        gap: `${Math.round(fontSize * 0.2)}px ${Math.round(fontSize * 0.24)}px`,
        textAlign: align,
        lineHeight: 1.12,
        letterSpacing: '-0.025em',
        fontWeight: weight,
        fontSize,
        fontFamily: 'Inter, "Noto Sans Devanagari", system-ui, sans-serif',
      }}
    >
      {words.map((word, idx) => {
        const local = frame - startFrame - idx * staggerFrames;
        const p = spring({
          frame: Math.max(0, local),
          fps,
          config: {damping: 14, stiffness: 180, mass: 0.7},
        });
        const visible = local >= 0 ? p : 0;
        const clean = word.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/gi, '');
        const isHL = hlSet.has(clean) || (clean.length > 3 && [...hlSet].some((h) => clean.includes(h)));

        return (
          <span
            key={`${word}-${idx}`}
            style={{
              display: 'inline-block',
              opacity: Math.min(1, visible * 1.4),
              transform: `translateY(${(1 - visible) * 28}px) scale(${0.88 + visible * 0.12})`,
              color: isHL ? accentColor : theme.text,
              textShadow: isHL && !theme.isLight ? `0 0 28px ${accentColor}55` : 'none',
              padding: isHL ? '0 8px' : '0',
              borderRadius: isHL ? 10 : 0,
              background: isHL ? `${accentColor}1a` : 'transparent',
              border: isHL ? `1px solid ${accentColor}40` : '1px solid transparent',
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
