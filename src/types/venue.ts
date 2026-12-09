export type SettingType = 'grand_ballroom' | 'rooftop_terrace' | 'garden_pavilion';
export type LayoutType = 'banquet' | 'theater' | 'cocktail' | 'exhibition';
export type ComfortRating = 'Spacious' | 'Optimal' | 'Near Capacity' | 'Exceeds Limit';
export type AmbianceMode = 'daylight' | 'golden_hour' | 'evening_gala';
export type CateringTier = 'essential' | 'signature' | 'royal';
export type AddonCategory = 'av_lighting' | 'decor_floral' | 'hospitality_stay';
export type PricingType = 'flat' | 'per_guest';
export type SeasonType = 'standard' | 'peak_weekend';

export interface Venue {
  id: number;
  slug: string;
  name: string;
  setting_type: SettingType;
  area_sqft: number;
  base_rental_fee: number;
  max_banquet: number;
  max_theater: number;
  max_cocktail: number;
  max_exhibition: number;
  description: string;
  amenities: string[];
  image_url: string;
  dimensions_label: string;
  ceiling_or_sky: string;
}

export interface CateringPackage {
  id: number;
  name: string;
  tier: CateringTier;
  price_per_guest: number;
  courses_count: number;
  description: string;
  highlights: string[];
}

export interface EventAddon {
  id: number;
  category: AddonCategory;
  name: string;
  pricing_type: PricingType;
  price: number;
  description: string;
}

export interface CatalogResponse {
  catering_packages: CateringPackage[];
  addons: EventAddon[];
  addons_by_category: Record<AddonCategory, EventAddon[]>;
}

export interface FloorElement {
  id: string;
  kind: 'round_table' | 'theater_row' | 'cocktail_hightop' | 'lounge_sofa' | 'exhibition_booth';
  x: number;
  y: number;
  radius?: number;
  width?: number;
  height?: number;
  seats: number;
  label: string;
}

export interface FloorZone {
  kind: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

export interface LayoutPreviewResponse {
  venue_id: number;
  venue_name: string;
  setting_type: SettingType;
  layout_type: LayoutType;
  guest_count: number;
  max_capacity: number;
  within_capacity: boolean;
  utilization_pct: number;
  sqft_per_guest: number;
  comfort_rating: ComfortRating;
  canvas: { width: number; height: number };
  unit_label: string;
  unit_count: number;
  seats_per_unit: number;
  focal_zone: FloorZone;
  service_zones: FloorZone[];
  elements: FloorElement[];
}

export interface AddonLineItem {
  id: number;
  name: string;
  category: AddonCategory;
  pricing_type: PricingType;
  unit_price: number;
  line_total: number;
}

export interface QuoteResponse {
  venue: {
    id: number;
    name: string;
    setting_type: SettingType;
  };
  catering_package: {
    id: number;
    name: string;
    tier: CateringTier;
    price_per_guest: number;
  };
  guest_count: number;
  season: SeasonType;
  seasonal_multiplier: number;
  tax_rate_pct: number;
  breakdown: {
    venue_rental_base: number;
    seasonal_surcharge: number;
    venue_rental_adjusted: number;
    catering_total: number;
    addons_total: number;
    subtotal: number;
    tax_amount: number;
    total_cost: number;
    per_guest_cost: number;
  };
  addons_breakdown: AddonLineItem[];
}
