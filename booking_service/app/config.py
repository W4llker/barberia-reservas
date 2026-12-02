from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./booking.db"
    auth_url: str = "http://localhost:8001"
    service_key: str = "dev-service-key"
    introspect_cache_segundos: int = 30
    cors_origins: str = "http://localhost:5173"


settings = Settings()
