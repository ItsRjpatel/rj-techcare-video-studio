from __future__ import annotations

import shutil
import subprocess
from pathlib import Path
from typing import Any

from .audio_proc import probe_media, process_audio


def detect_tts_engines() -> dict[str, Any]:
    piper_bin = shutil.which("piper")
    espeak_bin = shutil.which("espeak-ng") or shutil.which("espeak")
    piper_py = False
    try:
        import piper  # type: ignore  # noqa: F401
        piper_py = True
    except ImportError:
        pass
    return {
        "piper_available": bool(piper_bin or piper_py),
        "espeak_available": bool(espeak_bin),
        "espeak_binary": espeak_bin,
        "recommended": "piper" if (piper_bin or piper_py) else ("espeak" if espeak_bin else "none"),
    }


def list_local_voices() -> list[dict[str, str]]:
    return [
        {"id": "en-us", "label": "English (US) — Clear Tech", "language": "en", "engine": "espeak"},
        {"id": "en-gb", "label": "English (UK) — Presenter", "language": "en", "engine": "espeak"},
        {"id": "en-in", "label": "English (India) — RJ TechCare", "language": "en", "engine": "espeak"},
        {"id": "hi", "label": "Hindi / Hinglish (Local)", "language": "hi", "engine": "espeak"},
        {"id": "piper-en", "label": "Piper Neural (if model installed)", "language": "en", "engine": "piper"},
    ]


def synthesize_voiceover(
    text: str,
    out_wav: Path,
    language: str = "en",
    voice: str = "en-us",
    rate: int = 168,
    pitch: int = 48,
    engine: str = "auto",
) -> dict[str, Any]:
    """Generate a normalized local offline WAV voiceover using Piper (if available) or eSpeak NG."""
    engines = detect_tts_engines()
    chosen = engine
    if chosen == "auto":
        chosen = "piper" if engines["piper_available"] else "espeak"

    raw_wav = out_wav.with_suffix(".raw.wav")
    if chosen == "espeak" or not engines["piper_available"]:
        espeak_bin = engines["espeak_binary"]
        if not espeak_bin:
            raise RuntimeError(
                "No local TTS engine found. Install espeak-ng or piper-tts, or upload your own voiceover MP3/WAV."
            )
        selected_voice = voice
        if language == "hi" and voice.startswith("en"):
            selected_voice = "hi"
        elif language == "hinglish" and voice == "en-us":
            selected_voice = "en-in"

        cmd = [
            espeak_bin,
            "-v", selected_voice,
            "-s", str(max(90, min(300, rate))),
            "-p", str(max(10, min(95, pitch))),
            "-w", str(raw_wav),
            text,
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=120, check=False)
        if res.returncode != 0 or not raw_wav.exists():
            # Fallback to default voice if specific voice data missing
            cmd[2] = "en"
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=120, check=False)
            if res.returncode != 0 or not raw_wav.exists():
                raise RuntimeError(f"TTS synthesis failed: {res.stderr.strip()}")
        used_engine = "espeak-ng"
    else:
        # Placeholder invocation for system piper binary if installed with a model
        piper_bin = shutil.which("piper")
        if not piper_bin:
            raise RuntimeError("Piper binary not on PATH; switch engine to 'espeak' or upload voiceover.")
        model_dir = Path(__file__).resolve().parents[3] / "data" / "piper_models"
        models = list(model_dir.glob("*.onnx")) if model_dir.exists() else []
        if not models:
            # Gracefully fall back to espeak-ng when no .onnx voice model is downloaded yet
            return synthesize_voiceover(text, out_wav, language, voice, rate, pitch, engine="espeak")
        proc = subprocess.run(
            [piper_bin, "--model", str(models[0]), "--output_file", str(raw_wav)],
            input=text, text=True, capture_output=True, timeout=120, check=False,
        )
        if proc.returncode != 0 or not raw_wav.exists():
            return synthesize_voiceover(text, out_wav, language, voice, rate, pitch, engine="espeak")
        used_engine = f"piper ({models[0].stem})"

    # Normalize loudness and convert to 44.1kHz mono WAV via FFmpeg
    info = process_audio(raw_wav, out_wav, noise_reduction=False, normalize=True)
    if raw_wav.exists():
        raw_wav.unlink(missing_ok=True)
    if not info.get("duration"):
        info = probe_media(out_wav)
    return {
        "engine": used_engine,
        "voice": voice,
        "duration": info.get("duration", 0.0),
        "sample_rate": info.get("sample_rate", 44100),
        "path": str(out_wav),
    }
