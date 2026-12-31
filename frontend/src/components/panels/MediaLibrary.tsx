import React, {useEffect, useRef, useState} from 'react';
import {Image as ImageIcon, Music, Search, Upload} from 'lucide-react';
import {api, type AssetItem} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const MediaLibrary: React.FC = () => {
  const {project, selectedSceneId, updateScene, updateProject, notify} = useStudioStore();
  const [assets, setAssets] = useState<AssetItem[]>([]);
  const [query, setQuery] = useState('');
  const [provider, setProvider] = useState<'local' | 'pexels' | 'pixabay'>('local');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [notice, setNotice] = useState('');
  const [attribution, setAttribution] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const loadAssets = async () => {
    try {
      const res = await api.listAssets();
      setAssets(res.assets);
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    void loadAssets();
    const nar = project.scenes.map((s) => s.narration).join(' ');
    void api
      .suggestBroll(project.topic || project.title, nar)
      .then((r) => setSuggestions(r.keywords))
      .catch(() => {});
  }, [project.topic, project.title]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const kind = file.type.startsWith('audio/') ? 'music' : 'broll';
      await api.uploadAsset(file, kind, attribution || 'User upload');
      await loadAssets();
      setAttribution('');
      notify(`Uploaded ${file.name}`);
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      e.target.value = '';
    }
  };

  const handleSearch = async (q = query) => {
    if (!q.trim()) return;
    setNotice('');
    try {
      const res = await api.searchBroll({query: q, media_type: 'photo', provider});
      setResults(res.results || []);
      if (res.message) setNotice(res.message);
    } catch (err: any) {
      setNotice(err.message);
    }
  };

  const attachMediaToScene = (url: string, mediaType: 'image' | 'video') => {
    const target = selectedSceneId || project.scenes[0]?.id;
    if (!target) return;
    updateScene(target, {visualType: 'broll', mediaUrl: url, mediaType});
    notify('Attached B-roll to active scene!');
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-rose-400" /> Media & B-Roll Library
        </h3>
        <p className="text-[11px] text-slate-400">Permitted sources only • attribution tracked</p>
      </div>

      {/* Upload */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*,video/*,audio/*"
        className="hidden"
        onChange={handleUpload}
      />
      <input
        value={attribution}
        onChange={(e) => setAttribution(e.target.value)}
        className="studio-input text-[11px]"
        placeholder="Optional attribution / license note"
      />
      <button onClick={() => fileRef.current?.click()} className="studio-btn-primary w-full">
        <Upload className="w-3.5 h-3.5" /> Upload Image, Video or Music
      </button>

      {/* Auto script keyword suggestions */}
      {suggestions.length > 0 && (
        <div>
          <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">Suggested B-Roll Keywords</div>
          <div className="flex flex-wrap gap-1">
            {suggestions.map((kw) => (
              <button
                key={kw}
                onClick={() => {
                  setQuery(kw);
                  void handleSearch(kw);
                }}
                className="text-[10px] px-2 py-0.5 rounded-full bg-studio-bg border border-studio-border text-cyan-300 hover:border-cyan-400"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="flex gap-1">
        <select
          value={provider}
          onChange={(e) => setProvider(e.target.value as any)}
          className="studio-input !w-24 !py-1.5 text-[11px]"
        >
          <option value="local">Local</option>
          <option value="pexels">Pexels</option>
          <option value="pixabay">Pixabay</option>
        </select>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void handleSearch()}
          className="studio-input !py-1.5 text-[11px] flex-1"
          placeholder="Search stock..."
        />
        <button onClick={() => void handleSearch()} className="studio-btn-secondary !px-2.5">
          <Search className="w-3.5 h-3.5" />
        </button>
      </div>

      {notice && (
        <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-200">
          {notice}
        </div>
      )}

      {/* External search results */}
      {results.length > 0 && (
        <div className="grid grid-cols-2 gap-1.5">
          {results.map((r) => (
            <div key={r.id} className="rounded-lg overflow-hidden bg-studio-bg border border-studio-border">
              {r.thumbnail && <img src={r.thumbnail} alt={r.title} className="w-full h-16 object-cover" />}
              <div className="p-1.5 space-y-1">
                <div className="text-[10px] text-white truncate">{r.attribution}</div>
                <button
                  onClick={() => attachMediaToScene(r.url, r.media_type === 'video' ? 'video' : 'image')}
                  className="studio-btn-secondary w-full !py-0.5 !text-[10px]"
                >
                  Use Clip
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Local uploaded assets */}
      <div className="pt-2 border-t border-studio-border space-y-1.5">
        <div className="text-[10px] font-bold uppercase text-slate-400">Local Assets ({assets.length})</div>
        <div className="space-y-1.5 max-h-60 overflow-y-auto">
          {assets.map((a) => (
            <div key={a.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-studio-bg border border-studio-border">
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-white truncate">{a.original_name}</div>
                <div className="text-[10px] text-slate-500">
                  {a.kind} • {a.license}
                </div>
              </div>
              {a.kind === 'music' || a.kind === 'voiceover' ? (
                <button
                  onClick={() => {
                    if (a.kind === 'music') {
                      updateProject((p) => ({...p, musicUrl: a.url}));
                      notify('Background music added!');
                    } else {
                      updateProject((p) => ({...p, voiceoverUrl: a.url}));
                      notify('Voiceover attached!');
                    }
                  }}
                  className="studio-btn-secondary !py-0.5 !px-2 !text-[10px] shrink-0"
                >
                  <Music className="w-3 h-3" /> Use
                </button>
              ) : (
                <button
                  onClick={() => attachMediaToScene(a.url, a.kind === 'video' || a.kind === 'screen_recording' ? 'video' : 'image')}
                  className="studio-btn-secondary !py-0.5 !px-2 !text-[10px] shrink-0"
                >
                  Insert
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
