import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {SubtitleConfig, WordTimestamp} from '../types';
import {chunkWords} from '../lib/timing';

interface SubtitleOverlayProps {
  words: WordTimestamp[];
  config: SubtitleConfig;
  width: number;
  height: number;
}

export const SubtitleOverlay: React.FC<SubtitleOverlayProps> = ({words, config, width, height}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!config.enabled || !words.length) return null;

  const t = frame / fps;
  const chunks = chunkWords(words, config.maxWordsPerLine || 4);
  const activeChunk =
    chunks.find((c) => t >= c.start - 0.1 && t <= c.end + 0.35) ||
    chunks.find((c) => t >= c.start - 0.1 && t <= c.end + 0.8);

  if (!activeChunk) return null;

  const chunkStartFrame = Math.round(activeChunk.start * fps);
  const enter = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: {damping: 16, stiffness: 200},
  });

  const isPortrait = height > width;
  const scaledFont = Math.round((config.fontSize || 44) * (isPortrait ? 1 : 0.82));
  const posStyle: React.CSSProperties =
    config.position === 'top'
      ? {top: Math.round(height * 0.12)}
      : config.position === 'center'
        ? {top: '50%', transform: `translateY(-50%) scale(${0.95 + enter * 0.05})`}
        : {bottom: config.safeZoneBottom || (isPortrait ? 220 : 88)};

  const kwSet = new Set((config.keywords || []).map((k) => k.toLowerCase()));

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: '6%',
    right: '6%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 40,
    pointerEvents: 'none',
    ...posStyle,
  };

  const bgStyles: Record<SubtitleConfig['preset'], React.CSSProperties> = {
    karaoke: {
      background: 'rgba(6, 10, 20, 0.88)',
      border: '1.5px solid rgba(255,255,255,0.16)',
      padding: '14px 24px',
      borderRadius: 20,
      boxShadow: '0 14px 32px rgba(0,0,0,0.45)',
    },
    'bold-pop': {
      padding: '6px 14px',
      background: 'transparent',
    },
    minimal: {
      background: 'rgba(2, 6, 23, 0.55)',
      padding: '10px 20px',
      borderRadius: 12,
    },
    'neon-pill': {
      background: 'rgba(9, 13, 28, 0.88)',
      border: `2px solid ${config.highlightColor}`,
      boxShadow: `0 0 28px ${config.highlightColor}44`,
      padding: '14px 26px',
      borderRadius: 999,
    },
    boxed: {
      background: 'rgba(0, 0, 0, 0.88)',
      padding: '12px 22px',
      borderRadius: 8,
    },
  };

  return (
    <div style={containerStyle}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px 12px',
          maxWidth: isPortrait ? '96%' : '82%',
          textAlign: 'center',
          fontFamily: 'Inter, "Noto Sans Devanagari", system-ui, sans-serif',
          transform: config.position === 'center' ? undefined : `translateY(${(1 - enter) * 14}px) scale(${0.95 + enter * 0.05})`,
          ...bgStyles[config.preset || 'karaoke'],
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isCurrent = t >= w.start - 0.06 && t <= w.end + 0.08;
          const isPast = t > w.end + 0.08;
          const clean = w.word.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/gi, '');
          const isKeyword = w.highlight || kwSet.has(clean);
          const color = isCurrent
            ? config.highlightColor
            : isKeyword
              ? '#fbbf24'
              : isPast
                ? config.textColor
                : 'rgba(226, 232, 240, 0.72)';

          return (
            <span
              key={`${w.word}-${idx}-${w.start}`}
              style={{
                display: 'inline-block',
                fontSize: scaledFont,
                fontWeight: config.preset === 'minimal' ? 700 : 900,
                lineHeight: 1.18,
                color,
                padding: isCurrent && config.preset === 'karaoke' ? '2px 10px' : '0 2px',
                borderRadius: 10,
                background: isCurrent && config.preset === 'karaoke' ? `${config.highlightColor}28` : 'transparent',
                transform: isCurrent ? 'scale(1.09)' : 'scale(1)',
                textShadow:
                  config.preset === 'bold-pop'
                    ? '0 4px 18px rgba(0,0,0,0.92), 0 0 2px rgba(0,0,0,1)'
                    : isCurrent
                      ? `0 0 20px ${config.highlightColor}66`
                      : '0 2px 6px rgba(0,0,0,0.6)',
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};
