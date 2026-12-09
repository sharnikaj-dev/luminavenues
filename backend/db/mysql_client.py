"""MySQL connectivity, schema auto-initialization, and repository queries."""

from __future__ import annotations

import json
from contextlib import contextmanager
from typing import Any, Iterator

try:
    import pymysql
    from pymysql.cursors import DictCursor
except ImportError:  # pragma: no cover - optional in pure unit test environments
    pymysql = None  # type: ignore[assignment]
    DictCursor = None  # type: ignore[assignment]

from backend.config.settings import Settings


def _parse_json_field(value: Any) -> list[str]:
    if isinstance(value, list):
        return [str(item) for item in value]
    if isinstance(value, (bytes, bytearray)):
        value = value.decode("utf-8")
    if isinstance(value, str):
        parsed = json.loads(value)
        return [str(item) for item in parsed] if isinstance(parsed, list) else []
    return []


class MySQLClient:
    """Thin PyMySQL wrapper supporting local MySQL/XAMPP schema bootstrapping."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    def _connect(self, include_db: bool = True):
        if pymysql is None:
            raise RuntimeError("PyMySQL is not installed. Run: pip install -r backend/requirements.txt")
        kwargs: dict[str, Any] = {
            "host": self.settings.mysql_host,
            "port": self.settings.mysql_port,
            "user": self.settings.mysql_user,
            "password": self.settings.mysql_password,
            "charset": "utf8mb4",
            "cursorclass": DictCursor,
            "autocommit": True,
        }
        if include_db:
            kwargs["database"] = self.settings.mysql_database
        return pymysql.connect(**kwargs)

    @contextmanager
    def cursor(self, include_db: bool = True) -> Iterator[Any]:
        conn = self._connect(include_db=include_db)
        try:
            with conn.cursor() as cur:
                yield cur
        finally:
            conn.close()

    def init_schema_and_seed(self) -> None:
        """Execute backend/sql/schema.sql statements safely on startup."""
        sql_text = self.settings.schema_path.read_text(encoding="utf-8")
        statements = [
            stmt.strip()
            for stmt in sql_text.split(";")
            if stmt.strip() and not all(line.strip().startswith("--") or not line.strip() for line in stmt.splitlines())
        ]
        with self.cursor(include_db=False) as cur:
            for statement in statements:
                cur.execute(statement)

    def check_health(self) -> tuple[bool, str]:
        try:
            with self.cursor(include_db=True) as cur:
                cur.execute("SELECT 1 AS ok")
                row = cur.fetchone()
                return bool(row and row.get("ok") == 1), "connected"
        except Exception as exc:
            return False, str(exc)

    def list_venues(self) -> list[dict[str, Any]]:
        with self.cursor(include_db=True) as cur:
            cur.execute(
                """
                SELECT id, slug, name, setting_type, area_sqft, base_rental_fee,
                       max_banquet, max_theater, max_cocktail, max_exhibition,
                       description, amenities_json
                FROM venues
                ORDER BY id ASC
                """
            )
            rows = cur.fetchall()
        return [
            {
                "id": int(row["id"]),
                "slug": row["slug"],
                "name": row["name"],
                "setting_type": row["setting_type"],
                "area_sqft": int(row["area_sqft"]),
                "base_rental_fee": float(row["base_rental_fee"]),
                "max_banquet": int(row["max_banquet"]),
                "max_theater": int(row["max_theater"]),
                "max_cocktail": int(row["max_cocktail"]),
                "max_exhibition": int(row["max_exhibition"]),
                "description": row["description"],
                "amenities": _parse_json_field(row["amenities_json"]),
            }
            for row in rows
        ]

    def get_venue(self, venue_id: int) -> dict[str, Any] | None:
        with self.cursor(include_db=True) as cur:
            cur.execute(
                """
                SELECT id, slug, name, setting_type, area_sqft, base_rental_fee,
                       max_banquet, max_theater, max_cocktail, max_exhibition,
                       description, amenities_json
                FROM venues
                WHERE id = %s
                """,
                (venue_id,),
            )
            row = cur.fetchone()
        if not row:
            return None
        return {
            "id": int(row["id"]),
            "slug": row["slug"],
            "name": row["name"],
            "setting_type": row["setting_type"],
            "area_sqft": int(row["area_sqft"]),
            "base_rental_fee": float(row["base_rental_fee"]),
            "max_banquet": int(row["max_banquet"]),
            "max_theater": int(row["max_theater"]),
            "max_cocktail": int(row["max_cocktail"]),
            "max_exhibition": int(row["max_exhibition"]),
            "description": row["description"],
            "amenities": _parse_json_field(row["amenities_json"]),
        }

    def list_catering_packages(self) -> list[dict[str, Any]]:
        with self.cursor(include_db=True) as cur:
            cur.execute(
                """
                SELECT id, name, tier, price_per_guest, courses_count, description, highlights_json
                FROM catering_packages
                ORDER BY price_per_guest ASC
                """
            )
            rows = cur.fetchall()
        return [
            {
                "id": int(row["id"]),
                "name": row["name"],
                "tier": row["tier"],
                "price_per_guest": float(row["price_per_guest"]),
                "courses_count": int(row["courses_count"]),
                "description": row["description"],
                "highlights": _parse_json_field(row["highlights_json"]),
            }
            for row in rows
        ]

    def list_event_addons(self) -> list[dict[str, Any]]:
        with self.cursor(include_db=True) as cur:
            cur.execute(
                """
                SELECT id, category, name, pricing_type, price, description
                FROM event_addons
                ORDER BY category ASC, id ASC
                """
            )
            rows = cur.fetchall()
        return [
            {
                "id": int(row["id"]),
                "category": row["category"],
                "name": row["name"],
                "pricing_type": row["pricing_type"],
                "price": float(row["price"]),
                "description": row["description"],
            }
            for row in rows
        ]
