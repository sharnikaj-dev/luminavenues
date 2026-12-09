"""Health check route blueprint."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify

health_bp = Blueprint("health", __name__)


@health_bp.get("/api/health")
def get_health():
    db = current_app.config["DB_CLIENT"]
    db_ok, detail = db.check_health()
    status_code = 200 if db_ok else 503
    return (
        jsonify({
            "service": "luminavenues-api",
            "status": "ok" if db_ok else "degraded",
            "database": {"connected": db_ok, "detail": detail},
        }),
        status_code,
    )
