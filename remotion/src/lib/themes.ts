import type {StudioVideoProps} from '../types';

export interface StudioTheme {
  id: StudioVideoProps['theme'];
  name: string;
  bg: string;
  bgSecondary: string;
  cardBg: string;
  cardBorder: string;
  text: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
  gridColor: string;
  isLight: boolean;
}

export const STUDIO_THEMES: Record<StudioVideoProps['theme'], StudioTheme> = {
  dark: {
    id: 'dark',
    name: 'RJ Obsidian',
    bg: '#070b14',
    bgSecondary: '#0d1526',
    cardBg: 'rgba(15, 23, 42, 0.72)',
    cardBorder: 'rgba(0, 212, 255, 0.24)',
    text: '#f8fafc',
    muted: '#94a3b8',
    primary: '#00d4ff',
    secondary: '#6366f1',
    accent: '#10b981',
    gridColor: 'rgba(0, 212, 255, 0.07)',
    isLight: false,
  },
  cyber: {
    id: 'cyber',
    name: 'Volt Signal',
    bg: '#06080f',
    bgSecondary: '#111029',
    cardBg: 'rgba(18, 16, 40, 0.78)',
    cardBorder: 'rgba(168, 85, 247, 0.35)',
    text: '#ffffff',
    muted: '#a5b4fc',
    primary: '#a855f7',
    secondary: '#22d3ee',
    accent: '#f59e0b',
    gridColor: 'rgba(168, 85, 247, 0.09)',
    isLight: false,
  },
  cloud: {
    id: 'cloud',
    name: 'Azure Horizon',
    bg: '#041224',
    bgSecondary: '#0a2540',
    cardBg: 'rgba(10, 37, 64, 0.72)',
    cardBorder: 'rgba(56, 189, 248, 0.30)',
    text: '#f0f9ff',
    muted: '#7dd3fc',
    primary: '#38bdf8',
    secondary: '#0ea5e9',
    accent: '#34d399',
    gridColor: 'rgba(56, 189, 248, 0.08)',
    isLight: false,
  },
  slate: {
    id: 'slate',
    name: 'Studio Carbon',
    bg: '#0c0f12',
    bgSecondary: '#171c22',
    cardBg: 'rgba(23, 28, 34, 0.80)',
    cardBorder: 'rgba(148, 163, 184, 0.22)',
    text: '#f1f5f9',
    muted: '#94a3b8',
    primary: '#22c55e',
    secondary: '#3b82f6',
    accent: '#eab308',
    gridColor: 'rgba(148, 163, 184, 0.06)',
    isLight: false,
  },
  light: {
    id: 'light',
    name: 'Clean Daylight',
    bg: '#f8fafc',
    bgSecondary: '#e2e8f0',
    cardBg: 'rgba(255, 255, 255, 0.88)',
    cardBorder: 'rgba(15, 23, 42, 0.12)',
    text: '#0f172a',
    muted: '#475569',
    primary: '#0284c7',
    secondary: '#4f46e5',
    accent: '#059669',
    gridColor: 'rgba(15, 23, 42, 0.05)',
    isLight: true,
  },
};

export function getTheme(name: StudioVideoProps['theme'], primaryOverride?: string): StudioTheme {
  const base = STUDIO_THEMES[name] || STUDIO_THEMES.dark;
  if (primaryOverride && /^#[0-9a-fA-F]{6}$/.test(primaryOverride)) {
    return {...base, primary: primaryOverride};
  }
  return base;
}
