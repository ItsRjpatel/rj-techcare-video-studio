from __future__ import annotations

import sys
from pathlib import Path
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.main import app


def test_health_and_system_check():
    with TestClient(app) as client:
        r = client.get("/api/health")
        assert r.status_code == 200
        assert r.json()["status"] == "ok"

        sc = client.get("/api/system/check")
        assert sc.status_code == 200
        deps = sc.json()["dependencies"]
        assert deps["ffmpeg"]["installed"] is True
        assert deps["ffprobe"]["installed"] is True
        assert deps["node"]["installed"] is True
        assert deps["remotion_cli"]["installed"] is True


def test_sample_projects_seeded():
    with TestClient(app) as client:
        r = client.get("/api/projects")
        assert r.status_code == 200
        projects = r.json()["projects"]
        titles = {p["title"] for p in projects}
        expected = {
            "Make Your Slow Windows PC Faster",
            "Five Useful PowerShell Commands",
            "How DNS Works",
            "Active Directory Explained",
            "Five Windows Keyboard Shortcuts",
        }
        assert expected.issubset(titles), f"Missing samples: {expected - titles}"


def test_project_crud_and_social_hub():
    with TestClient(app) as client:
        payload = {
            "id": "test-crud-proj",
            "title": "Test Video Project",
            "topic": "DHCP Basics",
            "template_id": "networking-explainers",
            "language": "en",
            "duration_seconds": 30,
            "data": {
                "projectId": "test-crud-proj",
                "title": "Test Video Project",
                "topic": "DHCP Basics",
                "scenes": [
                    {"id": "s1", "title": "Intro", "narration": "Welcome to DHCP basics.", "visualType": "title", "startTime": 0, "duration": 10},
                    {"id": "s2", "title": "Follow", "narration": "Follow RJ TechCare.", "visualType": "cta", "startTime": 10, "duration": 5},
                ],
                "brand": {"name": "RJ TechCare", "website": "https://rjtechcare.tech"},
            },
        }
        s = client.post("/api/projects", json=payload)
        assert s.status_code == 200
        g = client.get("/api/projects/test-crud-proj")
        assert g.status_code == 200
        assert g.json()["title"] == "Test Video Project"

        soc = client.post("/api/social/generate", json=g.json()["data"])
        assert soc.status_code == 200
        soc_data = soc.json()
        assert "youtube_shorts" in soc_data
        assert "instagram_reels" in soc_data
        assert "rj_techcare_website" in soc_data
        assert soc_data["youtube_shorts"]["publish_status"] == "ready_to_export"

        d = client.delete("/api/projects/test-crud-proj")
        assert d.status_code == 200


def test_settings_secret_masking():
    with TestClient(app) as client:
        r = client.post("/api/settings", json={"key": "pexels_api_key", "value": "supersecretkey123456", "is_secret": True})
        assert r.status_code == 200
        saved = r.json()["settings"]["pexels_api_key"]
        assert saved["configured"] is True
        assert "supersecretkey123456" not in saved["value"]
        assert "*" in saved["value"]

        # Reject disallowed setting key
        bad = client.post("/api/settings", json={"key": "arbitrary_key", "value": "x"})
        assert bad.status_code == 400


def test_script_generator_languages():
    with TestClient(app) as client:
        for lang in ("en", "hi", "hinglish"):
            r = client.post("/api/script/generate", json={
                "topic": "PowerShell Commands",
                "language": lang,
                "duration_seconds": 30,
                "use_ollama": False,
            })
            assert r.status_code == 200
            data = r.json()
            assert data["language"] == lang
            assert len(data["scenes"]) >= 3
            assert len(data["hashtags"]) >= 3
            assert "blog_article" in data
