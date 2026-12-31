from __future__ import annotations

from typing import Any, Literal, Optional
from pydantic import BaseModel, Field


class ScriptGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=2, max_length=300)
    language: Literal["en", "hi", "hinglish"] = "en"
    duration_seconds: int = Field(default=30, ge=10, le=600)
    tone: str = "clear, practical, energetic"
    template_id: str = "technical-explainer"
    use_ollama: bool = False
    ollama_model: str = "llama3.2"
    audience: str = "IT pros, Windows users, and tech learners"


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=8000)
    language: Literal["en", "hi", "hinglish"] = "en"
    voice: str = "en-us"
    rate: int = Field(default=168, ge=80, le=320)
    pitch: int = Field(default=48, ge=0, le=99)
    engine: Literal["auto", "piper", "espeak"] = "auto"
    project_id: Optional[str] = None


class AudioProcessRequest(BaseModel):
    asset_id: str
    noise_reduction: bool = False
    normalize: bool = True
    detect_silence: bool = True
    trim_start: float = Field(default=0.0, ge=0.0)
    trim_end: Optional[float] = None
    speed: float = Field(default=1.0, ge=0.5, le=2.0)


class SyncRequest(BaseModel):
    asset_id: str
    transcript_hint: str = ""
    language: Literal["auto", "en", "hi"] = "auto"
    keywords: list[str] = Field(default_factory=list)
    force_engine: Literal["auto", "faster-whisper", "acoustic"] = "auto"


class ProjectSaveRequest(BaseModel):
    id: Optional[str] = None
    title: str
    topic: str = ""
    template_id: str = "technical-explainer"
    language: str = "en"
    duration_seconds: float = 30.0
    data: dict[str, Any]
    thumbnail_url: str = ""


class RenderRequest(BaseModel):
    project_id: str
    preset: Literal["reels", "landscape", "square", "portrait", "preview"] = "reels"
    codec: Literal["h264", "webm", "gif"] = "h264"
    fps: Literal[30, 60] = 30
    quality: Literal["draft", "standard", "high"] = "standard"
    concurrency: Optional[int] = Field(default=None, ge=1, le=8)
    props_override: Optional[dict[str, Any]] = None


class BatchCreateRequest(BaseModel):
    name: str = "RJ TechCare Batch"
    topics: list[str] = Field(..., min_length=1, max_length=25)
    language: Literal["en", "hi", "hinglish"] = "en"
    duration_seconds: int = Field(default=30, ge=15, le=600)
    preset: Literal["reels", "landscape", "square", "portrait", "preview"] = "reels"
    render_videos: bool = False


class BrandKitRequest(BaseModel):
    id: Optional[str] = None
    name: str
    config: dict[str, Any]
    is_default: bool = False


class SettingUpdateRequest(BaseModel):
    key: str
    value: str
    is_secret: bool = False


class BrollSearchRequest(BaseModel):
    query: str
    media_type: Literal["video", "photo"] = "photo"
    provider: Literal["pexels", "pixabay", "local"] = "local"
    per_page: int = Field(default=8, ge=1, le=20)
