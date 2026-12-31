import React, {useEffect, useState} from 'react';
import {CheckCircle2, Cpu, KeyRound, Settings, X, XCircle} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const SettingsModal: React.FC<{open: boolean; onClose: () => void}> = ({open, onClose}) => {
  const {notify} = useStudioStore();
  const [sysInfo, setSysInfo] = useState<any | null>(null);
  const [pexelsKey, setPexelsKey] = useState('');
  const [pixabayKey, setPixabayKey] = useState('');
  const [savedMeta, setSavedMeta] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!open) return;
    void api.systemCheck().then(setSysInfo).catch(() => {});
    void api.getSettings().then((r) => setSavedMeta(r.settings)).catch(() => {});
  }, [open]);

  if (!open) return null;

  const saveKey = async (key: string, val: string) => {
    if (!val.trim()) return;
    try {
      const res = await api.saveSetting(key, val.trim(), true);
      setSavedMeta(res.settings);
      notify(`Saved ${key} securely (masked)`);
      if (key === 'pexels_api_key') setPexelsKey('');
      if (key === 'pixabay_api_key') setPixabayKey('');
    } catch (err: any) {
      notify(err.message, 'err');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-studio-panel border border-studio-border rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        <div className="px-5 py-3.5 border-b border-studio-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-bold text-white">System Health & Optional API Keys</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {sysInfo?.hardware && (
            <div className="p-3 rounded-xl bg-studio-bg border border-studio-border space-y-1">
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> Hardware Auto-Tuning
              </div>
              <div className="text-[11px] font-mono text-slate-300">
                {sysInfo.hardware.cpu_threads} threads • {sysInfo.hardware.ram_gb} GB RAM •
                Concurrency: {sysInfo.hardware.recommended_concurrency} • Whisper: {sysInfo.hardware.whisper_model}/{sysInfo.hardware.whisper_compute_type} ({sysInfo.hardware.gpu_mode})
              </div>
            </div>
          )}

          {sysInfo?.dependencies && (
            <div className="grid grid-cols-2 gap-1.5">
              {Object.entries(sysInfo.dependencies).map(([name, info]: [string, any]) => (
                <div key={name} className="px-2.5 py-2 rounded-lg bg-studio-bg border border-studio-border flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-slate-200 capitalize">{name.replace('_', ' ')}</span>
                  <span className="flex items-center gap-1 font-mono text-[10px] truncate max-w-[110px]">
                    {info.installed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    <span className={info.installed ? 'text-emerald-300 truncate' : 'text-amber-300 truncate'}>
                      {info.installed ? 'OK' : 'Optional'}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-3 pt-2 border-t border-studio-border">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Optional B-Roll API Keys (Stored Locally & Masked)
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                value={pexelsKey}
                onChange={(e) => setPexelsKey(e.target.value)}
                className="studio-input text-xs flex-1"
                placeholder={savedMeta.pexels_api_key?.configured ? `Configured (${savedMeta.pexels_api_key.value})` : 'Pexels API Key'}
              />
              <button onClick={() => void saveKey('pexels_api_key', pexelsKey)} className="studio-btn-secondary">Save</button>
            </div>
            <div className="flex gap-2">
              <input
                type="password"
                value={pixabayKey}
                onChange={(e) => setPixabayKey(e.target.value)}
                className="studio-input text-xs flex-1"
                placeholder={savedMeta.pixabay_api_key?.configured ? `Configured (${savedMeta.pixabay_api_key.value})` : 'Pixabay API Key'}
              />
              <button onClick={() => void saveKey('pixabay_api_key', pixabayKey)} className="studio-btn-secondary">Save</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
