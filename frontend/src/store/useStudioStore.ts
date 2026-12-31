import {create} from 'zustand';
import type {
  AspectPreset,
  AvatarConfig,
  BrandConfig,
  SceneItem,
  StudioVideoProps,
  SubtitleConfig,
  TimelineOverlay,
  WordTimestamp,
} from '@remotion-studio/types';
import {DEFAULT_STUDIO_PROPS} from '@remotion-studio/Root';
import {api} from '../api/client';

export const ASPECT_PRESETS: Record<AspectPreset, {label: string; width: number; height: number; tag: string}> = {
  reels: {label: 'Reels / Shorts', width: 1080, height: 1920, tag: '9:16'},
  landscape: {label: 'YouTube HD', width: 1920, height: 1080, tag: '16:9'},
  square: {label: 'Square Post', width: 1080, height: 1080, tag: '1:1'},
  portrait: {label: 'IG Portrait', width: 1080, height: 1350, tag: '4:5'},
  preview: {label: '720p Fast', width: 720, height: 1280, tag: '720p'},
};

export type ActivePanel =
  | 'scenes'
  | 'templates'
  | 'script'
  | 'voice'
  | 'media'
  | 'screen'
  | 'avatar'
  | 'batch'
  | 'social';

interface StudioState {
  project: StudioVideoProps;
  aspectPreset: AspectPreset;
  selectedSceneId: string | null;
  activePanel: ActivePanel;
  playheadSec: number;
  isPlaying: boolean;
  timelineZoom: number;
  waveformPeaks: number[];
  activeVoiceAssetId: string | null;
  saveStatus: 'saved' | 'saving' | 'dirty' | 'error';
  toast: {msg: string; kind: 'ok' | 'err' | 'info'} | null;

  // Undo / Redo stacks
  past: StudioVideoProps[];
  future: StudioVideoProps[];

  // Actions
  setActivePanel: (p: ActivePanel) => void;
  setSelectedSceneId: (id: string | null) => void;
  setPlayheadSec: (s: number) => void;
  setIsPlaying: (v: boolean) => void;
  setTimelineZoom: (z: number) => void;
  setWaveformPeaks: (peaks: number[], assetId?: string | null) => void;
  notify: (msg: string, kind?: 'ok' | 'err' | 'info') => void;
  clearToast: () => void;

  loadProject: (proj: StudioVideoProps) => void;
  updateProject: (updater: (p: StudioVideoProps) => StudioVideoProps, recordUndo?: boolean) => void;
  setAspectPreset: (preset: AspectPreset) => void;
  updateScene: (id: string, patch: Partial<SceneItem>) => void;
  addScene: (scene?: Partial<SceneItem>) => void;
  deleteScene: (id: string) => void;
  duplicateScene: (id: string) => void;
  moveScene: (fromIdx: number, toIdx: number) => void;
  recalcTimeline: (scenes: SceneItem[]) => {scenes: SceneItem[]; total: number};
  addOverlay: (ov: TimelineOverlay) => void;
  deleteOverlay: (id: string) => void;
  updateBrand: (patch: Partial<BrandConfig>) => void;
  updateSubtitles: (patch: Partial<SubtitleConfig>) => void;
  updateAvatar: (patch: Partial<AvatarConfig>) => void;
  setWords: (words: WordTimestamp[]) => void;

  undo: () => void;
  redo: () => void;
  saveNow: () => Promise<void>;
}

let autosaveTimer: ReturnType<typeof setTimeout> | null = null;

function recalc(scenes: SceneItem[]): {scenes: SceneItem[]; total: number} {
  let t = 0;
  const fixed = scenes.map((s) => {
    const dur = Math.max(1, Number(s.duration) || 4);
    const next = {...s, startTime: Number(t.toFixed(2)), duration: Number(dur.toFixed(2))};
    t += dur;
    return next;
  });
  return {scenes: fixed, total: Number(Math.max(5, t).toFixed(2))};
}

export const useStudioStore = create<StudioState>((set, get) => ({
  project: structuredClone(DEFAULT_STUDIO_PROPS),
  aspectPreset: 'reels',
  selectedSceneId: DEFAULT_STUDIO_PROPS.scenes[0]?.id || null,
  activePanel: 'scenes',
  playheadSec: 0,
  isPlaying: false,
  timelineZoom: 28, // px per second
  waveformPeaks: [],
  activeVoiceAssetId: null,
  saveStatus: 'saved',
  toast: null,
  past: [],
  future: [],

  setActivePanel: (activePanel) => set({activePanel}),
  setSelectedSceneId: (selectedSceneId) => set({selectedSceneId}),
  setPlayheadSec: (playheadSec) => set({playheadSec}),
  setIsPlaying: (isPlaying) => set({isPlaying}),
  setTimelineZoom: (timelineZoom) => set({timelineZoom: Math.max(12, Math.min(90, timelineZoom))}),
  setWaveformPeaks: (waveformPeaks, assetId) =>
    set((st) => ({waveformPeaks, activeVoiceAssetId: assetId !== undefined ? assetId : st.activeVoiceAssetId})),
  notify: (msg, kind = 'ok') => {
    set({toast: {msg, kind}});
    setTimeout(() => {
      if (get().toast?.msg === msg) set({toast: null});
    }, 3400);
  },
  clearToast: () => set({toast: null}),

  loadProject: (proj) => {
    const preset: AspectPreset =
      proj.width === 1920 && proj.height === 1080
        ? 'landscape'
        : proj.width === 1080 && proj.height === 1080
          ? 'square'
          : proj.width === 1080 && proj.height === 1350
            ? 'portrait'
            : proj.width === 720
              ? 'preview'
              : 'reels';
    set({
      project: structuredClone(proj),
      aspectPreset: preset,
      selectedSceneId: proj.scenes[0]?.id || null,
      playheadSec: 0,
      past: [],
      future: [],
      saveStatus: 'saved',
    });
  },

  updateProject: (updater, recordUndo = true) => {
    const curr = get().project;
    const next = updater(structuredClone(curr));
    set((st) => ({
      project: next,
      saveStatus: 'dirty',
      past: recordUndo ? [...st.past.slice(-29), curr] : st.past,
      future: recordUndo ? [] : st.future,
    }));

    if (autosaveTimer) clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      void get().saveNow();
    }, 1600);
  },

  setAspectPreset: (aspectPreset) => {
    const meta = ASPECT_PRESETS[aspectPreset];
    get().updateProject((p) => ({
      ...p,
      width: meta.width,
      height: meta.height,
      subtitles: {
        ...p.subtitles,
        safeZoneBottom: meta.height > meta.width ? (meta.height >= 1900 ? 220 : 140) : 76,
      },
    }));
    set({aspectPreset});
  },

  recalcTimeline: recalc,

  updateScene: (id, patch) => {
    get().updateProject((p) => {
      const mapped = p.scenes.map((s) => (s.id === id ? {...s, ...patch} : s));
      const {scenes, total} = recalc(mapped);
      return {...p, scenes, durationInSeconds: total};
    });
  },

  addScene: (partial) => {
    const id = `sc-${Date.now().toString(36)}`;
    get().updateProject((p) => {
      const newScene: SceneItem = {
        id,
        badge: partial?.badge || 'NEW SCENE',
        title: partial?.title || 'Key Technical Point',
        subtitle: partial?.subtitle || 'Edit this scene in the Inspector',
        narration: partial?.narration || 'Explain your next technical point clearly here.',
        visualType: partial?.visualType || 'kinetic',
        startTime: p.durationInSeconds,
        duration: partial?.duration || 6,
        transition: partial?.transition || 'slide-up',
        triggerKeywords: partial?.triggerKeywords || [],
        ...partial,
      };
      const {scenes, total} = recalc([...p.scenes, newScene]);
      return {...p, scenes, durationInSeconds: total};
    });
    set({selectedSceneId: id});
  },

  deleteScene: (id) => {
    const st = get();
    if (st.project.scenes.length <= 1) {
      st.notify('Keep at least one scene in the timeline.', 'info');
      return;
    }
    st.updateProject((p) => {
      const {scenes, total} = recalc(p.scenes.filter((s) => s.id !== id));
      return {...p, scenes, durationInSeconds: total};
    });
    if (st.selectedSceneId === id) {
      set({selectedSceneId: get().project.scenes[0]?.id || null});
    }
  },

  duplicateScene: (id) => {
    const target = get().project.scenes.find((s) => s.id === id);
    if (!target) return;
    const newId = `sc-${Date.now().toString(36)}`;
    get().updateProject((p) => {
      const idx = p.scenes.findIndex((s) => s.id === id);
      const copy = {...structuredClone(target), id: newId, title: `${target.title} (Copy)`};
      const list = [...p.scenes.slice(0, idx + 1), copy, ...p.scenes.slice(idx + 1)];
      const {scenes, total} = recalc(list);
      return {...p, scenes, durationInSeconds: total};
    });
    set({selectedSceneId: newId});
  },

  moveScene: (fromIdx, toIdx) => {
    get().updateProject((p) => {
      if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= p.scenes.length || toIdx >= p.scenes.length) {
        return p;
      }
      const list = [...p.scenes];
      const [moved] = list.splice(fromIdx, 1);
      list.splice(toIdx, 0, moved);
      const {scenes, total} = recalc(list);
      return {...p, scenes, durationInSeconds: total};
    });
  },

  addOverlay: (ov) => {
    get().updateProject((p) => ({...p, overlays: [...(p.overlays || []), ov]}));
  },

  deleteOverlay: (id) => {
    get().updateProject((p) => ({...p, overlays: (p.overlays || []).filter((o) => o.id !== id)}));
  },

  updateBrand: (patch) => {
    get().updateProject((p) => ({...p, brand: {...p.brand, ...patch}}));
  },

  updateSubtitles: (patch) => {
    get().updateProject((p) => ({...p, subtitles: {...p.subtitles, ...patch}}));
  },

  updateAvatar: (patch) => {
    get().updateProject((p) => ({
      ...p,
      avatar: {
        enabled: p.avatar?.enabled ?? false,
        mediaType: p.avatar?.mediaType ?? 'image',
        position: p.avatar?.position ?? 'bottom-right',
        size: p.avatar?.size ?? 190,
        shape: p.avatar?.shape ?? 'circle',
        ...p.avatar,
        ...patch,
      },
    }));
  },

  setWords: (words) => {
    get().updateProject((p) => ({...p, words}));
  },

  undo: () => {
    const {past, project, future} = get();
    if (!past.length) return;
    const prev = past[past.length - 1];
    set({
      project: prev,
      past: past.slice(0, -1),
      future: [project, ...future.slice(0, 29)],
      saveStatus: 'dirty',
    });
  },

  redo: () => {
    const {past, project, future} = get();
    if (!future.length) return;
    const next = future[0];
    set({
      project: next,
      past: [...past, project],
      future: future.slice(1),
      saveStatus: 'dirty',
    });
  },

  saveNow: async () => {
    const proj = get().project;
    set({saveStatus: 'saving'});
    try {
      await api.saveProject(proj);
      set({saveStatus: 'saved'});
    } catch {
      set({saveStatus: 'error'});
    }
  },
}));
