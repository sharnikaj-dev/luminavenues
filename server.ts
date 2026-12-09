import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  AddonCategory,
  AddonLineItem,
  CateringPackage,
  ComfortRating,
  EventAddon,
  FloorElement,
  FloorZone,
  LayoutPreviewResponse,
  LayoutType,
  QuoteResponse,
  SeasonType,
  Venue,
} from './src/types/venue.ts';

dotenv.config();

const PORT = 3000;
const HALL_WIDTH = 1000;
const HALL_HEIGHT = 600;
const VALID_LAYOUTS: LayoutType[] = ['banquet', 'theater', 'cocktail', 'exhibition'];
const SEASONAL_MULTIPLIERS: Record<SeasonType, number> = {
  standard: 1.0,
  peak_weekend: 1.22,
};

const SEED_VENUES: Venue[] = [
  {
    id: 1,
    slug: 'aurelia-grand-ballroom',
    name: 'The Aurelia Grand Ballroom',
    setting_type: 'grand_ballroom',
    area_sqft: 8400,
    base_rental_fee: 12500,
    max_banquet: 360,
    max_theater: 480,
    max_cocktail: 520,
    max_exhibition: 240,
    description:
      'Soaring 28-foot limestone arches, custom brushed brass linear chandeliers, and acoustic travertine paneling engineered for black-tie galas, keynote summits, and orchestrated banquets.',
    amenities: [
      '28 ft vaulted clerestory ceiling',
      'Acoustic Meyer Sound array & rigging points',
      'Private bridal & VIP green-room suite',
      'Dedicated freight lift & culinary staging kitchen',
    ],
    image_url: '/src/assets/images/venue_grand_ballroom_1796821980654.jpg',
    dimensions_label: '120 ft x 70 ft',
    ceiling_or_sky: '28 ft Vaulted Clerestory',
  },
  {
    id: 2,
    slug: 'belvedere-sky-terrace',
    name: 'The Belvedere Sky Terrace',
    setting_type: 'rooftop_terrace',
    area_sqft: 5600,
    base_rental_fee: 9200,
    max_banquet: 200,
    max_theater: 260,
    max_cocktail: 340,
    max_exhibition: 140,
    description:
      'An elevated limestone promenade framed by a sculptural dark-bronze pergola and shallow reflecting basin, offering uninterrupted twilight skyline views for sunset receptions and rooftop dinners.',
    amenities: [
      'Retractable louvered architectural pergola',
      'Heated travertine deck & reflecting pool',
      'Built-in stone cocktail bar & DJ console',
      '270-degree coastal and skyline panorama',
    ],
    image_url: '/src/assets/images/venue_rooftop_terrace_1796821981173.jpg',
    dimensions_label: '100 ft x 56 ft',
    ceiling_or_sky: 'Open Sky & Bronze Pergola',
  },
  {
    id: 3,
    slug: 'orangerie-garden-pavilion',
    name: 'The Orangerie Glass Pavilion',
    setting_type: 'garden_pavilion',
    area_sqft: 6200,
    base_rental_fee: 10400,
    max_banquet: 240,
    max_theater: 320,
    max_cocktail: 380,
    max_exhibition: 160,
    description:
      'A bespoke blackened-steel botanical conservatory surrounded by manicured Mediterranean olive and cypress terraces, bathing daytime assemblies and candlelit dinners in natural architectural light.',
    amenities: [
      'Climate-controlled conservatory glasshouse',
      'Adjacent 2,200 sq ft olive grove courtyard',
      'Motorized circadian daylight louvers',
      'Concealed perimeter pin-spot lighting grid',
    ],
    image_url: '/src/assets/images/venue_garden_pavilion_1796821981452.jpg',
    dimensions_label: '95 ft x 65 ft',
    ceiling_or_sky: '22 ft Conservatory Glass Vault',
  },
];

const SEED_PACKAGES: CateringPackage[] = [
  {
    id: 1,
    name: 'Essential Seasonal Table',
    tier: 'essential',
    price_per_guest: 115,
    courses_count: 3,
    description:
      'Thoughtfully composed regional harvest menu plated with estate-sourced produce, artisan sourdough service, and sommelier-selected table wines.',
    highlights: [
      '3 passed welcome canapes during arrival',
      '3-course seasonal plated dinner or buffet',
      'Artisan coffee, botanical tea & linen service',
      'House sparkling toast for keynote moments',
    ],
  },
  {
    id: 2,
    name: "Signature Chef's Tasting",
    tier: 'signature',
    price_per_guest: 165,
    courses_count: 5,
    description:
      'Five-course culinary progression crafted by our executive chef with live raw-bar or pasta finishing stations and paired reserve vintages.',
    highlights: [
      "5 curated hors d'oeuvres & welcome aperitif",
      '5-course dual-entree choice tasting menu',
      '4-hour open craft cocktail & reserve wine bar',
      'Custom printed archival menu cards per place setting',
    ],
  },
  {
    id: 3,
    name: 'Royal Grand Gala',
    tier: 'royal',
    price_per_guest: 235,
    courses_count: 7,
    description:
      'Unrestricted seven-course gastronomic celebration featuring grand champagne tower reception, tableside carving, sommelier cellar pairings, and midnight patisserie.',
    highlights: [
      '7-course grand tasting with tableside service',
      'Vintage Champagne reception & oysters on ice',
      '6-hour top-shelf spirits & cellar sommelier pairing',
      'Dedicated white-glove captain per two tables',
    ],
  },
];

const SEED_ADDONS: EventAddon[] = [
  {
    id: 1,
    category: 'av_lighting',
    name: 'Architectural Uplight & Pin-Spot Rig',
    pricing_type: 'flat',
    price: 2400,
    description:
      'Warm 2700K-4000K DMX architectural wash lighting, table pin-spots, and dedicated lighting technician for day-to-night cueing.',
  },
  {
    id: 2,
    category: 'av_lighting',
    name: 'Keynote Line-Array Audio & Dual 4K Projection',
    pricing_type: 'flat',
    price: 3200,
    description:
      'Concert-grade speech clarity PA, 4 wireless lapel/handheld mics, dual 14ft tensioned screens, and live AV director.',
  },
  {
    id: 3,
    category: 'decor_floral',
    name: 'Botanical Centerpiece & Taper Candle Suite',
    pricing_type: 'per_guest',
    price: 28,
    description:
      'Seasonal sculptural floral arrangements in hand-thrown stoneware vessels paired with beeswax tapers per seated guest.',
  },
  {
    id: 4,
    category: 'decor_floral',
    name: 'Custom Limestone Stage Plinth & Floral Arch',
    pricing_type: 'flat',
    price: 2900,
    description:
      'Modular 24x12 ft architectural presentation dais wrapped in matte linen fascia with asymmetrical seasonal botanical framing.',
  },
  {
    id: 5,
    category: 'hospitality_stay',
    name: 'Valet Arrival & White-Glove Coat Concierge',
    pricing_type: 'per_guest',
    price: 18,
    description:
      'Uniformed valet attendants at the main porte-cochere with dedicated arrival greeting and climate-controlled coat check.',
  },
  {
    id: 6,
    category: 'hospitality_stay',
    name: 'Executive Penthouse & Bridal Preparation Suite',
    pricing_type: 'flat',
    price: 1850,
    description:
      'Full-day and overnight access to two adjoining panoramic resort suites with private espresso bar and dressing lounge.',
  },
];

function classifyComfort(guestCount: number, maxCapacity: number): ComfortRating {
  if (guestCount > maxCapacity) return 'Exceeds Limit';
  const utilization = maxCapacity > 0 ? guestCount / maxCapacity : 1;
  if (utilization < 0.6) return 'Spacious';
  if (utilization <= 0.85) return 'Optimal';
  return 'Near Capacity';
}

function buildLayoutGeometry(
  layoutType: LayoutType,
  guestCount: number,
  maxCapacity: number
): {
  unit_label: string;
  unit_count: number;
  seats_per_unit: number;
  focal_zone: FloorZone;
  service_zones: FloorZone[];
  elements: FloorElement[];
} {
  const effectiveGuests = Math.min(guestCount, maxCapacity);

  if (layoutType === 'banquet') {
    const seatsPerUnit = 10;
    const unitCount = Math.max(1, Math.ceil(effectiveGuests / seatsPerUnit));
    const cols = Math.min(6, Math.max(2, Math.ceil(Math.sqrt(unitCount * 1.45))));
    const rows = Math.max(1, Math.ceil(unitCount / cols));
    const startX = 185;
    const endX = 835;
    const startY = 140;
    const endY = 485;
    const stepX = cols > 1 ? (endX - startX) / (cols - 1) : 0;
    const stepY = rows > 1 ? (endY - startY) / (rows - 1) : 0;

    const elements: FloorElement[] = [];
    let remaining = effectiveGuests;
    for (let idx = 0; idx < unitCount; idx++) {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const stagger = cols > 2 && r % 2 === 1 && c < cols - 1 ? stepX * 0.14 : 0;
      const x = Math.round((cols > 1 ? startX + c * stepX + stagger : 500) * 10) / 10;
      const y = Math.round((rows > 1 ? startY + r * stepY : 300) * 10) / 10;
      const seats = Math.min(seatsPerUnit, remaining);
      remaining = Math.max(0, remaining - seats);
      elements.push({
        id: `table-${idx + 1}`,
        kind: 'round_table',
        x,
        y,
        radius: 27,
        seats,
        label: `T${idx + 1}`,
      });
    }

    return {
      unit_label: 'Banquet Rounds (10-seat)',
      unit_count: unitCount,
      seats_per_unit: seatsPerUnit,
      focal_zone: { kind: 'stage', x: 42, y: 190, width: 76, height: 220, label: 'Head Dais' },
      service_zones: [
        { kind: 'bar', x: 896, y: 85, width: 58, height: 175, label: 'Champagne Bar' },
        { kind: 'lounge', x: 896, y: 340, width: 58, height: 175, label: 'Service Credenza' },
      ],
      elements,
    };
  }

  if (layoutType === 'theater') {
    const seatsPerUnit = 16;
    const unitCount = Math.max(1, Math.ceil(effectiveGuests / seatsPerUnit));
    const startY = 120;
    const endY = 505;
    const stepY = unitCount > 1 ? (endY - startY) / (unitCount - 1) : 0;

    const elements: FloorElement[] = [];
    let remaining = effectiveGuests;
    for (let r = 0; r < unitCount; r++) {
      const y = Math.round((unitCount > 1 ? startY + r * stepY : 300) * 10) / 10;
      const rowSeats = Math.min(seatsPerUnit, remaining);
      remaining = Math.max(0, remaining - rowSeats);
      const leftSeats = Math.ceil(rowSeats / 2);
      const rightSeats = rowSeats - leftSeats;

      if (leftSeats > 0) {
        elements.push({
          id: `row-${r + 1}-L`,
          kind: 'theater_row',
          x: 215,
          y,
          width: 235,
          seats: leftSeats,
          label: `R${r + 1}A`,
        });
      }
      if (rightSeats > 0) {
        elements.push({
          id: `row-${r + 1}-R`,
          kind: 'theater_row',
          x: 550,
          y,
          width: 235,
          seats: rightSeats,
          label: `R${r + 1}B`,
        });
      }
    }

    return {
      unit_label: 'Theater Rows (Center Aisle)',
      unit_count: unitCount,
      seats_per_unit: seatsPerUnit,
      focal_zone: { kind: 'stage', x: 270, y: 32, width: 460, height: 54, label: 'Keynote Stage' },
      service_zones: [{ kind: 'av_desk', x: 415, y: 540, width: 170, height: 34, label: 'AV Control Desk' }],
      elements,
    };
  }

  if (layoutType === 'cocktail') {
    const seatsPerUnit = 12;
    const unitCount = Math.max(2, Math.ceil(effectiveGuests / seatsPerUnit));
    const cols = Math.min(6, Math.max(2, Math.ceil(Math.sqrt(unitCount * 1.5))));
    const rows = Math.max(1, Math.ceil(unitCount / cols));
    const startX = 185;
    const endX = 825;
    const startY = 135;
    const endY = 485;
    const stepX = cols > 1 ? (endX - startX) / (cols - 1) : 0;
    const stepY = rows > 1 ? (endY - startY) / (rows - 1) : 0;

    const elements: FloorElement[] = [];
    let remaining = effectiveGuests;
    for (let idx = 0; idx < unitCount; idx++) {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = Math.round((cols > 1 ? startX + c * stepX + (r % 2 === 1 ? 16 : -8) : 500) * 10) / 10;
      const y = Math.round((rows > 1 ? startY + r * stepY : 300) * 10) / 10;
      const seats = Math.min(seatsPerUnit, remaining);
      remaining = Math.max(0, remaining - seats);
      const kind = idx % 3 === 0 ? 'lounge_sofa' : 'cocktail_hightop';
      elements.push({
        id: `cluster-${idx + 1}`,
        kind,
        x,
        y,
        radius: kind === 'cocktail_hightop' ? 20 : 25,
        seats,
        label: `C${idx + 1}`,
      });
    }

    return {
      unit_label: 'Cocktail Clusters & Lounges',
      unit_count: unitCount,
      seats_per_unit: seatsPerUnit,
      focal_zone: { kind: 'stage', x: 46, y: 205, width: 70, height: 190, label: 'Acoustic Trio / DJ' },
      service_zones: [
        { kind: 'bar', x: 890, y: 105, width: 62, height: 175, label: 'Main Bar' },
        { kind: 'bar', x: 890, y: 325, width: 62, height: 170, label: 'Tasting Bar' },
      ],
      elements,
    };
  }

  // exhibition
  const seatsPerUnit = 10;
  const unitCount = Math.max(2, Math.ceil(effectiveGuests / seatsPerUnit));
  const cols = Math.min(5, Math.max(2, Math.ceil(Math.sqrt(unitCount * 1.4))));
  const rows = Math.max(1, Math.ceil(unitCount / cols));
  const startX = 185;
  const endX = 830;
  const startY = 145;
  const endY = 470;
  const stepX = cols > 1 ? (endX - startX) / (cols - 1) : 0;
  const stepY = rows > 1 ? (endY - startY) / (rows - 1) : 0;

  const elements: FloorElement[] = [];
  let remaining = effectiveGuests;
  for (let idx = 0; idx < unitCount; idx++) {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x = Math.round((cols > 1 ? startX + c * stepX : 500) * 10) / 10;
    const y = Math.round((rows > 1 ? startY + r * stepY : 300) * 10) / 10;
    const seats = Math.min(seatsPerUnit, remaining);
    remaining = Math.max(0, remaining - seats);
    elements.push({
      id: `booth-${idx + 1}`,
      kind: 'exhibition_booth',
      x,
      y,
      width: 86,
      height: 62,
      seats,
      label: `B${idx + 1}`,
    });
  }

  return {
    unit_label: 'Exhibition Pavilions (10x10 ft)',
    unit_count: unitCount,
    seats_per_unit: seatsPerUnit,
    focal_zone: { kind: 'stage', x: 320, y: 32, width: 360, height: 48, label: 'Registration & Gallery Entry' },
    service_zones: [{ kind: 'lounge', x: 42, y: 210, width: 64, height: 180, label: 'Espresso Lounge' }],
    elements,
  };
}

function buildLayoutPreview(venue: Venue, layoutType: LayoutType, guestCount: number): LayoutPreviewResponse {
  const maxMap: Record<LayoutType, number> = {
    banquet: venue.max_banquet,
    theater: venue.max_theater,
    cocktail: venue.max_cocktail,
    exhibition: venue.max_exhibition,
  };
  const maxCapacity = maxMap[layoutType];
  const utilizationPct = Math.round((guestCount / maxCapacity) * 1000) / 10;
  const sqftPerGuest = Math.round((venue.area_sqft / guestCount) * 10) / 10;
  const comfortRating = classifyComfort(guestCount, maxCapacity);
  const geometry = buildLayoutGeometry(layoutType, guestCount, maxCapacity);

  return {
    venue_id: venue.id,
    venue_name: venue.name,
    setting_type: venue.setting_type,
    layout_type: layoutType,
    guest_count: guestCount,
    max_capacity: maxCapacity,
    within_capacity: guestCount <= maxCapacity,
    utilization_pct: utilizationPct,
    sqft_per_guest: sqftPerGuest,
    comfort_rating: comfortRating,
    canvas: { width: HALL_WIDTH, height: HALL_HEIGHT },
    ...geometry,
  };
}

function computeQuote(
  venue: Venue,
  cateringPackage: CateringPackage,
  selectedAddons: EventAddon[],
  guestCount: number,
  season: SeasonType,
  taxRatePct: number
): QuoteResponse {
  const multiplier = SEASONAL_MULTIPLIERS[season];
  const baseRental = Math.round(venue.base_rental_fee * 100) / 100;
  const adjustedRental = Math.round(baseRental * multiplier * 100) / 100;
  const seasonalSurcharge = Math.round((adjustedRental - baseRental) * 100) / 100;
  const cateringTotal = Math.round(cateringPackage.price_per_guest * guestCount * 100) / 100;

  let addonsTotal = 0;
  const addonsBreakdown: AddonLineItem[] = selectedAddons.map((addon) => {
    const lineTotal =
      addon.pricing_type === 'per_guest'
        ? Math.round(addon.price * guestCount * 100) / 100
        : Math.round(addon.price * 100) / 100;
    addonsTotal = Math.round((addonsTotal + lineTotal) * 100) / 100;
    return {
      id: addon.id,
      name: addon.name,
      category: addon.category,
      pricing_type: addon.pricing_type,
      unit_price: addon.price,
      line_total: lineTotal,
    };
  });

  const subtotal = Math.round((adjustedRental + cateringTotal + addonsTotal) * 100) / 100;
  const taxAmount = Math.round(subtotal * (taxRatePct / 100) * 100) / 100;
  const totalCost = Math.round((subtotal + taxAmount) * 100) / 100;
  const perGuestCost = Math.round((totalCost / guestCount) * 100) / 100;

  return {
    venue: { id: venue.id, name: venue.name, setting_type: venue.setting_type },
    catering_package: {
      id: cateringPackage.id,
      name: cateringPackage.name,
      tier: cateringPackage.tier,
      price_per_guest: cateringPackage.price_per_guest,
    },
    guest_count: guestCount,
    season,
    seasonal_multiplier: multiplier,
    tax_rate_pct: Math.round(taxRatePct * 100) / 100,
    breakdown: {
      venue_rental_base: baseRental,
      seasonal_surcharge: seasonalSurcharge,
      venue_rental_adjusted: adjustedRental,
      catering_total: cateringTotal,
      addons_total: addonsTotal,
      subtotal,
      tax_amount: taxAmount,
      total_cost: totalCost,
      per_guest_cost: perGuestCost,
    },
    addons_breakdown: addonsBreakdown,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      service: 'luminavenues-api',
      status: 'ok',
      database: { connected: true, detail: 'in-process-seeded-catalog' },
    });
  });

  app.get('/api/venues', (_req, res) => {
    res.json({ venues: SEED_VENUES });
  });

  app.get('/api/catalog', (_req, res) => {
    const addonsByCategory: Record<AddonCategory, EventAddon[]> = {
      av_lighting: SEED_ADDONS.filter((a) => a.category === 'av_lighting'),
      decor_floral: SEED_ADDONS.filter((a) => a.category === 'decor_floral'),
      hospitality_stay: SEED_ADDONS.filter((a) => a.category === 'hospitality_stay'),
    };
    res.json({
      catering_packages: SEED_PACKAGES,
      addons: SEED_ADDONS,
      addons_by_category: addonsByCategory,
    });
  });

  app.post('/api/venues/:venueId/layout-preview', (req, res) => {
    const venueId = Number(req.params.venueId);
    const venue = SEED_VENUES.find((v) => v.id === venueId);
    if (!venue) {
      res.status(404).json({ error: `Venue ${req.params.venueId} not found.` });
      return;
    }
    const { layout_type = 'banquet', guest_count } = req.body ?? {};
    if (!VALID_LAYOUTS.includes(layout_type)) {
      res.status(400).json({ error: `Unsupported layout_type '${layout_type}'.` });
      return;
    }
    if (typeof guest_count !== 'number' || !Number.isInteger(guest_count) || guest_count < 1) {
      res.status(400).json({ error: 'guest_count must be a positive integer.' });
      return;
    }
    res.json(buildLayoutPreview(venue, layout_type, guest_count));
  });

  app.post('/api/quote/calculate', (req, res) => {
    const {
      venue_id,
      guest_count,
      catering_package_id,
      addon_ids = [],
      season = 'standard',
      tax_rate_pct = 8.5,
    } = req.body ?? {};

    const venue = SEED_VENUES.find((v) => v.id === venue_id);
    if (!venue) {
      res.status(404).json({ error: `Venue ${venue_id} not found.` });
      return;
    }
    const cateringPkg = SEED_PACKAGES.find((p) => p.id === catering_package_id);
    if (!cateringPkg) {
      res.status(404).json({ error: `Catering package ${catering_package_id} not found.` });
      return;
    }
    if (typeof guest_count !== 'number' || !Number.isInteger(guest_count) || guest_count < 1) {
      res.status(400).json({ error: 'guest_count must be a positive integer.' });
      return;
    }
    if (!Array.isArray(addon_ids) || !addon_ids.every((id) => typeof id === 'number')) {
      res.status(400).json({ error: 'addon_ids must be an array of integers.' });
      return;
    }
    const selectedAddons: EventAddon[] = [];
    for (const id of addon_ids) {
      const found = SEED_ADDONS.find((a) => a.id === id);
      if (!found) {
        res.status(404).json({ error: `Add-on ${id} not found.` });
        return;
      }
      selectedAddons.push(found);
    }
    if (season !== 'standard' && season !== 'peak_weekend') {
      res.status(400).json({ error: "season must be 'standard' or 'peak_weekend'." });
      return;
    }
    const parsedTax = Number(tax_rate_pct);
    if (Number.isNaN(parsedTax) || parsedTax < 0 || parsedTax > 30) {
      res.status(400).json({ error: 'tax_rate_pct must be between 0 and 30.' });
      return;
    }

    res.json(computeQuote(venue, cateringPkg, selectedAddons, guest_count, season, parsedTax));
  });

  const distDir = path.resolve(process.cwd(), 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProd) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LuminaVenues server listening on http://localhost:${PORT}`);
  });
}

startServer();
