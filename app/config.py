import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Supabase Connection URI
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""
    
    # Groq API Configuration
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.1-70b-versatile"  # Highly performant Groq model
    
    # JWT Auth Configuration
    JWT_SECRET: str = "3a0c5c4e97669d58e392ff15c0e1dbf3dfd694bd2d6b38c2e684074ee0f0e0f3" # Fallback key
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # Debug / Mock Flag
    MOCK_AI: bool = False

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()

# Check and warn if critical config is missing
if not settings.GROQ_API_KEY:
    print("[WARNING] GROQ_API_KEY is not set. Backend will fallback to Mock AI mode.")
    settings.MOCK_AI = True

