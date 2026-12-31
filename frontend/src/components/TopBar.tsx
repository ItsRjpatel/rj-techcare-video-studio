import React from 'react';
import {
  Cloud,
  Download,
  FolderOpen,
  Palette,
  Redo2,
  Settings,
  Sparkles,
  Undo2,
  Zap,
} from 'lucide-react';
import type {AspectPreset} from '@remotion-studio/types';
import {ASPECT_PRESETS, useStudioStore} from '../store/useStudioStore';

interface TopBarProps {
  onOpenProjects: () => void;
  onOpenRender: () => void;
  onOpenBrand: () => void;
  onOpenSettings: () => void;
  onOpenWizard: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  onOpenProjects,
  onOpenRender,
  onOpenBrand,
  onOpenSettings,
  onOpenWizard,
}) => {
  const {
    project,
    aspectPreset,
    setAspectPreset,
    updateProject,
    undo,
    redo,
    past,
    future,
    saveStatus,
    saveNow,
  } = useStudioStore();

  return (
    <header className="h-14 shrink-0 bg-studio-panel border-b border-studio-border px-3 flex items-center justify-between gap-3 z-20">
      {/* Left: Brand & Project title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-600 flex items-center justify-center font-mono font-black text-xs text-slate-950 shrink-0 shadow-lg shadow-cyan-500/20">
          RJ
        </div>
        <div className="hidden sm:block leading-tight shrink-0">
          <div className="text-xs font-extrabold tracking-tight text-white">RJ TechCare</div>
          <div className="text-[10px] text-cyan-400 font-mono">AI Video Studio</div>
        </div>
        <div className="h-6 w-px bg-studio-border mx-1 hidden sm:block" />
        <button
          onClick={onOpenProjects}
          className="studio-btn-secondary shrink-0"
          title="Open or create project"
        >
          <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden md:inline">Projects</span>
        </button>
        <input
          value={project.title}
          onChange={(e) => updateProject((p) => ({...p, title: e.target.value}))}
          className="bg-studio-bg/70 border border-studio-border rounded-md px-2.5 py-1 text-xs font-semibold text-white w-44 lg:w-60 truncate focus:outline-none focus:border-cyan-400"
          aria-label="Project title"
        />
        <button
          onClick={() => void saveNow()}
          className="hidden lg:inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-md text-slate-400 hover:text-white"
          title="Autosave status (click to save now)"
        >
          <Cloud className={`w-3.5 h-3.5 ${saveStatus === 'saved' ? 'text-emerald-400' : saveStatus === 'error' ? 'text-rose-400' : 'text-amber-400'}`} />
          <span>{saveStatus === 'saving' ? 'Saving...' : saveStatus === 'dirty' ? 'Unsaved' : saveStatus === 'error' ? 'Offline' : 'Saved'}</span>
        </button>
      </div>

      {/* Center: Aspect Presets & Undo/Redo */}
      <div className="hidden xl:flex items-center gap-1.5 bg-studio-bg/80 p-1 rounded-lg border border-studio-border">
        {(Object.keys(ASPECT_PRESETS) as AspectPreset[]).map((k) => {
          const active = aspectPreset === k;
          return (
            <button
              key={k}
              onClick={() => setAspectPreset(k)}
              className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                active
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
              title={`${ASPECT_PRESETS[k].label} (${ASPECT_PRESETS[k].width}×${ASPECT_PRESETS[k].height})`}
            >
              {ASPECT_PRESETS[k].tag}
            </button>
          );
        })}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={undo}
          disabled={!past.length}
          className="studio-btn-secondary !px-2"
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={redo}
          disabled={!future.length}
          className="studio-btn-secondary !px-2"
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="w-3.5 h-3.5" />
        </button>
        <button onClick={onOpenWizard} className="studio-btn-secondary border-indigo-500/40 text-indigo-300 hover:text-white">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline">One-Click</span>
        </button>
        <button onClick={onOpenBrand} className="studio-btn-secondary" title="RJ TechCare Brand Kit">
          <Palette className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden lg:inline">Brand</span>
        </button>
        <button onClick={onOpenSettings} className="studio-btn-secondary !px-2" title="Settings & Dependencies">
          <Settings className="w-3.5 h-3.5" />
        </button>
        <button onClick={onOpenRender} className="studio-btn-primary">
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
          <Sparkles className="w-3 h-3 hidden sm:inline" />
        </button>
      </div>
    </header>
  );
};
