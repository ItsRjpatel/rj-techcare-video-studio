import React, {useState} from 'react';
import {Copy, Layers, Subtitles, Trash2, Volume2} from 'lucide-react';
import type {SceneVisualType, SubtitlePreset, TransitionType} from '@remotion-studio/types';
import {useStudioStore} from '../store/useStudioStore';

const VISUAL_TYPES: SceneVisualType[] = [
  'title', 'kinetic', 'terminal', 'code', 'shortcut', 'network', 'architecture',
  'stats', 'checklist', 'comparison', 'scene3d', 'broll', 'cta',
];
const TRANSITIONS: TransitionType[] = ['fade', 'slide-up', 'slide-left', 'zoom', 'none'];
const SUB_PRESETS: SubtitlePreset[] = ['karaoke', 'bold-pop', 'minimal', 'neon-pill', 'boxed'];

export const Inspector: React.FC = () => {
  const [tab, setTab] = useState<'scene' | 'subtitles' | 'audio'>('scene');
  const {
    project,
    selectedSceneId,
    updateScene,
    deleteScene,
    duplicateScene,
    updateSubtitles,
    updateProject,
  } = useStudioStore();

  const scene = project.scenes.find((s) => s.id === selectedSceneId) || project.scenes[0];

  return (
    <aside className="w-72 shrink-0 bg-studio-panel border-l border-studio-border flex flex-col min-h-0">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-studio-border text-[11px] font-semibold shrink-0">
        <button
          onClick={() => setTab('scene')}
          className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition-colors ${
            tab === 'scene' ? 'border-cyan-400 text-cyan-300 bg-studio-surface/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" /> Scene
        </button>
        <button
          onClick={() => setTab('subtitles')}
          className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition-colors ${
            tab === 'subtitles' ? 'border-cyan-400 text-cyan-300 bg-studio-surface/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Subtitles className="w-3.5 h-3.5" /> Captions
        </button>
        <button
          onClick={() => setTab('audio')}
          className={`py-2.5 flex items-center justify-center gap-1 border-b-2 transition-colors ${
            tab === 'audio' ? 'border-cyan-400 text-cyan-300 bg-studio-surface/50' : 'border-transparent text-slate-400 hover:text-white'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" /> Audio
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {tab === 'scene' && scene && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white truncate">Editing: {scene.id}</span>
              <div className="flex gap-1">
                <button
                  onClick={() => duplicateScene(scene.id)}
                  className="p-1.5 rounded bg-studio-elevated hover:text-cyan-300"
                  title="Duplicate Scene"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteScene(scene.id)}
                  className="p-1.5 rounded bg-studio-elevated hover:text-rose-400"
                  title="Delete Scene"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div>
              <label className="studio-label">Visual Component</label>
              <select
                value={scene.visualType}
                onChange={(e) => updateScene(scene.id, {visualType: e.target.value as SceneVisualType})}
                className="studio-input"
              >
                {VISUAL_TYPES.map((vt) => (
                  <option key={vt} value={vt}>
                    {vt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="studio-label">Badge Label</label>
              <input
                value={scene.badge || ''}
                onChange={(e) => updateScene(scene.id, {badge: e.target.value})}
                className="studio-input"
                placeholder="WINDOWS TIP"
              />
            </div>

            <div>
              <label className="studio-label">Headline Title</label>
              <input
                value={scene.title}
                onChange={(e) => updateScene(scene.id, {title: e.target.value})}
                className="studio-input"
              />
            </div>

            <div>
              <label className="studio-label">Subtitle / Caption Note</label>
              <input
                value={scene.subtitle || ''}
                onChange={(e) => updateScene(scene.id, {subtitle: e.target.value})}
                className="studio-input"
              />
            </div>

            <div>
              <label className="studio-label">Narration Script</label>
              <textarea
                rows={3}
                value={scene.narration}
                onChange={(e) => updateScene(scene.id, {narration: e.target.value})}
                className="studio-input resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">Duration (s)</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  step={0.5}
                  value={scene.duration}
                  onChange={(e) => updateScene(scene.id, {duration: Math.max(1, Number(e.target.value))})}
                  className="studio-input font-mono"
                />
              </div>
              <div>
                <label className="studio-label">Transition</label>
                <select
                  value={scene.transition}
                  onChange={(e) => updateScene(scene.id, {transition: e.target.value as TransitionType})}
                  className="studio-input"
                >
                  {TRANSITIONS.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">Camera</label>
                <select
                  value={scene.cameraMotion || 'static'}
                  onChange={(e) => updateScene(scene.id, {cameraMotion: e.target.value as any})}
                  className="studio-input"
                >
                  <option value="static">static</option>
                  <option value="zoom-in">zoom-in</option>
                  <option value="zoom-out">zoom-out</option>
                  <option value="pan-left">pan-left</option>
                  <option value="pan-right">pan-right</option>
                </select>
              </div>
              <div>
                <label className="studio-label">Accent</label>
                <input
                  type="color"
                  value={scene.accentColor || project.brand.primaryColor}
                  onChange={(e) => updateScene(scene.id, {accentColor: e.target.value})}
                  className="w-full h-9 rounded-lg bg-studio-bg border border-studio-border cursor-pointer"
                />
              </div>
            </div>

            {(scene.visualType === 'scene3d' || scene.visualType === 'title') && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="studio-label">3D Object</label>
                  <select
                    value={scene.object3d || 'network-sphere'}
                    onChange={(e) => updateScene(scene.id, {object3d: e.target.value as any})}
                    className="studio-input"
                  >
                    <option value="network-sphere">Network Sphere</option>
                    <option value="server-rack">Server Rack</option>
                    <option value="chip">CPU Chip</option>
                    <option value="cube">Cube</option>
                    <option value="torus">Torus</option>
                  </select>
                </div>
                <div>
                  <label className="studio-label">3D Label</label>
                  <input
                    value={scene.text3d || ''}
                    onChange={(e) => updateScene(scene.id, {text3d: e.target.value})}
                    className="studio-input"
                    placeholder="DNS"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="studio-label">Sync Trigger Keywords (comma sep.)</label>
              <input
                value={(scene.triggerKeywords || []).join(', ')}
                onChange={(e) =>
                  updateScene(scene.id, {
                    triggerKeywords: e.target.value
                      .split(',')
                      .map((x) => x.trim())
                      .filter(Boolean),
                  })
                }
                className="studio-input"
                placeholder="DNS, PowerShell, Azure"
              />
            </div>

            {scene.visualType === 'code' && (
              <div>
                <label className="studio-label">Code Snippet</label>
                <textarea
                  rows={5}
                  value={scene.codeSnippet || ''}
                  onChange={(e) => updateScene(scene.id, {codeSnippet: e.target.value})}
                  className="studio-input font-mono text-xs"
                />
              </div>
            )}

            {scene.visualType === 'checklist' && (
              <div>
                <label className="studio-label">Checklist Items (one per line)</label>
                <textarea
                  rows={5}
                  value={(scene.bullets || []).join('\n')}
                  onChange={(e) =>
                    updateScene(scene.id, {
                      bullets: e.target.value.split('\n').filter((x) => x.trim().length > 0),
                    })
                  }
                  className="studio-input text-xs"
                />
              </div>
            )}

            {scene.visualType === 'terminal' && (
              <div>
                <label className="studio-label">Terminal Lines (cmd|output|success: text)</label>
                <textarea
                  rows={5}
                  value={(scene.terminalLines || []).map((l) => `${l.type}: ${l.text}`).join('\n')}
                  onChange={(e) => {
                    const lines = e.target.value
                      .split('\n')
                      .filter((x) => x.trim())
                      .map((line, i) => {
                        const m = line.match(/^(cmd|output|success|error|comment):\s*(.*)$/i);
                        return {
                          type: (m ? m[1].toLowerCase() : 'cmd') as any,
                          text: m ? m[2] : line,
                          appearAt: Number((i * 1.1 + 0.3).toFixed(1)),
                        };
                      });
                    updateScene(scene.id, {terminalLines: lines});
                  }}
                  className="studio-input font-mono text-xs"
                />
              </div>
            )}

            <div>
              <label className="studio-label">Sound Effect Cue</label>
              <select
                value={scene.soundEffect || 'none'}
                onChange={(e) => updateScene(scene.id, {soundEffect: e.target.value as any})}
                className="studio-input"
              >
                <option value="none">None</option>
                <option value="whoosh">Whoosh</option>
                <option value="pop">Pop</option>
                <option value="click">Click</option>
                <option value="chime">Chime</option>
              </select>
            </div>
          </>
        )}

        {tab === 'subtitles' && (
          <>
            <label className="flex items-center justify-between text-xs font-semibold text-white">
              <span>Enable Animated Captions</span>
              <input
                type="checkbox"
                checked={project.subtitles.enabled}
                onChange={(e) => updateSubtitles({enabled: e.target.checked})}
                className="accent-cyan-400 w-4 h-4"
              />
            </label>

            <div>
              <label className="studio-label">Caption Style Preset</label>
              <div className="grid grid-cols-2 gap-1.5">
                {SUB_PRESETS.map((pr) => (
                  <button
                    key={pr}
                    onClick={() => updateSubtitles({preset: pr})}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-bold capitalize border ${
                      project.subtitles.preset === pr
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-studio-border bg-studio-bg text-slate-400'
                    }`}
                  >
                    {pr}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="studio-label">Position</label>
              <select
                value={project.subtitles.position}
                onChange={(e) => updateSubtitles({position: e.target.value as any})}
                className="studio-input"
              >
                <option value="bottom">Bottom (Reels/Shorts Safe)</option>
                <option value="center">Center</option>
                <option value="top">Top</option>
              </select>
            </div>

            <div>
              <label className="studio-label">Font Size ({project.subtitles.fontSize}px)</label>
              <input
                type="range"
                min={26}
                max={64}
                value={project.subtitles.fontSize}
                onChange={(e) => updateSubtitles({fontSize: Number(e.target.value)})}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="studio-label">Bottom Safe Zone ({project.subtitles.safeZoneBottom}px)</label>
              <input
                type="range"
                min={40}
                max={420}
                value={project.subtitles.safeZoneBottom}
                onChange={(e) => updateSubtitles({safeZoneBottom: Number(e.target.value)})}
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <label className="studio-label">Words Per Line ({project.subtitles.maxWordsPerLine})</label>
              <input
                type="range"
                min={2}
                max={7}
                value={project.subtitles.maxWordsPerLine}
                onChange={(e) => updateSubtitles({maxWordsPerLine: Number(e.target.value)})}
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="studio-label">Highlight</label>
                <input
                  type="color"
                  value={project.subtitles.highlightColor}
                  onChange={(e) => updateSubtitles({highlightColor: e.target.value})}
                  className="w-full h-9 rounded-lg bg-studio-bg border border-studio-border"
                />
              </div>
              <div>
                <label className="studio-label">Text</label>
                <input
                  type="color"
                  value={project.subtitles.textColor}
                  onChange={(e) => updateSubtitles({textColor: e.target.value})}
                  className="w-full h-9 rounded-lg bg-studio-bg border border-studio-border"
                />
              </div>
            </div>

            <div>
              <label className="studio-label">Highlight Keywords</label>
              <textarea
                rows={3}
                value={project.subtitles.keywords.join(', ')}
                onChange={(e) =>
                  updateSubtitles({
                    keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean),
                  })
                }
                className="studio-input text-xs"
              />
            </div>
          </>
        )}

        {tab === 'audio' && (
          <>
            <div>
              <label className="studio-label">Voiceover Volume ({Math.round((project.voiceoverVolume ?? 1) * 100)}%)</label>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={project.voiceoverVolume ?? 1}
                onChange={(e) => updateProject((p) => ({...p, voiceoverVolume: Number(e.target.value)}))}
                className="w-full accent-emerald-400"
              />
            </div>
            <div>
              <label className="studio-label">Background Music Volume ({Math.round((project.musicVolume ?? 0.14) * 100)}%)</label>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.02}
                value={project.musicVolume ?? 0.14}
                onChange={(e) => updateProject((p) => ({...p, musicVolume: Number(e.target.value)}))}
                className="w-full accent-indigo-400"
              />
            </div>
            <div className="p-3 rounded-lg bg-studio-bg border border-studio-border text-[11px] text-slate-400 leading-relaxed">
              Use the <strong className="text-cyan-300">Voice & Sync</strong> panel on the left to upload MP3/WAV/M4A/AAC,
              record microphone audio, synthesize local TTS, run FFmpeg cleanup, and align word-level timestamps.
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
