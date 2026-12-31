# Project Status — RJ TechCare AI Video Studio

Status classification distinguishing **Completed & Tested**, **Implemented (Environment-Dependent)**, and **Pending / Future**.

## Completed & Tested

- Project scaffolding & Windows 11 scripts (`setup.ps1`, `start.ps1`, `render.ps1`, `install.bat`, `start.bat`, `start_linux.sh`, `requirements.txt`)
- React 18 + TypeScript + Vite + Tailwind + Framer Motion + Lucide + Zustand editor (`npm run build` verified)
- Shared deterministic Remotion 4 video engine (`remotion/` — `tsc --noEmit` verified)
- 14 reusable visual scene types (Title, Kinetic, Terminal typing, Syntax-highlighted Code, 3D Keyboard Shortcuts, Animated Network Packet Diagram, Architecture Diagram, Stats Bars, Checklist, Before/After Comparison, 3D Rotating Objects via Three.js math, B-Roll media, CTA)
- 5 visual themes (Obsidian dark, Cyber, Cloud, Slate, Daylight light)
- 5 export compositions (1080×1920, 1920×1080, 1080×1080, 1080×1350, 720×1280)
- 20 reusable video templates across all 7 IT domains + marketing formats
- FastAPI backend + SQLite WAL database + secret masking + path traversal protection (`pytest` 7/7 passed)
- Multi-track drag-and-drop timeline (9 tracks) with waveform bars, zoom, scrub, undo/redo, autosave
- AI Script Generator (English, Hindi, Hinglish; 8 duration presets 15s–10m) — local engine tested
- Voiceover upload (MP3/WAV/M4A/AAC), microphone capture, local offline TTS (`eSpeak NG`), FFmpeg `afftdn` + `loudnorm` + `silencedetect` + speed + trim — tested
- Word-level timestamp sync (FFmpeg silence-aware acoustic aligner) + SRT, VTT, JSON export — tested
- 5 pre-seeded RJ TechCare sample projects + sample JSON exports
- B-Roll keyword suggestion + local asset library + attribution metadata
- Screen Recorder UI (`getDisplayMedia` + mic + system audio + zoom cue markers)
- Optional Avatar PiP overlay panel with honest lip-sync licensing documentation
- Batch content generation queue (5/10/20 topics → script, blog, SEO, social packs, optional MP4)
- Social Media Content Hub (YouTube Shorts, IG Reels, FB Reels, LinkedIn, RJ TechCare site, Blogger)
- Verified end-to-end sample 30s MP4 render via Remotion + FFmpeg

## Implemented (Requires Optional External Tool / Key on User Machine)

- **Faster-Whisper CPU `int8`**: Wired in `whisper_sync.py` and auto-installed by `setup.ps1`. Falls back cleanly to FFmpeg silence-aware acoustic aligner when `faster-whisper` is not installed.
- **Piper Neural TTS**: Wired in `tts_service.py` when `piper` binary + `.onnx` voice model exist in `data/piper_models/`. Falls back to `eSpeak NG`.
- **Ollama Local LLM**: Wired in `script_gen.py` when `http://127.0.0.1:11434` is running. Falls back to built-in local script engine.
- **Pexels & Pixabay Stock Search**: Wired in `broll_svc.py`; activates once user adds free API keys in Settings.
- **Windows 11 PowerShell execution**: Scripts generated and syntax-checked for Windows 11; not directly executed on Windows inside this Linux dev VM.

## Pending / Future Enhancements

- Native desktop wrapper (Tauri/Electron) for system-wide click coordinates during screen recording
- Optional GPU-accelerated lip-sync plugin (MuseTalk MIT)
- Direct OAuth publishing connectors for YouTube Data API v3, Instagram Graph API, LinkedIn API, and Blogger API
- Live audio waveform drag-trimming handles directly on the timeline
- Automated Playwright E2E UI test suite in CI
