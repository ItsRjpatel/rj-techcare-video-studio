import React, {useRef, useState} from 'react';
import {Monitor, MousePointerClick, Square, Upload} from 'lucide-react';
import {api} from '../../api/client';
import {useStudioStore} from '../../store/useStudioStore';

export const ScreenRecorder: React.FC = () => {
  const {addScene, notify} = useStudioStore();
  const [recording, setRecording] = useState(false);
  const [includeMic, setIncludeMic] = useState(true);
  const [includeSysAudio, setIncludeSysAudio] = useState(true);
  const [zoomHints, setZoomHints] = useState<{time: number; label: string}[]>([]);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [status, setStatus] = useState('Ready to capture desktop or window');
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef<number>(0);

  const startCapture = async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: includeSysAudio,
      });
      let combined = displayStream;
      if (includeMic) {
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({audio: true});
          combined = new MediaStream([
            ...displayStream.getVideoTracks(),
            ...displayStream.getAudioTracks(),
            ...micStream.getAudioTracks(),
          ]);
        } catch {
          // continue without mic if declined
        }
      }
      chunksRef.current = [];
      setZoomHints([]);
      startTimeRef.current = Date.now();
      const mr = new MediaRecorder(combined, {mimeType: 'video/webm'});
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        combined.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, {type: 'video/webm'});
        const file = new File([blob], `screen_rec_${Date.now()}.webm`, {type: 'video/webm'});
        setStatus('Saving recording locally...');
        try {
          const {asset} = await api.uploadAsset(file, 'screen_recording', 'Local Screen Capture');
          setRecordedUrl(asset.url);
          setStatus(`Saved (${asset.duration_seconds.toFixed(1)}s)`);
          notify('Screen recording saved to local library!');
        } catch (err: any) {
          setStatus(`Upload failed: ${err.message}`);
        }
      };
      mr.start();
      recorderRef.current = mr;
      setRecording(true);
      setStatus('Recording screen...');
    } catch (err: any) {
      setStatus(`Capture canceled or unsupported: ${err.message}`);
    }
  };

  const stopCapture = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const markZoomCue = () => {
    if (!recording) return;
    const sec = Number(((Date.now() - startTimeRef.current) / 1000).toFixed(1));
    setZoomHints((h) => [...h, {time: sec, label: `Zoom highlight @ ${sec}s`}]);
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
          <Monitor className="w-4 h-4 text-cyan-400" /> Screen Recorder
        </h3>
        <p className="text-[11px] text-slate-400">Uses browser getDisplayMedia (Windows 11 / Chrome / Edge)</p>
      </div>

      <div className="p-2.5 rounded-xl bg-studio-bg border border-studio-border space-y-2 text-xs text-slate-300">
        <label className="flex items-center justify-between">
          <span>Include Microphone Audio</span>
          <input type="checkbox" checked={includeMic} onChange={(e) => setIncludeMic(e.target.checked)} className="accent-cyan-400" />
        </label>
        <label className="flex items-center justify-between">
          <span>Include System Audio (if supported)</span>
          <input type="checkbox" checked={includeSysAudio} onChange={(e) => setIncludeSysAudio(e.target.checked)} className="accent-cyan-400" />
        </label>
      </div>

      {!recording ? (
        <button onClick={startCapture} className="studio-btn-primary w-full !py-2.5">
          <Monitor className="w-4 h-4" /> Start Screen / Window Recording
        </button>
      ) : (
        <div className="space-y-2">
          <button onClick={stopCapture} className="studio-btn w-full !py-2.5 bg-rose-500 text-white hover:bg-rose-400">
            <Square className="w-4 h-4" /> Stop Recording
          </button>
          <button onClick={markZoomCue} className="studio-btn-secondary w-full">
            <MousePointerClick className="w-3.5 h-3.5 text-amber-400" /> Add Click / Zoom Marker
          </button>
        </div>
      )}

      <div className="text-[11px] font-mono text-slate-400">{status}</div>

      {zoomHints.length > 0 && (
        <div className="p-2 rounded-lg bg-studio-bg border border-studio-border space-y-1">
          <div className="text-[10px] font-bold uppercase text-amber-400">Suggested Zoom Points</div>
          {zoomHints.map((z, i) => (
            <div key={i} className="text-[11px] font-mono text-slate-300">• {z.label}</div>
          ))}
        </div>
      )}

      {recordedUrl && (
        <div className="space-y-2 pt-2 border-t border-studio-border">
          <video src={recordedUrl} controls className="w-full rounded-lg border border-studio-border" />
          <button
            onClick={() => {
              addScene({
                badge: 'DEMO',
                title: 'Screen Recording Walkthrough',
                visualType: 'broll',
                mediaUrl: recordedUrl,
                mediaType: 'video',
                duration: 10,
              });
              notify('Screen recording inserted into timeline!');
            }}
            className="studio-btn-primary w-full"
          >
            <Upload className="w-3.5 h-3.5" /> Add Recording to Timeline
          </button>
        </div>
      )}
    </div>
  );
};
