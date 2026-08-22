import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = "Naghul@db26"
    DB_NAME: str = "cyber"

    SECRET_KEY: str = "sentinel_jwt_secret_key_2026_hackathon_super_secure"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    ADMIN_EMAIL: str = "admin@sentinel.local"
    ADMIN_PASSWORD: str = "admin123"

    @property
    def DATABASE_URL(self) -> str:
        # Encode special characters in DB password if needed
        import urllib.parse
        encoded_pwd = urllib.parse.quote_plus(self.DB_PASSWORD)
        return f"mysql+pymysql://{self.DB_USER}:{encoded_pwd}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"

    @property
    def FALLBACK_DATABASE_URL(self) -> str:
        return "sqlite:///./cyber.db"

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
