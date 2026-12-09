import { Check, Minus, Plus } from 'lucide-react';
import type {
  AddonCategory,
  CateringPackage,
  EventAddon,
  QuoteResponse,
  SeasonType,
  Venue,
} from '../types/venue';

interface EventBudgetCalculatorProps {
  venue: Venue;
  guestCount: number;
  cateringPackages: CateringPackage[];
  addonsByCategory: Record<AddonCategory, EventAddon[]>;
  selectedPackageId: number;
  selectedAddonIds: number[];
  season: SeasonType;
  taxRatePct: number;
  quote: QuoteResponse | null;
  loading: boolean;
  error: string | null;
  onGuestCountChange: (count: number) => void;
  onSelectPackage: (id: number) => void;
  onToggleAddon: (id: number) => void;
  onSeasonChange: (season: SeasonType) => void;
  onTaxRateChange: (rate: number) => void;
}

const CATEGORY_LABELS: Record<AddonCategory, string> = {
  av_lighting: 'AV & Architectural Lighting',
  decor_floral: 'Decor, Staging & Floral',
  hospitality_stay: 'Hospitality & Resort Stay',
};

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCurrencyExact(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function EventBudgetCalculator({
  venue,
  guestCount,
  cateringPackages,
  addonsByCategory,
  selectedPackageId,
  selectedAddonIds,
  season,
  taxRatePct,
  quote,
  loading,
  error,
  onGuestCountChange,
  onSelectPackage,
  onToggleAddon,
  onSeasonChange,
  onTaxRateChange,
}: EventBudgetCalculatorProps) {
  const breakdown = quote?.breakdown;
  const total = breakdown?.total_cost ?? 0;

  const venueShare = total > 0 && breakdown ? (breakdown.venue_rental_adjusted / total) * 100 : 0;
  const cateringShare = total > 0 && breakdown ? (breakdown.catering_total / total) * 100 : 0;
  const addonsShare = total > 0 && breakdown ? (breakdown.addons_total / total) * 100 : 0;
  const taxShare = total > 0 && breakdown ? (breakdown.tax_amount / total) * 100 : 0;

  return (
    <section id="budget" className="py-14">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#52545B] mb-2">
              03. Live Catering & Production Ledger
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0B0C0F]">
              Event Budget Calculator
            </h2>
          </div>
          <p className="text-sm text-[#52545B] max-w-md">
            Configure culinary tiers, seasonal dates, and production enhancements for{' '}
            <span className="text-[#0B0C0F] font-medium">{venue.name}</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Configuration Column */}
          <div className="lg:col-span-7 space-y-10">
            {/* Step A: Guest Count & Seasonal Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 border-b border-[#DCD7CA]">
              <div>
                <p className="text-xs font-medium text-[#0B0C0F] mb-3">Confirmed Guest Attendance</p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease guest count by 10"
                    onClick={() => onGuestCountChange(Math.max(20, guestCount - 10))}
                    className="w-10 h-10 rounded-lg border border-[#D4CFC2] bg-white flex items-center justify-center text-[#0B0C0F] hover:border-[#0B0C0F] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <div className="flex-1 text-center py-2 px-4 rounded-lg bg-white border border-[#DCD7CA]">
                    <span className="font-mono text-lg font-medium text-[#0B0C0F] tabular-nums">
                      {guestCount}
                    </span>
                    <span className="text-xs text-[#52545B] ml-1.5">guests</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Increase guest count by 10"
                    onClick={() => onGuestCountChange(Math.min(520, guestCount + 10))}
                    className="w-10 h-10 rounded-lg border border-[#D4CFC2] bg-white flex items-center justify-center text-[#0B0C0F] hover:border-[#0B0C0F] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#0B0C0F] mb-3">Seasonal Date Schedule</p>
                <div className="grid grid-cols-2 gap-2 p-1 bg-[#EFECE3] rounded-lg border border-[#DCD7CA]">
                  <button
                    type="button"
                    onClick={() => onSeasonChange('standard')}
                    aria-pressed={season === 'standard'}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      season === 'standard'
                        ? 'bg-[#0B0C0F] text-[#C8FF3D]'
                        : 'text-[#35373E] hover:text-[#0B0C0F]'
                    }`}
                  >
                    Standard (1.0x)
                  </button>
                  <button
                    type="button"
                    onClick={() => onSeasonChange('peak_weekend')}
                    aria-pressed={season === 'peak_weekend'}
                    className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      season === 'peak_weekend'
                        ? 'bg-[#0B0C0F] text-[#C8FF3D]'
                        : 'text-[#35373E] hover:text-[#0B0C0F]'
                    }`}
                  >
                    Peak Weekend (+22%)
                  </button>
                </div>
              </div>
            </div>

            {/* Step B: Catering Tier Selection */}
            <div className="pb-8 border-b border-[#DCD7CA]">
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-serif text-2xl font-semibold text-[#0B0C0F]">Catering Tier</h3>
                <span className="text-xs text-[#52545B]">Includes tableware, linen & service staff</span>
              </div>

              <div className="space-y-3">
                {cateringPackages.map((pkg) => {
                  const active = pkg.id === selectedPackageId;
                  return (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => onSelectPackage(pkg.id)}
                      aria-pressed={active}
                      className={`w-full text-left p-5 rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0C0F] ${
                        active
                          ? 'bg-[#0B0C0F] text-[#F7F5EE] border-[#C8FF3D] shadow-sm'
                          : 'bg-[#EFECE3] text-[#0B0C0F] border-[#DCD7CA] hover:bg-white hover:border-[#0B0C0F]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div className="flex items-baseline gap-3">
                          <span className={`font-serif text-xl font-semibold ${active ? 'text-[#F7F5EE]' : 'text-[#0B0C0F]'}`}>
                            {pkg.name}
                          </span>
                          <span className={`text-xs ${active ? 'text-[#A1A5AE]' : 'text-[#52545B]'}`}>
                            {pkg.courses_count} courses
                          </span>
                        </div>
                        <span
                          className={`font-mono text-base font-semibold tabular-nums ${
                            active ? 'text-[#C8FF3D]' : 'text-[#0B0C0F]'
                          }`}
                        >
                          {formatCurrency(pkg.price_per_guest)} / guest
                        </span>
                      </div>

                      <p className={`text-sm mb-3 leading-relaxed ${active ? 'text-[#D4D6DC]' : 'text-[#35373E]'}`}>
                        {pkg.description}
                      </p>
                      <p className={`text-xs ${active ? 'text-[#A1A5AE]' : 'text-[#52545B]'}`}>
                        {pkg.highlights.join(' · ')}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step C: Grouped Production & Hospitality Add-ons */}
            <div>
              <div className="flex items-baseline justify-between mb-4">
                <h3 className="font-serif text-2xl font-semibold text-[#0B0C0F]">
                  Production & Hospitality Add-ons
                </h3>
                <span className="text-xs font-mono text-[#52545B] tabular-nums">
                  {selectedAddonIds.length} selected
                </span>
              </div>

              <div className="space-y-6">
                {(Object.keys(addonsByCategory) as AddonCategory[]).map((category) => {
                  const items = addonsByCategory[category] ?? [];
                  if (items.length === 0) return null;
                  return (
                    <div key={category}>
                      <h4 className="text-xs uppercase tracking-[0.14em] text-[#52545B] mb-2.5">
                        {CATEGORY_LABELS[category]}
                      </h4>
                      <div className="divide-y divide-[#DCD7CA] border border-[#DCD7CA] rounded-xl bg-white overflow-hidden">
                        {items.map((addon) => {
                          const checked = selectedAddonIds.includes(addon.id);
                          return (
                            <button
                              key={addon.id}
                              type="button"
                              onClick={() => onToggleAddon(addon.id)}
                              aria-pressed={checked}
                              className={`w-full text-left px-4 py-3.5 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                                checked ? 'bg-[#F0F7DA]' : 'hover:bg-[#F7F5EE]'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <span
                                  className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                    checked
                                      ? 'bg-[#C8FF3D] border-[#0B0C0F] text-[#0B0C0F]'
                                      : 'border-[#8D9099] bg-white'
                                  }`}
                                >
                                  {checked && <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />}
                                </span>
                                <div>
                                  <p className="text-sm font-medium text-[#0B0C0F]">{addon.name}</p>
                                  <p className="text-xs text-[#52545B] mt-0.5 leading-relaxed">
                                    {addon.description}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <p className="font-mono text-sm font-medium text-[#0B0C0F] tabular-nums">
                                  {formatCurrency(addon.price)}
                                </p>
                                <p className="text-[11px] text-[#52545B]">
                                  {addon.pricing_type === 'per_guest' ? 'per guest' : 'flat fee'}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Budget Summary Panel (Midnight Black Architectural Ledger) */}
          <aside className="lg:col-span-5 lg:sticky lg:top-8">
            <div className="rounded-xl bg-[#0B0C0F] text-[#F7F5EE] border border-[#262930] p-6 sm:p-8 shadow-md">
              <div className="flex items-baseline justify-between gap-4 pb-5 border-b border-[#262930]">
                <div>
                  <p className="text-xs text-[#A1A5AE]">Estimated Total Investment</p>
                  <p className="font-mono text-3xl sm:text-4xl font-semibold text-[#F7F5EE] tabular-nums mt-1">
                    {breakdown ? formatCurrency(breakdown.total_cost) : '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#A1A5AE]">All-In Per Guest</p>
                  <p className="font-mono text-xl font-semibold text-[#C8FF3D] tabular-nums mt-1">
                    {breakdown ? formatCurrencyExact(breakdown.per_guest_cost) : '—'}
                  </p>
                </div>
              </div>

              {error && (
                <p className="mt-4 text-xs text-[#FCA5A5] bg-[#3B1214] border border-[#7F1D1D] rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              {/* Animated Cost Breakdown Bar */}
              <div className="py-5 border-b border-[#262930]">
                <div className="flex items-center justify-between text-xs text-[#A1A5AE] mb-2">
                  <span>Budget Allocation</span>
                  <span className="font-mono tabular-nums">
                    {loading ? 'Updating...' : `${guestCount} guests`}
                  </span>
                </div>
                <div className="h-3 w-full rounded-full overflow-hidden bg-[#1D2026] flex">
                  <div
                    className="h-full bg-[#F7F5EE] transition-all duration-300"
                    style={{ width: `${venueShare}%` }}
                    title="Venue Rental"
                  />
                  <div
                    className="h-full bg-[#C8FF3D] transition-all duration-300"
                    style={{ width: `${cateringShare}%` }}
                    title="Catering"
                  />
                  <div
                    className="h-full bg-[#7A818E] transition-all duration-300"
                    style={{ width: `${addonsShare}%` }}
                    title="Add-ons"
                  />
                  <div
                    className="h-full bg-[#3A3F4B] transition-all duration-300"
                    style={{ width: `${taxShare}%` }}
                    title="Taxes"
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-[11px] text-[#D4D6DC]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-sm bg-[#F7F5EE]" aria-hidden="true" />
                    Venue
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-sm bg-[#C8FF3D]" aria-hidden="true" />
                    Catering
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-sm bg-[#7A818E]" aria-hidden="true" />
                    Add-ons
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-sm bg-[#3A3F4B]" aria-hidden="true" />
                    Tax
                  </span>
                </div>
              </div>

              {/* Itemized Financial Ledger */}
              <dl className="divide-y divide-[#262930] text-sm">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#D4D6DC]">
                    {venue.name}
                    <span className="block text-xs text-[#A1A5AE]">
                      Base rental {season === 'peak_weekend' ? '× 1.22 peak weekend' : '· standard rate'}
                    </span>
                  </dt>
                  <dd className="font-mono font-medium text-[#F7F5EE] tabular-nums">
                    {breakdown ? formatCurrencyExact(breakdown.venue_rental_adjusted) : '—'}
                  </dd>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#D4D6DC]">
                    {quote?.catering_package.name ?? 'Catering'}
                    <span className="block text-xs text-[#A1A5AE] font-mono tabular-nums">
                      {guestCount} × {quote ? formatCurrency(quote.catering_package.price_per_guest) : '—'}
                    </span>
                  </dt>
                  <dd className="font-mono font-medium text-[#F7F5EE] tabular-nums">
                    {breakdown ? formatCurrencyExact(breakdown.catering_total) : '—'}
                  </dd>
                </div>

                {quote && quote.addons_breakdown.length > 0 && (
                  <div className="py-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <dt className="text-[#D4D6DC]">Selected Add-ons</dt>
                      <dd className="font-mono font-medium text-[#F7F5EE] tabular-nums">
                        {breakdown ? formatCurrencyExact(breakdown.addons_total) : '—'}
                      </dd>
                    </div>
                    <ul className="space-y-1 text-xs text-[#A1A5AE]">
                      {quote.addons_breakdown.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-3">
                          <span className="truncate">{item.name}</span>
                          <span className="font-mono tabular-nums shrink-0 text-[#D4D6DC]">
                            {formatCurrencyExact(item.line_total)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#D4D6DC]">Subtotal</dt>
                  <dd className="font-mono font-medium text-[#F7F5EE] tabular-nums">
                    {breakdown ? formatCurrencyExact(breakdown.subtotal) : '—'}
                  </dd>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2 text-[#D4D6DC]">
                    <label htmlFor="tax-rate-select">Estimated Tax</label>
                    <select
                      id="tax-rate-select"
                      value={taxRatePct}
                      onChange={(e) => onTaxRateChange(Number(e.target.value))}
                      className="px-2 py-0.5 text-xs font-mono bg-[#15181E] border border-[#3A3F4B] rounded text-[#C8FF3D] focus:outline-none focus:border-[#C8FF3D]"
                    >
                      <option value={6.5}>6.5%</option>
                      <option value={8.5}>8.5%</option>
                      <option value={10}>10.0%</option>
                      <option value={12}>12.0%</option>
                    </select>
                  </dt>
                  <dd className="font-mono font-medium text-[#F7F5EE] tabular-nums">
                    {breakdown ? formatCurrencyExact(breakdown.tax_amount) : '—'}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
