"""Venues listing route blueprint."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify

venues_bp = Blueprint("venues", __name__)


@venues_bp.get("/api/venues")
def list_venues():
    db = current_app.config["DB_CLIENT"]
    venues = db.list_venues()
    return jsonify({"venues": venues}), 200
