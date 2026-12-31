import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {StudioTheme} from '../lib/themes';

interface ShortcutItem {
  keys: string[];
  label: string;
}

export const KeyboardShortcut: React.FC<{
  shortcuts: ShortcutItem[];
  theme: StudioTheme;
  accent?: string;
  compact?: boolean;
}> = ({shortcuts, theme, accent, compact = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const accentColor = accent || theme.primary;

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: compact ? 14 : 20, width: '100%'}}>
      {shortcuts.map((sc, idx) => {
        const start = idx * 14;
        const enter = spring({
          frame: Math.max(0, frame - start),
          fps,
          config: {damping: 13, stiffness: 170},
        });
        const pressPulse = frame > start + 18 && frame < start + 34 ? Math.sin(((frame - start - 18) / 16) * Math.PI) : 0;

        return (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
              padding: compact ? '16px 22px' : '22px 28px',
              borderRadius: 18,
              background: theme.cardBg,
              border: `1.5px solid ${pressPulse > 0.2 ? accentColor : theme.cardBorder}`,
              boxShadow: pressPulse > 0.2 ? `0 0 32px ${accentColor}38` : '0 14px 36px rgba(0,0,0,0.28)',
              opacity: Math.min(1, enter * 1.4),
              transform: `translateX(${(1 - enter) * -36}px)`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap'}}>
              {sc.keys.map((k, kIdx) => (
                <React.Fragment key={kIdx}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: compact ? 52 : 64,
                      height: compact ? 48 : 58,
                      padding: '0 16px',
                      borderRadius: 12,
                      fontFamily: '"JetBrains Mono", monospace',
                      fontWeight: 800,
                      fontSize: compact ? 22 : 26,
                      color: theme.isLight ? '#0f172a' : '#f8fafc',
                      background: theme.isLight
                        ? 'linear-gradient(180deg, #ffffff 0%, #e2e8f0 100%)'
                        : 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                      border: `1.5px solid ${accentColor}77`,
                      boxShadow: `0 ${6 - pressPulse * 4}px 0 ${accentColor}44, 0 10px 20px rgba(0,0,0,0.3)`,
                      transform: `translateY(${pressPulse * 4}px)`,
                    }}
                  >
                    {k}
                  </span>
                  {kIdx < sc.keys.length - 1 && (
                    <span style={{color: theme.muted, fontSize: 24, fontWeight: 700}}>+</span>
                  )}
                </React.Fragment>
              ))}
            </div>
            <div
              style={{
                fontSize: compact ? 22 : 26,
                fontWeight: 700,
                color: theme.text,
                textAlign: 'right',
                flex: 1,
              }}
            >
              {sc.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};
