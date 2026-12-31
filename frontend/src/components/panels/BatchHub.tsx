import React, {useEffect, useState} from 'react';
import {CheckCircle2, Layers, Loader2, Play} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const BatchHub: React.FC = () => {
  const {notify} = useStudioStore();
  const [topicsText, setTopicsText] = useState(
    [
      'How DHCP Assigns IP Addresses',
      'Top 5 Windows 11 Troubleshooting Commands',
      'Microsoft Entra ID Explained',
      'What Is RAID 1 vs RAID 5',
      'How a Firewall Protects Your Network',
    ].join('\n')
  );
  const [language, setLanguage] = useState<'en' | 'hi' | 'hinglish'>('en');
  const [duration, setDuration] = useState(30);
  const [renderVideos, setRenderVideos] = useState(false);
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    try {
      const res = await api.listBatches();
      setBatches(res.batches);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 4000);
    return () => clearInterval(id);
  }, []);

  const loadPresetCount = (n: number) => {
    const base = [
      'How DNS Works', 'Make Slow Windows PC Faster', '5 PowerShell Commands', 'Active Directory Explained',
      '5 Windows Keyboard Shortcuts', 'Azure Virtual Machines Basics', 'Microsoft Intune Overview', 'What Is DHCP',
      'OSI Model in 60 Seconds', 'VPN vs Firewall', 'SSD vs HDD Speed Test', 'Group Policy Basics',
      'Task Manager Hidden Tips', 'Registry Editor Safety Guide', 'BSOD Troubleshooting Steps',
      'Windows Server Backup', 'Hyper-V Virtualization', 'Azure Network Security Groups',
      'RAM Dual-Channel Explained', 'Patch Management Best Practices',
    ];
    setTopicsText(base.slice(0, n).join('\n'));
  };

  const handleStart = async () => {
    const topics = topicsText.split('\n').map((t) => t.trim()).filter(Boolean);
    if (!topics.length) return;
    setLoading(true);
    try {
      await api.createBatch({
        name: `RJ Batch (${topics.length} topics)`,
        topics,
        language,
        duration_seconds: duration,
        preset: 'preview',
        render_videos: renderVideos,
      });
      notify(`Queued batch of ${topics.length} videos!`);
      await refresh();
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-amber-400" /> Batch Content Generator
        </h3>
        <p className="text-[11px] text-slate-400">Sequential queue safe for 16 GB RAM</p>
      </div>

      <div className="flex gap-1">
        {[5, 10, 20].map((n) => (
          <button key={n} onClick={() => loadPresetCount(n)} className="studio-btn-secondary flex-1 !py-1 !text-[10px]">
            {n} Topics
          </button>
        ))}
      </div>

      <textarea
        rows={6}
        value={topicsText}
        onChange={(e) => setTopicsText(e.target.value)}
        className="studio-input text-[11px]"
        placeholder="One technical topic per line..."
      />

      <div className="grid grid-cols-2 gap-1.5">
        <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="studio-input text-xs">
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="hinglish">Hinglish</option>
        </select>
        <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="studio-input text-xs">
          <option value={15}>15s</option>
          <option value={30}>30s</option>
          <option value={45}>45s</option>
          <option value={60}>60s</option>
        </select>
      </div>

      <label className="flex items-center justify-between text-[11px] text-slate-300 bg-studio-bg p-2 rounded-lg border border-studio-border">
        <span>Also render MP4s (slow on CPU)</span>
        <input type="checkbox" checked={renderVideos} onChange={(e) => setRenderVideos(e.target.checked)} className="accent-cyan-400" />
      </label>

      <button onClick={handleStart} disabled={loading} className="studio-btn-primary w-full !py-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
        Start Batch Queue
      </button>

      {batches.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-studio-border">
          <div className="text-[10px] font-bold uppercase text-slate-400">Recent Batches</div>
          {batches.slice(0, 4).map((b) => (
            <div key={b.id} className="p-2 rounded-lg bg-studio-bg border border-studio-border space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-white truncate">{b.name}</span>
                <span className="text-emerald-400 font-mono flex items-center gap-1">
                  {b.status === 'completed' && <CheckCircle2 className="w-3 h-3" />}
                  {b.completed_items}/{b.total_items}
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-studio-elevated overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all"
                  style={{width: `${(b.completed_items / Math.max(1, b.total_items)) * 100}%`}}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
