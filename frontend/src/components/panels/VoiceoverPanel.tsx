import React, {useRef, useState} from 'react';
import {
  Download,
  Loader2,
  Mic,
  Sliders,
  Sparkles,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const VoiceoverPanel: React.FC = () => {
  const {
    project,
    updateProject,
    setWaveformPeaks,
    activeVoiceAssetId,
    setWords,
    notify,
  } = useStudioStore();

  const fileRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [ttsText, setTtsText] = useState(
    project.scenes.map((s) => s.narration).join(' ')
  );
  const [voice, setVoice] = useState(project.language === 'hi' ? 'hi' : 'en-us');
  const [rate, setRate] = useState(165);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [syncEngineInfo, setSyncEngineInfo] = useState('');
  const [captionUrls, setCaptionUrls] = useState<{srt?: string; vtt?: string; json?: string}>({});

  // FFmpeg Audio Processing knobs
  const [noiseRed, setNoiseRed] = useState(true);
  const [normalize, setNormalize] = useState(true);
  const [speed, setSpeed] = useState(1.0);
  const [silencesCount, setSilencesCount] = useState<number | null>(null);

  const attachVoiceAsset = (asset: any, peaks?: number[]) => {
    updateProject((p) => ({
      ...p,
      voiceoverUrl: asset.url,
      durationInSeconds: asset.duration_seconds > 1 ? Math.max(p.durationInSeconds, Number(asset.duration_seconds.toFixed(1))) : p.durationInSeconds,
    }));
    setWaveformPeaks(peaks || asset.meta?.peaks || [], asset.id);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy('upload');
    try {
      const {asset} = await api.uploadAsset(file, 'voiceover');
      attachVoiceAsset(asset, asset.meta?.peaks);
      notify(`Uploaded voiceover (${asset.duration_seconds.toFixed(1)}s)`);
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setBusy(null);
      e.target.value = '';
    }
  };

  const toggleMicRecord = async () => {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      chunksRef.current = [];
      const mr = new MediaRecorder(stream);
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {type: 'audio/webm'});
        const file = new File([blob], `mic_${Date.now()}.webm`, {type: 'audio/webm'});
        setBusy('upload');
        try {
          const {asset} = await api.uploadAsset(file, 'voiceover');
          attachVoiceAsset(asset, asset.meta?.peaks);
          notify('Mic recording attached!');
        } catch (err: any) {
          notify(err.message, 'err');
        } finally {
          setBusy(null);
        }
      };
      mr.start();
      recorderRef.current = mr;
      setRecording(true);
    } catch (err: any) {
      notify(`Microphone access unavailable: ${err.message}`, 'err');
    }
  };

  const handleGenerateTTS = async () => {
    const text = ttsText.trim() || project.scenes.map((s) => s.narration).join(' ');
    if (!text) return;
    setBusy('tts');
    try {
      const res = await api.synthesizeTTS({
        text,
        language: project.language,
        voice,
        rate,
        pitch: 48,
        engine: 'auto',
        project_id: project.projectId,
      });
      attachVoiceAsset(res.asset, res.peaks);
      notify(`Generated TTS via ${res.engine} (${res.asset.duration_seconds.toFixed(1)}s)`);
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setBusy(null);
    }
  };

  const handleEnhanceAudio = async () => {
    if (!activeVoiceAssetId) {
      notify('Upload or generate a voiceover first.', 'info');
      return;
    }
    setBusy('proc');
    try {
      const res = await api.processAudio({
        asset_id: activeVoiceAssetId,
        noise_reduction: noiseRed,
        normalize,
        detect_silence: true,
        trim_start: 0,
        speed,
      });
      attachVoiceAsset(res.asset, res.peaks);
      setSilencesCount(res.silences.length);
      notify(`Audio enhanced! Detected ${res.silences.length} silence gaps.`);
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setBusy(null);
    }
  };

  const handleAutoSync = async () => {
    if (!activeVoiceAssetId) {
      notify('Upload or generate a voiceover first.', 'info');
      return;
    }
    setBusy('sync');
    try {
      const hint = ttsText.trim() || project.scenes.map((s) => s.narration).join(' ');
      const res = await api.syncAudio({
        asset_id: activeVoiceAssetId,
        transcript_hint: hint,
        language: project.language === 'hi' ? 'hi' : 'en',
        keywords: project.subtitles.keywords,
        force_engine: 'auto',
      });
      setWords(res.words);
      setSyncEngineInfo(res.engine);
      setCaptionUrls({srt: res.srt_url, vtt: res.vtt_url, json: res.json_url});
      notify(`Synced ${res.words.length} word timestamps via ${res.engine}!`);
    } catch (err: any) {
      notify(err.message, 'err');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <Mic className="w-4 h-4 text-emerald-400" /> Voiceover & Audio Sync
        </h3>
        <p className="text-[11px] text-slate-400">MP3/WAV/M4A/AAC, Mic, Local TTS & Whisper Sync</p>
      </div>

      {/* Upload / Record */}
      <input
        ref={fileRef}
        type="file"
        accept=".mp3,.wav,.m4a,.aac,.ogg,.flac,audio/*"
        className="hidden"
        onChange={handleUpload}
      />
      <div className="grid grid-cols-2 gap-1.5">
        <button onClick={() => fileRef.current?.click()} disabled={!!busy} className="studio-btn-secondary !py-2">
          <Upload className="w-3.5 h-3.5 text-cyan-400" /> Upload Audio
        </button>
        <button
          onClick={toggleMicRecord}
          className={`studio-btn !py-2 border ${
            recording
              ? 'bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse'
              : 'bg-studio-elevated border-studio-border text-slate-200 hover:border-rose-400'
          }`}
        >
          {recording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-rose-400" />}
          {recording ? 'Stop Rec' : 'Record Mic'}
        </button>
      </div>

      {/* Active audio preview */}
      {project.voiceoverUrl && (
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
          <div className="flex items-center justify-between text-[10px] text-emerald-300 font-semibold">
            <span className="flex items-center gap-1">
              <Volume2 className="w-3 h-3" /> Voiceover Connected
            </span>
            {silencesCount !== null && <span>{silencesCount} pauses</span>}
          </div>
          <audio src={project.voiceoverUrl} controls className="w-full h-8" />
        </div>
      )}

      {/* Local TTS Generator */}
      <div className="p-2.5 rounded-xl bg-studio-bg border border-studio-border space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-white">Local Offline TTS (Piper / eSpeak)</span>
          <button
            onClick={() => setTtsText(project.scenes.map((s) => s.narration).join(' '))}
            className="text-[10px] text-cyan-400 hover:underline"
          >
            Pull script
          </button>
        </div>
        <textarea
          rows={3}
          value={ttsText}
          onChange={(e) => setTtsText(e.target.value)}
          className="studio-input text-[11px] resize-none"
          placeholder="Type narration text to synthesize locally..."
        />
        <div className="grid grid-cols-2 gap-1.5">
          <select value={voice} onChange={(e) => setVoice(e.target.value)} className="studio-input !py-1 text-[11px]">
            <option value="en-us">English (US)</option>
            <option value="en-in">English (India)</option>
            <option value="en-gb">English (UK)</option>
            <option value="hi">Hindi / Hinglish</option>
          </select>
          <input
            type="number"
            min={90}
            max={280}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="studio-input !py-1 text-[11px] font-mono"
            title="Speaking rate (WPM)"
          />
        </div>
        <button onClick={handleGenerateTTS} disabled={!!busy} className="studio-btn-secondary w-full">
          {busy === 'tts' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
          Generate Local Voiceover
        </button>
      </div>

      {/* FFmpeg Cleanup */}
      <div className="p-2.5 rounded-xl bg-studio-bg border border-studio-border space-y-2">
        <div className="text-[11px] font-bold text-white flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-indigo-400" /> FFmpeg Audio Cleanup
        </div>
        <div className="flex gap-3 text-[11px] text-slate-300">
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={noiseRed} onChange={(e) => setNoiseRed(e.target.checked)} className="accent-cyan-400" />
            Noise Fix
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} className="accent-cyan-400" />
            Normalize
          </label>
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          <span className="text-slate-400">Speed</span>
          <input
            type="range"
            min={0.75}
            max={1.5}
            step={0.05}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="flex-1 accent-cyan-400"
          />
          <span className="font-mono text-cyan-300 w-9 text-right">{speed}×</span>
        </div>
        <button onClick={handleEnhanceAudio} disabled={!!busy || !activeVoiceAssetId} className="studio-btn-secondary w-full">
          {busy === 'proc' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Process & Detect Silence
        </button>
      </div>

      {/* Auto Word-Level Sync */}
      <button onClick={handleAutoSync} disabled={!!busy || !activeVoiceAssetId} className="studio-btn-primary w-full !py-2">
        {busy === 'sync' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
        Auto-Sync Word Timestamps
      </button>

      {syncEngineInfo && (
        <div className="text-[10px] font-mono text-emerald-400">Synced with: {syncEngineInfo}</div>
      )}

      {(captionUrls.srt || captionUrls.vtt || captionUrls.json) && (
        <div className="grid grid-cols-3 gap-1">
          {captionUrls.srt && (
            <a href={captionUrls.srt} download className="studio-btn-secondary !py-1 !text-[10px]">
              <Download className="w-3 h-3" /> SRT
            </a>
          )}
          {captionUrls.vtt && (
            <a href={captionUrls.vtt} download className="studio-btn-secondary !py-1 !text-[10px]">
              <Download className="w-3 h-3" /> VTT
            </a>
          )}
          {captionUrls.json && (
            <a href={captionUrls.json} download className="studio-btn-secondary !py-1 !text-[10px]">
              <Download className="w-3 h-3" /> JSON
            </a>
          )}
        </div>
      )}

      {/* Manual word timestamp correction */}
      {project.words.length > 0 && (
        <div className="pt-2 border-t border-studio-border space-y-1.5">
          <div className="text-[10px] font-bold uppercase text-slate-400">
            Word Timestamps ({project.words.length}) — click to tweak
          </div>
          <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
            {project.words.slice(0, 60).map((w, i) => (
              <div key={i} className="flex items-center gap-1 text-[10px]">
                <input
                  value={w.word}
                  onChange={(e) => {
                    const copy = [...project.words];
                    copy[i] = {...copy[i], word: e.target.value};
                    setWords(copy);
                  }}
                  className="bg-studio-bg border border-studio-border rounded px-1.5 py-0.5 flex-1 text-white"
                />
                <input
                  type="number"
                  step={0.1}
                  value={w.start}
                  onChange={(e) => {
                    const copy = [...project.words];
                    copy[i] = {...copy[i], start: Number(e.target.value)};
                    setWords(copy);
                  }}
                  className="bg-studio-bg border border-studio-border rounded px-1 py-0.5 w-12 font-mono text-cyan-300"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
