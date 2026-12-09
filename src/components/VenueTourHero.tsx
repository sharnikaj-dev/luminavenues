import { useState } from 'react';
import { ArrowDownRight, Compass } from 'lucide-react';
import type { AmbianceMode, Venue } from '../types/venue';

interface VenueTourHeroProps {
  venue: Venue;
  ambiance: AmbianceMode;
  onExploreFloorPlan: () => void;
}

const SETTING_LABEL: Record<Venue['setting_type'], string> = {
  grand_ballroom: 'Grand Ballroom',
  rooftop_terrace: 'Rooftop Terrace',
  garden_pavilion: 'Garden Pavilion',
};

const AMBIANCE_SCRIM: Record<AmbianceMode, string> = {
  daylight: 'from-[#0B0C0F]/65 via-[#0B0C0F]/15 to-transparent',
  golden_hour: 'from-[#0B0C0F]/75 via-[#2C2612]/25 to-[#C8FF3D]/10',
  evening_gala: 'from-[#0B0C0F]/90 via-[#0B0C0F]/50 to-[#0B0C0F]/25',
};

export function VenueTourHero({ venue, ambiance, onExploreFloorPlan }: VenueTourHeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="spaces" className="pt-10 pb-12 border-b border-[#DCD7CA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Editorial Lead Column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#52545B] mb-4">
                {SETTING_LABEL[venue.setting_type]} <span aria-hidden="true">·</span> {venue.dimensions_label}
              </p>

              <h1
                className="font-serif font-semibold tracking-tight text-[#0B0C0F] leading-[1.06] mb-6"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
              >
                {venue.name}
              </h1>

              <p className="text-[15px] leading-[1.7] text-[#35373E] max-w-prose mb-8">
                {venue.description}
              </p>

              <dl className="border-t border-[#DCD7CA] divide-y divide-[#DCD7CA] text-sm mb-8">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#52545B]">Envelope</dt>
                  <dd className="text-[#0B0C0F] font-medium text-right">{venue.ceiling_or_sky}</dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#52545B]">Signature Features</dt>
                  <dd className="text-[#0B0C0F] text-right truncate max-w-[260px]">
                    {venue.amenities[0]}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={onExploreFloorPlan}
                className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#0B0C0F] text-[#C8FF3D] text-sm font-semibold rounded-lg hover:bg-[#C8FF3D] hover:text-[#0B0C0F] border border-[#0B0C0F] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0C0F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Configure Floor Plan</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="text-xs text-[#52545B] tabular-nums">
                From ${venue.base_rental_fee.toLocaleString()} base venue fee
              </span>
            </div>
          </div>

          {/* Focal 16:9 Architectural Photography Frame */}
          <div className="lg:col-span-7">
            <div className="relative w-full aspect-[16/9] lg:h-full rounded-xl overflow-hidden bg-[#0B0C0F] border border-[#0B0C0F]">
              {!imgFailed ? (
                <img
                  key={venue.image_url}
                  src={venue.image_url}
                  alt={`${venue.name} architectural interior view`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B0C0F] p-8 text-center">
                  <Compass className="w-10 h-10 text-[#C8FF3D] mb-3" aria-hidden="true" />
                  <p className="font-serif text-2xl text-[#F7F5EE]">{venue.name}</p>
                  <p className="text-xs text-[#A1A5AE] mt-1">{venue.dimensions_label}</p>
                </div>
              )}

              {/* Smooth Ambiance Illumination Scrim */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 bg-gradient-to-t transition-colors duration-500 pointer-events-none ${AMBIANCE_SCRIM[ambiance]}`}
              />

              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-[#F7F5EE]">
                <p className="text-xs tracking-wide font-mono tabular-nums opacity-95">
                  {venue.area_sqft.toLocaleString()} SQ FT <span aria-hidden="true">·</span> {venue.dimensions_label}
                </p>
                <p className="text-xs font-medium text-[#C8FF3D] capitalize">
                  {ambiance.replace('_', ' ')} preview
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Architectural Capacity Strip Below Hero Split */}
        <div className="mt-10 pt-8 border-t border-[#DCD7CA] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[#52545B] mb-1">Total Floorplate</p>
            <p className="font-mono text-xl font-medium text-[#0B0C0F] tabular-nums">
              {venue.area_sqft.toLocaleString()} sq ft
            </p>
          </div>
          <div>
            <p className="text-xs text-[#52545B] mb-1">Banquet Seated Max</p>
            <p className="font-mono text-xl font-medium text-[#0B0C0F] tabular-nums">
              {venue.max_banquet} guests
            </p>
          </div>
          <div>
            <p className="text-xs text-[#52545B] mb-1">Theater Assembly Max</p>
            <p className="font-mono text-xl font-medium text-[#0B0C0F] tabular-nums">
              {venue.max_theater} guests
            </p>
          </div>
          <div>
            <p className="text-xs text-[#52545B] mb-1">Cocktail Reception Max</p>
            <p className="font-mono text-xl font-medium text-[#0B0C0F] tabular-nums">
              {venue.max_cocktail} guests
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
