"""Application and MySQL configuration for LuminaVenues backend."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    flask_env: str
    flask_port: int
    flask_debug: bool
    mysql_host: str
    mysql_port: int
    mysql_user: str
    mysql_password: str
    mysql_database: str
    mysql_auto_init: bool
    schema_path: Path

    @classmethod
    def from_env(cls) -> "Settings":
        return cls(
            flask_env=os.getenv("FLASK_ENV", "development"),
            flask_port=int(os.getenv("FLASK_PORT", "5001")),
            flask_debug=os.getenv("FLASK_DEBUG", "true").lower() == "true",
            mysql_host=os.getenv("MYSQL_HOST", "127.0.0.1"),
            mysql_port=int(os.getenv("MYSQL_PORT", "3306")),
            mysql_user=os.getenv("MYSQL_USER", "root"),
            mysql_password=os.getenv("MYSQL_PASSWORD", ""),
            mysql_database=os.getenv("MYSQL_DATABASE", "luminavenues"),
            mysql_auto_init=os.getenv("MYSQL_AUTO_INIT", "true").lower() == "true",
            schema_path=BASE_DIR / "backend" / "sql" / "schema.sql",
        )
