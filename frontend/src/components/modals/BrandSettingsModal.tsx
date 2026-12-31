import React from 'react';
import {Palette, Save, X} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const BrandSettingsModal: React.FC<{open: boolean; onClose: () => void}> = ({open, onClose}) => {
  const {project, updateBrand, notify} = useStudioStore();
  if (!open) return null;
  const b = project.brand;

  const saveKit = async () => {
    try {
      await api.saveBrandKit({id: 'rj-techcare-default', name: `${b.name} Kit`, config: b, is_default: true});
      notify('Saved reusable brand kit!');
    } catch (err: any) {
      notify(err.message, 'err');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-studio-panel border border-studio-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-studio-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">RJ TechCare Brand Kit</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-3 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="studio-label">Brand Name</label>
              <input value={b.name} onChange={(e) => updateBrand({name: e.target.value})} className="studio-input" />
            </div>
            <div>
              <label className="studio-label">Website</label>
              <input value={b.website} onChange={(e) => updateBrand({website: e.target.value})} className="studio-input" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="studio-label">Primary</label>
              <input type="color" value={b.primaryColor} onChange={(e) => updateBrand({primaryColor: e.target.value})} className="w-full h-9 rounded bg-studio-bg border border-studio-border" />
            </div>
            <div>
              <label className="studio-label">Secondary</label>
              <input type="color" value={b.secondaryColor} onChange={(e) => updateBrand({secondaryColor: e.target.value})} className="w-full h-9 rounded bg-studio-bg border border-studio-border" />
            </div>
            <div>
              <label className="studio-label">Accent</label>
              <input type="color" value={b.accentColor} onChange={(e) => updateBrand({accentColor: e.target.value})} className="w-full h-9 rounded bg-studio-bg border border-studio-border" />
            </div>
          </div>

          <div>
            <label className="studio-label">Call To Action Text</label>
            <input value={b.ctaText} onChange={(e) => updateBrand({ctaText: e.target.value})} className="studio-input" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="studio-label">Social Handle</label>
              <input value={b.socialHandle} onChange={(e) => updateBrand({socialHandle: e.target.value})} className="studio-input" placeholder="@yourhandle" />
            </div>
            <div>
              <label className="studio-label">Watermark Opacity ({Math.round(b.watermarkOpacity * 100)}%)</label>
              <input type="range" min={0.2} max={1} step={0.05} value={b.watermarkOpacity} onChange={(e) => updateBrand({watermarkOpacity: Number(e.target.value)})} className="w-full accent-cyan-400 mt-2" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="studio-label">Contact Email (optional)</label>
              <input value={b.contactEmail} onChange={(e) => updateBrand({contactEmail: e.target.value})} className="studio-input" placeholder="Leave blank if unused" />
            </div>
            <div>
              <label className="studio-label">Contact Phone (optional)</label>
              <input value={b.contactPhone} onChange={(e) => updateBrand({contactPhone: e.target.value})} className="studio-input" placeholder="Leave blank if unused" />
            </div>
          </div>

          <label className="flex items-center justify-between text-xs text-slate-200 pt-1">
            <span>Show Top Watermark Badge</span>
            <input type="checkbox" checked={b.watermarkEnabled} onChange={(e) => updateBrand({watermarkEnabled: e.target.checked})} className="accent-cyan-400 w-4 h-4" />
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-studio-border">
            <button onClick={onClose} className="studio-btn-secondary">Close</button>
            <button onClick={saveKit} className="studio-btn-primary">
              <Save className="w-3.5 h-3.5" /> Save Brand Kit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
