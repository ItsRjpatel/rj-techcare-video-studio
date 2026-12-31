import React from 'react';
import {ArrowDown, ArrowUp, Plus, Trash2} from 'lucide-react';
import {useStudioStore} from '../../store/useStudioStore';

export const ScenesPanel: React.FC = () => {
  const {
    project,
    selectedSceneId,
    setSelectedSceneId,
    setPlayheadSec,
    addScene,
    moveScene,
    deleteScene,
  } = useStudioStore();

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Storyboard Scenes</h3>
          <p className="text-[11px] text-slate-400">{project.scenes.length} scenes • {project.durationInSeconds}s total</p>
        </div>
        <button onClick={() => addScene()} className="studio-btn-primary !px-2.5 !py-1">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </div>

      <div className="space-y-2">
        {project.scenes.map((s, idx) => {
          const active = s.id === selectedSceneId;
          return (
            <div
              key={s.id}
              onClick={() => {
                setSelectedSceneId(s.id);
                setPlayheadSec(s.startTime);
              }}
              className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                active
                  ? 'bg-cyan-500/10 border-cyan-400/70'
                  : 'bg-studio-bg/70 border-studio-border hover:border-slate-500'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-studio-elevated text-cyan-300">
                      #{idx + 1}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-400">{s.visualType}</span>
                    <span className="text-[10px] font-mono text-slate-500">{s.duration}s</span>
                  </div>
                  <div className="text-xs font-bold text-white mt-1 truncate">{s.title}</div>
                  <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{s.narration}</div>
                </div>
                <div className="flex flex-col gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => moveScene(idx, idx - 1)}
                    disabled={idx === 0}
                    className="p-0.5 rounded hover:bg-studio-elevated text-slate-400 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => moveScene(idx, idx + 1)}
                    disabled={idx === project.scenes.length - 1}
                    className="p-0.5 rounded hover:bg-studio-elevated text-slate-400 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => deleteScene(s.id)}
                    className="p-0.5 rounded hover:bg-studio-elevated text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-2 border-t border-studio-border">
        <p className="text-[10px] font-bold uppercase text-slate-400 mb-2">Quick Add Visual Block</p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            {label: 'Terminal CLI', visualType: 'terminal' as const},
            {label: 'Code Block', visualType: 'code' as const},
            {label: 'Shortcuts', visualType: 'shortcut' as const},
            {label: 'Network Flow', visualType: 'network' as const},
            {label: 'Stats Bars', visualType: 'stats' as const},
            {label: '3D Object', visualType: 'scene3d' as const},
            {label: 'Checklist', visualType: 'checklist' as const},
            {label: 'Before/After', visualType: 'comparison' as const},
          ].map((b) => (
            <button
              key={b.visualType}
              onClick={() => addScene({title: b.label, visualType: b.visualType})}
              className="studio-btn-secondary !justify-start !text-[11px]"
            >
              <Plus className="w-3 h-3 text-cyan-400" /> {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
