"""Event budget and live quote calculation engine."""

from __future__ import annotations

from typing import Any, Literal

SeasonType = Literal["standard", "peak_weekend"]

SEASONAL_MULTIPLIERS: dict[SeasonType, float] = {
    "standard": 1.0,
    "peak_weekend": 1.22,
}


def calculate_event_quote(
    venue: dict[str, Any],
    catering_package: dict[str, Any],
    selected_addons: list[dict[str, Any]],
    guest_count: int,
    season: str = "standard",
    tax_rate_pct: float = 8.5,
) -> dict[str, Any]:
    """Compute itemized rental, catering, flat/per-guest add-ons, seasonal multiplier, tax, and per-guest total."""
    if not isinstance(guest_count, int) or guest_count < 1:
        raise ValueError("guest_count must be a positive integer.")
    if season not in SEASONAL_MULTIPLIERS:
        raise ValueError("season must be 'standard' or 'peak_weekend'.")
    if tax_rate_pct < 0 or tax_rate_pct > 30:
        raise ValueError("tax_rate_pct must be between 0 and 30.")

    typed_season: SeasonType = season  # type: ignore[assignment]
    seasonal_multiplier = SEASONAL_MULTIPLIERS[typed_season]

    base_rental = round(float(venue["base_rental_fee"]), 2)
    adjusted_rental = round(base_rental * seasonal_multiplier, 2)
    seasonal_surcharge = round(adjusted_rental - base_rental, 2)

    price_per_guest = float(catering_package["price_per_guest"])
    catering_total = round(price_per_guest * guest_count, 2)

    addons_breakdown: list[dict[str, Any]] = []
    addons_total = 0.0
    for addon in selected_addons:
        unit_price = float(addon["price"])
        pricing_type = addon["pricing_type"]
        line_total = round(unit_price * guest_count, 2) if pricing_type == "per_guest" else round(unit_price, 2)
        addons_total = round(addons_total + line_total, 2)
        addons_breakdown.append({
            "id": int(addon["id"]),
            "name": addon["name"],
            "category": addon["category"],
            "pricing_type": pricing_type,
            "unit_price": round(unit_price, 2),
            "line_total": line_total,
        })

    subtotal = round(adjusted_rental + catering_total + addons_total, 2)
    tax_amount = round(subtotal * (tax_rate_pct / 100.0), 2)
    total_cost = round(subtotal + tax_amount, 2)
    per_guest_cost = round(total_cost / guest_count, 2)

    return {
        "venue": {
            "id": int(venue["id"]),
            "name": venue["name"],
            "setting_type": venue["setting_type"],
        },
        "catering_package": {
            "id": int(catering_package["id"]),
            "name": catering_package["name"],
            "tier": catering_package["tier"],
            "price_per_guest": round(price_per_guest, 2),
        },
        "guest_count": guest_count,
        "season": typed_season,
        "seasonal_multiplier": seasonal_multiplier,
        "tax_rate_pct": round(float(tax_rate_pct), 2),
        "breakdown": {
            "venue_rental_base": base_rental,
            "seasonal_surcharge": seasonal_surcharge,
            "venue_rental_adjusted": adjusted_rental,
            "catering_total": catering_total,
            "addons_total": addons_total,
            "subtotal": subtotal,
            "tax_amount": tax_amount,
            "total_cost": total_cost,
            "per_guest_cost": per_guest_cost,
        },
        "addons_breakdown": addons_breakdown,
    }
