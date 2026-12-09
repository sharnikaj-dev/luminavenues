import type {
  CatalogResponse,
  LayoutPreviewResponse,
  LayoutType,
  QuoteResponse,
  SeasonType,
  Venue,
} from '../types/venue';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return body as T;
}

export function fetchVenues(): Promise<{ venues: Venue[] }> {
  return requestJson<{ venues: Venue[] }>('/api/venues');
}

export function fetchCatalog(): Promise<CatalogResponse> {
  return requestJson<CatalogResponse>('/api/catalog');
}

export function previewVenueLayout(
  venueId: number,
  layoutType: LayoutType,
  guestCount: number
): Promise<LayoutPreviewResponse> {
  return requestJson<LayoutPreviewResponse>(`/api/venues/${venueId}/layout-preview`, {
    method: 'POST',
    body: JSON.stringify({ layout_type: layoutType, guest_count: guestCount }),
  });
}

export function calculateEventQuote(payload: {
  venue_id: number;
  guest_count: number;
  catering_package_id: number;
  addon_ids: number[];
  season: SeasonType;
  tax_rate_pct: number;
}): Promise<QuoteResponse> {
  return requestJson<QuoteResponse>('/api/quote/calculate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
