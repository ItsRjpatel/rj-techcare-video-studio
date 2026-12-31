from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from typing import Any, Iterator

from .config import DB_PATH, DEFAULT_BRAND


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


@contextmanager
def get_conn() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    with get_conn() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS projects (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                topic TEXT DEFAULT '',
                template_id TEXT DEFAULT 'technical-explainer',
                language TEXT DEFAULT 'en',
                duration_seconds REAL DEFAULT 30,
                data_json TEXT NOT NULL,
                thumbnail_url TEXT DEFAULT '',
                is_sample INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS assets (
                id TEXT PRIMARY KEY,
                filename TEXT NOT NULL,
                original_name TEXT NOT NULL,
                kind TEXT NOT NULL,
                url TEXT NOT NULL,
                mime_type TEXT DEFAULT '',
                size_bytes INTEGER DEFAULT 0,
                duration_seconds REAL DEFAULT 0,
                source TEXT DEFAULT 'local',
                license TEXT DEFAULT 'User-owned / Local',
                attribution TEXT DEFAULT '',
                meta_json TEXT DEFAULT '{}',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS render_jobs (
                id TEXT PRIMARY KEY,
                project_id TEXT NOT NULL,
                project_title TEXT DEFAULT '',
                preset TEXT DEFAULT 'reels',
                codec TEXT DEFAULT 'h264',
                fps INTEGER DEFAULT 30,
                quality TEXT DEFAULT 'standard',
                status TEXT DEFAULT 'queued',
                progress REAL DEFAULT 0,
                eta_seconds REAL DEFAULT 0,
                output_path TEXT DEFAULT '',
                output_url TEXT DEFAULT '',
                thumbnail_url TEXT DEFAULT '',
                logs TEXT DEFAULT '',
                error TEXT DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS batch_jobs (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                status TEXT DEFAULT 'queued',
                total_items INTEGER DEFAULT 0,
                completed_items INTEGER DEFAULT 0,
                items_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS brand_kits (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                config_json TEXT NOT NULL,
                is_default INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                is_secret INTEGER DEFAULT 0,
                updated_at TEXT NOT NULL
            );
            """
        )
        # Seed default RJ TechCare brand kit
        row = conn.execute("SELECT id FROM brand_kits WHERE id = ?", ("rj-techcare-default",)).fetchone()
        if not row:
            now = utc_now()
            conn.execute(
                "INSERT INTO brand_kits (id, name, config_json, is_default, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?)",
                ("rj-techcare-default", "RJ TechCare Official", json.dumps(DEFAULT_BRAND), now, now),
            )


def mask_secret(val: str) -> str:
    if not val:
        return ""
    if len(val) <= 6:
        return "*" * len(val)
    return val[:3] + "*" * (len(val) - 6) + val[-3:]


def get_setting(key: str, default: str = "") -> str:
    with get_conn() as conn:
        row = conn.execute("SELECT value FROM settings WHERE key = ?", (key,)).fetchone()
        return row["value"] if row else default


def set_setting(key: str, value: str, is_secret: bool = False) -> None:
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO settings (key, value, is_secret, updated_at)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET value=excluded.value, is_secret=excluded.is_secret, updated_at=excluded.updated_at
            """,
            (key, value, 1 if is_secret else 0, utc_now()),
        )


def list_settings_safe() -> dict[str, Any]:
    with get_conn() as conn:
        rows = conn.execute("SELECT key, value, is_secret FROM settings").fetchall()
        out: dict[str, Any] = {}
        for r in rows:
            out[r["key"]] = {
                "value": mask_secret(r["value"]) if r["is_secret"] else r["value"],
                "configured": bool(r["value"]),
                "is_secret": bool(r["is_secret"]),
            }
        return out
