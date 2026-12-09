"""Automated unit and API tests for LuminaVenues backend services, seeding SQL, and endpoints.

Compatible with both `pytest` and `python3 -m unittest`.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from backend.services.capacity_service import VALID_LAYOUTS, classify_comfort, generate_layout_preview
from backend.services.quote_service import calculate_event_quote

try:
    from backend.app import create_app

    FLASK_AVAILABLE = True
except ImportError:  # pragma: no cover - allows running service + SQL tests without Flask installed
    FLASK_AVAILABLE = False


SAMPLE_VENUES = [
    {
        "id": 1,
        "slug": "aurelia-grand-ballroom",
        "name": "The Aurelia Grand Ballroom",
        "setting_type": "grand_ballroom",
        "area_sqft": 8400,
        "base_rental_fee": 12500.0,
        "max_banquet": 360,
        "max_theater": 480,
        "max_cocktail": 520,
        "max_exhibition": 240,
        "description": "Grand limestone ballroom",
        "amenities": ["28 ft ceiling"],
    },
    {
        "id": 2,
        "slug": "belvedere-sky-terrace",
        "name": "The Belvedere Sky Terrace",
        "setting_type": "rooftop_terrace",
        "area_sqft": 5600,
        "base_rental_fee": 9200.0,
        "max_banquet": 200,
        "max_theater": 260,
        "max_cocktail": 340,
        "max_exhibition": 140,
        "description": "Panoramic rooftop terrace",
        "amenities": ["Retractable pergola"],
    },
]

SAMPLE_PACKAGES = [
    {
        "id": 1,
        "name": "Essential Seasonal Table",
        "tier": "essential",
        "price_per_guest": 115.0,
        "courses_count": 3,
        "description": "Seasonal 3-course menu",
        "highlights": ["3 canapes"],
    },
    {
        "id": 2,
        "name": "Signature Chef's Tasting",
        "tier": "signature",
        "price_per_guest": 165.0,
        "courses_count": 5,
        "description": "5-course culinary progression",
        "highlights": ["5 hors d'oeuvres"],
    },
]

SAMPLE_ADDONS = [
    {
        "id": 1,
        "category": "av_lighting",
        "name": "Architectural Uplight & Pin-Spot Rig",
        "pricing_type": "flat",
        "price": 2400.0,
        "description": "DMX architectural wash",
    },
    {
        "id": 3,
        "category": "decor_floral",
        "name": "Botanical Centerpiece & Taper Candle Suite",
        "pricing_type": "per_guest",
        "price": 28.0,
        "description": "Floral centerpieces per guest",
    },
]


class _InMemoryRepo:
    def check_health(self):
        return True, "in-memory-test"

    def list_venues(self):
        return SAMPLE_VENUES

    def get_venue(self, venue_id: int):
        return next((v for v in SAMPLE_VENUES if v["id"] == venue_id), None)

    def list_catering_packages(self):
        return SAMPLE_PACKAGES

    def list_event_addons(self):
        return SAMPLE_ADDONS


class TestSchemaAndSeeding(unittest.TestCase):
    def test_schema_sql_contains_all_tables_and_seed_rows(self):
        schema_path = Path(__file__).resolve().parent.parent / "sql" / "schema.sql"
        sql = schema_path.read_text(encoding="utf-8")
        for table in ("venues", "catering_packages", "event_addons"):
            self.assertIn(f"CREATE TABLE IF NOT EXISTS `{table}`", sql)
        self.assertIn("'aurelia-grand-ballroom'", sql)
        self.assertIn("'belvedere-sky-terrace'", sql)
        self.assertIn("'orangerie-garden-pavilion'", sql)
        insert_section = sql.split("INSERT INTO `catering_packages`", 1)[1]
        self.assertEqual(len(re.findall(r"'(essential|signature|royal)'", insert_section)), 3)
        addon_section = sql.split("INSERT INTO `event_addons`", 1)[1]
        self.assertEqual(len(re.findall(r"'(av_lighting|decor_floral|hospitality_stay)'", addon_section)), 6)


class TestCapacityService(unittest.TestCase):
    def test_comfort_thresholds(self):
        self.assertEqual(classify_comfort(100, 360), "Spacious")
        self.assertEqual(classify_comfort(250, 360), "Optimal")
        self.assertEqual(classify_comfort(340, 360), "Near Capacity")
        self.assertEqual(classify_comfort(361, 360), "Exceeds Limit")

    def test_all_four_layouts_generate_geometry(self):
        venue = SAMPLE_VENUES[0]
        for layout_type in VALID_LAYOUTS:
            preview = generate_layout_preview(venue=venue, layout_type=layout_type, guest_count=180)
            self.assertEqual(preview["layout_type"], layout_type)
            self.assertTrue(preview["within_capacity"])
            self.assertGreater(preview["unit_count"], 0)
            self.assertGreater(len(preview["elements"]), 0)
            self.assertIn("focal_zone", preview)

    def test_exceeds_capacity_flagged(self):
        venue = SAMPLE_VENUES[1]
        preview = generate_layout_preview(venue=venue, layout_type="exhibition", guest_count=200)
        self.assertFalse(preview["within_capacity"])
        self.assertEqual(preview["comfort_rating"], "Exceeds Limit")
        self.assertEqual(preview["max_capacity"], 140)

    def test_invalid_layout_raises(self):
        with self.assertRaises(ValueError):
            generate_layout_preview(venue=SAMPLE_VENUES[0], layout_type="classroom", guest_count=50)


class TestQuoteService(unittest.TestCase):
    def test_standard_quote_flat_and_per_guest_addons(self):
        quote = calculate_event_quote(
            venue=SAMPLE_VENUES[0],
            catering_package=SAMPLE_PACKAGES[0],
            selected_addons=SAMPLE_ADDONS,
            guest_count=100,
            season="standard",
            tax_rate_pct=10.0,
        )
        b = quote["breakdown"]
        self.assertEqual(b["venue_rental_base"], 12500.0)
        self.assertEqual(b["seasonal_surcharge"], 0.0)
        self.assertEqual(b["catering_total"], 11500.0)
        # 2400 flat + 28 * 100 per_guest = 5200
        self.assertEqual(b["addons_total"], 5200.0)
        self.assertEqual(b["subtotal"], 29200.0)
        self.assertEqual(b["tax_amount"], 2920.0)
        self.assertEqual(b["total_cost"], 32120.0)
        self.assertEqual(b["per_guest_cost"], 321.2)

    def test_peak_weekend_seasonal_multiplier(self):
        quote = calculate_event_quote(
            venue=SAMPLE_VENUES[1],
            catering_package=SAMPLE_PACKAGES[1],
            selected_addons=[],
            guest_count=120,
            season="peak_weekend",
            tax_rate_pct=8.5,
        )
        b = quote["breakdown"]
        self.assertEqual(quote["seasonal_multiplier"], 1.22)
        self.assertEqual(b["venue_rental_adjusted"], round(9200.0 * 1.22, 2))
        self.assertEqual(b["catering_total"], round(165.0 * 120, 2))
        self.assertGreater(b["total_cost"], b["subtotal"])


@unittest.skipUnless(FLASK_AVAILABLE, "Flask not installed in current container")
class TestFlaskApiRoutes(unittest.TestCase):
    def setUp(self):
        app = create_app(db_client=_InMemoryRepo(), auto_init_db=False)
        self.client = app.test_client()

    def test_health_venues_and_catalog(self):
        self.assertEqual(self.client.get("/api/health").status_code, 200)
        venues_res = self.client.get("/api/venues")
        self.assertEqual(venues_res.status_code, 200)
        self.assertEqual(len(venues_res.get_json()["venues"]), 2)

        catalog_res = self.client.get("/api/catalog")
        self.assertEqual(catalog_res.status_code, 200)
        self.assertIn("addons_by_category", catalog_res.get_json())

    def test_layout_preview_and_quote_endpoints(self):
        layout_res = self.client.post(
            "/api/venues/1/layout-preview",
            json={"layout_type": "banquet", "guest_count": 200},
        )
        self.assertEqual(layout_res.status_code, 200)
        self.assertEqual(layout_res.get_json()["comfort_rating"], "Spacious")

        quote_res = self.client.post(
            "/api/quote/calculate",
            json={
                "venue_id": 1,
                "guest_count": 150,
                "catering_package_id": 2,
                "addon_ids": [1, 3],
                "season": "peak_weekend",
                "tax_rate_pct": 8.5,
            },
        )
        self.assertEqual(quote_res.status_code, 200)
        self.assertGreater(quote_res.get_json()["breakdown"]["total_cost"], 0)


if __name__ == "__main__":
    unittest.main()
