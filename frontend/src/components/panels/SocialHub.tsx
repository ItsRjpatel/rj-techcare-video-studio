import React, {useState} from 'react';
import {Copy, Globe, Share2} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const SocialHub: React.FC = () => {
  const {project, notify} = useStudioStore();
  const [pkg, setPkg] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await api.socialGenerate(project);
      setPkg(res);
      notify('Generated export-ready social content hub!');
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string, label: string) => {
    void navigator.clipboard.writeText(text);
    notify(`Copied ${label}!`);
  };

  const entries = pkg
    ? [
        {key: 'youtube_shorts', title: 'YouTube Shorts', body: `${pkg.youtube_shorts.title}\n\n${pkg.youtube_shorts.description}`},
        {key: 'instagram_reels', title: 'Instagram Reels', body: pkg.instagram_reels.caption},
        {key: 'facebook_reels', title: 'Facebook Reels', body: pkg.facebook_reels.caption},
        {key: 'linkedin', title: 'LinkedIn', body: pkg.linkedin.post},
        {key: 'rj_techcare_website', title: 'RJ TechCare Website (MD)', body: pkg.rj_techcare_website.markdown},
        {key: 'blogger', title: 'Blogger (HTML)', body: pkg.blogger.html_excerpt},
      ]
    : [];

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <Share2 className="w-4 h-4 text-sky-400" /> Social Media Content Hub
        </h3>
        <p className="text-[11px] text-slate-400">Export-ready copy for 6 platforms (no fake auto-posting)</p>
      </div>

      <button onClick={generate} disabled={loading} className="studio-btn-primary w-full !py-2">
        <Globe className="w-3.5 h-3.5" />
        {loading ? 'Generating...' : 'Generate Platform Packages'}
      </button>

      {pkg?.notice && (
        <div className="p-2 rounded-lg bg-sky-500/10 border border-sky-500/30 text-[10px] text-sky-200 leading-relaxed">
          {pkg.notice}
        </div>
      )}

      <div className="space-y-2">
        {entries.map((e) => (
          <div key={e.key} className="p-2.5 rounded-xl bg-studio-bg border border-studio-border space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-cyan-300">{e.title}</span>
              <button onClick={() => copyText(e.body, e.title)} className="studio-btn-secondary !py-0.5 !px-2 !text-[10px]">
                <Copy className="w-3 h-3" /> Copy
              </button>
            </div>
            <pre className="text-[10px] text-slate-300 whitespace-pre-wrap max-h-28 overflow-y-auto font-sans leading-relaxed">
              {e.body}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
};
