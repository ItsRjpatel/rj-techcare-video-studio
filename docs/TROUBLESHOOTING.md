# Troubleshooting

## FFmpeg or FFprobe Not Found
- **Windows 11**: Run `winget install -e --id Gyan.FFmpeg` and restart PowerShell/terminal.
- **Ubuntu/Debian**: `sudo apt-get install -y ffmpeg`.

## Remotion Rendering Feels Slow or Uses Too Much RAM (Ryzen 5 5625U / 16 GB)
- Lower render concurrency to `1` or `2` (`render.ps1 -Concurrency 1`).
- Use the **720p Fast** preset and **Draft** quality (CRF 26) for quick review before exporting 1080×1920 Standard.
- Keep `30 FPS` for reels unless 60 FPS is specifically required.

## Faster-Whisper Is Not Installed
- Run `.\scripts\setup.ps1` (without `-SkipWhisper`) or `pip install faster-whisper` inside `backend\.venv`.
- Without Faster-Whisper, the studio automatically falls back to the **FFmpeg silence-aware acoustic aligner** so audio syncing still works offline.

## Piper TTS Has No Voice Models
- Place any `.onnx` + `.onnx.json` Piper voice model in `data/piper_models/`.
- Without a `.onnx` model, TTS gracefully uses `eSpeak NG` offline, or you can upload any external MP3/WAV voiceover.

## Screen Recording Button Does Nothing
- `getDisplayMedia` requires `http://127.0.0.1` or `http://localhost` in a Chromium-based browser (Chrome, Edge) or Firefox. Grant screen/mic permissions when prompted.

## Backend API Returns `Offline` in Top Bar
- Confirm the FastAPI server is running on `http://127.0.0.1:8765/api/health`.
- Re-run `start.bat` (Windows) or `./scripts/start_linux.sh` (Linux/macOS).
