#!/usr/bin/env python3
"""
Generates a complete 30-second sample video with real local voiceover,
FFmpeg-aligned word timestamps, SRT/VTT/JSON captions, thumbnail, and verified H.264 MP4.
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.config import AUDIO_DIR, EXPORTS_DIR, RENDERS_DIR, SAMPLES_DIR
from app.db import init_db
from app.services.audio_proc import extract_thumbnail, probe_media
from app.services.samples import build_sample_projects, seed_sample_projects
from app.services.tts_service import synthesize_voiceover
from app.services.whisper_sync import sync_audio, words_to_json, words_to_srt, words_to_vtt


def main() -> None:
    init_db()
    seed_sample_projects()
    samples = build_sample_projects()

    # Export all 5 sample project JSONs to data/samples/
    for sp in samples:
        (SAMPLES_DIR / f"{sp['projectId']}.json").write_text(
            json.dumps(sp, indent=2, ensure_ascii=False), encoding="utf-8"
        )
    print(f"[OK] Exported {len(samples)} sample project JSON files to {SAMPLES_DIR}")

    # Pick sample 1: "Make Your Slow Windows PC Faster"
    proj = dict(samples[0])
    narration = " ".join(s["narration"] for s in proj["scenes"])
    wav_path = AUDIO_DIR / "sample_slow_windows_pc.wav"

    print("[1/4] Synthesizing real offline voiceover via espeak-ng + FFmpeg loudnorm...")
    tts = synthesize_voiceover(
        text=narration,
        out_wav=wav_path,
        language="en",
        voice="en-us",
        rate=152,
        pitch=48,
        engine="auto",
    )
    print(f"      Audio duration: {tts['duration']:.2f}s | Engine: {tts['engine']}")

    print("[2/4] Aligning word-level timestamps & generating SRT/VTT/JSON...")
    kws = proj["subtitles"]["keywords"]
    sync = sync_audio(wav_path, transcript_hint=narration, language="en", keywords=kws)
    proj["words"] = sync["words"]
    proj["voiceoverUrl"] = f"file://{wav_path}"
    proj["durationInSeconds"] = max(30.0, round(float(tts["duration"]) + 1.5, 1))
    # Stretch CTA scene cleanly to cover total audio duration
    scenes = proj["scenes"]
    if scenes:
        cur_end = sum(float(s["duration"]) for s in scenes[:-1])
        scenes[-1]["startTime"] = round(cur_end, 2)
        scenes[-1]["duration"] = round(max(4.0, proj["durationInSeconds"] - cur_end), 2)

    (EXPORTS_DIR / "sample_slow_windows_pc.srt").write_text(words_to_srt(sync["words"]), encoding="utf-8")
    (EXPORTS_DIR / "sample_slow_windows_pc.vtt").write_text(words_to_vtt(sync["words"]), encoding="utf-8")
    (EXPORTS_DIR / "sample_slow_windows_pc.json").write_text(
        words_to_json(sync["words"], {"engine": sync["engine"], "duration": tts["duration"]}),
        encoding="utf-8",
    )
    print(f"      Synced {len(sync['words'])} words via {sync['engine']}")

    props_path = SAMPLES_DIR / "sample_slow_windows_pc_render_props.json"
    # Remotion allows http/file URLs via static/http server — for local CLI render, serve audio over file or copy into remotion/public
    public_audio_dir = ROOT / "remotion" / "public"
    public_audio_dir.mkdir(parents=True, exist_ok=True)
    # Remove file:// in favor of localhost when server runs, or pass direct http server in this script
    import functools
    import http.server
    import threading

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(AUDIO_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    proj["voiceoverUrl"] = f"http://127.0.0.1:{port}/sample_slow_windows_pc.wav"
    proj["width"] = 720
    proj["height"] = 1280
    props_path.write_text(json.dumps(proj, ensure_ascii=False), encoding="utf-8")

    out_mp4 = RENDERS_DIR / "sample_slow_windows_pc_30s.mp4"
    thumb_jpg = RENDERS_DIR / "sample_slow_windows_pc_thumb.jpg"

    print(f"[3/4] Rendering verified MP4 via Remotion (720x1280 preview, 30fps, H.264)...")
    remotion_bin = ROOT / "remotion" / "node_modules" / ".bin" / "remotion"
    cmd = [
        str(remotion_bin), "render", "src/index.ts", "StudioVideoPreview", str(out_mp4),
        f"--props={props_path}",
        "--codec=h264",
        "--crf=23",
        "--jpeg-quality=75",
        "--pixel-format=yuv420p",
        "--gl=swiftshader",
        "--concurrency=1",
        "--browser-executable=/usr/bin/google-chrome",
    ]
    res = subprocess.run(cmd, cwd=str(ROOT / "remotion"), text=True)
    httpd.shutdown()
    if res.returncode != 0 or not out_mp4.exists():
        raise SystemExit(f"Render failed with code {res.returncode}")

    print("[4/4] Verifying rendered MP4 via ffprobe and extracting thumbnail...")
    info = probe_media(out_mp4)
    extract_thumbnail(out_mp4, thumb_jpg, at_second=2.5)
    print(json.dumps({
        "output_mp4": str(out_mp4),
        "thumbnail": str(thumb_jpg),
        "size_mb": round(out_mp4.stat().st_size / (1024 * 1024), 2),
        "probe": info,
    }, indent=2))


if __name__ == "__main__":
    main()
