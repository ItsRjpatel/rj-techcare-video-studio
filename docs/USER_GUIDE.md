# User Guide — RJ TechCare AI Video Studio

## 1. Launching the Studio
- **Windows 11**: Double-click `install.bat` once, then double-click `start.bat`.
- **Linux / macOS**: Run `./scripts/start_linux.sh`.
- Open `http://127.0.0.1:5173` in Chrome or Edge.

## 2. One-Click Mode (Fastest)
1. Click **One-Click** in the top bar.
2. Enter any technical topic (e.g. *How DNS Works*).
3. Pick language (**English**, **Hindi**, or **Hinglish**) and duration (`15s`–`10m`).
4. Keep **Auto-generate voiceover & word-level subtitles** checked.
5. Click **Build Complete Video** → then click **Export MP4**.

## 3. Using Your Own External Voiceover
1. Open the **Voice** panel on the left rail.
2. Click **Upload Audio** (supports MP3, WAV, M4A, AAC, OGG, FLAC).
3. Optional: enable **Noise Fix** and **Normalize**, then click **Process & Detect Silence**.
4. Paste your spoken script in the text box (for acoustic fallback) or rely on Faster-Whisper auto-transcription.
5. Click **Auto-Sync Word Timestamps**. Export **SRT / VTT / JSON** or tweak any word timestamp inline.

## 4. Customizing Scenes & Templates
- Browse **Templates** for all 20 reusable templates across 7 IT domains.
- Click any scene on the **Timeline** or **Scenes** drawer to edit its headline, badge, visual type (`terminal`, `code`, `shortcut`, `network`, `architecture`, `stats`, `checklist`, `comparison`, `scene3d`, `broll`, `cta`), transition, camera motion, accent color, and keyword triggers in the right **Inspector**.
- Drag scenes on the timeline to reorder them.

## 5. Branding & Safe Zones
- Click **Brand** in the top bar to configure RJ TechCare colors, watermark opacity, social handle, CTA, and optional email/phone (nothing is invented by default).
- Toggle **Safe Zone** above the preview canvas to verify captions and UI sit inside Instagram Reels / YouTube Shorts safe margins.

## 6. Exporting MP4 / WebM / GIF
- Click **Export** in the top bar.
- Choose preset (`1080×1920`, `1920×1080`, `1080×1080`, `1080×1350`, or `720p Fast`), codec (`MP4 H.264`, `WebM`, `GIF`), FPS (`30`/`60`), and quality (`Draft`/`Standard`/`High`).
- Monitor live progress, ETA, and logs — or click **Cancel** anytime. Completed files are saved in `data/renders/`.
