from __future__ import annotations

import os
import shutil
import subprocess
from typing import Any

from ..config import REMOTION_DIR, detect_hardware_profile
from .tts_service import detect_tts_engines
from .whisper_sync import is_faster_whisper_available


def _cmd_version(cmd: list[str]) -> str | None:
    if not shutil.which(cmd[0]):
        return None
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=5, check=False)
        out = (res.stdout or res.stderr).strip().splitlines()
        return out[0] if out else "installed"
    except Exception:
        return "installed"


def check_environment() -> dict[str, Any]:
    hw = detect_hardware_profile()
    tts = detect_tts_engines()
    remotion_cli = (REMOTION_DIR / "node_modules" / ".bin" / ("remotion.cmd" if os.name == "nt" else "remotion")).exists()
    chrome_bin = shutil.which("google-chrome") or shutil.which("chromium") or ("/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None)
    return {
        "hardware": hw,
        "dependencies": {
            "node": {"installed": bool(shutil.which("node")), "version": _cmd_version(["node", "-v"])},
            "npm": {"installed": bool(shutil.which("npm")), "version": _cmd_version(["npm", "-v"])},
            "python": {"installed": bool(shutil.which("python3") or shutil.which("python")), "version": _cmd_version(["python3", "--version"])},
            "ffmpeg": {"installed": bool(shutil.which("ffmpeg")), "version": _cmd_version(["ffmpeg", "-version"])},
            "ffprobe": {"installed": bool(shutil.which("ffprobe")), "version": _cmd_version(["ffprobe", "-version"])},
            "remotion_cli": {"installed": remotion_cli, "version": "4.0.256" if remotion_cli else None},
            "chrome": {"installed": bool(chrome_bin), "version": chrome_bin},
            "faster_whisper": {"installed": is_faster_whisper_available(), "version": "int8 CPU" if is_faster_whisper_available() else "acoustic fallback active"},
            "piper_tts": {"installed": tts["piper_available"], "version": "available" if tts["piper_available"] else "optional"},
            "espeak_ng": {"installed": tts["espeak_available"], "version": _cmd_version(["espeak-ng", "--version"])},
            "ollama": {"installed": bool(shutil.which("ollama")), "version": _cmd_version(["ollama", "--version"])},
        },
        "tts": tts,
    }
