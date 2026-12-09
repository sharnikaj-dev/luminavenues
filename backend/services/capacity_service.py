"""Capacity validation and architectural floor-plan coordinate generator."""

from __future__ import annotations

import math
from typing import Any, Literal

LayoutType = Literal["banquet", "theater", "cocktail", "exhibition"]
ComfortRating = Literal["Spacious", "Optimal", "Near Capacity", "Exceeds Limit"]

VALID_LAYOUTS: tuple[LayoutType, ...] = ("banquet", "theater", "cocktail", "exhibition")

HALL_WIDTH = 1000
HALL_HEIGHT = 600


def _capacity_key(layout_type: LayoutType) -> str:
    return f"max_{layout_type}"


def classify_comfort(guest_count: int, max_capacity: int) -> ComfortRating:
    if guest_count > max_capacity:
        return "Exceeds Limit"
    utilization = guest_count / max_capacity if max_capacity > 0 else 1.0
    if utilization < 0.60:
        return "Spacious"
    if utilization <= 0.85:
        return "Optimal"
    return "Near Capacity"


def _build_banquet_elements(guest_count: int, max_capacity: int) -> dict[str, Any]:
    effective_guests = min(guest_count, max_capacity)
    seats_per_table = 10
    table_count = max(1, math.ceil(effective_guests / seats_per_table))

    cols = min(6, max(2, math.ceil(math.sqrt(table_count * 1.45))))
    rows = max(1, math.ceil(table_count / cols))

    start_x, end_x = 180.0, 860.0
    start_y, end_y = 145.0, 495.0
    step_x = (end_x - start_x) / max(1, cols - 1) if cols > 1 else 0.0
    step_y = (end_y - start_y) / max(1, rows - 1) if rows > 1 else 0.0

    items: list[dict[str, Any]] = []
    remaining = effective_guests
    for idx in range(table_count):
        r = idx // cols
        c = idx % cols
        # Slight architectural stagger on alternating rows for sightlines
        stagger = (step_x * 0.14) if (cols > 2 and r % 2 == 1 and c < cols - 1) else 0.0
        x = round((start_x + c * step_x + stagger) if cols > 1 else 520.0, 1)
        y = round((start_y + r * step_y) if rows > 1 else 320.0, 1)
        seats = min(seats_per_table, remaining)
        remaining = max(0, remaining - seats)
        items.append({
            "id": f"table-{idx + 1}",
            "kind": "round_table",
            "x": x,
            "y": y,
            "radius": 28,
            "seats": seats,
            "label": f"T{idx + 1}",
        })

    return {
        "unit_label": "Banquet Rounds (10-seat)",
        "unit_count": table_count,
        "seats_per_unit": seats_per_table,
        "focal_zone": {"kind": "stage", "x": 45, "y": 195, "width": 76, "height": 210, "label": "Head Dais"},
        "service_zones": [
            {"kind": "bar", "x": 895, "y": 85, "width": 55, "height": 170, "label": "Champagne Bar"},
            {"kind": "lounge", "x": 895, "y": 345, "width": 55, "height": 170, "label": "Service Credenza"},
        ],
        "elements": items,
    }


def _build_theater_elements(guest_count: int, max_capacity: int) -> dict[str, Any]:
    effective_guests = min(guest_count, max_capacity)
    seats_per_row = 16
    row_count = max(1, math.ceil(effective_guests / seats_per_row))
    # Split into left and right blocks with central aisle
    cols_block = 2
    rows_per_block = row_count

    start_y, end_y = 115.0, 515.0
    step_y = (end_y - start_y) / max(1, rows_per_block - 1) if rows_per_block > 1 else 0.0

    items: list[dict[str, Any]] = []
    remaining = effective_guests
    for r in range(rows_per_block):
        y = round((start_y + r * step_y) if rows_per_block > 1 else 300.0, 1)
        row_seats = min(seats_per_row, remaining)
        remaining = max(0, remaining - row_seats)
        left_seats = math.ceil(row_seats / cols_block)
        right_seats = row_seats - left_seats
        if left_seats > 0:
            items.append({
                "id": f"row-{r + 1}-L",
                "kind": "theater_row",
                "x": 225.0,
                "y": y,
                "width": 230,
                "seats": left_seats,
                "label": f"R{r + 1}A",
            })
        if right_seats > 0:
            items.append({
                "id": f"row-{r + 1}-R",
                "kind": "theater_row",
                "x": 545.0,
                "y": y,
                "width": 230,
                "seats": right_seats,
                "label": f"R{r + 1}B",
            })

    return {
        "unit_label": "Theater Rows (Center Aisle)",
        "unit_count": row_count,
        "seats_per_unit": seats_per_row,
        "focal_zone": {"kind": "stage", "x": 280, "y": 32, "width": 440, "height": 56, "label": "Keynote Stage"},
        "service_zones": [
            {"kind": "av_desk", "x": 420, "y": 542, "width": 160, "height": 34, "label": "AV Control Desk"},
        ],
        "elements": items,
    }


def _build_cocktail_elements(guest_count: int, max_capacity: int) -> dict[str, Any]:
    effective_guests = min(guest_count, max_capacity)
    guests_per_cluster = 12
    cluster_count = max(2, math.ceil(effective_guests / guests_per_cluster))

    cols = min(6, max(2, math.ceil(math.sqrt(cluster_count * 1.5))))
    rows = max(1, math.ceil(cluster_count / cols))

    start_x, end_x = 185.0, 825.0
    start_y, end_y = 135.0, 485.0
    step_x = (end_x - start_x) / max(1, cols - 1) if cols > 1 else 0.0
    step_y = (end_y - start_y) / max(1, rows - 1) if rows > 1 else 0.0

    items: list[dict[str, Any]] = []
    remaining = effective_guests
    for idx in range(cluster_count):
        r = idx // cols
        c = idx % cols
        x = round((start_x + c * step_x + (18.0 if r % 2 == 1 else -10.0)) if cols > 1 else 500.0, 1)
        y = round((start_y + r * step_y) if rows > 1 else 300.0, 1)
        guests_here = min(guests_per_cluster, remaining)
        remaining = max(0, remaining - guests_here)
        kind = "lounge_sofa" if idx % 3 == 0 else "cocktail_hightop"
        items.append({
            "id": f"cluster-{idx + 1}",
            "kind": kind,
            "x": x,
            "y": y,
            "radius": 20 if kind == "cocktail_hightop" else 26,
            "seats": guests_here,
            "label": f"C{idx + 1}",
        })

    return {
        "unit_label": "Cocktail Clusters & Lounges",
        "unit_count": cluster_count,
        "seats_per_unit": guests_per_cluster,
        "focal_zone": {"kind": "stage", "x": 55, "y": 210, "width": 66, "height": 180, "label": "Acoustic Trio / DJ"},
        "service_zones": [
            {"kind": "bar", "x": 885, "y": 110, "width": 65, "height": 180, "label": "Main Bar"},
            {"kind": "bar", "x": 885, "y": 325, "width": 65, "height": 165, "label": "Raw & Tasting Bar"},
        ],
        "elements": items,
    }


def _build_exhibition_elements(guest_count: int, max_capacity: int) -> dict[str, Any]:
    effective_guests = min(guest_count, max_capacity)
    guests_per_booth = 10
    booth_count = max(2, math.ceil(effective_guests / guests_per_booth))

    cols = min(5, max(2, math.ceil(math.sqrt(booth_count * 1.4))))
    rows = max(1, math.ceil(booth_count / cols))

    start_x, end_x = 175.0, 825.0
    start_y, end_y = 140.0, 470.0
    step_x = (end_x - start_x) / max(1, cols - 1) if cols > 1 else 0.0
    step_y = (end_y - start_y) / max(1, rows - 1) if rows > 1 else 0.0

    items: list[dict[str, Any]] = []
    remaining = effective_guests
    for idx in range(booth_count):
        r = idx // cols
        c = idx % cols
        x = round((start_x + c * step_x) if cols > 1 else 500.0, 1)
        y = round((start_y + r * step_y) if rows > 1 else 300.0, 1)
        guests_here = min(guests_per_booth, remaining)
        remaining = max(0, remaining - guests_here)
        items.append({
            "id": f"booth-{idx + 1}",
            "kind": "exhibition_booth",
            "x": x,
            "y": y,
            "width": 86,
            "height": 64,
            "seats": guests_here,
            "label": f"B{idx + 1}",
        })

    return {
        "unit_label": "Exhibition Pavilions (10x10 ft)",
        "unit_count": booth_count,
        "seats_per_unit": guests_per_booth,
        "focal_zone": {"kind": "stage", "x": 330, "y": 34, "width": 340, "height": 48, "label": "Registration & Gallery Entry"},
        "service_zones": [
            {"kind": "lounge", "x": 45, "y": 215, "width": 62, "height": 170, "label": "Espresso Lounge"},
        ],
        "elements": items,
    }


def generate_layout_preview(
    venue: dict[str, Any],
    layout_type: str,
    guest_count: int,
) -> dict[str, Any]:
    """Validate guest count against venue capacity and build floor-plan blueprint data."""
    if layout_type not in VALID_LAYOUTS:
        raise ValueError(f"Unsupported layout_type '{layout_type}'. Choose one of {VALID_LAYOUTS}.")
    if not isinstance(guest_count, int) or guest_count < 1:
        raise ValueError("guest_count must be a positive integer.")

    typed_layout: LayoutType = layout_type  # type: ignore[assignment]
    max_capacity = int(venue[_capacity_key(typed_layout)])
    area_sqft = int(venue["area_sqft"])

    utilization_pct = round((guest_count / max_capacity) * 100, 1) if max_capacity > 0 else 0.0
    sqft_per_guest = round(area_sqft / guest_count, 1)
    comfort_rating = classify_comfort(guest_count, max_capacity)
    within_capacity = guest_count <= max_capacity

    if typed_layout == "banquet":
        geometry = _build_banquet_elements(guest_count, max_capacity)
    elif typed_layout == "theater":
        geometry = _build_theater_elements(guest_count, max_capacity)
    elif typed_layout == "cocktail":
        geometry = _build_cocktail_elements(guest_count, max_capacity)
    else:
        geometry = _build_exhibition_elements(guest_count, max_capacity)

    return {
        "venue_id": int(venue["id"]),
        "venue_name": venue["name"],
        "setting_type": venue["setting_type"],
        "layout_type": typed_layout,
        "guest_count": guest_count,
        "max_capacity": max_capacity,
        "within_capacity": within_capacity,
        "utilization_pct": utilization_pct,
        "sqft_per_guest": sqft_per_guest,
        "comfort_rating": comfort_rating,
        "canvas": {"width": HALL_WIDTH, "height": HALL_HEIGHT},
        **geometry,
    }
