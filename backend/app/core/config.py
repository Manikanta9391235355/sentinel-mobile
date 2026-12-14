import os
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="allow")
    PROJECT_NAME: str = "Sentinel Mobile"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = os.getenv("DEBUG", "True").lower() in ("true", "1")
    
    # Security & Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY", "sentinel-mobile-super-secret-key-change-in-production-2026-xyz")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Database
    # Defaults to PostgreSQL, with graceful fallback for local development/testing
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql+asyncpg://sentinel:sentinel_secret@localhost:5432/sentinel_mobile"
    )
    SYNC_DATABASE_URL: str = os.getenv(
        "SYNC_DATABASE_URL",
        "postgresql+psycopg://sentinel:sentinel_secret@localhost:5432/sentinel_mobile"
    )
    
    # Redis
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Storage
    STORAGE_DIR: str = os.getenv("STORAGE_DIR", str(Path(__file__).resolve().parent.parent.parent / "data_storage"))
    MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "250"))
    ALLOWED_EXTENSIONS: List[str] = [".apk", ".ipa", ".zip", ".dex"]
    
    # MobSF Configuration
    MOBSF_API_URL: str = os.getenv("MOBSF_API_URL", "http://localhost:8000")
    MOBSF_API_KEY: str = os.getenv("MOBSF_API_KEY", "mobsf_api_key_default_sentinel_mobile")
    MOBSF_ENABLED: bool = os.getenv("MOBSF_ENABLED", "False").lower() in ("true", "1")
    
    # OpenRouter LLM Configuration
    OPENROUTER_API_KEY: str = os.getenv("OPENROUTER_API_KEY", "")
    OPENROUTER_BASE_URL: str = os.getenv("OPENROUTER_BASE_URL", "https://openrouter.ai/api/v1")
    OPENROUTER_MODEL: str = os.getenv("OPENROUTER_MODEL", "google/gemini-2.0-flash-001")
    
    # Android Sandbox Emulator Configuration
    SANDBOX_EMULATOR_ENABLED: bool = os.getenv("SANDBOX_EMULATOR_ENABLED", "False").lower() in ("true", "1")
    SANDBOX_TIMEOUT_SECONDS: int = int(os.getenv("SANDBOX_TIMEOUT_SECONDS", "180"))
    
    # Risk Engine Default Dimension Weights (must sum to 1.0)
    WEIGHT_STATIC_ANALYSIS: float = 0.20
    WEIGHT_RUNTIME_BEHAVIOR: float = 0.25
    WEIGHT_NETWORK_INTELLIGENCE: float = 0.20
    WEIGHT_DATA_EXPOSURE: float = 0.25
    WEIGHT_REPUTATION: float = 0.10

settings = Settings()
