import React, {useState} from 'react';
import {Copy, Loader2, Sparkles, Wand2} from 'lucide-react';
import {api} from '../../api/client';
import {DURATION_PRESETS} from '../../data/templates';
import {useStudioStore} from '../../store/useStudioStore';

export const ScriptStudio: React.FC = () => {
  const {project, updateProject, setSelectedSceneId, notify} = useStudioStore();
  const [topic, setTopic] = useState(project.topic || 'How DNS Works');
  const [language, setLanguage] = useState<'en' | 'hi' | 'hinglish'>(project.language || 'en');
  const [duration, setDuration] = useState(30);
  const [useOllama, setUseOllama] = useState(false);
  const [ollamaModel, setOllamaModel] = useState('llama3.2');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const res = await api.generateScript({
        topic,
        language,
        duration_seconds: duration,
        template_id: project.templateId,
        use_ollama: useOllama,
        ollama_model: ollamaModel,
      });
      setResult(res);
      notify(`Script generated via ${res.engine}`);
    } catch (e: any) {
      notify(e.message || 'Script generation failed', 'err');
    } finally {
      setLoading(false);
    }
  };

  const applyToTimeline = () => {
    if (!result) return;
    updateProject((p) => ({
      ...p,
      title: result.title,
      topic,
      language,
      durationInSeconds: result.duration_seconds,
      scenes: result.scenes,
      subtitles: {
        ...p.subtitles,
        keywords: result.seo_keywords?.slice(0, 6) || p.subtitles.keywords,
      },
    }));
    setSelectedSceneId(result.scenes[0]?.id || null);
    notify('Applied script & storyboard scenes to timeline!');
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cyan-400" /> AI Script Generator
        </h3>
        <p className="text-[11px] text-slate-400">Works offline locally — optional Ollama LLM</p>
      </div>

      <div>
        <label className="studio-label">Technical Topic</label>
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="studio-input"
          placeholder="e.g. How DNS Works, 5 PowerShell Tips..."
        />
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {(['en', 'hi', 'hinglish'] as const).map((lng) => (
          <button
            key={lng}
            onClick={() => setLanguage(lng)}
            className={`py-1.5 rounded-lg text-[11px] font-bold border uppercase ${
              language === lng
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                : 'border-studio-border bg-studio-bg text-slate-400'
            }`}
          >
            {lng === 'en' ? 'English' : lng === 'hi' ? 'हिंदी' : 'Hinglish'}
          </button>
        ))}
      </div>

      <div>
        <label className="studio-label">Duration Preset</label>
        <div className="grid grid-cols-4 gap-1">
          {DURATION_PRESETS.map((d) => (
            <button
              key={d.seconds}
              onClick={() => setDuration(d.seconds)}
              className={`py-1 rounded text-[11px] font-mono font-bold border ${
                duration === d.seconds
                  ? 'border-indigo-400 bg-indigo-500/25 text-indigo-200'
                  : 'border-studio-border bg-studio-bg text-slate-400'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <label className="flex items-center justify-between text-[11px] text-slate-300 bg-studio-bg p-2 rounded-lg border border-studio-border">
        <span>Use Local Ollama LLM (optional)</span>
        <input
          type="checkbox"
          checked={useOllama}
          onChange={(e) => setUseOllama(e.target.checked)}
          className="accent-cyan-400"
        />
      </label>

      {useOllama && (
        <input
          value={ollamaModel}
          onChange={(e) => setOllamaModel(e.target.value)}
          className="studio-input text-xs font-mono"
          placeholder="llama3.2"
        />
      )}

      <button onClick={handleGenerate} disabled={loading} className="studio-btn-primary w-full !py-2">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
        Generate Script & Storyboard
      </button>

      {result && (
        <div className="space-y-2.5 pt-2 border-t border-studio-border">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-emerald-400">Engine: {result.engine}</span>
            <button onClick={applyToTimeline} className="studio-btn-primary !py-1 !px-2.5">
              Apply to Video
            </button>
          </div>
          {result.ollama_note && (
            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-[10px] text-amber-200">
              {result.ollama_note}
            </div>
          )}
          <div className="p-2.5 rounded-lg bg-studio-bg border border-studio-border">
            <div className="text-[10px] uppercase text-cyan-400 font-bold">Hook</div>
            <p className="text-xs text-white mt-0.5">{result.hook}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-studio-bg border border-studio-border">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase text-slate-400 font-bold">Full Narration</span>
              <button
                onClick={() => {
                  void navigator.clipboard.writeText(result.narration_script);
                  notify('Script copied!');
                }}
                className="text-slate-400 hover:text-cyan-300"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
            <textarea
              rows={5}
              value={result.narration_script}
              onChange={(e) => setResult({...result, narration_script: e.target.value})}
              className="studio-input mt-1 text-[11px] resize-none"
            />
          </div>
          <div className="p-2.5 rounded-lg bg-studio-bg border border-studio-border">
            <div className="text-[10px] uppercase text-slate-400 font-bold mb-1">Hashtags & B-Roll</div>
            <div className="flex flex-wrap gap-1 mb-1.5">
              {(result.hashtags || []).map((h: string) => (
                <span key={h} className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                  {h}
                </span>
              ))}
            </div>
            <div className="text-[10px] text-slate-400">
              B-Roll: {(result.broll_keywords || []).join(' • ')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
