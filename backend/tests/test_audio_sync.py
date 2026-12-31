from __future__ import annotations

import sys
from pathlib import Path
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import app


def test_tts_ffmpeg_process_and_word_sync_pipeline():
    with TestClient(app) as client:
        text = "Is your Windows PC running slow? Open Task Manager and run sfc scannow in PowerShell."
        tts = client.post("/api/tts/synthesize", json={
            "text": text,
            "language": "en",
            "voice": "en-us",
            "rate": 165,
            "pitch": 48,
            "engine": "auto",
        })
        assert tts.status_code == 200, tts.text
        data = tts.json()
        asset = data["asset"]
        assert asset["duration_seconds"] > 2.0
        assert len(data["peaks"]) >= 20

        # FFmpeg audio processing (noise reduction + normalize + speed)
        proc = client.post("/api/audio/process", json={
            "asset_id": asset["id"],
            "noise_reduction": True,
            "normalize": True,
            "detect_silence": True,
            "trim_start": 0.0,
            "speed": 1.0,
        })
        assert proc.status_code == 200, proc.text
        proc_asset = proc.json()["asset"]
        assert proc_asset["duration_seconds"] > 1.5

        # Word-level timestamp sync + SRT/VTT/JSON export
        sync = client.post("/api/audio/sync", json={
            "asset_id": proc_asset["id"],
            "transcript_hint": text,
            "language": "en",
            "keywords": ["Windows", "Task", "PowerShell", "sfc"],
            "force_engine": "auto",
        })
        assert sync.status_code == 200, sync.text
        sd = sync.json()
        assert len(sd["words"]) >= 10
        assert "-->" in sd["srt"]
        assert sd["vtt"].startswith("WEBVTT")
        assert any(w["highlight"] for w in sd["words"])

        # Monotonic timestamps
        for i in range(1, len(sd["words"])):
            assert sd["words"][i]["start"] >= sd["words"][i - 1]["start"]
            assert sd["words"][i]["end"] >= sd["words"][i]["start"]

        # Clean up test assets
        client.delete(f"/api/assets/{asset['id']}")
        client.delete(f"/api/assets/{proc_asset['id']}")


def test_broll_suggestions_and_local_search():
    with TestClient(app) as client:
        s = client.post("/api/broll/suggest", json={"topic": "How DNS Works", "narration": "router firewall packet"})
        assert s.status_code == 200
        assert len(s.json()["keywords"]) >= 3

        res = client.post("/api/broll/search", json={"query": "dns", "media_type": "photo", "provider": "local"})
        assert res.status_code == 200
        assert res.json()["provider"] == "local"
