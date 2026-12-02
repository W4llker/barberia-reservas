from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./auth.db"
    secret_key: str = "dev-secret"
    service_key: str = "dev-service-key"
    token_minutes: int = 60
    login_max_intentos: int = 5
    login_bloqueo_minutos: int = 10


settings = Settings()
