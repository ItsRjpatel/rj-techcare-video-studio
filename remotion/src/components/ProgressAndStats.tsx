import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {StatItem} from '../types';
import type {StudioTheme} from '../lib/themes';

export const StatsChart: React.FC<{stats: StatItem[]; theme: StudioTheme; accent?: string}> = ({
  stats,
  theme,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const accentColor = accent || theme.primary;

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 22, width: '100%'}}>
      {stats.map((s, i) => {
        const p = spring({
          frame: Math.max(0, frame - i * 8),
          fps,
          config: {damping: 16, stiffness: 120},
        });
        const barColor = s.color || (i % 2 === 0 ? accentColor : theme.secondary);
        return (
          <div
            key={i}
            style={{
              padding: '18px 24px',
              borderRadius: 18,
              background: theme.cardBg,
              border: `1px solid ${theme.cardBorder}`,
              opacity: Math.min(1, p * 1.4),
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12}}>
              <span style={{fontSize: 25, fontWeight: 700, color: theme.text}}>{s.label}</span>
              <span style={{fontSize: 30, fontWeight: 900, color: barColor, fontFamily: '"JetBrains Mono", monospace'}}>
                {s.value}
              </span>
            </div>
            <div
              style={{
                width: '100%',
                height: 16,
                borderRadius: 999,
                background: theme.isLight ? '#e2e8f0' : 'rgba(148,163,184,0.16)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${Math.max(4, Math.min(100, s.percent * p))}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: `linear-gradient(90deg, ${barColor}, ${theme.accent})`,
                  boxShadow: `0 0 18px ${barColor}77`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const ChecklistCards: React.FC<{items: string[]; theme: StudioTheme; accent?: string}> = ({
  items,
  theme,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const accentColor = accent || theme.primary;

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 16, width: '100%'}}>
      {items.map((item, i) => {
        const p = spring({
          frame: Math.max(0, frame - i * 8),
          fps,
          config: {damping: 14, stiffness: 150},
        });
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              padding: '20px 24px',
              borderRadius: 18,
              background: theme.cardBg,
              border: `1.5px solid ${theme.cardBorder}`,
              opacity: Math.min(1, p * 1.5),
              transform: `translateX(${(1 - p) * -32}px)`,
              boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: `${accentColor}22`,
                border: `2px solid ${accentColor}`,
                color: accentColor,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 22,
                flexShrink: 0,
              }}
            >
              {i + 1}
            </div>
            <div style={{fontSize: 26, fontWeight: 700, color: theme.text, lineHeight: 1.25}}>{item}</div>
          </div>
        );
      })}
    </div>
  );
};

export const ComparisonView: React.FC<{
  beforeLabel?: string;
  afterLabel?: string;
  beforeItems?: string[];
  afterItems?: string[];
  theme: StudioTheme;
}> = ({beforeLabel = 'Before', afterLabel = 'After', beforeItems = [], afterItems = [], theme}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const leftP = spring({frame, fps, config: {damping: 14, stiffness: 140}});
  const rightP = spring({frame: Math.max(0, frame - 10), fps, config: {damping: 14, stiffness: 140}});

  return (
    <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, width: '100%'}}>
      <div
        style={{
          padding: 24,
          borderRadius: 20,
          background: 'rgba(239,68,68,0.1)',
          border: '1.5px solid rgba(239,68,68,0.45)',
          transform: `translateY(${(1 - leftP) * 28}px)`,
          opacity: Math.min(1, leftP * 1.4),
        }}
      >
        <div style={{fontSize: 22, fontWeight: 900, color: '#f87171', marginBottom: 14}}>✕ {beforeLabel}</div>
        {beforeItems.map((item, i) => (
          <div key={i} style={{fontSize: 22, color: theme.text, marginBottom: 12, lineHeight: 1.3}}>
            • {item}
          </div>
        ))}
      </div>
      <div
        style={{
          padding: 24,
          borderRadius: 20,
          background: 'rgba(16,185,129,0.12)',
          border: '1.5px solid rgba(16,185,129,0.5)',
          transform: `translateY(${(1 - rightP) * 28}px)`,
          opacity: Math.min(1, rightP * 1.4),
        }}
      >
        <div style={{fontSize: 22, fontWeight: 900, color: '#34d399', marginBottom: 14}}>✓ {afterLabel}</div>
        {afterItems.map((item, i) => (
          <div key={i} style={{fontSize: 22, color: theme.text, marginBottom: 12, lineHeight: 1.3}}>
            • {item}
          </div>
        ))}
      </div>
    </div>
  );
};
