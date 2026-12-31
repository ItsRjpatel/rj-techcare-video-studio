import React from 'react';
import {Img, OffthreadVideo, useCurrentFrame, useVideoConfig} from 'remotion';
import type {AvatarConfig} from '../types';

export const AvatarPiP: React.FC<{avatar?: AvatarConfig; width: number; height: number}> = ({
  avatar,
  width,
  height,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (!avatar?.enabled || !avatar.src) return null;

  const size = Math.min(avatar.size || 190, Math.round(Math.min(width, height) * 0.28));
  const isPortrait = height > width;
  const pos: React.CSSProperties =
    avatar.position === 'bottom-left'
      ? {left: 36, bottom: isPortrait ? 360 : 120}
      : avatar.position === 'top-right'
        ? {right: 36, top: isPortrait ? 130 : 96}
        : {right: 36, bottom: isPortrait ? 360 : 120};
  const border = avatar.borderColor || '#00d4ff';
  const pulse = 1 + Math.sin((frame / fps) * 3) * 0.015;

  return (
    <div
      style={{
        position: 'absolute',
        ...pos,
        width: size,
        height: size,
        borderRadius: avatar.shape === 'circle' ? '50%' : 24,
        overflow: 'hidden',
        border: `4px solid ${border}`,
        boxShadow: `0 18px 44px rgba(0,0,0,0.5), 0 0 24px ${border}44`,
        zIndex: 38,
        transform: `scale(${pulse})`,
        background: '#0f172a',
      }}
    >
      {avatar.mediaType === 'video' ? (
        <OffthreadVideo src={avatar.src} style={{width: '100%', height: '100%', objectFit: 'cover'}} muted />
      ) : (
        <Img src={avatar.src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      )}
    </div>
  );
};
