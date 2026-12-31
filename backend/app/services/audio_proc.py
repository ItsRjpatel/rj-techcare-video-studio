from __future__ import annotations

import json
import re
import struct
import subprocess
from pathlib import Path
from typing import Any


def run_cmd(cmd: list[str], timeout: int = 180) -> subprocess.CompletedProcess[str]:
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)


def probe_media(path: Path) -> dict[str, Any]:
    """Extract duration, sample rate, channels, codec, width, height using ffprobe."""
    if not path.exists():
        return {"duration": 0.0, "exists": False}
    cmd = [
        "ffprobe", "-v", "quiet", "-print_format", "json",
        "-show_format", "-show_streams", str(path),
    ]
    res = run_cmd(cmd, timeout=30)
    if res.returncode != 0:
        return {"duration": 0.0, "error": res.stderr.strip()}
    try:
        info = json.loads(res.stdout)
        fmt = info.get("format", {})
        streams = info.get("streams", [])
        audio = next((s for s in streams if s.get("codec_type") == "audio"), None)
        video = next((s for s in streams if s.get("codec_type") == "video"), None)
        return {
            "exists": True,
            "duration": float(fmt.get("duration") or 0.0),
            "size_bytes": int(fmt.get("size") or path.stat().st_size),
            "bit_rate": int(fmt.get("bit_rate") or 0),
            "format_name": fmt.get("format_name", ""),
            "has_audio": audio is not None,
            "has_video": video is not None,
            "audio_codec": audio.get("codec_name") if audio else None,
            "sample_rate": int(audio.get("sample_rate") or 0) if audio else 0,
            "channels": int(audio.get("channels") or 0) if audio else 0,
            "video_codec": video.get("codec_name") if video else None,
            "width": int(video.get("width") or 0) if video else 0,
            "height": int(video.get("height") or 0) if video else 0,
            "fps": video.get("r_frame_rate") if video else None,
        }
    except Exception as e:
        return {"duration": 0.0, "error": str(e)}


def detect_silences(path: Path, noise_db: float = -35.0, min_duration: float = 0.3) -> list[dict[str, float]]:
    cmd = [
        "ffmpeg", "-hide_banner", "-i", str(path),
        "-af", f"silencedetect=noise={noise_db}dB:d={min_duration}",
        "-f", "null", "-",
    ]
    res = run_cmd(cmd, timeout=90)
    silences: list[dict[str, float]] = []
    start: float | None = None
    for line in res.stderr.splitlines():
        m_start = re.search(r"silence_start:\s*([0-9.]+)", line)
        m_end = re.search(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", line)
        if m_start:
            start = float(m_start.group(1))
        elif m_end and start is not None:
            silences.append({
                "start": round(start, 3),
                "end": round(float(m_end.group(1)), 3),
                "duration": round(float(m_end.group(2)), 3),
            })
            start = None
    return silences


def extract_waveform_peaks(path: Path, num_bars: int = 160) -> list[float]:
    """Decode mono 8kHz s16le via FFmpeg and compute normalized amplitude peaks (0..1)."""
    cmd = [
        "ffmpeg", "-v", "error", "-i", str(path),
        "-ac", "1", "-ar", "8000", "-f", "s16le", "-",
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=45, check=False)
        raw = proc.stdout
        if not raw or len(raw) < 4:
            return [0.05] * min(num_bars, 40)
        count = len(raw) // 2
        samples = struct.unpack(f"<{count}h", raw[: count * 2])
        bucket = max(1, count // num_bars)
        peaks: list[float] = []
        for i in range(0, count, bucket):
            chunk = samples[i : i + bucket]
            if not chunk:
                continue
            peak = max(abs(x) for x in chunk) / 32768.0
            peaks.append(round(min(1.0, peak), 4))
            if len(peaks) >= num_bars:
                break
        max_p = max(peaks) if peaks else 1.0
        if max_p > 0.01:
            peaks = [round(p / max_p, 4) for p in peaks]
        return peaks
    except Exception:
        return [0.1] * min(num_bars, 40)


def process_audio(
    input_path: Path,
    output_path: Path,
    noise_reduction: bool = False,
    normalize: bool = True,
    trim_start: float = 0.0,
    trim_end: float | None = None,
    speed: float = 1.0,
) -> dict[str, Any]:
    """Apply FFmpeg audio enhancement filters (afftdn, loudnorm, trim, atempo)."""
    filters: list[str] = []
    if noise_reduction:
        filters.append("afftdn=nf=-25")
    if normalize:
        filters.append("loudnorm=I=-16:TP=-1.5:LRA=11")
    if abs(speed - 1.0) > 0.01:
        s = max(0.5, min(2.0, speed))
        filters.append(f"atempo={s:.3f}")

    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error"]
    if trim_start > 0:
        cmd += ["-ss", f"{trim_start:.3f}"]
    if trim_end is not None and trim_end > trim_start:
        cmd += ["-to", f"{trim_end:.3f}"]
    cmd += ["-i", str(input_path)]
    if filters:
        cmd += ["-af", ",".join(filters)]
    cmd += ["-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(output_path)]

    res = run_cmd(cmd, timeout=180)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg audio processing failed: {res.stderr.strip()}")
    return probe_media(output_path)


def extract_thumbnail(video_path: Path, out_image: Path, at_second: float = 1.5) -> bool:
    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-ss", f"{max(0.0, at_second):.2f}", "-i", str(video_path),
        "-frames:v", "1", "-q:v", "2", str(out_image),
    ]
    res = run_cmd(cmd, timeout=30)
    return res.returncode == 0 and out_image.exists()
