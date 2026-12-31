import React, {useRef} from 'react';
import {ShieldCheck, Upload, UserCircle2} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const AvatarPanel: React.FC = () => {
  const {project, updateAvatar, notify} = useStudioStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const avatar = project.avatar || {
    enabled: false,
    mediaType: 'image' as const,
    position: 'bottom-right' as const,
    size: 190,
    shape: 'circle' as const,
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const {asset} = await api.uploadAsset(file, 'avatar', 'User-provided avatar');
      updateAvatar({
        enabled: true,
        src: asset.url,
        mediaType: file.type.startsWith('video/') ? 'video' : 'image',
      });
      notify('Avatar uploaded and enabled!');
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <UserCircle2 className="w-4 h-4 text-indigo-400" /> Optional AI Avatar PiP
        </h3>
        <p className="text-[11px] text-slate-400">Core studio works 100% without avatars</p>
      </div>

      <label className="flex items-center justify-between text-xs font-semibold text-white bg-studio-bg p-2.5 rounded-lg border border-studio-border">
        <span>Show Avatar Overlay</span>
        <input
          type="checkbox"
          checked={avatar.enabled}
          onChange={(e) => updateAvatar({enabled: e.target.checked})}
          className="accent-cyan-400 w-4 h-4"
        />
      </label>

      <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleUpload} />
      <button onClick={() => fileRef.current?.click()} className="studio-btn-secondary w-full !py-2">
        <Upload className="w-3.5 h-3.5 text-cyan-400" /> Upload Avatar Image or Video
      </button>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="studio-label">Position</label>
          <select
            value={avatar.position}
            onChange={(e) => updateAvatar({position: e.target.value as any})}
            className="studio-input text-xs"
          >
            <option value="bottom-right">Bottom Right</option>
            <option value="bottom-left">Bottom Left</option>
            <option value="top-right">Top Right</option>
          </select>
        </div>
        <div>
          <label className="studio-label">Shape</label>
          <select
            value={avatar.shape}
            onChange={(e) => updateAvatar({shape: e.target.value as any})}
            className="studio-input text-xs"
          >
            <option value="circle">Circle</option>
            <option value="rounded">Rounded Card</option>
          </select>
        </div>
      </div>

      <div>
        <label className="studio-label">Size ({avatar.size}px)</label>
        <input
          type="range"
          min={110}
          max={280}
          value={avatar.size}
          onChange={(e) => updateAvatar({size: Number(e.target.value)})}
          className="w-full accent-cyan-400"
        />
      </div>

      <div className="p-2.5 rounded-xl bg-studio-bg border border-studio-border text-[11px] text-slate-400 space-y-1.5 leading-relaxed">
        <div className="text-emerald-400 font-bold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Local Lip-Sync Licensing Note
        </div>
        <p>
          Popular open-source lip-sync models vary in license: <strong className="text-slate-200">MuseTalk (MIT)</strong> is
          commercial-friendly (GPU recommended), whereas <strong className="text-slate-200">Wav2Lip</strong> weights have
          non-commercial restrictions. On CPU-only Ryzen 5 5625U systems, animated PiP avatar overlays are recommended.
        </p>
      </div>
    </div>
  );
};
