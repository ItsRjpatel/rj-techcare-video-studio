import React, {useState} from 'react';
import {TEMPLATE_CATEGORIES, VIDEO_TEMPLATES, type VideoTemplate} from '../../data/templates';
import {useStudioStore} from '../../store/useStudioStore';

export const TemplatesPanel: React.FC = () => {
  const [cat, setCat] = useState<string>('All');
  const {updateProject, setSelectedSceneId, notify} = useStudioStore();

  const filtered = cat === 'All' ? VIDEO_TEMPLATES : VIDEO_TEMPLATES.filter((t) => t.category === cat);

  const applyTemplate = (tpl: VideoTemplate) => {
    const scenes = structuredClone(tpl.scenes);
    let t = 0;
    scenes.forEach((s) => {
      s.startTime = t;
      t += s.duration;
    });
    updateProject((p) => ({
      ...p,
      title: tpl.name,
      templateId: tpl.id,
      theme: tpl.theme,
      durationInSeconds: t,
      scenes,
      brand: {...p.brand, primaryColor: tpl.accent},
    }));
    setSelectedSceneId(scenes[0]?.id || null);
    notify(`Applied template: ${tpl.name}`);
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white">Templates & Tech Library</h3>
        <p className="text-[11px] text-slate-400">{VIDEO_TEMPLATES.length} reusable templates across 7 IT domains</p>
      </div>

      <div className="flex flex-wrap gap-1">
        {TEMPLATE_CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`px-2 py-1 rounded-md text-[10px] font-semibold border transition-colors ${
              cat === c
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-studio-bg border-studio-border text-slate-400 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            className="p-2.5 rounded-xl bg-studio-bg/80 border border-studio-border hover:border-cyan-500/60 transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-lg">{tpl.icon}</span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{tpl.name}</div>
                  <div className="text-[10px] text-cyan-400">{tpl.category} • {tpl.defaultDuration}s</div>
                </div>
              </div>
              <button onClick={() => applyTemplate(tpl)} className="studio-btn-secondary !py-1 !px-2 !text-[10px]">
                Use
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 leading-snug">{tpl.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
