-- LuminaVenues Phase 1 MySQL Schema & Seed Script
-- Compatible with MySQL 8.0+, MariaDB 10.4+, and XAMPP local installations

CREATE DATABASE IF NOT EXISTS `luminavenues`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `luminavenues`;

CREATE TABLE IF NOT EXISTS `venues` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(64) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `setting_type` ENUM('grand_ballroom', 'rooftop_terrace', 'garden_pavilion') NOT NULL,
  `area_sqft` INT UNSIGNED NOT NULL,
  `base_rental_fee` DECIMAL(10, 2) NOT NULL,
  `max_banquet` INT UNSIGNED NOT NULL,
  `max_theater` INT UNSIGNED NOT NULL,
  `max_cocktail` INT UNSIGNED NOT NULL,
  `max_exhibition` INT UNSIGNED NOT NULL,
  `description` TEXT NOT NULL,
  `amenities_json` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_venues_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `catering_packages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(160) NOT NULL,
  `tier` ENUM('essential', 'signature', 'royal') NOT NULL,
  `price_per_guest` DECIMAL(10, 2) NOT NULL,
  `courses_count` TINYINT UNSIGNED NOT NULL,
  `description` TEXT NOT NULL,
  `highlights_json` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_catering_tier` (`tier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `event_addons` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `category` ENUM('av_lighting', 'decor_floral', 'hospitality_stay') NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `pricing_type` ENUM('flat', 'per_guest') NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `description` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_addons_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Phase 2/3 Reserved Extension Hooks (Do not enable until Phase 2):
-- CREATE TABLE IF NOT EXISTS `event_drafts` (...);
-- CREATE TABLE IF NOT EXISTS `booking_holds` (...);

-- Idempotent Seed Data: 3 Distinct Venues
INSERT INTO `venues` (
  `id`, `slug`, `name`, `setting_type`, `area_sqft`, `base_rental_fee`,
  `max_banquet`, `max_theater`, `max_cocktail`, `max_exhibition`,
  `description`, `amenities_json`
) VALUES
(
  1,
  'aurelia-grand-ballroom',
  'The Aurelia Grand Ballroom',
  'grand_ballroom',
  8400,
  12500.00,
  360,
  480,
  520,
  240,
  'Soaring 28-foot limestone arches, custom brushed brass linear chandeliers, and acoustic travertine paneling engineered for black-tie galas, keynote summits, and orchestrated banquets.',
  JSON_ARRAY(
    '28 ft vaulted clerestory ceiling',
    'Acoustic Meyer Sound array & rigging points',
    'Private bridal & VIP green-room suite',
    'Dedicated freight lift & culinary staging kitchen'
  )
),
(
  2,
  'belvedere-sky-terrace',
  'The Belvedere Sky Terrace',
  'rooftop_terrace',
  5600,
  9200.00,
  200,
  260,
  340,
  140,
  'An elevated limestone promenade framed by a sculptural dark-bronze pergola and shallow reflecting basin, offering uninterrupted twilight skyline views for sunset receptions and rooftop dinners.',
  JSON_ARRAY(
    'Retractable louvered architectural pergola',
    'Heated travertine deck & reflecting pool',
    'Built-in stone cocktail bar & DJ console',
    '270-degree coastal and skyline panorama'
  )
),
(
  3,
  'orangerie-garden-pavilion',
  'The Orangerie Glass Pavilion',
  'garden_pavilion',
  6200,
  10400.00,
  240,
  320,
  380,
  160,
  'A bespoke blackened-steel botanical conservatory surrounded by manicured Mediterranean olive and cypress terraces, bathing daytime assemblies and candlelit dinners in natural architectural light.',
  JSON_ARRAY(
    'Climate-controlled conservatory glasshouse',
    'Adjacent 2,200 sq ft olive grove courtyard',
    'Motorized circadian daylight louvers',
    'Concealed perimeter pin-spot lighting grid'
  )
)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `setting_type` = VALUES(`setting_type`),
  `area_sqft` = VALUES(`area_sqft`),
  `base_rental_fee` = VALUES(`base_rental_fee`),
  `max_banquet` = VALUES(`max_banquet`),
  `max_theater` = VALUES(`max_theater`),
  `max_cocktail` = VALUES(`max_cocktail`),
  `max_exhibition` = VALUES(`max_exhibition`),
  `description` = VALUES(`description`),
  `amenities_json` = VALUES(`amenities_json`);

-- Idempotent Seed Data: 3 Catering Tiers
INSERT INTO `catering_packages` (
  `id`, `name`, `tier`, `price_per_guest`, `courses_count`, `description`, `highlights_json`
) VALUES
(
  1,
  'Essential Seasonal Table',
  'essential',
  115.00,
  3,
  'Thoughtfully composed regional harvest menu plated with estate-sourced produce, artisan sourdough service, and sommelier-selected table wines.',
  JSON_ARRAY(
    '3 passed welcome canapes during arrival',
    '3-course seasonal plated dinner or buffet',
    'Artisan coffee, botanical tea & linen service',
    'House sparkling toast for keynote moments'
  )
),
(
  2,
  'Signature Chef''s Tasting',
  'signature',
  165.00,
  5,
  'Five-course culinary progression crafted by our executive chef with live raw-bar or pasta finishing stations and paired reserve vintages.',
  JSON_ARRAY(
    '5 curated hors d''oeuvres & welcome aperitif',
    '5-course dual-entree choice tasting menu',
    '4-hour open craft cocktail & reserve wine bar',
    'Custom printed archival menu cards per place setting'
  )
),
(
  3,
  'Royal Grand Gala',
  'royal',
  235.00,
  7,
  'Unrestricted seven-course gastronomic celebration featuring grand champagne tower reception, tableside carving, sommelier cellar pairings, and midnight patisserie.',
  JSON_ARRAY(
    '7-course grand tasting with tableside service',
    'Vintage Champagne reception & oysters on ice',
    '6-hour top-shelf spirits & cellar sommelier pairing',
    'Dedicated white-glove captain per two tables'
  )
)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `price_per_guest` = VALUES(`price_per_guest`),
  `courses_count` = VALUES(`courses_count`),
  `description` = VALUES(`description`),
  `highlights_json` = VALUES(`highlights_json`);

-- Idempotent Seed Data: 6 Event Add-ons
INSERT INTO `event_addons` (
  `id`, `category`, `name`, `pricing_type`, `price`, `description`
) VALUES
(
  1,
  'av_lighting',
  'Architectural Uplight & Pin-Spot Rig',
  'flat',
  2400.00,
  'Warm 2700K-4000K DMX architectural wash lighting, table pin-spots, and dedicated lighting technician for day-to-night cueing.'
),
(
  2,
  'av_lighting',
  'Keynote Line-Array Audio & Dual 4K Projection',
  'flat',
  3200.00,
  'Concert-grade speech clarity PA, 4 wireless lapel/handheld mics, dual 14ft tensioned screens, and live AV director.'
),
(
  3,
  'decor_floral',
  'Botanical Centerpiece & Taper Candle Suite',
  'per_guest',
  28.00,
  'Seasonal sculptural floral arrangements in hand-thrown stoneware vessels paired with beeswax tapers per seated guest.'
),
(
  4,
  'decor_floral',
  'Custom Limestone Stage Plinth & Floral Arch',
  'flat',
  2900.00,
  'Modular 24x12 ft architectural presentation dais wrapped in matte linen fascia with asymmetrical seasonal botanical framing.'
),
(
  5,
  'hospitality_stay',
  'Valet Arrival & White-Glove Coat Concierge',
  'per_guest',
  18.00,
  'Uniformed valet attendants at the main porte-cochere with dedicated arrival greeting and climate-controlled coat check.'
),
(
  6,
  'hospitality_stay',
  'Executive Penthouse & Bridal Preparation Suite',
  'flat',
  1850.00,
  'Full-day and overnight access to two adjoining panoramic resort suites with private espresso bar and dressing lounge.'
)
ON DUPLICATE KEY UPDATE
  `category` = VALUES(`category`),
  `pricing_type` = VALUES(`pricing_type`),
  `price` = VALUES(`price`),
  `description` = VALUES(`description`);
