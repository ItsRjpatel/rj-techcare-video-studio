from __future__ import annotations

import json
import os
import re
import subprocess
import threading
import time
import uuid
from pathlib import Path
from typing import Any

from ..config import REMOTION_DIR, RENDERS_DIR, TEMP_DIR, detect_hardware_profile
from ..db import get_conn, utc_now
from .audio_proc import extract_thumbnail, probe_media

COMP_MAP = {
    "reels": "StudioVideoReels",
    "landscape": "StudioVideoLandscape",
    "square": "StudioVideoSquare",
    "portrait": "StudioVideoPortrait",
    "preview": "StudioVideoPreview",
}

QUALITY_CRF = {
    "draft": "26",
    "standard": "20",
    "high": "16",
}

# Active subprocess handles for cancellation
_ACTIVE_PROCS: dict[str, subprocess.Popen[str]] = {}
_CANCELLED: set[str] = set()
_LOCK = threading.Lock()


def _rewrite_media_urls_to_localhost(obj: Any, backend_port: int = 8765) -> Any:
    """Convert relative /media/... URLs into http://127.0.0.1:PORT/media/... for headless Remotion."""
    if isinstance(obj, str):
        if obj.startswith("/media/"):
            return f"http://127.0.0.1:{backend_port}{obj}"
        return obj
    if isinstance(obj, list):
        return [_rewrite_media_urls_to_localhost(x, backend_port) for x in obj]
    if isinstance(obj, dict):
        return {k: _rewrite_media_urls_to_localhost(v, backend_port) for k, v in obj.items()}
    return obj


def _update_job(job_id: str, **fields: Any) -> None:
    fields["updated_at"] = utc_now()
    cols = ", ".join(f"{k} = ?" for k in fields.keys())
    vals = list(fields.values()) + [job_id]
    with get_conn() as conn:
        conn.execute(f"UPDATE render_jobs SET {cols} WHERE id = ?", vals)


def get_job(job_id: str) -> dict[str, Any] | None:
    with get_conn() as conn:
        row = conn.execute("SELECT * FROM render_jobs WHERE id = ?", (job_id,)).fetchone()
        return dict(row) if row else None


def list_jobs(limit: int = 40) -> list[dict[str, Any]]:
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM render_jobs ORDER BY created_at DESC LIMIT ?", (limit,)).fetchall()
        return [dict(r) for r in rows]


def cancel_job(job_id: str) -> bool:
    with _LOCK:
        _CANCELLED.add(job_id)
        proc = _ACTIVE_PROCS.get(job_id)
        if proc and proc.poll() is None:
            proc.terminate()
            try:
                proc.wait(timeout=3)
            except subprocess.TimeoutExpired:
                proc.kill()
            _update_job(job_id, status="cancelled", error="Cancelled by user")
            return True
    job = get_job(job_id)
    if job and job["status"] in ("queued", "running"):
        _update_job(job_id, status="cancelled", error="Cancelled by user")
        return True
    return False


def _run_render_worker(
    job_id: str,
    props: dict[str, Any],
    preset: str,
    codec: str,
    fps: int,
    quality: str,
    concurrency: int,
) -> None:
    t0 = time.time()
    logs: list[str] = []

    def append_log(msg: str) -> None:
        logs.append(msg)
        if len(logs) > 250:
            del logs[: len(logs) - 250]

    try:
        if job_id in _CANCELLED:
            _update_job(job_id, status="cancelled")
            return

        _update_job(job_id, status="running", progress=2.0, logs="Preparing Remotion bundle...")
        comp = COMP_MAP.get(preset, "StudioVideoReels")
        ext = "gif" if codec == "gif" else ("webm" if codec == "webm" else "mp4")
        safe_title = re.sub(r"[^a-zA-Z0-9_-]+", "_", str(props.get("title", "video")))[:40].strip("_") or "video"
        out_name = f"{safe_title}_{preset}_{job_id[:8]}.{ext}"
        out_path = RENDERS_DIR / out_name
        thumb_path = RENDERS_DIR / f"{safe_title}_{job_id[:8]}_thumb.jpg"

        prepared_props = dict(props)
        prepared_props["fps"] = fps
        prepared_props["showSafeZones"] = False
        prepared_props = _rewrite_media_urls_to_localhost(prepared_props)

        props_file = TEMP_DIR / f"props_{job_id}.json"
        props_file.write_text(json.dumps(prepared_props, ensure_ascii=False), encoding="utf-8")

        remotion_bin = REMOTION_DIR / "node_modules" / ".bin" / ("remotion.cmd" if os.name == "nt" else "remotion")
        cmd = [str(remotion_bin), "render", "src/index.ts", comp, str(out_path)]
        cmd += [f"--props={props_file}", f"--concurrency={concurrency}", "--gl=swiftshader", "--jpeg-quality=80"]

        if codec == "gif":
            cmd += ["--codec=gif"]
        elif codec == "webm":
            cmd += ["--codec=vp8"]
        else:
            cmd += ["--codec=h264", f"--crf={QUALITY_CRF.get(quality, '20')}", "--pixel-format=yuv420p"]

        # Use installed system Chrome if present to avoid extra browser download
        chrome_path = "/usr/bin/google-chrome"
        if os.path.exists(chrome_path):
            cmd += [f"--browser-executable={chrome_path}"]

        append_log(f"Command: {' '.join(cmd)}")
        _update_job(job_id, logs="\n".join(logs), progress=5.0)

        proc = subprocess.Popen(
            cmd,
            cwd=str(REMOTION_DIR),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
        )
        with _LOCK:
            _ACTIVE_PROCS[job_id] = proc

        progress_val = 5.0
        assert proc.stdout is not None
        for line in proc.stdout:
            line = line.strip()
            if not line:
                continue
            append_log(line)
            m_pct = re.search(r"Rendered\s+(\d+)/(\d+)", line)
            if m_pct:
                cur, tot = int(m_pct.group(1)), max(1, int(m_pct.group(2)))
                progress_val = round(5.0 + (cur / tot) * 88.0, 1)
                elapsed = max(0.5, time.time() - t0)
                eta = round((elapsed / max(cur, 1)) * (tot - cur), 1)
                _update_job(job_id, progress=progress_val, eta_seconds=eta, logs="\n".join(logs[-80:]))
            elif "Bundling" in line:
                _update_job(job_id, progress=8.0, logs="\n".join(logs[-80:]))
            elif "Encoding" in line or "Stitching" in line:
                _update_job(job_id, progress=94.0, logs="\n".join(logs[-80:]))

        rc = proc.wait()
        with _LOCK:
            _ACTIVE_PROCS.pop(job_id, None)

        if job_id in _CANCELLED:
            _update_job(job_id, status="cancelled", logs="\n".join(logs[-80:]))
            return

        if rc != 0 or not out_path.exists():
            _update_job(
                job_id,
                status="failed",
                error=f"Remotion exited with code {rc}",
                logs="\n".join(logs[-120:]),
            )
            return

        thumb_url = ""
        if ext in ("mp4", "webm") and extract_thumbnail(out_path, thumb_path, at_second=1.2):
            thumb_url = f"/media/renders/{thumb_path.name}"

        media_info = probe_media(out_path)
        append_log(
            f"[DONE] {out_path.name} | {media_info.get('width')}x{media_info.get('height')} | "
            f"{media_info.get('duration', 0):.2f}s | {round(out_path.stat().st_size / 1024, 1)} KB"
        )
        _update_job(
            job_id,
            status="completed",
            progress=100.0,
            eta_seconds=0.0,
            output_path=str(out_path),
            output_url=f"/media/renders/{out_path.name}",
            thumbnail_url=thumb_url,
            logs="\n".join(logs[-120:]),
        )
        props_file.unlink(missing_ok=True)
    except Exception as e:
        with _LOCK:
            _ACTIVE_PROCS.pop(job_id, None)
        append_log(f"[ERROR] {e}")
        _update_job(job_id, status="failed", error=str(e), logs="\n".join(logs[-120:]))


def start_render_job(
    project_id: str,
    project_title: str,
    props: dict[str, Any],
    preset: str = "reels",
    codec: str = "h264",
    fps: int = 30,
    quality: str = "standard",
    concurrency: int | None = None,
    blocking: bool = False,
) -> dict[str, Any]:
    job_id = str(uuid.uuid4())
    now = utc_now()
    hw = detect_hardware_profile()
    conc = concurrency or hw["recommended_concurrency"]

    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO render_jobs (
                id, project_id, project_title, preset, codec, fps, quality,
                status, progress, eta_seconds, logs, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, 'queued', 0, 0, '', ?, ?)
            """,
            (job_id, project_id, project_title, preset, codec, fps, quality, now, now),
        )

    if blocking:
        _run_render_worker(job_id, props, preset, codec, fps, quality, conc)
    else:
        t = threading.Thread(
            target=_run_render_worker,
            args=(job_id, props, preset, codec, fps, quality, conc),
            daemon=True,
        )
        t.start()
    return get_job(job_id) or {"id": job_id, "status": "queued"}
