import React, {useEffect, useState} from 'react';
import {FolderOpen, Plus, Trash2, X} from 'lucide-react';
import {DEFAULT_STUDIO_PROPS} from '@remotion-studio/Root';
import {api, type ProjectSummary} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const ProjectsModal: React.FC<{open: boolean; onClose: () => void}> = ({open, onClose}) => {
  const {loadProject, notify} = useStudioStore();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);

  const refresh = async () => {
    try {
      const res = await api.listProjects();
      setProjects(res.projects);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    if (open) void refresh();
  }, [open]);

  if (!open) return null;

  const openProject = async (id: string) => {
    try {
      const res = await api.getProject(id);
      loadProject(res.data);
      notify(`Opened "${res.data.title}"`);
      onClose();
    } catch (err: any) {
      notify(err.message, 'err');
    }
  };

  const createBlank = () => {
    const fresh = structuredClone(DEFAULT_STUDIO_PROPS);
    fresh.projectId = `proj-${Date.now().toString(36)}`;
    fresh.title = 'Untitled RJ TechCare Video';
    loadProject(fresh);
    notify('Created new project!');
    onClose();
  };

  const remove = async (id: string) => {
    try {
      await api.deleteProject(id);
      await refresh();
      notify('Project deleted');
    } catch (err: any) {
      notify(err.message, 'err');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-studio-panel border border-studio-border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh]">
        <div className="px-5 py-3.5 border-b border-studio-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">Local Projects & Sample Library</h2>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={createBlank} className="studio-btn-primary !py-1">
              <Plus className="w-3.5 h-3.5" /> New Project
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => void openProject(p.id)}
              className="p-3 rounded-xl bg-studio-bg border border-studio-border hover:border-cyan-400/70 cursor-pointer transition-all flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] uppercase font-mono text-cyan-400">
                    {p.is_sample ? 'Sample Project' : p.template_id}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">{p.duration_seconds}s • {p.language}</span>
                </div>
                <div className="text-sm font-bold text-white mt-1">{p.title}</div>
                <div className="text-[11px] text-slate-400 truncate">{p.topic}</div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-studio-border/60">
                <span className="text-[10px] text-slate-500">Click to load in editor</span>
                {!p.is_sample && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void remove(p.id);
                    }}
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
