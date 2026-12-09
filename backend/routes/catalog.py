"""Catering packages and grouped event add-ons route blueprint."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify

catalog_bp = Blueprint("catalog", __name__)


@catalog_bp.get("/api/catalog")
def get_catalog():
    db = current_app.config["DB_CLIENT"]
    packages = db.list_catering_packages()
    addons = db.list_event_addons()
    grouped = {
        "av_lighting": [item for item in addons if item["category"] == "av_lighting"],
        "decor_floral": [item for item in addons if item["category"] == "decor_floral"],
        "hospitality_stay": [item for item in addons if item["category"] == "hospitality_stay"],
    }
    return jsonify({
        "catering_packages": packages,
        "addons": addons,
        "addons_by_category": grouped,
    }), 200
