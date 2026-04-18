import os
from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    apify_api_token: str = ""
    webhook_secret: str = ""
    database_url: str = "postgresql://postgres.htaykurhnptivgsnetok:K9AehCrByBnnegrm@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
    log_level: str = "INFO"
    environment: str = "dev"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
