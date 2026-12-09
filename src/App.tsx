import { useEffect, useState } from 'react';
import {
  calculateEventQuote,
  fetchCatalog,
  fetchVenues,
  previewVenueLayout,
} from './api/client';
import { DynamicSeatingCanvas } from './components/DynamicSeatingCanvas';
import { EventBudgetCalculator } from './components/EventBudgetCalculator';
import { VenueSelector } from './components/VenueSelector';
import { VenueTourHero } from './components/VenueTourHero';
import type {
  AddonCategory,
  AmbianceMode,
  CateringPackage,
  EventAddon,
  LayoutPreviewResponse,
  LayoutType,
  QuoteResponse,
  SeasonType,
  Venue,
} from './types/venue';

export default function App() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [cateringPackages, setCateringPackages] = useState<CateringPackage[]>([]);
  const [addonsByCategory, setAddonsByCategory] = useState<Record<AddonCategory, EventAddon[]>>({
    av_lighting: [],
    decor_floral: [],
    hospitality_stay: [],
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [initialError, setInitialError] = useState<string | null>(null);

  const [selectedVenueId, setSelectedVenueId] = useState<number>(1);
  const [layoutType, setLayoutType] = useState<LayoutType>('banquet');
  const [guestCount, setGuestCount] = useState<number>(180);
  const [ambiance, setAmbiance] = useState<AmbianceMode>('daylight');

  const [selectedPackageId, setSelectedPackageId] = useState<number>(2);
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([1, 3]);
  const [season, setSeason] = useState<SeasonType>('standard');
  const [taxRatePct, setTaxRatePct] = useState<number>(8.5);

  const [layoutPreview, setLayoutPreview] = useState<LayoutPreviewResponse | null>(null);
  const [layoutLoading, setLayoutLoading] = useState(false);
  const [layoutError, setLayoutError] = useState<string | null>(null);

  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadInitialData() {
      try {
        const [venuesRes, catalogRes] = await Promise.all([fetchVenues(), fetchCatalog()]);
        if (cancelled) return;
        setVenues(venuesRes.venues);
        setCateringPackages(catalogRes.catering_packages);
        setAddonsByCategory(catalogRes.addons_by_category);

        if (venuesRes.venues.length > 0) {
          setSelectedVenueId(venuesRes.venues[0].id);
        }
        if (catalogRes.catering_packages.length > 1) {
          setSelectedPackageId(catalogRes.catering_packages[1].id);
        } else if (catalogRes.catering_packages.length > 0) {
          setSelectedPackageId(catalogRes.catering_packages[0].id);
        }
      } catch (err) {
        if (!cancelled) {
          setInitialError(err instanceof Error ? err.message : 'Unable to load venue catalog.');
        }
      } finally {
        if (!cancelled) setInitialLoading(false);
      }
    }
    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (venues.length === 0) return;
    let cancelled = false;
    setLayoutLoading(true);
    setLayoutError(null);

    previewVenueLayout(selectedVenueId, layoutType, guestCount)
      .then((data) => {
        if (!cancelled) setLayoutPreview(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setLayoutError(err instanceof Error ? err.message : 'Failed to calculate floor plan.');
        }
      })
      .finally(() => {
        if (!cancelled) setLayoutLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [venues.length, selectedVenueId, layoutType, guestCount]);

  useEffect(() => {
    if (venues.length === 0 || cateringPackages.length === 0) return;
    let cancelled = false;
    setQuoteLoading(true);
    setQuoteError(null);

    calculateEventQuote({
      venue_id: selectedVenueId,
      guest_count: guestCount,
      catering_package_id: selectedPackageId,
      addon_ids: selectedAddonIds,
      season,
      tax_rate_pct: taxRatePct,
    })
      .then((data) => {
        if (!cancelled) setQuote(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setQuoteError(err instanceof Error ? err.message : 'Failed to calculate event budget.');
        }
      })
      .finally(() => {
        if (!cancelled) setQuoteLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    venues.length,
    cateringPackages.length,
    selectedVenueId,
    guestCount,
    selectedPackageId,
    selectedAddonIds,
    season,
    taxRatePct,
  ]);

  const activeVenue = venues.find((v) => v.id === selectedVenueId) ?? venues[0];

  const handleToggleAddon = (addonId: number) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F5EE] text-[#0B0C0F]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-[#DCD7CA] bg-[#F7F5EE]/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#spaces"
            className="font-serif text-2xl font-semibold tracking-tight text-[#0B0C0F] whitespace-nowrap shrink-0"
          >
            LuminaVenues
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#35373E]">
            <a href="#spaces" className="hover:text-[#0B0C0F] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Spaces
            </a>
            <a href="#floor-plan" className="hover:text-[#0B0C0F] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Floor Plan
            </a>
            <a href="#ambiance" className="hover:text-[#0B0C0F] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Ambiance
            </a>
            <a href="#budget" className="hover:text-[#0B0C0F] hover:underline underline-offset-4 whitespace-nowrap shrink-0">
              Budget
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('budget')}
              className="px-4 py-2 text-xs font-semibold text-[#0B0C0F] bg-[#C8FF3D] border border-[#0B0C0F] rounded-lg hover:bg-[#0B0C0F] hover:text-[#C8FF3D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0C0F]"
            >
              Calculate Quote
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {initialLoading ? (
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-24 text-center">
            <p className="font-serif text-2xl text-[#0B0C0F]">Loading architectural spaces...</p>
          </div>
        ) : initialError || !activeVenue ? (
          <div className="max-w-2xl mx-auto px-6 py-24 text-center">
            <p className="font-serif text-2xl text-[#991B1B] mb-2">Catalog Unavailable</p>
            <p className="text-sm text-[#35373E]">{initialError || 'No venues found.'}</p>
          </div>
        ) : (
          <>
            <VenueTourHero
              venue={activeVenue}
              ambiance={ambiance}
              onExploreFloorPlan={() => scrollToSection('floor-plan')}
            />

            <VenueSelector
              venues={venues}
              selectedVenueId={selectedVenueId}
              onSelectVenue={(id) => setSelectedVenueId(id)}
            />

            <DynamicSeatingCanvas
              venue={activeVenue}
              layoutType={layoutType}
              guestCount={guestCount}
              ambiance={ambiance}
              preview={layoutPreview}
              loading={layoutLoading}
              error={layoutError}
              onLayoutChange={setLayoutType}
              onGuestCountChange={setGuestCount}
              onAmbianceChange={setAmbiance}
            />

            <EventBudgetCalculator
              venue={activeVenue}
              guestCount={guestCount}
              cateringPackages={cateringPackages}
              addonsByCategory={addonsByCategory}
              selectedPackageId={selectedPackageId}
              selectedAddonIds={selectedAddonIds}
              season={season}
              taxRatePct={taxRatePct}
              quote={quote}
              loading={quoteLoading}
              error={quoteError}
              onGuestCountChange={setGuestCount}
              onSelectPackage={setSelectedPackageId}
              onToggleAddon={handleToggleAddon}
              onSeasonChange={setSeason}
              onTaxRateChange={setTaxRatePct}
            />
          </>
        )}
      </main>

      <footer className="border-t border-[#0B0C0F] bg-[#0B0C0F] text-[#F7F5EE] py-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A1A5AE]">
          <span className="font-serif text-base font-semibold text-[#C8FF3D]">LuminaVenues</span>
          <span>Architectural Event Spaces, Seating Studio & Live Culinary Budgeting</span>
        </div>
      </footer>
    </div>
  );
}
