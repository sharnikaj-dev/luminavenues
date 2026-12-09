import { useState } from 'react';
import { Building2 } from 'lucide-react';
import type { Venue } from '../types/venue';

interface VenueSelectorProps {
  venues: Venue[];
  selectedVenueId: number;
  onSelectVenue: (venueId: number) => void;
}

const SETTING_LABEL: Record<Venue['setting_type'], string> = {
  grand_ballroom: 'Grand Ballroom',
  rooftop_terrace: 'Rooftop Terrace',
  garden_pavilion: 'Garden Pavilion',
};

export function VenueSelector({ venues, selectedVenueId, onSelectVenue }: VenueSelectorProps) {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  return (
    <section className="py-12 border-b border-[#DCD7CA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#52545B] mb-2">
              01. Curated Architectural Spaces
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0B0C0F]">
              Select a Venue Canvas
            </h2>
          </div>
          <p className="text-sm text-[#52545B] max-w-md">
            Switch between distinct architectural footprints to recalibrate maximum capacities, seating geometry, and rental baselines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {venues.map((venue) => {
            const isSelected = venue.id === selectedVenueId;
            return (
              <button
                key={venue.id}
                type="button"
                onClick={() => onSelectVenue(venue.id)}
                aria-pressed={isSelected}
                className={`group text-left rounded-xl overflow-hidden border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0C0F] cursor-pointer ${
                  isSelected
                    ? 'bg-[#0B0C0F] text-[#F7F5EE] border-[#C8FF3D] shadow-md -translate-y-0.5'
                    : 'bg-[#EFECE3] text-[#0B0C0F] border-[#DCD7CA] hover:bg-white hover:border-[#0B0C0F]'
                }`}
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-[#0B0C0F]">
                  {!failedImages[venue.id] ? (
                    <img
                      src={venue.image_url}
                      alt={venue.name}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((prev) => ({ ...prev, [venue.id]: true }))}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#0B0C0F]">
                      <Building2 className="w-8 h-8 text-[#C8FF3D]" aria-hidden="true" />
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <p className={`text-xs mb-1.5 ${isSelected ? 'text-[#A1A5AE]' : 'text-[#52545B]'}`}>
                    {SETTING_LABEL[venue.setting_type]} <span aria-hidden="true">·</span>{' '}
                    <span className="font-mono tabular-nums">{venue.area_sqft.toLocaleString()} sq ft</span>
                  </p>
                  <h3
                    className={`font-serif text-xl font-semibold mb-3 leading-snug ${
                      isSelected ? 'text-[#F7F5EE]' : 'text-[#0B0C0F]'
                    }`}
                  >
                    {venue.name}
                  </h3>
                  <div
                    className={`pt-3 border-t flex items-center justify-between text-xs ${
                      isSelected ? 'border-[#262930]' : 'border-[#DCD7CA]'
                    }`}
                  >
                    <span className={`font-mono tabular-nums ${isSelected ? 'text-[#D4D6DC]' : 'text-[#35373E]'}`}>
                      Up to {venue.max_cocktail} guests
                    </span>
                    <span
                      className={`font-mono font-semibold tabular-nums ${
                        isSelected ? 'text-[#C8FF3D]' : 'text-[#0B0C0F]'
                      }`}
                    >
                      ${venue.base_rental_fee.toLocaleString()}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
