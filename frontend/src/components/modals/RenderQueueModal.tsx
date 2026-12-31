import React, {useEffect, useState} from 'react';
import {Download, Film, Loader2, Square, X} from 'lucide-react';
import {api, type RenderJob} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const RenderQueueModal: React.FC<{open: boolean; onClose: () => void}> = ({open, onClose}) => {
  const {project, aspectPreset, notify, saveNow} = useStudioStore();
  const [preset, setPreset] = useState<'reels' | 'landscape' | 'square' | 'portrait' | 'preview'>(aspectPreset);
  const [codec, setCodec] = useState<'h264' | 'webm' | 'gif'>('h264');
  const [fps, setFps] = useState<30 | 60>(30);
  const [quality, setQuality] = useState<'draft' | 'standard' | 'high'>('standard');
  const [jobs, setJobs] = useState<RenderJob[]>([]);
  const [starting, setStarting] = useState(false);

  const refresh = async () => {
    try {
      const res = await api.listRenders();
      setJobs(res.jobs);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (!open) return;
    setPreset(aspectPreset);
    void refresh();
    const id = setInterval(() => void refresh(), 1800);
    return () => clearInterval(id);
  }, [open, aspectPreset]);

  if (!open) return null;

  const startExport = async () => {
    setStarting(true);
    try {
      await saveNow();
      await api.startRender({
        project_id: project.projectId,
        preset,
        codec,
        fps,
        quality,
        props_override: project,
      });
      notify('Render job queued!');
      await refresh();
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-studio-panel border border-studio-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="px-5 py-3.5 border-b border-studio-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">Export & Render Queue</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="studio-label">Resolution</label>
              <select value={preset} onChange={(e) => setPreset(e.target.value as any)} className="studio-input text-xs">
                <option value="reels">1080×1920 Reels</option>
                <option value="landscape">1920×1080 YouTube</option>
                <option value="square">1080×1080 Square</option>
                <option value="portrait">1080×1350 Portrait</option>
                <option value="preview">720×1280 Fast</option>
              </select>
            </div>
            <div>
              <label className="studio-label">Format</label>
              <select value={codec} onChange={(e) => setCodec(e.target.value as any)} className="studio-input text-xs">
                <option value="h264">MP4 (H.264)</option>
                <option value="webm">WebM (VP8)</option>
                <option value="gif">Animated GIF</option>
              </select>
            </div>
            <div>
              <label className="studio-label">Frame Rate</label>
              <select value={fps} onChange={(e) => setFps(Number(e.target.value) as any)} className="studio-input text-xs">
                <option value={30}>30 FPS</option>
                <option value={60}>60 FPS</option>
              </select>
            </div>
            <div>
              <label className="studio-label">Quality</label>
              <select value={quality} onChange={(e) => setQuality(e.target.value as any)} className="studio-input text-xs">
                <option value="draft">Draft (Fast)</option>
                <option value="standard">Standard (CRF 20)</option>
                <option value="high">High (CRF 16)</option>
              </select>
            </div>
          </div>

          <button onClick={startExport} disabled={starting} className="studio-btn-primary w-full !py-2.5 text-sm">
            {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Start Render Job (Local CPU / FFmpeg)
          </button>

          <div className="space-y-2.5 pt-2 border-t border-studio-border">
            <div className="text-xs font-bold text-slate-300">Render Jobs ({jobs.length})</div>
            {jobs.length === 0 && (
              <div className="text-xs text-slate-500 py-4 text-center">No renders queued yet.</div>
            )}
            {jobs.map((j) => (
              <div key={j.id} className="p-3 rounded-xl bg-studio-bg border border-studio-border space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{j.project_title}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {j.preset} • {j.codec.toUpperCase()} • {j.fps}fps • {j.status}
                      {j.eta_seconds > 0 && j.status === 'running' ? ` • ETA ${j.eta_seconds}s` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {j.status === 'completed' && j.output_url && (
                      <a href={j.output_url} download className="studio-btn-primary !py-1 !px-2.5 !text-[11px]">
                        <Download className="w-3 h-3" /> Download
                      </a>
                    )}
                    {(j.status === 'running' || j.status === 'queued') && (
                      <button
                        onClick={() => void api.cancelRender(j.id).then(refresh)}
                        className="studio-btn-secondary !py-1 !px-2 !text-[10px] text-rose-300 border-rose-500/40"
                      >
                        <Square className="w-3 h-3" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-studio-elevated overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      j.status === 'completed' ? 'bg-emerald-400' : j.status === 'failed' ? 'bg-rose-500' : 'bg-cyan-400'
                    }`}
                    style={{width: `${Math.min(100, j.progress)}%`}}
                  />
                </div>
                {j.error && <div className="text-[10px] text-rose-400 font-mono">{j.error}</div>}
                {j.logs && (
                  <pre className="text-[9px] text-slate-400 bg-black/40 rounded p-2 max-h-24 overflow-y-auto font-mono whitespace-pre-wrap">
                    {j.logs.split('\n').slice(-6).join('\n')}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
