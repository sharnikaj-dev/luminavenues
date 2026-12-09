"""Event quote calculation route blueprint."""

from __future__ import annotations

from flask import Blueprint, current_app, jsonify, request

from backend.services.quote_service import calculate_event_quote

quote_bp = Blueprint("quote", __name__)


@quote_bp.post("/api/quote/calculate")
def calculate_quote():
    db = current_app.config["DB_CLIENT"]
    payload = request.get_json(silent=True) or {}

    venue_id = payload.get("venue_id")
    guest_count = payload.get("guest_count")
    catering_package_id = payload.get("catering_package_id")
    addon_ids = payload.get("addon_ids", [])
    season = payload.get("season", "standard")
    tax_rate_pct = payload.get("tax_rate_pct", 8.5)

    if not isinstance(venue_id, int) or not isinstance(catering_package_id, int):
        return jsonify({"error": "venue_id and catering_package_id must be integers."}), 400
    if not isinstance(guest_count, int) or isinstance(guest_count, bool) or guest_count < 1:
        return jsonify({"error": "guest_count must be a positive integer."}), 400
    if not isinstance(addon_ids, list) or not all(isinstance(i, int) for i in addon_ids):
        return jsonify({"error": "addon_ids must be a list of integers."}), 400

    venue = db.get_venue(venue_id)
    if not venue:
        return jsonify({"error": f"Venue {venue_id} not found."}), 404

    packages = {pkg["id"]: pkg for pkg in db.list_catering_packages()}
    catering_package = packages.get(catering_package_id)
    if not catering_package:
        return jsonify({"error": f"Catering package {catering_package_id} not found."}), 404

    all_addons = {addon["id"]: addon for addon in db.list_event_addons()}
    selected_addons = []
    for addon_id in addon_ids:
        if addon_id not in all_addons:
            return jsonify({"error": f"Add-on {addon_id} not found."}), 404
        selected_addons.append(all_addons[addon_id])

    try:
        quote = calculate_event_quote(
            venue=venue,
            catering_package=catering_package,
            selected_addons=selected_addons,
            guest_count=guest_count,
            season=season,
            tax_rate_pct=float(tax_rate_pct),
        )
    except (ValueError, TypeError) as exc:
        return jsonify({"error": str(exc)}), 400

    return jsonify(quote), 200
