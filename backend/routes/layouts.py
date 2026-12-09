"""Dynamic layout & capacity preview route blueprint."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify, request

from backend.services.capacity_service import generate_layout_preview

layouts_bp = Blueprint("layouts", __name__)


@layouts_bp.post("/api/venues/<int:venue_id>/layout-preview")
def preview_layout(venue_id: int):
    db = current_app.config["DB_CLIENT"]
    venue = db.get_venue(venue_id)
    if not venue:
        return jsonify({"error": f"Venue {venue_id} not found."}), 404

    payload = request.get_json(silent=True) or {}
    layout_type = payload.get("layout_type", "banquet")
    guest_count = payload.get("guest_count")

    if not isinstance(guest_count, int) or isinstance(guest_count, bool) or guest_count < 1:
        return jsonify({"error": "guest_count must be a positive integer."}), 400

    try:
        result = generate_layout_preview(venue=venue, layout_type=layout_type, guest_count=guest_count)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(result), 200
