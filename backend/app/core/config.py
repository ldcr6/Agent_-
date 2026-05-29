"""Application configuration settings."""

from pydantic_settings import BaseSettings
from pydantic import Field
from typing import Optional, List
import os
from pathlib import Path


class Settings(BaseSettings):
    """Application settings class with environment variable support."""
    
    # Application settings
    APP_NAME: str = "丝绸电商智能客服系统"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = Field(default=False, env="DEBUG")
    SECRET_KEY: str = Field(
        default="silk-ecommerce-cs-system-secret-key-2026",
        env="SECRET_KEY"
    )
    
    # Server settings
    HOST: str = Field(default="0.0.0.0", env="HOST")
    PORT: int = Field(default=8000, env="PORT")
    
    # Database settings
    DATABASE_URL: str = Field(
        default="sqlite+aiosqlite:///./app.db",
        env="DATABASE_URL"
    )
    DB_ECHO: bool = Field(default=False, env="DB_ECHO")
    
    # CORS settings
    ALLOWED_ORIGINS: List[str] = Field(
        default=["*"],
        env="ALLOWED_ORIGINS"
    )
    
    # LangGraph settings
    LANGGRAPH_TIMEOUT: int = Field(default=30, env="LANGGRAPH_TIMEOUT")
    LANGGRAPH_MAX_ITERATIONS: int = Field(default=10, env="LANGGRAPH_MAX_ITERATIONS")
    
    # LLM settings
    DEFAULT_LLM_URL: str = Field(
        default="https://api.openai.com/v1",
        env="DEFAULT_LLM_URL"
    )
    DEFAULT_API_KEY: str = Field(default="", env="DEFAULT_API_KEY")
    DEFAULT_MODEL_VERSION: str = Field(
        default="gpt-3.5-turbo",
        env="DEFAULT_MODEL_VERSION"
    )
    
    # Logging settings
    LOG_LEVEL: str = Field(default="INFO", env="LOG_LEVEL")
    LOG_FILE: Optional[str] = Field(default=None, env="LOG_FILE")
    
    # File paths
    BASE_DIR: Path = Path(__file__).parent.parent.parent
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    
    class Config:
        """Pydantic config class."""
        env_file = r"D:\AI\电商客服系统\backend\.env"
        env_file_encoding = "utf-8"
        case_sensitive = True


# Create settings instance
settings = Settings()


# Ensure directories exist
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)