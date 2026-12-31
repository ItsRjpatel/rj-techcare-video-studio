export type AspectPreset = 'reels' | 'landscape' | 'square' | 'portrait' | 'preview';

export type SceneVisualType =
  | 'title'
  | 'kinetic'
  | 'terminal'
  | 'code'
  | 'shortcut'
  | 'network'
  | 'architecture'
  | 'stats'
  | 'checklist'
  | 'comparison'
  | 'timeline'
  | 'scene3d'
  | 'broll'
  | 'cta';

export type TransitionType = 'fade' | 'slide-up' | 'slide-left' | 'zoom' | 'wipe' | 'none';

export type SubtitlePreset = 'karaoke' | 'bold-pop' | 'minimal' | 'neon-pill' | 'boxed';

export interface WordTimestamp {
  word: string;
  start: number; // seconds
  end: number;   // seconds
  confidence?: number;
  highlight?: boolean;
}

export interface TerminalLine {
  prompt?: string;
  text: string;
  type: 'cmd' | 'output' | 'success' | 'error' | 'comment';
  appearAt?: number; // relative seconds inside scene
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  icon?: string;
  color?: string;
  x?: number; // 0-100 percentage
  y?: number; // 0-100 percentage
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  animated?: boolean;
  color?: string;
}

export interface StatItem {
  label: string;
  value: string;
  percent: number;
  color?: string;
}

export interface SceneItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  narration: string;
  visualType: SceneVisualType;
  startTime: number; // seconds
  duration: number;  // seconds
  transition: TransitionType;
  accentColor?: string;
  triggerKeywords?: string[];
  bullets?: string[];
  terminalLines?: TerminalLine[];
  codeSnippet?: string;
  codeLanguage?: string;
  shortcuts?: {keys: string[]; label: string}[];
  diagramNodes?: DiagramNode[];
  diagramEdges?: DiagramEdge[];
  stats?: StatItem[];
  beforeLabel?: string;
  afterLabel?: string;
  beforeItems?: string[];
  afterItems?: string[];
  object3d?: 'cube' | 'torus' | 'network-sphere' | 'server-rack' | 'chip';
  text3d?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  soundEffect?: 'none' | 'whoosh' | 'pop' | 'click' | 'chime';
  cameraMotion?: 'static' | 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right';
  icon?: string;
}

export interface TimelineOverlay {
  id: string;
  track: 'text' | 'image' | 'video' | 'sfx' | 'music' | 'animation2d' | 'animation3d';
  label: string;
  startTime: number;
  duration: number;
  text?: string;
  src?: string;
  color?: string;
  volume?: number;
  x?: number;
  y?: number;
}

export interface BrandConfig {
  name: string;
  website: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoUrl?: string;
  watermarkEnabled: boolean;
  watermarkOpacity: number;
  showIntro: boolean;
  showOutro: boolean;
  ctaText: string;
  socialHandle: string;
  contactEmail: string;
  contactPhone: string;
}

export interface SubtitleConfig {
  enabled: boolean;
  preset: SubtitlePreset;
  fontSize: number;
  position: 'bottom' | 'center' | 'top';
  safeZoneBottom: number; // pixels
  highlightColor: string;
  textColor: string;
  maxWordsPerLine: number;
  keywords: string[];
}

export interface AvatarConfig {
  enabled: boolean;
  src?: string;
  mediaType: 'image' | 'video';
  position: 'bottom-right' | 'bottom-left' | 'top-right';
  size: number;
  shape: 'circle' | 'rounded';
  borderColor?: string;
}

export interface StudioVideoProps {
  projectId: string;
  title: string;
  topic: string;
  templateId: string;
  theme: 'dark' | 'light' | 'cyber' | 'cloud' | 'slate';
  language: 'en' | 'hi' | 'hinglish';
  fps: number;
  width: number;
  height: number;
  durationInSeconds: number;
  voiceoverUrl?: string;
  musicUrl?: string;
  musicVolume?: number;
  voiceoverVolume?: number;
  scenes: SceneItem[];
  words: WordTimestamp[];
  overlays?: TimelineOverlay[];
  brand: BrandConfig;
  subtitles: SubtitleConfig;
  avatar?: AvatarConfig;
  showSafeZones?: boolean;
}
