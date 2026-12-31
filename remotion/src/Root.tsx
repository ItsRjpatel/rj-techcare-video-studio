import React from 'react';
import {Composition} from 'remotion';
import {StudioVideo} from './compositions/StudioVideo';
import type {StudioVideoProps} from './types';

export const DEFAULT_STUDIO_PROPS: StudioVideoProps = {
  projectId: 'sample-default',
  title: 'Make Your Slow Windows PC Faster',
  topic: 'Windows Performance Optimization',
  templateId: 'windows-tips',
  theme: 'dark',
  language: 'en',
  fps: 30,
  width: 1080,
  height: 1920,
  durationInSeconds: 30,
  scenes: [
    {
      id: 's1',
      badge: 'WINDOWS TIP',
      title: 'Is Your Windows PC Running Slow?',
      subtitle: 'Fix lag in 30 seconds — no paid tools needed!',
      narration: 'Is your Windows PC running slow? Here are three fast fixes you can apply right now.',
      visualType: 'title',
      startTime: 0,
      duration: 6,
      transition: 'fade',
      triggerKeywords: ['Windows', 'Slow'],
      object3d: 'chip',
    },
    {
      id: 's2',
      badge: 'STEP 01',
      title: 'Disable Heavy Startup Apps',
      narration: 'First, press Control Shift Escape to open Task Manager and disable unnecessary startup apps.',
      visualType: 'shortcut',
      startTime: 6,
      duration: 8,
      transition: 'slide-up',
      shortcuts: [
        {keys: ['Ctrl', 'Shift', 'Esc'], label: 'Open Task Manager'},
        {keys: ['Win', 'R'], label: 'Run temp cleanup'},
      ],
      triggerKeywords: ['Task', 'Manager', 'startup'],
    },
    {
      id: 's3',
      badge: 'STEP 02',
      title: 'Run System File Repair',
      subtitle: 'Windows PowerShell — Admin',
      narration: 'Next, run sfc scannow in PowerShell to repair corrupted system files automatically.',
      visualType: 'terminal',
      startTime: 14,
      duration: 9,
      transition: 'slide-left',
      terminalLines: [
        {type: 'comment', text: '# Repair corrupted Windows files', appearAt: 0.2},
        {type: 'cmd', text: 'sfc /scannow', appearAt: 0.8},
        {type: 'output', text: 'Verification 100% complete.', appearAt: 3.5},
        {type: 'success', text: 'Corrupt files repaired successfully!', appearAt: 4.8},
      ],
      triggerKeywords: ['sfc', 'PowerShell'],
    },
    {
      id: 's4',
      badge: 'RJ TECHCARE',
      title: 'Follow for Daily IT Tips',
      subtitle: 'Save this reel & visit rjtechcare.tech',
      narration: 'Follow RJ TechCare for practical Windows, Azure, and IT tips.',
      visualType: 'cta',
      startTime: 23,
      duration: 7,
      transition: 'zoom',
    },
  ],
  words: [],
  overlays: [],
  brand: {
    name: 'RJ TechCare',
    website: 'https://rjtechcare.tech',
    primaryColor: '#00d4ff',
    secondaryColor: '#6366f1',
    accentColor: '#10b981',
    watermarkEnabled: true,
    watermarkOpacity: 0.92,
    showIntro: true,
    showOutro: true,
    ctaText: 'Follow for practical IT tips!',
    socialHandle: '@rjtechcare',
    contactEmail: '',
    contactPhone: '',
  },
  subtitles: {
    enabled: true,
    preset: 'karaoke',
    fontSize: 44,
    position: 'bottom',
    safeZoneBottom: 220,
    highlightColor: '#00d4ff',
    textColor: '#ffffff',
    maxWordsPerLine: 4,
    keywords: ['Windows', 'PowerShell', 'Task', 'Manager', 'sfc', 'RJ', 'TechCare'],
  },
};

const StudioVideoComp = StudioVideo as unknown as React.ComponentType<Record<string, unknown>>;

const calcMeta = ({props}: {props: Record<string, unknown>}) => {
  const p = props as unknown as StudioVideoProps;
  return {
    durationInFrames: Math.max(30, Math.round((p.durationInSeconds || 30) * (p.fps || 30))),
    fps: p.fps || 30,
  };
};

export const RemotionRoot: React.FC = () => {
  const baseProps = DEFAULT_STUDIO_PROPS as unknown as Record<string, unknown>;
  return (
    <>
      <Composition
        id="StudioVideoReels"
        component={StudioVideoComp}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={baseProps}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="StudioVideoLandscape"
        component={StudioVideoComp}
        durationInFrames={900}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{...baseProps, width: 1920, height: 1080}}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="StudioVideoSquare"
        component={StudioVideoComp}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1080}
        defaultProps={{...baseProps, width: 1080, height: 1080}}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="StudioVideoPortrait"
        component={StudioVideoComp}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={{...baseProps, width: 1080, height: 1350}}
        calculateMetadata={calcMeta}
      />
      <Composition
        id="StudioVideoPreview"
        component={StudioVideoComp}
        durationInFrames={900}
        fps={30}
        width={720}
        height={1280}
        defaultProps={{...baseProps, width: 720, height: 1280}}
        calculateMetadata={calcMeta}
      />
    </>
  );
};
