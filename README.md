# RJ TechCare AI Video Studio

A **local-first, free & open-source AI-powered video creation and editing studio** built for modern technical explainer reels, YouTube Shorts, Instagram Reels, and landscape tutorials — without expensive AI video subscriptions.

> Brand default: **RJ TechCare** — [https://rjtechcare.tech](https://rjtechcare.tech)

## Highlights

- **100% Local-First**: Works offline without mandatory paid APIs.
- **WYSIWYG Programmatic Video**: Same deterministic **Remotion + GSAP + Three.js** composition powers the live editor preview and final **MP4 H.264 / WebM / GIF** renders.
- **Multi-Track Video Editor**: Scenes, B-Roll/Images, Voiceover (with real FFmpeg waveform), BG Music, Sound FX, Captions, Text Overlays, 2D Motion, and 3D Objects.
- **20 Reusable Templates** covering Windows, PowerShell/CMD, Windows Server, Azure & Cloud, Networking, Endpoint Management, Computer Hardware, and Marketing formats.
- **Voiceover & Sync**: Upload MP3/WAV/M4A/AAC, record microphone audio, generate local offline TTS (`Piper TTS` / `eSpeak NG`), run FFmpeg noise reduction & `loudnorm`, detect silences, and generate word-level timestamps (**Faster-Whisper** CPU `int8` when installed, FFmpeg silence-aware acoustic aligner fallback) with SRT/VTT/JSON export.
- **AI Script Studio**: English, Hindi, and natural Hinglish across 8 duration presets (`15s`–`10m`), optional local **Ollama** LLM support.
- **Extras**: B-Roll Library (Local + optional Pexels/Pixabay APIs with attribution tracking), Screen Recorder (`getDisplayMedia`), Optional Avatar PiP overlay, Batch Content Queue (5/10/20 topics), Social Media Content Hub (6 platforms), Brand Kits, Undo/Redo, Autosave, SQLite storage.
- **Hardware-Tuned**: Optimized for **Windows 11, AMD Ryzen 5 5625U, 16 GB RAM, integrated AMD graphics, no dedicated GPU required**.

## Quick Start (Windows 11)

```powershell
# 1. Automated setup (installs missing Node LTS, Python, FFmpeg, npm/pip packages)
install.bat
# Or in PowerShell:
.\scripts\setup.ps1

# 2. Launch backend (8765) + frontend (5173) and open browser
start.bat
# Or:
.\scripts\start.ps1
```

## Quick Start (Linux / macOS)

```bash
./scripts/start_linux.sh
```

Or manually:
```bash
# Terminal 1 — Backend
cd backend
python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8765

# Terminal 2 — Frontend
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173
```

## CLI Rendering

```powershell
.\scripts\render.ps1 -PropsFile .\data\samples\sample-slow-windows-pc.json -OutFile .\data\renders\slow_pc.mp4 -Preset reels -Fps 30 -Concurrency 2
```

## 5 Pre-Seeded Sample Projects

1. **Make Your Slow Windows PC Faster** (includes verified rendered sample MP4)
2. **Five Useful PowerShell Commands**
3. **How DNS Works**
4. **Active Directory Explained**
5. **Five Windows Keyboard Shortcuts**

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Project Status](docs/PROJECT_STATUS.md)
- [User Guide](docs/USER_GUIDE.md)
- [Troubleshooting](docs/TROUBLESHOOTING.md)
- [Template Development](docs/TEMPLATE_DEVELOPMENT.md)
- [Licenses](docs/LICENSES.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](docs/CHANGELOG.md)
