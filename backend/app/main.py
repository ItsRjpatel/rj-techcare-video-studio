from __future__ import annotations

import asyncio
import json
import mimetypes
import re
import threading
import uuid
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse
from fastapi.staticfiles import StaticFiles

from .config import (
    AUDIO_DIR,
    AVATARS_DIR,
    BROLL_DIR,
    DATA_DIR,
    DEFAULT_BRAND,
    EXPORTS_DIR,
    MEDIA_DIR,
    RENDERS_DIR,
)
from .db import get_conn, init_db, list_settings_safe, set_setting, utc_now
from .models import (
    AudioProcessRequest,
    BatchCreateRequest,
    BrandKitRequest,
    BrollSearchRequest,
    ProjectSaveRequest,
    RenderRequest,
    ScriptGenerateRequest,
    SettingUpdateRequest,
    SyncRequest,
    TTSRequest,
)
from .services.audio_proc import (
    detect_silences,
    extract_waveform_peaks,
    probe_media,
    process_audio,
)
from .services.broll_svc import search_broll, suggest_broll_keywords
from .services.render_svc import cancel_job, get_job, list_jobs, start_render_job
from .services.samples import seed_sample_projects
from .services.script_gen import generate_script
from .services.social_svc import build_social_package
from .services.sys_check import check_environment
from .services.tts_service import detect_tts_engines, list_local_voices, synthesize_voiceover
from .services.whisper_sync import sync_audio, words_to_json, words_to_srt, words_to_vtt

ALLOWED_AUDIO_EXTS = {".mp3", ".wav", ".m4a", ".aac", ".ogg", ".flac"}
ALLOWED_MEDIA_EXTS = {".mp4", ".webm", ".mov", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg"}


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    seed_sample_projects()
    yield


app = FastAPI(
    title="RJ TechCare AI Video Studio API",
    version="1.0.0",
    description="Local-first AI-powered technical video creation, audio sync, and rendering backend.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "http://127.0.0.1:4173",
        "http://localhost:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount local media folders read-only for live editor preview and Remotion renderer
app.mount("/media/audio", StaticFiles(directory=str(AUDIO_DIR)), name="audio")
app.mount("/media/files", StaticFiles(directory=str(MEDIA_DIR)), name="files")
app.mount("/media/renders", StaticFiles(directory=str(RENDERS_DIR)), name="renders")
app.mount("/media/exports", StaticFiles(directory=str(EXPORTS_DIR)), name="exports")
app.mount("/media/avatars", StaticFiles(directory=str(AVATARS_DIR)), name="avatars")
app.mount("/media/broll", StaticFiles(directory=str(BROLL_DIR)), name="broll")


def _safe_filename(name: str, allowed: set[str], default_ext: str = ".bin") -> tuple[str, str]:
    orig = Path(name).name
    stem = re.sub(r"[^a-zA-Z0-9_-]+", "_", Path(orig).stem)[:50].strip("_") or "file"
    ext = Path(orig).suffix.lower()
    if ext not in allowed:
        ext = default_ext
    return f"{stem}_{uuid.uuid4().hex[:8]}{ext}", orig


def _resolve_asset_path(asset_url: str) -> Path:
    mapping = {
        "/media/audio/": AUDIO_DIR,
        "/media/files/": MEDIA_DIR,
        "/media/renders/": RENDERS_DIR,
        "/media/avatars/": AVATARS_DIR,
        "/media/broll/": BROLL_DIR,
        "/media/exports/": EXPORTS_DIR,
    }
    for prefix, root in mapping.items():
        if asset_url.startswith(prefix):
            rel = asset_url[len(prefix):]
            candidate = (root / rel).resolve()
            if root.resolve() not in candidate.parents:
                raise HTTPException(status_code=400, detail="Invalid asset path")
            return candidate
    raise HTTPException(status_code=404, detail="Unknown media prefix")


def _record_asset(
    filename: str,
    original_name: str,
    kind: str,
    url: str,
    size_bytes: int,
    duration_seconds: float = 0.0,
    mime_type: str = "",
    source: str = "local",
    license_text: str = "User-owned / Local",
    attribution: str = "",
    meta: dict[str, Any] | None = None,
) -> dict[str, Any]:
    asset_id = str(uuid.uuid4())
    now = utc_now()
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO assets (
                id, filename, original_name, kind, url, mime_type, size_bytes,
                duration_seconds, source, license, attribution, meta_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                asset_id, filename, original_name, kind, url, mime_type, size_bytes,
                duration_seconds, source, license_text, attribution, json.dumps(meta or {}), now,
            ),
        )
    return {
        "id": asset_id,
        "filename": filename,
        "original_name": original_name,
        "kind": kind,
        "url": url,
        "mime_type": mime_type,
        "size_bytes": size_bytes,
        "duration_seconds": duration_seconds,
        "source": source,
        "license": license_text,
        "attribution": attribution,
        "meta": meta or {},
        "created_at": now,
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "RJ TechCare AI Video Studio", "time": utc_now()}


@app.get("/api/system/check")
def system_check():
    return check_environment()


# ------------------------- Projects -------------------------

@app.get("/api/projects")
def list_projects():
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT id, title, topic, template_id, language, duration_seconds, thumbnail_url, is_sample, created_at, updated_at "
            "FROM projects ORDER BY updated_at DESC"
        ).fetchall()
        return {"projects": [dict(r) for r in rows]}


@app.get("/api/projects/{project_id}")
def get_project(project_id: str):
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        d = dict(row)
        d["data"] = json.loads(d.pop("data_json"))
        return d


@app.post("/api/projects")
def save_project(req: ProjectSaveRequest):
    pid = req.id or f"proj-{uuid.uuid4().hex[:10]}"
    now = utc_now()
    payload = dict(req.data)
    payload["projectId"] = pid
    with get_conn() as conn:
        existing = conn.execute("SELECT created_at, is_sample FROM projects WHERE id = ?", (pid,)).fetchone()
        created = existing["created_at"] if existing else now
        is_sample = existing["is_sample"] if existing else 0
        conn.execute(
            """
            INSERT INTO projects (
                id, title, topic, template_id, language, duration_seconds,
                data_json, thumbnail_url, is_sample, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title=excluded.title, topic=excluded.topic, template_id=excluded.template_id,
                language=excluded.language, duration_seconds=excluded.duration_seconds,
                data_json=excluded.data_json, thumbnail_url=excluded.thumbnail_url,
                updated_at=excluded.updated_at
            """,
            (
                pid, req.title, req.topic, req.template_id, req.language,
                req.duration_seconds, json.dumps(payload, ensure_ascii=False),
                req.thumbnail_url, is_sample, created, now,
            ),
        )
    return {"id": pid, "updated_at": now, "data": payload}


@app.delete("/api/projects/{project_id}")
def delete_project(project_id: str):
    with get_conn() as conn:
        cur = conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Project not found")
    return {"deleted": True, "id": project_id}


# ------------------------- Script Generation -------------------------

@app.post("/api/script/generate")
async def api_generate_script(req: ScriptGenerateRequest):
    result = await generate_script(
        topic=req.topic,
        language=req.language,
        duration_seconds=req.duration_seconds,
        tone=req.tone,
        template_id=req.template_id,
        use_ollama=req.use_ollama,
        ollama_model=req.ollama_model,
    )
    return result


# ------------------------- Voiceover / TTS / Audio -------------------------

@app.get("/api/tts/voices")
def tts_voices():
    return {"engines": detect_tts_engines(), "voices": list_local_voices()}


@app.post("/api/tts/synthesize")
def api_tts_synthesize(req: TTSRequest):
    fname = f"tts_{uuid.uuid4().hex[:10]}.wav"
    out_wav = AUDIO_DIR / fname
    try:
        res = synthesize_voiceover(
            text=req.text,
            out_wav=out_wav,
            language=req.language,
            voice=req.voice,
            rate=req.rate,
            pitch=req.pitch,
            engine=req.engine,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    peaks = extract_waveform_peaks(out_wav, num_bars=140)
    asset = _record_asset(
        filename=fname,
        original_name=f"TTS_{req.language}_{fname}",
        kind="voiceover",
        url=f"/media/audio/{fname}",
        size_bytes=out_wav.stat().st_size,
        duration_seconds=float(res.get("duration") or 0.0),
        mime_type="audio/wav",
        source=res["engine"],
        license_text="Local Generated TTS",
        meta={"peaks": peaks},
    )
    return {"asset": asset, "engine": res["engine"], "peaks": peaks}


@app.post("/api/assets/upload")
async def upload_asset(
    file: UploadFile = File(...),
    kind: str = Form("auto"),
    attribution: str = Form(""),
    license_text: str = Form("User-owned / Local"),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Missing filename")
    ext = Path(file.filename).suffix.lower()

    if kind == "avatar":
        if ext not in ALLOWED_MEDIA_EXTS:
            raise HTTPException(status_code=400, detail=f"Unsupported avatar extension: {ext}")
        fname, orig = _safe_filename(file.filename, ALLOWED_MEDIA_EXTS, ".png")
        dest = AVATARS_DIR / fname
        url = f"/media/avatars/{fname}"
        final_kind = "avatar"
    elif kind in ("voiceover", "music", "sfx") or ext in ALLOWED_AUDIO_EXTS:
        if ext not in ALLOWED_AUDIO_EXTS and ext != ".webm":
            raise HTTPException(status_code=400, detail=f"Unsupported audio extension: {ext}")
        fname, orig = _safe_filename(file.filename, ALLOWED_AUDIO_EXTS | {".webm"}, ".wav")
        dest = AUDIO_DIR / fname
        url = f"/media/audio/{fname}"
        final_kind = kind if kind in ("voiceover", "music", "sfx") else "voiceover"
    elif kind == "broll":
        if ext not in ALLOWED_MEDIA_EXTS:
            raise HTTPException(status_code=400, detail=f"Unsupported media extension: {ext}")
        fname, orig = _safe_filename(file.filename, ALLOWED_MEDIA_EXTS, ".mp4")
        dest = BROLL_DIR / fname
        url = f"/media/broll/{fname}"
        final_kind = "broll"
    else:
        if ext not in ALLOWED_MEDIA_EXTS:
            raise HTTPException(status_code=400, detail=f"Unsupported file extension: {ext}")
        fname, orig = _safe_filename(file.filename, ALLOWED_MEDIA_EXTS, ".png")
        dest = MEDIA_DIR / fname
        url = f"/media/files/{fname}"
        final_kind = "video" if ext in {".mp4", ".webm", ".mov"} else "image"
        if kind == "screen_recording":
            final_kind = "screen_recording"

    # Limit upload size to 250 MB for local safety
    content = await file.read()
    if len(content) > 250 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds 250 MB limit")
    dest.write_bytes(content)

    info = probe_media(dest)
    meta: dict[str, Any] = {"probe": info}
    if final_kind in ("voiceover", "music", "sfx") or info.get("has_audio"):
        meta["peaks"] = extract_waveform_peaks(dest, num_bars=140)

    mime = file.content_type or mimetypes.guess_type(orig)[0] or "application/octet-stream"
    asset = _record_asset(
        filename=fname,
        original_name=orig,
        kind=final_kind,
        url=url,
        size_bytes=len(content),
        duration_seconds=float(info.get("duration") or 0.0),
        mime_type=mime,
        source="upload",
        license_text=license_text,
        attribution=attribution,
        meta=meta,
    )
    return {"asset": asset}


@app.get("/api/assets")
def list_assets(kind: str | None = None):
    with get_conn() as conn:
        if kind:
            rows = conn.execute("SELECT * FROM assets WHERE kind = ? ORDER BY created_at DESC", (kind,)).fetchall()
        else:
            rows = conn.execute("SELECT * FROM assets ORDER BY created_at DESC").fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["meta"] = json.loads(d.pop("meta_json") or "{}")
            out.append(d)
        return {"assets": out}


@app.delete("/api/assets/{asset_id}")
def delete_asset(asset_id: str):
    with get_conn() as conn:
        row = conn.execute("SELECT url FROM assets WHERE id = ?", (asset_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Asset not found")
        try:
            p = _resolve_asset_path(row["url"])
            if p.exists():
                p.unlink(missing_ok=True)
        except Exception:
            pass
        conn.execute("DELETE FROM assets WHERE id = ?", (asset_id,))
    return {"deleted": True, "id": asset_id}


@app.post("/api/audio/process")
def api_process_audio(req: AudioProcessRequest):
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM assets WHERE id = ?", (req.asset_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Audio asset not found")
    in_path = _resolve_asset_path(row["url"])
    out_name = f"proc_{uuid.uuid4().hex[:8]}.wav"
    out_path = AUDIO_DIR / out_name
    try:
        info = process_audio(
            input_path=in_path,
            output_path=out_path,
            noise_reduction=req.noise_reduction,
            normalize=req.normalize,
            trim_start=req.trim_start,
            trim_end=req.trim_end,
            speed=req.speed,
        )
        silences = detect_silences(out_path) if req.detect_silence else []
        peaks = extract_waveform_peaks(out_path, num_bars=140)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    asset = _record_asset(
        filename=out_name,
        original_name=f"Cleaned_{row['original_name']}",
        kind="voiceover",
        url=f"/media/audio/{out_name}",
        size_bytes=out_path.stat().st_size,
        duration_seconds=float(info.get("duration") or 0.0),
        mime_type="audio/wav",
        source="ffmpeg-processed",
        meta={"peaks": peaks, "silences": silences},
    )
    return {"asset": asset, "silences": silences, "peaks": peaks}


@app.post("/api/audio/sync")
def api_sync_audio(req: SyncRequest):
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM assets WHERE id = ?", (req.asset_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Audio asset not found")
    in_path = _resolve_asset_path(row["url"])
    res = sync_audio(
        audio_path=in_path,
        transcript_hint=req.transcript_hint,
        language=req.language,
        keywords=req.keywords,
        force_engine=req.force_engine,
    )
    words = res["words"]
    srt = words_to_srt(words)
    vtt = words_to_vtt(words)
    js = words_to_json(words, {"engine": res["engine"], "duration": res["duration"]})

    # Save downloadable caption files locally
    stem = f"captions_{req.asset_id[:8]}"
    (EXPORTS_DIR / f"{stem}.srt").write_text(srt, encoding="utf-8")
    (EXPORTS_DIR / f"{stem}.vtt").write_text(vtt, encoding="utf-8")
    (EXPORTS_DIR / f"{stem}.json").write_text(js, encoding="utf-8")

    return {
        **res,
        "srt": srt,
        "vtt": vtt,
        "json_url": f"/media/exports/{stem}.json",
        "srt_url": f"/media/exports/{stem}.srt",
        "vtt_url": f"/media/exports/{stem}.vtt",
    }


@app.post("/api/subtitles/export")
def export_subtitles(payload: dict[str, Any]):
    words = payload.get("words", [])
    fmt = payload.get("format", "srt")
    max_words = int(payload.get("max_words", 4))
    if fmt == "vtt":
        return PlainTextResponse(words_to_vtt(words, max_words), media_type="text/vtt")
    if fmt == "json":
        return PlainTextResponse(words_to_json(words, payload.get("metadata", {})), media_type="application/json")
    return PlainTextResponse(words_to_srt(words, max_words), media_type="text/plain")


# ------------------------- B-Roll -------------------------

@app.post("/api/broll/suggest")
def api_broll_suggest(payload: dict[str, Any]):
    return {"keywords": suggest_broll_keywords(payload.get("topic", ""), payload.get("narration", ""))}


@app.post("/api/broll/search")
async def api_broll_search(req: BrollSearchRequest):
    try:
        return await search_broll(req.query, req.media_type, req.provider, req.per_page)
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"B-roll provider error: {e}")


# ------------------------- Render Queue -------------------------

@app.post("/api/render")
def api_start_render(req: RenderRequest):
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM projects WHERE id = ?", (req.project_id,)).fetchone()
        if not row and not req.props_override:
            raise HTTPException(status_code=404, detail="Project not found")
        props = req.props_override if req.props_override else json.loads(row["data_json"])
        title = props.get("title") or (row["title"] if row else "Video")
    job = start_render_job(
        project_id=req.project_id,
        project_title=title,
        props=props,
        preset=req.preset,
        codec=req.codec,
        fps=req.fps,
        quality=req.quality,
        concurrency=req.concurrency,
        blocking=False,
    )
    return {"job": job}


@app.get("/api/renders")
def api_list_renders():
    return {"jobs": list_jobs(50)}


@app.get("/api/renders/{job_id}")
def api_get_render(job_id: str):
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Render job not found")
    return {"job": job}


@app.post("/api/renders/{job_id}/cancel")
def api_cancel_render(job_id: str):
    ok = cancel_job(job_id)
    return {"cancelled": ok, "job_id": job_id}


# ------------------------- Batch Generation -------------------------

def _process_batch_worker(batch_id: str, req: BatchCreateRequest) -> None:
    items: list[dict[str, Any]] = []
    with get_conn() as conn:
        row = conn.execute("SELECT items_json FROM batch_jobs WHERE id = ?", (batch_id,)).fetchone()
        if not row:
            return
        items = json.loads(row["items_json"])
        conn.execute("UPDATE batch_jobs SET status = 'running', updated_at = ? WHERE id = ?", (utc_now(), batch_id))

    completed = 0
    for idx, item in enumerate(items):
        try:
            item["status"] = "generating"
            script = asyncio.run(
                generate_script(
                    topic=item["topic"],
                    language=req.language,
                    duration_seconds=req.duration_seconds,
                )
            )
            pid = f"batch-{batch_id[:6]}-{idx + 1}"
            project_data = {
                "projectId": pid,
                "title": script["title"],
                "topic": item["topic"],
                "templateId": "technical-explainer",
                "theme": ["dark", "cyber", "cloud", "slate"][idx % 4],
                "language": req.language,
                "fps": 30,
                "width": 1080,
                "height": 1920,
                "durationInSeconds": req.duration_seconds,
                "scenes": script["scenes"],
                "words": [],
                "overlays": [],
                "brand": DEFAULT_BRAND,
                "subtitles": {
                    "enabled": True, "preset": "karaoke", "fontSize": 44, "position": "bottom",
                    "safeZoneBottom": 220, "highlightColor": "#00d4ff", "textColor": "#ffffff",
                    "maxWordsPerLine": 4, "keywords": script["seo_keywords"][:5],
                },
            }
            now = utc_now()
            with get_conn() as conn:
                conn.execute(
                    "INSERT OR REPLACE INTO projects (id, title, topic, template_id, language, duration_seconds, data_json, is_sample, created_at, updated_at) "
                    "VALUES (?, ?, ?, 'technical-explainer', ?, ?, ?, 0, ?, ?)",
                    (pid, script["title"], item["topic"], req.language, req.duration_seconds, json.dumps(project_data, ensure_ascii=False), now, now),
                )
            # Save export bundle (script + blog + SEO)
            bundle_dir = EXPORTS_DIR / f"batch_{batch_id[:8]}" / f"{idx + 1:02d}_{re.sub(r'[^a-zA-Z0-9_-]+', '_', item['topic'])[:30]}"
            bundle_dir.mkdir(parents=True, exist_ok=True)
            (bundle_dir / "script.txt").write_text(script["narration_script"], encoding="utf-8")
            (bundle_dir / "blog.md").write_text(script["blog_article"], encoding="utf-8")
            (bundle_dir / "social.json").write_text(json.dumps(build_social_package(project_data), indent=2, ensure_ascii=False), encoding="utf-8")

            item["project_id"] = pid
            item["title"] = script["title"]
            item["seo_keywords"] = script["seo_keywords"]
            item["hashtags"] = script["hashtags"]
            item["export_dir"] = str(bundle_dir)

            if req.render_videos:
                rjob = start_render_job(
                    project_id=pid,
                    project_title=script["title"],
                    props=project_data,
                    preset=req.preset,
                    codec="h264",
                    fps=30,
                    quality="draft",
                    blocking=True,
                )
                item["video_url"] = rjob.get("output_url", "")
                item["thumbnail_url"] = rjob.get("thumbnail_url", "")

            item["status"] = "completed"
            completed += 1
        except Exception as e:
            item["status"] = "failed"
            item["error"] = str(e)

        with get_conn() as conn:
            conn.execute(
                "UPDATE batch_jobs SET completed_items = ?, items_json = ?, updated_at = ? WHERE id = ?",
                (completed, json.dumps(items, ensure_ascii=False), utc_now(), batch_id),
            )

    with get_conn() as conn:
        conn.execute(
            "UPDATE batch_jobs SET status = 'completed', updated_at = ? WHERE id = ?",
            (utc_now(), batch_id),
        )


@app.post("/api/batch")
def api_create_batch(req: BatchCreateRequest):
    bid = str(uuid.uuid4())
    now = utc_now()
    items = [{"topic": t.strip(), "status": "queued"} for t in req.topics if t.strip()]
    if not items:
        raise HTTPException(status_code=400, detail="Provide at least one topic")
    with get_conn() as conn:
        conn.execute(
            "INSERT INTO batch_jobs (id, name, status, total_items, completed_items, items_json, created_at, updated_at) "
            "VALUES (?, ?, 'queued', ?, 0, ?, ?, ?)",
            (bid, req.name, len(items), json.dumps(items, ensure_ascii=False), now, now),
        )
    threading.Thread(target=_process_batch_worker, args=(bid, req), daemon=True).start()
    return {"id": bid, "name": req.name, "status": "queued", "total_items": len(items), "items": items}


@app.get("/api/batch")
def api_list_batches():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM batch_jobs ORDER BY created_at DESC LIMIT 20").fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["items"] = json.loads(d.pop("items_json"))
            out.append(d)
        return {"batches": out}


# ------------------------- Social Hub -------------------------

@app.post("/api/social/generate")
def api_social_generate(payload: dict[str, Any]):
    return build_social_package(payload)


# ------------------------- Brand Kits & Settings -------------------------

@app.get("/api/brand-kits")
def api_list_brand_kits():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM brand_kits ORDER BY is_default DESC, created_at ASC").fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["config"] = json.loads(d.pop("config_json"))
            out.append(d)
        return {"kits": out}


@app.post("/api/brand-kits")
def api_save_brand_kit(req: BrandKitRequest):
    kid = req.id or f"kit-{uuid.uuid4().hex[:8]}"
    now = utc_now()
    with get_conn() as conn:
        if req.is_default:
            conn.execute("UPDATE brand_kits SET is_default = 0")
        conn.execute(
            """
            INSERT INTO brand_kits (id, name, config_json, is_default, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET name=excluded.name, config_json=excluded.config_json,
            is_default=excluded.is_default, updated_at=excluded.updated_at
            """,
            (kid, req.name, json.dumps(req.config, ensure_ascii=False), 1 if req.is_default else 0, now, now),
        )
    return {"id": kid, "name": req.name, "config": req.config, "is_default": req.is_default}


@app.get("/api/settings")
def api_get_settings():
    return {"settings": list_settings_safe()}


@app.post("/api/settings")
def api_set_setting(req: SettingUpdateRequest):
    allowed_keys = {
        "pexels_api_key", "pixabay_api_key", "ollama_url", "ollama_model",
        "default_language", "output_folder", "whisper_model", "openai_api_key",
    }
    if req.key not in allowed_keys:
        raise HTTPException(status_code=400, detail=f"Setting key not allowed: {req.key}")
    set_setting(req.key, req.value, is_secret=req.is_secret)
    return {"saved": True, "key": req.key, "settings": list_settings_safe()}
