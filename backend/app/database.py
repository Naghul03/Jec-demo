from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("sentinel.database")

Base = declarative_base()

def get_engine():
    # Try MySQL first
    try:
        # First ensure database 'cyber' exists on MySQL server
        import urllib.parse
        encoded_pwd = urllib.parse.quote_plus(settings.DB_PASSWORD)
        server_url = f"mysql+pymysql://{settings.DB_USER}:{encoded_pwd}@{settings.DB_HOST}:{settings.DB_PORT}/"
        temp_engine = create_engine(server_url, pool_pre_ping=True, connect_args={"connect_timeout": 3})
        with temp_engine.connect() as conn:
            conn.execute(text(f"CREATE DATABASE IF NOT EXISTS `{settings.DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"))
            conn.commit()
        temp_engine.dispose()

        mysql_url = settings.DATABASE_URL
        engine = create_engine(mysql_url, pool_pre_ping=True, connect_args={"connect_timeout": 3})
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info(f"Connected to MySQL database '{settings.DB_NAME}' successfully.")
        return engine
    except Exception as e:
        logger.warning(f"MySQL connection failed ({e}). Falling back to SQLite database at cyber.db")
        sqlite_url = settings.FALLBACK_DATABASE_URL
        return create_engine(sqlite_url, connect_args={"check_same_thread": False})

engine = get_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
