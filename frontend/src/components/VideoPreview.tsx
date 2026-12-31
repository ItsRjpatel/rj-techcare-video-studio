import React, {useEffect, useRef, useState} from 'react';
import {Player, type PlayerRef} from '@remotion/player';
import {Eye, Pause, Play, RotateCcw, SkipBack, SkipForward} from 'lucide-react';
import {StudioVideo} from '@remotion-studio/compositions/StudioVideo';
import {STUDIO_THEMES} from '@remotion-studio/lib/themes';
import {formatTimecode} from '@remotion-studio/lib/timing';
import type {StudioVideoProps} from '@remotion-studio/types';
import {useStudioStore} from '../store/useStudioStore';

export const VideoPreview: React.FC = () => {
  const playerRef = useRef<PlayerRef>(null);
  const {project, playheadSec, setPlayheadSec, isPlaying, setIsPlaying, updateProject} = useStudioStore();
  const [safeZones, setSafeZones] = useState(false);

  const fps = project.fps || 30;
  const durationInFrames = Math.max(30, Math.round((project.durationInSeconds || 30) * fps));
  const isPortrait = project.height > project.width;
  const isSquare = project.width === project.height;

  // Sync playhead state from Remotion Player events
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onFrame = (e: {detail: {frame: number}}) => {
      setPlayheadSec(Number((e.detail.frame / fps).toFixed(2)));
    };
    p.addEventListener('play', onPlay);
    p.addEventListener('pause', onPause);
    p.addEventListener('frameupdate', onFrame as any);
    return () => {
      p.removeEventListener('play', onPlay);
      p.removeEventListener('pause', onPause);
      p.removeEventListener('frameupdate', onFrame as any);
    };
  }, [fps, setIsPlaying, setPlayheadSec]);

  // Seek player when user clicks timeline
  useEffect(() => {
    const p = playerRef.current;
    if (!p || isPlaying) return;
    const target = Math.max(0, Math.min(durationInFrames - 1, Math.round(playheadSec * fps)));
    if (Math.abs(p.getCurrentFrame() - target) > 1) {
      p.seekTo(target);
    }
  }, [playheadSec, fps, durationInFrames, isPlaying]);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    if (isPlaying) p.pause();
    else p.play();
  };

  const step = (deltaSec: number) => {
    const next = Math.max(0, Math.min(project.durationInSeconds, playheadSec + deltaSec));
    setPlayheadSec(next);
    playerRef.current?.seekTo(Math.round(next * fps));
  };

  const previewProps: StudioVideoProps = {...project, showSafeZones: safeZones};

  return (
    <div className="flex-1 flex flex-col bg-[#06080d] relative min-w-0 min-h-0 overflow-hidden">
      {/* Mini toolbar above player */}
      <div className="h-9 px-3 border-b border-studio-border/70 bg-studio-panel/50 flex items-center justify-between text-[11px] shrink-0">
        <div className="flex items-center gap-2 text-slate-400">
          <span className="font-mono text-cyan-300 font-semibold">
            {project.width}×{project.height}
          </span>
          <span>•</span>
          <span>{fps} FPS</span>
          <span>•</span>
          <span>{project.scenes.length} scenes</span>
        </div>
        <div className="flex items-center gap-1.5">
          {(['dark', 'cyber', 'cloud', 'slate', 'light'] as const).map((th) => (
            <button
              key={th}
              onClick={() => updateProject((p) => ({...p, theme: th}))}
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border transition-all ${
                project.theme === th
                  ? 'border-cyan-400 text-cyan-300 bg-cyan-500/15'
                  : 'border-studio-border text-slate-400 hover:text-white'
              }`}
              title={`Theme: ${STUDIO_THEMES[th].name}`}
            >
              {th}
            </button>
          ))}
          <button
            onClick={() => setSafeZones((s) => !s)}
            className={`ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
              safeZones
                ? 'border-amber-400 text-amber-300 bg-amber-500/15'
                : 'border-studio-border text-slate-400 hover:text-white'
            }`}
          >
            <Eye className="w-3 h-3" /> Safe Zone
          </button>
        </div>
      </div>

      {/* Player Canvas Stage */}
      <div className="flex-1 flex items-center justify-center p-4 min-h-0 overflow-hidden">
        <div
          className="relative rounded-xl overflow-hidden shadow-2xl shadow-black/80 ring-1 ring-white/10 flex items-center justify-center bg-black"
          style={{
            height: isPortrait ? '100%' : 'auto',
            width: isPortrait ? 'auto' : isSquare ? 'auto' : '100%',
            maxHeight: '100%',
            maxWidth: '100%',
            aspectRatio: `${project.width} / ${project.height}`,
          }}
        >
          <Player
            ref={playerRef}
            component={StudioVideo as unknown as React.ComponentType<Record<string, unknown>>}
            inputProps={previewProps as unknown as Record<string, unknown>}
            durationInFrames={durationInFrames}
            fps={fps}
            compositionWidth={project.width}
            compositionHeight={project.height}
            style={{width: '100%', height: '100%'}}
            controls={false}
            loop
            clickToPlay
          />
        </div>
      </div>

      {/* Transport Controls */}
      <div className="h-11 px-4 border-t border-studio-border/80 bg-studio-panel/80 flex items-center justify-between shrink-0">
        <div className="font-mono text-xs text-cyan-300 w-32">
          {formatTimecode(playheadSec)}{' '}
          <span className="text-slate-500">/ {formatTimecode(project.durationInSeconds)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => step(-project.durationInSeconds)}
            className="p-1.5 rounded-lg hover:bg-studio-elevated text-slate-300"
            title="Restart"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => step(-2)}
            className="p-1.5 rounded-lg hover:bg-studio-elevated text-slate-300"
            title="Back 2s"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={togglePlay}
            className="w-8 h-8 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 flex items-center justify-center hover:brightness-110 shadow-md shadow-cyan-500/30"
            title="Play / Pause (Space)"
          >
            {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
          </button>
          <button
            onClick={() => step(2)}
            className="p-1.5 rounded-lg hover:bg-studio-elevated text-slate-300"
            title="Forward 2s"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
        <div className="w-32 text-right text-[11px] text-slate-400 truncate">
          {project.words.length > 0 ? `${project.words.length} synced words` : 'No captions yet'}
        </div>
      </div>
    </div>
  );
};
