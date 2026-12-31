import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {TerminalLine} from '../types';
import type {StudioTheme} from '../lib/themes';

interface TerminalWindowProps {
  lines: TerminalLine[];
  title?: string;
  theme: StudioTheme;
  width?: number | string;
  fontSize?: number;
  accent?: string;
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({
  lines,
  title = 'Windows PowerShell — Administrator',
  theme,
  width = '100%',
  fontSize = 26,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enter = spring({frame, fps, config: {damping: 15, stiffness: 130}});
  const accentColor = accent || theme.primary;

  const lineColors: Record<TerminalLine['type'], string> = {
    cmd: '#38bdf8',
    output: '#cbd5e1',
    success: '#34d399',
    error: '#fb7185',
    comment: '#64748b',
  };

  return (
    <div
      style={{
        width,
        borderRadius: 20,
        overflow: 'hidden',
        background: '#0a0f1c',
        border: `1.5px solid ${accentColor}44`,
        boxShadow: `0 30px 70px rgba(0,0,0,0.55), 0 0 40px ${accentColor}1a`,
        transform: `translateY(${(1 - enter) * 32}px) scale(${0.95 + enter * 0.05})`,
        opacity: Math.min(1, enter * 1.4),
        fontFamily: '"JetBrains Mono", "Fira Code", Consolas, monospace',
      }}
    >
      {/* Window chrome */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          background: 'rgba(30, 41, 59, 0.92)',
          borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
        }}
      >
        <div style={{display: 'flex', gap: 9, alignItems: 'center'}}>
          <span style={{width: 13, height: 13, borderRadius: '50%', background: '#ef4444'}} />
          <span style={{width: 13, height: 13, borderRadius: '50%', background: '#f59e0b'}} />
          <span style={{width: 13, height: 13, borderRadius: '50%', background: '#22c55e'}} />
        </div>
        <div style={{fontSize: 16, color: '#94a3b8', fontWeight: 500, letterSpacing: '0.02em'}}>
          {title}
        </div>
        <div
          style={{
            fontSize: 13,
            color: accentColor,
            padding: '2px 10px',
            borderRadius: 999,
            background: `${accentColor}1c`,
            fontWeight: 700,
          }}
        >
          PS 7.4
        </div>
      </div>

      {/* Terminal body */}
      <div style={{padding: '26px 28px', display: 'flex', flexDirection: 'column', gap: 14, minHeight: 220}}>
        {lines.map((line, i) => {
          const startSec = line.appearAt ?? i * 0.75 + 0.25;
          if (t < startSec) return null;
          const elapsed = t - startSec;
          const isTyped = line.type === 'cmd' || line.type === 'comment';
          const charsPerSec = 36;
          const shownCount = isTyped ? Math.min(line.text.length, Math.floor(elapsed * charsPerSec)) : line.text.length;
          const shownText = line.text.slice(0, shownCount);
          const showCursor = isTyped && shownCount < line.text.length && Math.floor(frame / 10) % 2 === 0;
          const fadeIn = Math.min(1, elapsed * 5);

          return (
            <div
              key={i}
              style={{
                fontSize,
                lineHeight: 1.45,
                color: lineColors[line.type],
                opacity: fadeIn,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {line.type === 'cmd' && (
                <span style={{color: '#22d3ee', fontWeight: 700, marginRight: 10}}>
                  {line.prompt || 'PS C:\\>'}
                </span>
              )}
              {line.type === 'success' && <span style={{marginRight: 8}}>✓</span>}
              {line.type === 'error' && <span style={{marginRight: 8}}>✕</span>}
              <span>{shownText}</span>
              {showCursor && (
                <span
                  style={{
                    display: 'inline-block',
                    width: fontSize * 0.5,
                    height: fontSize * 0.95,
                    background: accentColor,
                    marginLeft: 3,
                    verticalAlign: 'middle',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
