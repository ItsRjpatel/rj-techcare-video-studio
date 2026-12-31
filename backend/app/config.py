from __future__ import annotations

import os
import platform
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
REMOTION_DIR = BASE_DIR / "remotion"
FRONTEND_DIR = BASE_DIR / "frontend"

PROJECTS_DIR = DATA_DIR / "projects"
MEDIA_DIR = DATA_DIR / "media"
AUDIO_DIR = DATA_DIR / "audio"
RENDERS_DIR = DATA_DIR / "renders"
EXPORTS_DIR = DATA_DIR / "exports"
AVATARS_DIR = DATA_DIR / "avatars"
BROLL_DIR = DATA_DIR / "broll"
TEMP_DIR = DATA_DIR / "temp"
SAMPLES_DIR = DATA_DIR / "samples"
DB_PATH = DATA_DIR / "studio.db"

for _d in [
    DATA_DIR, PROJECTS_DIR, MEDIA_DIR, AUDIO_DIR, RENDERS_DIR,
    EXPORTS_DIR, AVATARS_DIR, BROLL_DIR, TEMP_DIR, SAMPLES_DIR,
]:
    _d.mkdir(parents=True, exist_ok=True)


def detect_hardware_profile() -> dict:
    cpu_count = os.cpu_count() or 4
    ram_gb = 16.0
    try:
        if os.path.exists("/proc/meminfo"):
            with open("/proc/meminfo", "r", encoding="utf-8") as f:
                for line in f:
                    if line.startswith("MemTotal:"):
                        kb = int(line.split()[1])
                        ram_gb = round(kb / (1024 * 1024), 1)
                        break
    except Exception:
        pass

    # Safe concurrency for Ryzen 5 5625U / 16 GB RAM / integrated AMD graphics
    if ram_gb < 10:
        concurrency = 1
    elif ram_gb < 18:
        concurrency = 2
    else:
        concurrency = min(4, max(2, cpu_count // 2))

    return {
        "os": platform.system(),
        "os_release": platform.release(),
        "arch": platform.machine(),
        "cpu_threads": cpu_count,
        "ram_gb": ram_gb,
        "recommended_concurrency": concurrency,
        "whisper_model": "small" if ram_gb >= 12 else "base",
        "whisper_compute_type": "int8",
        "gpu_mode": "cpu-only",
    }


DEFAULT_BRAND = {
    "name": "RJ TechCare",
    "website": "https://rjtechcare.tech",
    "primaryColor": "#00d4ff",
    "secondaryColor": "#6366f1",
    "accentColor": "#10b981",
    "logoUrl": "",
    "watermarkEnabled": True,
    "watermarkOpacity": 0.92,
    "showIntro": True,
    "showOutro": True,
    "ctaText": "Follow for practical IT & tech tips!",
    "socialHandle": "@rjtechcare",
    "contactEmail": "",
    "contactPhone": "",
}
