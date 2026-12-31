import React, {useState} from 'react';
import {CheckCircle2, Loader2, Sparkles, X, Zap} from 'lucide-react';
import {api} from '../../api/client';
import {DURATION_PRESETS} from '../../data/templates';
import {useStudioStore} from '../../store/useStudioStore';

export const QuickWizard: React.FC<{open: boolean; onClose: () => void; onOpenRender: () => void}> = ({
  open,
  onClose,
  onOpenRender,
}) => {
  const {project, loadProject, setWaveformPeaks, notify} = useStudioStore();
  const [topic, setTopic] = useState('How DNS Works');
  const [language, setLanguage] = useState<'en' | 'hi' | 'hinglish'>('en');
  const [duration, setDuration] = useState(30);
  const [genVoice, setGenVoice] = useState(true);
  const [stepMsg, setStepMsg] = useState('');
  const [running, setRunning] = useState(false);

  if (!open) return null;

  const runPipeline = async () => {
    if (!topic.trim()) return;
    setRunning(true);
    try {
      setStepMsg('1/4 Generating script & storyboard...');
      const script = await api.generateScript({topic, language, duration_seconds: duration});

      let voiceUrl: string | undefined;
      let assetId: string | undefined;
      let peaks: number[] = [];
      let words: any[] = [];
      let finalDur = script.duration_seconds;

      if (genVoice) {
        setStepMsg('2/4 Synthesizing local offline voiceover...');
        const tts = await api.synthesizeTTS({
          text: script.narration_script,
          language,
          voice: language === 'hi' ? 'hi' : 'en-us',
          rate: 165,
          pitch: 48,
          engine: 'auto',
        });
        voiceUrl = tts.asset.url;
        assetId = tts.asset.id;
        peaks = tts.peaks;
        finalDur = Math.max(finalDur, Number(tts.asset.duration_seconds.toFixed(1)));

        setStepMsg('3/4 Syncing word-level timestamps...');
        const sync = await api.syncAudio({
          asset_id: assetId,
          transcript_hint: script.narration_script,
          language: language === 'hi' ? 'hi' : 'en',
          keywords: script.seo_keywords || [],
          force_engine: 'auto',
        });
        words = sync.words;
      }

      setStepMsg('4/4 Building timeline & saving project...');
      const newProj = {
        ...project,
        projectId: `wiz-${Date.now().toString(36)}`,
        title: script.title,
        topic,
        language,
        durationInSeconds: finalDur,
        voiceoverUrl: voiceUrl,
        scenes: script.scenes,
        words,
        subtitles: {
          ...project.subtitles,
          keywords: script.seo_keywords?.slice(0, 6) || [],
        },
      };
      await api.saveProject(newProj);
      loadProject(newProj);
      if (peaks.length) setWaveformPeaks(peaks, assetId);
      setStepMsg('Done! Ready to preview & export MP4.');
      notify('One-Click video generated!');
    } catch (err: any) {
      notify(err.message, 'err');
      setStepMsg(`Error: ${err.message}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-studio-panel border border-studio-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-studio-border flex items-center justify-between bg-gradient-to-r from-cyan-950/60 to-indigo-950/60">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">One-Click Video Generator</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
        </div>

        <div className="p-5 space-y-3.5">
          <p className="text-xs text-slate-300 leading-relaxed">
            Topic → Script → Storyboard → Local Voiceover → Word Timestamps → Animated Timeline → Ready to Export.
          </p>
          <div>
            <label className="studio-label">Topic</label>
            <input value={topic} onChange={(e) => setTopic(e.target.value)} className="studio-input" placeholder="e.g. Five Useful PowerShell Commands" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="studio-label">Language</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value as any)} className="studio-input text-xs">
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="hinglish">Hinglish</option>
              </select>
            </div>
            <div>
              <label className="studio-label">Duration</label>
              <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="studio-input text-xs">
                {DURATION_PRESETS.map((d) => (
                  <option key={d.seconds} value={d.seconds}>{d.label}</option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between text-xs text-slate-200 bg-studio-bg p-2.5 rounded-lg border border-studio-border">
            <span>Auto-generate voiceover & word-level subtitles</span>
            <input type="checkbox" checked={genVoice} onChange={(e) => setGenVoice(e.target.checked)} className="accent-cyan-400 w-4 h-4" />
          </label>

          {stepMsg && (
            <div className="p-2.5 rounded-lg bg-studio-bg border border-cyan-500/30 text-xs font-mono text-cyan-300 flex items-center gap-2">
              {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              {stepMsg}
            </div>
          )}

          <div className="flex gap-2 pt-2">
            <button onClick={runPipeline} disabled={running} className="studio-btn-primary flex-1 !py-2.5">
              <Sparkles className="w-4 h-4" /> Build Complete Video
            </button>
            {stepMsg.startsWith('Done') && (
              <button
                onClick={() => {
                  onClose();
                  onOpenRender();
                }}
                className="studio-btn-secondary !py-2.5 border-emerald-400/50 text-emerald-300"
              >
                Export MP4
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
