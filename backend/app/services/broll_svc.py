from __future__ import annotations

from typing import Any
import httpx

from ..db import get_conn, get_setting


def suggest_broll_keywords(topic: str, narration: str = "") -> list[str]:
    text = f"{topic} {narration}".lower()
    suggestions = []
    pairs = [
        (["windows", "pc", "laptop", "slow", "task manager"], ["windows laptop setup", "computer screen dashboard", "office tech desk"]),
        (["powershell", "command", "terminal", "code", "script"], ["terminal coding screen", "developer typing laptop", "dark code monitor"]),
        (["dns", "network", "router", "firewall", "vpn", "tcp", "dhcp"], ["network cables server", "data center rack", "fiber optic network"]),
        (["azure", "cloud", "entra", "virtual"], ["cloud computing concept", "modern server room", "IT engineer laptop"]),
        (["active directory", "server", "raid", "backup"], ["enterprise server rack", "sysadmin monitoring", "datacenter corridor"]),
        (["hardware", "cpu", "ram", "ssd", "gpu", "repair"], ["motherboard closeup", "computer hardware repair", "nvme ssd chip"]),
    ]
    for triggers, kws in pairs:
        if any(tr in text for tr in triggers):
            suggestions.extend(kws)
    if not suggestions:
        suggestions = [f"{topic} technology", "modern office computer", "IT tutorial screen"]
    return list(dict.fromkeys(suggestions))[:8]


async def search_broll(query: str, media_type: str = "photo", provider: str = "local", per_page: int = 8) -> dict[str, Any]:
    """Search permitted B-roll sources only (local library, Pexels API, Pixabay API). Zero unauthorized scraping."""
    if provider == "local":
        with get_conn() as conn:
            like_q = f"%{query.strip()}%"
            rows = conn.execute(
                "SELECT * FROM assets WHERE kind IN ('image','video','broll','screen_recording') "
                "AND (original_name LIKE ? OR source LIKE ? OR attribution LIKE ?) ORDER BY created_at DESC LIMIT ?",
                (like_q, like_q, like_q, per_page),
            ).fetchall()
        return {
            "provider": "local",
            "results": [
                {
                    "id": r["id"],
                    "title": r["original_name"],
                    "url": r["url"],
                    "thumbnail": r["url"],
                    "media_type": "video" if r["kind"] in ("video", "screen_recording") else "photo",
                    "license": r["license"],
                    "attribution": r["attribution"] or "Local asset",
                }
                for r in rows
            ],
        }

    if provider == "pexels":
        api_key = get_setting("pexels_api_key")
        if not api_key:
            return {
                "provider": "pexels",
                "configured": False,
                "message": "Add your free Pexels API key in Settings to search licensed stock footage.",
                "results": [],
            }
        endpoint = (
            "https://api.pexels.com/videos/search"
            if media_type == "video"
            else "https://api.pexels.com/v1/search"
        )
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(endpoint, params={"query": query, "per_page": per_page}, headers={"Authorization": api_key})
            resp.raise_for_status()
            data = resp.json()
        results = []
        if media_type == "video":
            for v in data.get("videos", []):
                files = sorted(v.get("video_files", []), key=lambda x: abs((x.get("height") or 0) - 720))
                if not files:
                    continue
                results.append({
                    "id": str(v.get("id")),
                    "title": f"Pexels Video by {v.get('user', {}).get('name', 'Creator')}",
                    "url": files[0]["link"],
                    "thumbnail": v.get("image"),
                    "media_type": "video",
                    "license": "Pexels Free License",
                    "attribution": f"Video by {v.get('user', {}).get('name', 'Creator')} on Pexels",
                    "source_url": v.get("url"),
                })
        else:
            for p in data.get("photos", []):
                results.append({
                    "id": str(p.get("id")),
                    "title": p.get("alt") or f"Pexels Photo {p.get('id')}",
                    "url": p.get("src", {}).get("large"),
                    "thumbnail": p.get("src", {}).get("medium"),
                    "media_type": "photo",
                    "license": "Pexels Free License",
                    "attribution": f"Photo by {p.get('photographer', 'Creator')} on Pexels",
                    "source_url": p.get("url"),
                })
        return {"provider": "pexels", "configured": True, "results": results}

    if provider == "pixabay":
        api_key = get_setting("pixabay_api_key")
        if not api_key:
            return {
                "provider": "pixabay",
                "configured": False,
                "message": "Add your free Pixabay API key in Settings to search licensed stock assets.",
                "results": [],
            }
        endpoint = "https://pixabay.com/api/videos/" if media_type == "video" else "https://pixabay.com/api/"
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(endpoint, params={"key": api_key, "q": query, "per_page": max(3, per_page)})
            resp.raise_for_status()
            data = resp.json()
        results = []
        for h in data.get("hits", []):
            if media_type == "video":
                vid = h.get("videos", {}).get("medium") or h.get("videos", {}).get("small") or {}
                results.append({
                    "id": str(h.get("id")),
                    "title": h.get("tags", "Pixabay Video"),
                    "url": vid.get("url", ""),
                    "thumbnail": h.get("userImageURL") or "",
                    "media_type": "video",
                    "license": "Pixabay Content License",
                    "attribution": f"Video by {h.get('user', 'Creator')} on Pixabay",
                    "source_url": h.get("pageURL"),
                })
            else:
                results.append({
                    "id": str(h.get("id")),
                    "title": h.get("tags", "Pixabay Photo"),
                    "url": h.get("largeImageURL"),
                    "thumbnail": h.get("previewURL"),
                    "media_type": "photo",
                    "license": "Pixabay Content License",
                    "attribution": f"Image by {h.get('user', 'Creator')} on Pixabay",
                    "source_url": h.get("pageURL"),
                })
        return {"provider": "pixabay", "configured": True, "results": results}

    return {"provider": provider, "results": []}
