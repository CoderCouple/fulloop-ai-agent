from functools import lru_cache
from typing import Annotated, Any, Literal

from pydantic import SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: Literal["development", "production", "test"] = "development"

    # Default provider for new sessions. The UI may pick any configured provider per session.
    llm_provider: str = "anthropic"
    # Optional overrides for the specialist agents (empty = use the session's provider/model).
    evaluator_provider: str | None = None
    evaluator_model: str | None = None
    report_provider: str | None = None
    report_model: str | None = None

    anthropic_api_key: str | None = None
    anthropic_model: str = "claude-opus-5-5"

    openai_api_key: str | None = None
    openai_model: str | None = None  # e.g. the current flagship; verify on OpenAI's models page
    openai_base_url: str | None = None
    openai_reasoning: bool = True  # send reasoning_effort (disable for non-reasoning models)

    # Local models through Ollama (https://ollama.com). Set the URL to enable, e.g. http://127.0.0.1:11434.
    # Runs on the server's own hardware; meant for local development and self-hosting.
    ollama_base_url: str | None = None
    ollama_model: str = "qwen3:8b"  # any installed model with tool calling (qwen3, llama3.1+, mistral-small…)

    # Voice. "browser" = the browser's own speech APIs; "local" = Whisper (speech-to-text) and Kokoro
    # (text-to-speech) running on this server (needs the `speech` extra and the model files);
    # "elevenlabs" = ElevenLabs speech-to-text and voices, called from this server (needs
    # ELEVENLABS_API_KEY; without it the app falls back to "browser").
    speech_mode: Literal["browser", "local", "elevenlabs"] = "browser"
    speech_models_dir: str = "./data/models"
    whisper_model: str = "small.en"
    max_audio_mb: int = 10

    elevenlabs_api_key: SecretStr | None = None
    elevenlabs_tts_model: str = "eleven_flash_v2_5"
    elevenlabs_stt_model: str = "scribe_v1"
    # Looper → ElevenLabs voice id overrides, as JSON, e.g. {"chip": "<voice id>"}.
    elevenlabs_voices: dict[str, str] = {}
    # Per-user daily caps on paid speech (ElevenLabs), reset at UTC midnight. Counted in memory per
    # process: they reset on restart and apply per instance when scaled out.
    speech_daily_chars_per_user: int = 20000
    speech_daily_transcribes_per_user: int = 200

    # Bring your own key: users can store their own Claude/OpenAI keys (encrypted at rest).
    allow_user_keys: bool = True
    # Use the server's own API keys (above) for users without a key. Set false on hosted deployments
    # where every user must bring their own key.
    allow_server_keys: bool = True
    # Free interviews each user may run on the server's keys before they must add their own.
    # Unset = no limit. Counted per user across all time (deleting an interview doesn't refund it).
    # Admins (ADMIN_EMAILS) are exempt.
    server_key_free_sessions: int | None = None
    # Secret the stored user keys are encrypted with (any long random string). Required in production
    # when allow_user_keys is true. Changing it makes previously stored keys unreadable.
    key_encryption_secret: str | None = None

    # "module.path:ClassName,..." of extra provider adapters to register at startup.
    llm_extra_providers: str = ""

    # Supabase Postgres. Local default = the Supabase CLI stack (`supabase start`).
    # Cloud: the project's connection string (use the pooler URL), with the asyncpg driver.
    database_url: str = "postgresql+asyncpg://postgres:postgres@127.0.0.1:54322/postgres"
    # Run Alembic migrations on startup. Set false to run `alembic upgrade head` as a deploy step.
    auto_migrate: bool = True

    # Auth: "supabase" verifies Supabase Auth access tokens; "none" is for tests/offline dev only.
    auth_mode: Literal["supabase", "none"] = "supabase"
    supabase_url: str = "http://127.0.0.1:54321"
    supabase_anon_key: str | None = None  # passed to the frontend's runtime config
    # Legacy HS256 projects: the JWT secret. Projects with asymmetric signing keys use JWKS instead.
    supabase_jwt_secret: str | None = None
    supabase_jwt_audience: str = "authenticated"
    cors_origins: str = ""
    # Signed-in users who can open the admin cost dashboard (comma-separated emails, case-insensitive).
    # AUTH_MODE=none has a single local user, who is always the admin.
    admin_emails: Annotated[list[str], NoDecode] = []

    # Code execution sandbox for coding rounds: "remote" (sandbox service), "local" (dev only), "off".
    sandbox_mode: Literal["remote", "local", "off"] = "local"
    sandbox_url: str = "http://localhost:8100"
    sandbox_timeout_s: float = 10.0

    # Agent loop guardrails.
    max_steps_per_turn: int = 6
    # Resume & JD rounds: follow-up questions required on each main question before moving on.
    min_follow_ups_resume_jd: int = 2
    max_tool_calls_per_turn: int = 10
    turn_timeout_s: float = 180.0

    max_upload_mb: int = 5
    max_resume_chars: int = 20000
    max_saved_resumes: int = 5  # per user (Settings → Saved résumés)
    max_jd_chars: int = 20000
    rate_limit_per_minute: int = 30

    @field_validator("admin_emails", mode="before")
    @classmethod
    def _split_emails(cls, v: Any) -> list[str]:
        items = v.split(",") if isinstance(v, str) else (v or [])
        return [e.strip().lower() for e in items if e and e.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
