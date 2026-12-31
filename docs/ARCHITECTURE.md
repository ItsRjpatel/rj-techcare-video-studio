# Architecture — RJ TechCare AI Video Studio

## High-Level Design

```
┌──────────────────────────────┐        REST + /media/*        ┌────────────────────────────────┐
│   Frontend (React + Vite)    │ ◄───────────────────────────► │   Backend (Python + FastAPI)   │
│   Port 5173                  │                               │   Port 8765                    │
│                              │                               │                                │
│  • Zustand + Undo/Redo       │                               │  • SQLite (WAL mode)           │
│  • Multi-Track Timeline      │                               │  • FFmpeg / FFprobe Pipeline   │
│  • @remotion/player Preview  │                               │  • Faster-Whisper / Acoustic   │
│  • Framer Motion + Lucide    │                               │  • Piper TTS / eSpeak NG       │
│  • Screen Rec + Mic Capture  │                               │  • Script Engine + Ollama      │
└──────────────┬───────────────┘                               │  • B-Roll (Local/Pexels/Pix.)  │
               │ Shared TypeScript Source                      │  • Batch Queue & Social Hub    │
               ▼                                               └───────────────┬────────────────┘
┌──────────────────────────────┐                                               │ subprocess CLI
│  Remotion Engine (remotion/) │ ◄─────────────────────────────────────────────┘
│  • Deterministic frame math  │
│  • GSAP pure easing (.parse) │
│  • Three.js CPU-safe 3D math │
│  • 5 Aspect Compositions     │
│  • 14 Scene Visual Types     │
└──────────────────────────────┘
```

## Key Architectural Decisions

1. **Deterministic Rendering Guarantee**: Every animation inside `remotion/src/` is driven strictly by `useCurrentFrame()` and `fps` — using Remotion `spring()`/`interpolate()` and pure `gsap.parseEase()` functions rather than real-time `requestAnimationFrame` tweens. Exported MP4 frames match the preview player frame-for-frame.
2. **CPU-Safe 3D Graphics**: `Scene3D.tsx` uses Three.js `Vector3`/`Euler` math projected to crisp layered SVG primitives instead of fragile headless WebGL contexts, guaranteeing fast, crash-free rendering on integrated AMD graphics (Ryzen 5 5625U) and Linux servers.
3. **Single Source of Truth**: The Vite frontend aliases `@remotion-studio` to `../remotion/src`, so the editor preview and CLI render use the identical `StudioVideo` composition.
4. **Hardware-Aware Concurrency**: `config.py` detects CPU threads and RAM and defaults Remotion rendering concurrency to `2` on 16 GB systems (`1` under 10 GB) and Whisper to `small` / `int8` CPU mode.
5. **Security & Privacy**:
   - Local SQLite database (`data/studio.db`)
   - API keys (Pexels, Pixabay, etc.) are masked in all API responses
   - Strict filename sanitization, allowed extension lists, 250 MB upload cap, and path-traversal guards on all `/api/assets` operations
   - Zero unauthorized scraping of Pinterest, YouTube, or copyrighted sites
