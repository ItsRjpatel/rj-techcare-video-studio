import type {StudioVideoProps, WordTimestamp} from '@remotion-studio/types';

const API = '/api';

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const data = await res.json();
      msg = data.detail || msg;
    } catch {
      msg = await res.text().catch(() => msg);
    }
    throw new Error(msg);
  }
  return res.json();
}

export interface ProjectSummary {
  id: string;
  title: string;
  topic: string;
  template_id: string;
  language: string;
  duration_seconds: number;
  thumbnail_url: string;
  is_sample: number;
  updated_at: string;
}

export interface AssetItem {
  id: string;
  filename: string;
  original_name: string;
  kind: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  duration_seconds: number;
  source: string;
  license: string;
  attribution: string;
  meta: {peaks?: number[]; silences?: {start: number; end: number; duration: number}[]};
}

export interface RenderJob {
  id: string;
  project_id: string;
  project_title: string;
  preset: string;
  codec: string;
  fps: number;
  quality: string;
  status: string;
  progress: number;
  eta_seconds: number;
  output_url: string;
  thumbnail_url: string;
  logs: string;
  error: string;
  created_at: string;
}

export const api = {
  health: () => req<{status: string}>(`${API}/health`),
  systemCheck: () => req<any>(`${API}/system/check`),

  listProjects: () => req<{projects: ProjectSummary[]}>(`${API}/projects`),
  getProject: (id: string) => req<{id: string; data: StudioVideoProps}>(`${API}/projects/${id}`),
  saveProject: (project: StudioVideoProps) =>
    req<{id: string; updated_at: string; data: StudioVideoProps}>(`${API}/projects`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        id: project.projectId,
        title: project.title,
        topic: project.topic,
        template_id: project.templateId,
        language: project.language,
        duration_seconds: project.durationInSeconds,
        data: project,
      }),
    }),
  deleteProject: (id: string) => req<{deleted: boolean}>(`${API}/projects/${id}`, {method: 'DELETE'}),

  generateScript: (body: {
    topic: string;
    language: 'en' | 'hi' | 'hinglish';
    duration_seconds: number;
    template_id?: string;
    use_ollama?: boolean;
    ollama_model?: string;
  }) =>
    req<any>(`${API}/script/generate`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),

  ttsVoices: () => req<{engines: any; voices: any[]}>(`${API}/tts/voices`),
  synthesizeTTS: (body: {
    text: string;
    language: 'en' | 'hi' | 'hinglish';
    voice: string;
    rate: number;
    pitch: number;
    engine: 'auto' | 'piper' | 'espeak';
    project_id?: string;
  }) =>
    req<{asset: AssetItem; engine: string; peaks: number[]}>(`${API}/tts/synthesize`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),

  uploadAsset: async (file: File, kind = 'auto', attribution = '', licenseText = 'User-owned / Local') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('kind', kind);
    fd.append('attribution', attribution);
    fd.append('license_text', licenseText);
    return req<{asset: AssetItem}>(`${API}/assets/upload`, {method: 'POST', body: fd});
  },
  listAssets: (kind?: string) => req<{assets: AssetItem[]}>(`${API}/assets${kind ? `?kind=${kind}` : ''}`),
  deleteAsset: (id: string) => req<{deleted: boolean}>(`${API}/assets/${id}`, {method: 'DELETE'}),

  processAudio: (body: {
    asset_id: string;
    noise_reduction: boolean;
    normalize: boolean;
    detect_silence: boolean;
    trim_start: number;
    trim_end?: number | null;
    speed: number;
  }) =>
    req<{asset: AssetItem; silences: any[]; peaks: number[]}>(`${API}/audio/process`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),

  syncAudio: (body: {
    asset_id: string;
    transcript_hint: string;
    language: 'auto' | 'en' | 'hi';
    keywords: string[];
    force_engine: 'auto' | 'faster-whisper' | 'acoustic';
  }) =>
    req<{
      engine: string;
      duration: number;
      transcript: string;
      words: WordTimestamp[];
      srt: string;
      vtt: string;
      srt_url: string;
      vtt_url: string;
      json_url: string;
    }>(`${API}/audio/sync`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),

  suggestBroll: (topic: string, narration: string) =>
    req<{keywords: string[]}>(`${API}/broll/suggest`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({topic, narration}),
    }),
  searchBroll: (body: {query: string; media_type: 'video' | 'photo'; provider: 'local' | 'pexels' | 'pixabay'}) =>
    req<any>(`${API}/broll/search`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),

  startRender: (body: {
    project_id: string;
    preset: 'reels' | 'landscape' | 'square' | 'portrait' | 'preview';
    codec: 'h264' | 'webm' | 'gif';
    fps: 30 | 60;
    quality: 'draft' | 'standard' | 'high';
    props_override?: StudioVideoProps;
  }) =>
    req<{job: RenderJob}>(`${API}/render`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),
  listRenders: () => req<{jobs: RenderJob[]}>(`${API}/renders`),
  cancelRender: (id: string) => req<{cancelled: boolean}>(`${API}/renders/${id}/cancel`, {method: 'POST'}),

  createBatch: (body: {
    name: string;
    topics: string[];
    language: 'en' | 'hi' | 'hinglish';
    duration_seconds: number;
    preset: 'reels' | 'landscape' | 'square' | 'portrait' | 'preview';
    render_videos: boolean;
  }) =>
    req<any>(`${API}/batch`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),
  listBatches: () => req<{batches: any[]}>(`${API}/batch`),

  socialGenerate: (project: StudioVideoProps) =>
    req<any>(`${API}/social/generate`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(project),
    }),

  listBrandKits: () => req<{kits: any[]}>(`${API}/brand-kits`),
  saveBrandKit: (body: {id?: string; name: string; config: any; is_default?: boolean}) =>
    req<any>(`${API}/brand-kits`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(body),
    }),

  getSettings: () => req<{settings: Record<string, {value: string; configured: boolean; is_secret: boolean}>}>(`${API}/settings`),
  saveSetting: (key: string, value: string, is_secret = false) =>
    req<any>(`${API}/settings`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({key, value, is_secret}),
    }),
};
