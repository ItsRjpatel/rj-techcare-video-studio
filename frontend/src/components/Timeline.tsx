import React, {useRef, useState} from 'react';
import {
  Box,
  Film,
  Image as ImageIcon,
  Mic,
  Music,
  Plus,
  Sparkles,
  Subtitles,
  Trash2,
  Type,
  Volume2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {formatTimecode} from '@remotion-studio/lib/timing';
import {useStudioStore} from '../store/useStudioStore';

export const Timeline: React.FC = () => {
  const {
    project,
    selectedSceneId,
    setSelectedSceneId,
    playheadSec,
    setPlayheadSec,
    timelineZoom,
    setTimelineZoom,
    waveformPeaks,
    addScene,
    moveScene,
    addOverlay,
    deleteOverlay,
  } = useStudioStore();

  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const trackScrollRef = useRef<HTMLDivElement>(null);

  const totalSec = Math.max(10, project.durationInSeconds);
  const totalWidth = Math.max(700, Math.round(totalSec * timelineZoom + 140));
  const ticks: number[] = [];
  const step = timelineZoom >= 40 ? 2 : 5;
  for (let s = 0; s <= Math.ceil(totalSec); s += step) ticks.push(s);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const sec = Math.max(0, Math.min(totalSec, x / timelineZoom));
    setPlayheadSec(Number(sec.toFixed(2)));
  };

  const quickAddTextOverlay = () => {
    addOverlay({
      id: `ov-${Date.now().toString(36)}`,
      track: 'text',
      label: 'Callout',
      text: 'Pro Tip!',
      startTime: Math.max(0, playheadSec),
      duration: 3.5,
      color: project.brand.primaryColor,
      x: 50,
      y: 22,
    });
  };

  const sceneColors: Record<string, string> = {
    title: 'from-cyan-600/80 to-indigo-600/80 border-cyan-400/70',
    terminal: 'from-purple-600/80 to-slate-700/90 border-purple-400/70',
    code: 'from-sky-600/80 to-blue-800/90 border-sky-400/70',
    shortcut: 'from-teal-600/80 to-emerald-700/80 border-teal-400/70',
    network: 'from-blue-600/80 to-cyan-700/80 border-blue-400/70',
    architecture: 'from-indigo-600/80 to-cyan-700/80 border-indigo-400/70',
    stats: 'from-amber-600/80 to-orange-700/80 border-amber-400/70',
    scene3d: 'from-fuchsia-600/80 to-indigo-700/80 border-fuchsia-400/70',
    broll: 'from-rose-600/80 to-orange-700/80 border-rose-400/70',
    cta: 'from-emerald-600/80 to-cyan-700/80 border-emerald-400/70',
  };

  const TrackLabel = ({icon, label}: {icon: React.ReactNode; label: string}) => (
    <div className="h-9 px-2.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-300 border-b border-studio-border/60 bg-studio-panel shrink-0">
      <span className="text-slate-400">{icon}</span>
      <span className="truncate">{label}</span>
    </div>
  );

  const peaks = waveformPeaks.length
    ? waveformPeaks
    : project.voiceoverUrl
      ? Array.from({length: 80}, (_, i) => 0.25 + 0.55 * Math.abs(Math.sin(i * 0.42)))
      : [];

  const textOverlays = (project.overlays || []).filter((o) => o.track === 'text');
  const brollScenes = project.scenes.filter((s) => s.visualType === 'broll' || s.mediaUrl);
  const anim2d = project.scenes.filter((s) => ['kinetic', 'stats', 'checklist', 'comparison', 'network', 'architecture', 'terminal', 'code', 'shortcut'].includes(s.visualType));
  const anim3d = project.scenes.filter((s) => s.visualType === 'scene3d' || s.visualType === 'title');

  return (
    <div className="h-56 shrink-0 bg-studio-panel border-t border-studio-border flex flex-col select-none">
      {/* Timeline Toolbar */}
      <div className="h-8 px-3 border-b border-studio-border flex items-center justify-between bg-studio-surface/70 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">Timeline</span>
          <button onClick={() => addScene()} className="studio-btn-secondary !py-0.5 !px-2 !text-[11px]">
            <Plus className="w-3 h-3 text-cyan-400" /> Scene
          </button>
          <button onClick={quickAddTextOverlay} className="studio-btn-secondary !py-0.5 !px-2 !text-[11px]">
            <Type className="w-3 h-3 text-amber-400" /> Overlay
          </button>
          <span className="text-[10px] text-slate-500 hidden md:inline">Drag scenes to reorder • Click ruler to scrub</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setTimelineZoom(timelineZoom - 6)} className="p-1 text-slate-400 hover:text-white">
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[10px] text-slate-400 w-10 text-center">{timelineZoom}px</span>
          <button onClick={() => setTimelineZoom(timelineZoom + 6)} className="p-1 text-slate-400 hover:text-white">
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tracks Grid */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Track Headers */}
        <div className="w-32 shrink-0 border-r border-studio-border bg-studio-panel flex flex-col overflow-y-hidden">
          <div className="h-6 border-b border-studio-border bg-studio-bg text-[10px] font-mono text-slate-500 px-2.5 flex items-center">
            {formatTimecode(playheadSec)}
          </div>
          <div className="overflow-y-auto flex-1">
            <TrackLabel icon={<Film className="w-3 h-3 text-cyan-400" />} label="Video / Scenes" />
            <TrackLabel icon={<ImageIcon className="w-3 h-3 text-rose-400" />} label="Images / B-Roll" />
            <TrackLabel icon={<Mic className="w-3 h-3 text-emerald-400" />} label="Voiceover" />
            <TrackLabel icon={<Music className="w-3 h-3 text-indigo-400" />} label="BG Music" />
            <TrackLabel icon={<Volume2 className="w-3 h-3 text-amber-400" />} label="Sound FX" />
            <TrackLabel icon={<Subtitles className="w-3 h-3 text-sky-400" />} label="Captions" />
            <TrackLabel icon={<Type className="w-3 h-3 text-yellow-400" />} label="Text Overlays" />
            <TrackLabel icon={<Sparkles className="w-3 h-3 text-purple-400" />} label="2D Motion" />
            <TrackLabel icon={<Box className="w-3 h-3 text-fuchsia-400" />} label="3D Objects" />
          </div>
        </div>

        {/* Scrollable Track Lanes */}
        <div ref={trackScrollRef} className="flex-1 overflow-auto relative bg-[#0a0e16]">
          <div style={{width: totalWidth, position: 'relative'}}>
            {/* Time Ruler */}
            <div
              onClick={handleRulerClick}
              className="h-6 border-b border-studio-border bg-studio-bg sticky top-0 z-10 cursor-pointer"
            >
              {ticks.map((sec) => (
                <div
                  key={sec}
                  style={{left: sec * timelineZoom}}
                  className="absolute top-0 bottom-0 border-l border-studio-border/80 pl-1 text-[10px] font-mono text-slate-400 flex items-center"
                >
                  {sec}s
                </div>
              ))}
            </div>

            {/* Playhead line */}
            <div
              style={{left: playheadSec * timelineZoom}}
              className="absolute top-0 bottom-0 w-0.5 bg-cyan-400 z-20 pointer-events-none shadow-[0_0_8px_rgba(0,212,255,0.9)]"
            />

            {/* 1. Video / Scenes Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {project.scenes.map((s, idx) => {
                const isSel = s.id === selectedSceneId;
                const cls = sceneColors[s.visualType] || 'from-slate-600 to-slate-700 border-slate-400/60';
                return (
                  <div
                    key={s.id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIdx !== null && dragIdx !== idx) moveScene(dragIdx, idx);
                      setDragIdx(null);
                    }}
                    onClick={() => {
                      setSelectedSceneId(s.id);
                      setPlayheadSec(s.startTime);
                    }}
                    style={{
                      left: s.startTime * timelineZoom + 1,
                      width: Math.max(24, s.duration * timelineZoom - 2),
                    }}
                    className={`absolute top-1 bottom-1 rounded-md border bg-gradient-to-r px-2 flex items-center justify-between cursor-grab active:cursor-grabbing overflow-hidden ${cls} ${
                      isSel ? 'ring-2 ring-cyan-300 brightness-110' : 'opacity-90 hover:opacity-100'
                    }`}
                    title={`${s.title} (${s.duration}s) — drag to reorder`}
                  >
                    <span className="text-[11px] font-bold text-white truncate">{s.title}</span>
                    <span className="text-[9px] font-mono text-white/75 ml-1 shrink-0">{s.duration}s</span>
                  </div>
                );
              })}
            </div>

            {/* 2. Images / B-Roll Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {brollScenes.map((s) => (
                <div
                  key={`br-${s.id}`}
                  style={{left: s.startTime * timelineZoom, width: Math.max(20, s.duration * timelineZoom - 2)}}
                  className="absolute top-1.5 bottom-1.5 rounded bg-rose-500/30 border border-rose-400/50 px-1.5 text-[10px] text-rose-100 flex items-center truncate"
                >
                  {s.mediaUrl ? 'Clip attached' : 'B-Roll slot'}
                </div>
              ))}
            </div>

            {/* 3. Voiceover + Waveform Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {project.voiceoverUrl ? (
                <div
                  style={{left: 0, width: Math.max(80, totalSec * timelineZoom)}}
                  className="absolute top-1 bottom-1 rounded bg-emerald-500/20 border border-emerald-400/50 flex items-center gap-[2px] px-1 overflow-hidden"
                >
                  {peaks.map((p, i) => (
                    <div
                      key={i}
                      style={{height: `${Math.max(12, Math.round(p * 100))}%`}}
                      className="flex-1 min-w-[2px] bg-emerald-400/80 rounded-full"
                    />
                  ))}
                </div>
              ) : (
                <span className="text-[10px] text-slate-600 px-3 leading-9">Upload voiceover or generate TTS in Voice & Sync</span>
              )}
            </div>

            {/* 4. Background Music Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {project.musicUrl && (
                <div
                  style={{left: 0, width: Math.max(80, totalSec * timelineZoom)}}
                  className="absolute top-1.5 bottom-1.5 rounded bg-indigo-500/30 border border-indigo-400/50 px-2 text-[10px] text-indigo-100 flex items-center"
                >
                  Background Music ({Math.round((project.musicVolume ?? 0.14) * 100)}%)
                </div>
              )}
            </div>

            {/* 5. Sound FX Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {project.scenes.map((s) =>
                s.soundEffect && s.soundEffect !== 'none' ? (
                  <div
                    key={`sfx-${s.id}`}
                    style={{left: s.startTime * timelineZoom, width: 46}}
                    className="absolute top-2 bottom-2 rounded bg-amber-500/30 border border-amber-400/60 text-[9px] text-amber-200 flex items-center justify-center"
                  >
                    {s.soundEffect}
                  </div>
                ) : null
              )}
            </div>

            {/* 6. Captions Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {project.words.map((w, i) => (
                <div
                  key={`${w.word}-${i}`}
                  onClick={() => setPlayheadSec(w.start)}
                  style={{
                    left: w.start * timelineZoom,
                    width: Math.max(14, (w.end - w.start) * timelineZoom - 1),
                  }}
                  className={`absolute top-1.5 bottom-1.5 rounded px-1 text-[9px] flex items-center truncate cursor-pointer ${
                    w.highlight
                      ? 'bg-amber-400/40 border border-amber-300 text-amber-100 font-bold'
                      : 'bg-sky-500/25 border border-sky-400/40 text-sky-100'
                  }`}
                  title={`${w.word} (${w.start}s–${w.end}s)`}
                >
                  {w.word}
                </div>
              ))}
            </div>

            {/* 7. Text Overlays Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {textOverlays.map((ov) => (
                <div
                  key={ov.id}
                  style={{left: ov.startTime * timelineZoom, width: Math.max(40, ov.duration * timelineZoom)}}
                  className="absolute top-1.5 bottom-1.5 rounded bg-yellow-500/30 border border-yellow-400/60 px-1.5 text-[10px] text-yellow-100 flex items-center justify-between gap-1"
                >
                  <span className="truncate">{ov.text}</span>
                  <button onClick={() => deleteOverlay(ov.id)} className="hover:text-rose-300">
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* 8. 2D Animations Track */}
            <div className="h-9 relative border-b border-studio-border/50">
              {anim2d.map((s) => (
                <div
                  key={`2d-${s.id}`}
                  style={{left: s.startTime * timelineZoom, width: Math.max(24, s.duration * timelineZoom - 2)}}
                  className="absolute top-2 bottom-2 rounded bg-purple-500/25 border border-purple-400/45 px-1.5 text-[9px] text-purple-200 flex items-center truncate"
                >
                  {s.visualType}
                </div>
              ))}
            </div>

            {/* 9. 3D Objects Track */}
            <div className="h-9 relative">
              {anim3d.map((s) => (
                <div
                  key={`3d-${s.id}`}
                  style={{left: s.startTime * timelineZoom, width: Math.max(24, s.duration * timelineZoom - 2)}}
                  className="absolute top-2 bottom-2 rounded bg-fuchsia-500/25 border border-fuchsia-400/50 px-1.5 text-[9px] text-fuchsia-200 flex items-center truncate"
                >
                  3D: {s.object3d || 'network-sphere'}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
