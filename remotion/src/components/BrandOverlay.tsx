import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BrandConfig} from '../types';
import type {StudioTheme} from '../lib/themes';

export const BrandWatermark: React.FC<{brand: BrandConfig; theme: StudioTheme; width: number; height: number}> = ({
  brand,
  theme,
  width,
  height,
}) => {
  if (!brand.watermarkEnabled) return null;
  const isPortrait = height > width;

  return (
    <div
      style={{
        position: 'absolute',
        top: isPortrait ? 58 : 34,
        left: isPortrait ? 44 : 42,
        right: isPortrait ? 44 : 42,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        opacity: Math.max(0.2, Math.min(1, brand.watermarkOpacity ?? 0.9)),
        zIndex: 35,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '8px 18px',
          borderRadius: 999,
          background: theme.isLight ? 'rgba(255,255,255,0.92)' : 'rgba(9, 13, 24, 0.86)',
          border: `1px solid ${brand.primaryColor}55`,
        }}
      >
        {brand.logoUrl ? (
          <img src={brand.logoUrl} alt={brand.name} style={{width: 28, height: 28, borderRadius: 7, objectFit: 'cover'}} />
        ) : (
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.secondaryColor})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#03121e',
              fontSize: 13,
              fontWeight: 900,
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            RJ
          </div>
        )}
        <span style={{fontSize: 19, fontWeight: 800, color: theme.text, letterSpacing: '-0.01em'}}>
          {brand.name}
        </span>
      </div>

      {brand.website && (
        <div
          style={{
            fontSize: 16,
            fontWeight: 600,
            color: brand.primaryColor,
            fontFamily: '"JetBrains Mono", monospace',
            padding: '7px 14px',
            borderRadius: 999,
            background: theme.isLight ? 'rgba(255,255,255,0.75)' : 'rgba(9, 13, 24, 0.62)',
            border: `1px solid ${theme.cardBorder}`,
          }}
        >
          {brand.website.replace(/^https?:\/\//, '')}
        </div>
      )}
    </div>
  );
};

export const BrandCTA: React.FC<{brand: BrandConfig; theme: StudioTheme; ctaText?: string}> = ({
  brand,
  theme,
  ctaText,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 13, stiffness: 150}});
  const pulse = 1 + Math.sin((frame / fps) * 4) * 0.025;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 24,
        textAlign: 'center',
        transform: `scale(${0.88 + enter * 0.12})`,
        opacity: Math.min(1, enter * 1.4),
      }}
    >
      <div
        style={{
          width: 108,
          height: 108,
          borderRadius: 28,
          background: `linear-gradient(135deg, ${brand.primaryColor}, ${brand.secondaryColor})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#03121e',
          fontSize: 42,
          fontWeight: 900,
          boxShadow: `0 0 54px ${brand.primaryColor}66`,
          fontFamily: '"JetBrains Mono", monospace',
        }}
      >
        RJ
      </div>
      <div style={{fontSize: 56, fontWeight: 900, color: theme.text, letterSpacing: '-0.03em'}}>
        {brand.name}
      </div>
      <div
        style={{
          fontSize: 30,
          fontWeight: 800,
          color: '#04101a',
          background: `linear-gradient(90deg, ${brand.primaryColor}, ${brand.accentColor})`,
          padding: '18px 40px',
          borderRadius: 999,
          boxShadow: `0 18px 40px ${brand.primaryColor}44`,
          transform: `scale(${pulse})`,
        }}
      >
        {ctaText || brand.ctaText || 'Follow for more IT & Tech tips!'}
      </div>
      <div style={{fontSize: 26, fontWeight: 700, color: brand.primaryColor, fontFamily: '"JetBrains Mono", monospace'}}>
        {brand.website}
      </div>
      {brand.socialHandle && (
        <div style={{fontSize: 22, color: theme.muted, fontWeight: 600}}>{brand.socialHandle}</div>
      )}
    </div>
  );
};
