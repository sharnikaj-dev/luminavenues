import { AlertTriangle, CheckCircle2, Info, Users } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { AmbianceMode, ComfortRating, LayoutPreviewResponse, LayoutType, Venue } from '../types/venue';
import { AmbianceLightingToggle } from './AmbianceLightingToggle';

interface DynamicSeatingCanvasProps {
  venue: Venue;
  layoutType: LayoutType;
  guestCount: number;
  ambiance: AmbianceMode;
  preview: LayoutPreviewResponse | null;
  loading: boolean;
  error: string | null;
  onLayoutChange: (layout: LayoutType) => void;
  onGuestCountChange: (count: number) => void;
  onAmbianceChange: (mode: AmbianceMode) => void;
}

const LAYOUT_OPTIONS: { id: LayoutType; label: string; subtitle: string }[] = [
  { id: 'banquet', label: 'Banquet Rounds', subtitle: '10-seat rounds' },
  { id: 'theater', label: 'Theater Rows', subtitle: 'Center aisle' },
  { id: 'cocktail', label: 'Cocktail Lounge', subtitle: 'High-tops & sofas' },
  { id: 'exhibition', label: 'Exhibition Booths', subtitle: '10x10 pavilions' },
];

const AMBIANCE_CANVAS_PALETTE: Record<
  AmbianceMode,
  {
    bg: string;
    wallStroke: string;
    gridStroke: string;
    furnitureFill: string;
    furnitureStroke: string;
    chairFill: string;
    zoneFill: string;
    zoneStroke: string;
    labelText: string;
    glowColor: string;
    glowOpacity: number;
  }
> = {
  daylight: {
    bg: '#F7F5EE',
    wallStroke: '#0B0C0F',
    gridStroke: '#E4E0D4',
    furnitureFill: '#FFFFFF',
    furnitureStroke: '#0B0C0F',
    chairFill: '#4A4E57',
    zoneFill: '#EAE6D9',
    zoneStroke: '#0B0C0F',
    labelText: '#0B0C0F',
    glowColor: '#C8FF3D',
    glowOpacity: 0.08,
  },
  golden_hour: {
    bg: '#EFEAD8',
    wallStroke: '#0B0C0F',
    gridStroke: '#DDD5BE',
    furnitureFill: '#FAF8F0',
    furnitureStroke: '#3F6212',
    chairFill: '#52545B',
    zoneFill: '#DFD9C4',
    zoneStroke: '#0B0C0F',
    labelText: '#0B0C0F',
    glowColor: '#C8FF3D',
    glowOpacity: 0.16,
  },
  evening_gala: {
    bg: '#0B0C0F',
    wallStroke: '#F7F5EE',
    gridStroke: '#1D2026',
    furnitureFill: '#15181E',
    furnitureStroke: '#C8FF3D',
    chairFill: '#9299A5',
    zoneFill: '#1C2027',
    zoneStroke: '#C8FF3D',
    labelText: '#F7F5EE',
    glowColor: '#C8FF3D',
    glowOpacity: 0.22,
  },
};

const COMFORT_META: Record<
  ComfortRating,
  { textClass: string; borderClass: string; bgClass: string; Icon: typeof CheckCircle2 }
> = {
  Spacious: {
    textClass: 'text-[#0B0C0F]',
    borderClass: 'border-[#0B0C0F]',
    bgClass: 'bg-[#C8FF3D]',
    Icon: CheckCircle2,
  },
  Optimal: {
    textClass: 'text-[#C8FF3D]',
    borderClass: 'border-[#0B0C0F]',
    bgClass: 'bg-[#0B0C0F]',
    Icon: CheckCircle2,
  },
  'Near Capacity': {
    textClass: 'text-[#9A3412]',
    borderClass: 'border-[#FDBA74]',
    bgClass: 'bg-[#FFF7ED]',
    Icon: Info,
  },
  'Exceeds Limit': {
    textClass: 'text-[#991B1B]',
    borderClass: 'border-[#FCA5A5]',
    bgClass: 'bg-[#FEF2F2]',
    Icon: AlertTriangle,
  },
};

export function DynamicSeatingCanvas({
  venue,
  layoutType,
  guestCount,
  ambiance,
  preview,
  loading,
  error,
  onLayoutChange,
  onGuestCountChange,
  onAmbianceChange,
}: DynamicSeatingCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const palette = AMBIANCE_CANVAS_PALETTE[ambiance];
  const comfort = preview?.comfort_rating ?? 'Optimal';
  const comfortStyle = COMFORT_META[comfort];
  const ComfortIcon = comfortStyle.Icon;

  const maxForCurrentLayout =
    layoutType === 'banquet'
      ? venue.max_banquet
      : layoutType === 'theater'
        ? venue.max_theater
        : layoutType === 'cocktail'
          ? venue.max_cocktail
          : venue.max_exhibition;

  const sliderMax = Math.max(venue.max_cocktail, 520);

  return (
    <section id="floor-plan" className="py-14 border-b border-[#DCD7CA]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#52545B] mb-2">
              02. Spatial Architecture & Capacity Studio
            </p>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#0B0C0F]">
              Dynamic Seating Floor Plan
            </h2>
          </div>

          {/* Real-Time Comfort Rating & Capacity Indicator (Text + Icon + Tabular Numbers) */}
          <div
            className={`inline-flex items-center gap-3 px-4 py-2.5 rounded-lg border text-xs ${comfortStyle.bgClass} ${comfortStyle.borderClass} ${comfortStyle.textClass}`}
          >
            <ComfortIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-semibold">{comfort}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {guestCount} / {maxForCurrentLayout} max ({preview ? `${preview.utilization_pct}%` : '—'})
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {preview ? `${preview.sqft_per_guest} sq ft/guest` : '—'}
            </span>
          </div>
        </div>

        {/* Lighting Ambiance Toggle */}
        <AmbianceLightingToggle ambiance={ambiance} onChange={onAmbianceChange} />

        {/* Control Toolbar: Layout Presets + Guest Count Slider */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center p-5 rounded-xl bg-white border border-[#DCD7CA]">
          <div className="lg:col-span-7">
            <p className="text-xs text-[#52545B] mb-2.5">Seating Arrangement Preset</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {LAYOUT_OPTIONS.map((opt) => {
                const active = layoutType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onLayoutChange(opt.id)}
                    aria-pressed={active}
                    className={`px-3 py-2.5 rounded-lg border text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B0C0F] ${
                      active
                        ? 'bg-[#0B0C0F] text-[#C8FF3D] border-[#0B0C0F]'
                        : 'bg-[#F7F5EE] text-[#0B0C0F] border-[#DCD7CA] hover:border-[#0B0C0F]'
                    }`}
                  >
                    <span className="block text-xs font-medium whitespace-nowrap truncate">{opt.label}</span>
                    <span
                      className={`block text-[11px] mt-0.5 whitespace-nowrap truncate ${
                        active ? 'text-[#D4D6DC]' : 'text-[#52545B]'
                      }`}
                    >
                      {opt.subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-4 mb-2.5">
              <label htmlFor="floorplan-guest-slider" className="inline-flex items-center gap-1.5 text-xs text-[#52545B]">
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Guest Count</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={20}
                  max={sliderMax}
                  step={5}
                  value={guestCount}
                  aria-label="Guest count numeric input"
                  onChange={(e) => {
                    const parsed = Number(e.target.value);
                    if (!Number.isNaN(parsed)) {
                      onGuestCountChange(Math.max(10, Math.min(sliderMax, Math.round(parsed))));
                    }
                  }}
                  className="w-20 px-2.5 py-1 text-right font-mono text-sm font-medium bg-[#F7F5EE] border border-[#D4CFC2] rounded-md text-[#0B0C0F] tabular-nums focus:outline-none focus:border-[#0B0C0F]"
                />
                <span className="text-xs text-[#52545B]">guests</span>
              </div>
            </div>
            <input
              id="floorplan-guest-slider"
              type="range"
              min={20}
              max={sliderMax}
              step={5}
              value={Math.min(guestCount, sliderMax)}
              onChange={(e) => onGuestCountChange(Number(e.target.value))}
              className="w-full editorial-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-[#52545B] mt-1.5 tabular-nums">
              <span>20</span>
              <span>Max {layoutType}: {maxForCurrentLayout}</span>
              <span>{sliderMax}</span>
            </div>
          </div>
        </div>

        {/* Architectural Blueprint SVG Viewport */}
        <div className="relative rounded-xl overflow-hidden border border-[#0B0C0F] transition-colors duration-500" style={{ backgroundColor: palette.bg }}>
          {error && (
            <div className="p-4 bg-[#FEF2F2] text-[#991B1B] text-sm border-b border-[#FECACA]">
              {error}
            </div>
          )}

          <div className="p-4 sm:p-6">
            <svg
              viewBox="0 0 1000 600"
              role="img"
              aria-label={`Architectural floor plan for ${venue.name} in ${layoutType} layout for ${guestCount} guests`}
              className="w-full h-auto block select-none"
            >
              <defs>
                <radialGradient id="ambiance-hall-glow" cx="50%" cy="50%" r="55%">
                  <stop offset="0%" stopColor={palette.glowColor} stopOpacity={palette.glowOpacity} />
                  <stop offset="100%" stopColor={palette.glowColor} stopOpacity="0" />
                </radialGradient>
                <pattern id="architectural-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke={palette.gridStroke}
                    strokeWidth="0.75"
                  />
                </pattern>
              </defs>

              {/* Architectural Grid & Ambiance Glow */}
              <rect x="0" y="0" width="1000" height="600" fill={palette.bg} />
              <rect x="20" y="20" width="960" height="560" fill="url(#architectural-grid)" />
              <rect x="20" y="20" width="960" height="560" fill="url(#ambiance-hall-glow)" />

              {/* Outer Structural Walls & Perimeter Columns */}
              <rect
                x="20"
                y="20"
                width="960"
                height="560"
                fill="none"
                stroke={palette.wallStroke}
                strokeWidth="2.5"
              />
              {[140, 320, 500, 680, 860].map((cx) => (
                <g key={cx}>
                  <rect x={cx - 5} y="16" width="10" height="10" fill={palette.wallStroke} />
                  <rect x={cx - 5} y="574" width="10" height="10" fill={palette.wallStroke} />
                </g>
              ))}

              {/* Main Foyer Entrance Indicator */}
              <g>
                <line x1="450" y1="580" x2="550" y2="580" stroke={palette.bg} strokeWidth="4" />
                <path
                  d="M 450 580 A 45 45 0 0 1 495 535"
                  fill="none"
                  stroke={palette.wallStroke}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <path
                  d="M 550 580 A 45 45 0 0 0 505 535"
                  fill="none"
                  stroke={palette.wallStroke}
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text
                  x="500"
                  y="594"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fill={palette.labelText}
                >
                  GRAND FOYER ENTRY
                </text>
              </g>

              {/* Focal Stage / Head Dais */}
              {preview?.focal_zone && (
                <g>
                  <rect
                    x={preview.focal_zone.x}
                    y={preview.focal_zone.y}
                    width={preview.focal_zone.width}
                    height={preview.focal_zone.height}
                    rx="4"
                    fill={palette.zoneFill}
                    stroke={palette.zoneStroke}
                    strokeWidth="1.5"
                  />
                  <text
                    x={preview.focal_zone.x + preview.focal_zone.width / 2}
                    y={preview.focal_zone.y + preview.focal_zone.height / 2 + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fill={palette.labelText}
                  >
                    {preview.focal_zone.label}
                  </text>
                </g>
              )}

              {/* Service / Bar Credenza Zones */}
              {preview?.service_zones.map((zone, idx) => (
                <g key={`${zone.label}-${idx}`}>
                  <rect
                    x={zone.x}
                    y={zone.y}
                    width={zone.width}
                    height={zone.height}
                    rx="4"
                    fill={palette.zoneFill}
                    stroke={palette.zoneStroke}
                    strokeWidth="1.25"
                    strokeDasharray="4 3"
                  />
                  <text
                    x={zone.x + zone.width / 2}
                    y={zone.y + zone.height / 2 + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    fill={palette.labelText}
                  >
                    {zone.label}
                  </text>
                </g>
              ))}

              {/* Animated Furniture & Guest Clusters */}
              {preview?.elements.map((el, index) => {
                const transition = prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.28, delay: Math.min(index * 0.008, 0.14), ease: [0.16, 1, 0.3, 1] as const };

                if (el.kind === 'round_table') {
                  const r = el.radius ?? 27;
                  const chairCount = Math.max(1, el.seats);
                  const chairs = Array.from({ length: chairCount }, (_, cIdx) => {
                    const angle = (cIdx / chairCount) * Math.PI * 2;
                    return {
                      cx: Math.cos(angle) * (r + 7),
                      cy: Math.sin(angle) * (r + 7),
                    };
                  });
                  return (
                    <motion.g
                      key={el.id}
                      initial={{ opacity: 0, scale: 0.88, x: el.x, y: el.y }}
                      animate={{ opacity: 1, scale: 1, x: el.x, y: el.y }}
                      transition={transition}
                    >
                      {chairs.map((ch, i) => (
                        <circle key={i} cx={ch.cx} cy={ch.cy} r="3.4" fill={palette.chairFill} />
                      ))}
                      <circle
                        cx={0}
                        cy={0}
                        r={r}
                        fill={palette.furnitureFill}
                        stroke={palette.furnitureStroke}
                        strokeWidth="1.6"
                      />
                      {ambiance === 'evening_gala' && (
                        <circle cx={0} cy={0} r={8} fill="#C8FF3D" fillOpacity="0.45" />
                      )}
                      <text
                        x={0}
                        y={3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontFamily="JetBrains Mono, monospace"
                        fill={palette.labelText}
                      >
                        {el.label}
                      </text>
                    </motion.g>
                  );
                }

                if (el.kind === 'theater_row') {
                  const rowWidth = el.width ?? 230;
                  const seatSpacing = rowWidth / Math.max(el.seats, 1);
                  return (
                    <motion.g
                      key={el.id}
                      initial={{ opacity: 0, x: el.x, y: el.y }}
                      animate={{ opacity: 1, x: el.x, y: el.y }}
                      transition={transition}
                    >
                      <line
                        x1={0}
                        y1={0}
                        x2={rowWidth}
                        y2={0}
                        stroke={palette.furnitureStroke}
                        strokeWidth="1.2"
                        strokeOpacity="0.5"
                      />
                      {Array.from({ length: el.seats }, (_, sIdx) => (
                        <rect
                          key={sIdx}
                          x={sIdx * seatSpacing + seatSpacing / 2 - 6}
                          y={-6}
                          width={12}
                          height={12}
                          rx={2}
                          fill={palette.furnitureFill}
                          stroke={palette.furnitureStroke}
                          strokeWidth="1.1"
                        />
                      ))}
                    </motion.g>
                  );
                }

                if (el.kind === 'exhibition_booth') {
                  const w = el.width ?? 86;
                  const h = el.height ?? 62;
                  return (
                    <motion.g
                      key={el.id}
                      initial={{ opacity: 0, scale: 0.92, x: el.x, y: el.y }}
                      animate={{ opacity: 1, scale: 1, x: el.x, y: el.y }}
                      transition={transition}
                    >
                      <rect
                        x={-w / 2}
                        y={-h / 2}
                        width={w}
                        height={h}
                        rx="3"
                        fill={palette.furnitureFill}
                        stroke={palette.furnitureStroke}
                        strokeWidth="1.6"
                      />
                      <line
                        x1={-w / 2 + 8}
                        y1={-h / 2 + 12}
                        x2={w / 2 - 8}
                        y2={-h / 2 + 12}
                        stroke={palette.chairFill}
                        strokeWidth="3"
                      />
                      <text
                        x={0}
                        y={6}
                        textAnchor="middle"
                        fontSize="11"
                        fontFamily="JetBrains Mono, monospace"
                        fill={palette.labelText}
                      >
                        {el.label}
                      </text>
                    </motion.g>
                  );
                }

                // cocktail_hightop or lounge_sofa
                const isLounge = el.kind === 'lounge_sofa';
                return (
                  <motion.g
                    key={el.id}
                    initial={{ opacity: 0, scale: 0.88, x: el.x, y: el.y }}
                    animate={{ opacity: 1, scale: 1, x: el.x, y: el.y }}
                    transition={transition}
                  >
                    {isLounge ? (
                      <>
                        <rect
                          x={-28}
                          y={-18}
                          width={56}
                          height={14}
                          rx={4}
                          fill={palette.furnitureFill}
                          stroke={palette.furnitureStroke}
                          strokeWidth="1.5"
                        />
                        <rect
                          x={-16}
                          y={2}
                          width={32}
                          height={14}
                          rx={3}
                          fill={palette.zoneFill}
                          stroke={palette.furnitureStroke}
                          strokeWidth="1.2"
                        />
                      </>
                    ) : (
                      <>
                        <circle
                          cx={0}
                          cy={0}
                          r={16}
                          fill={palette.furnitureFill}
                          stroke={palette.furnitureStroke}
                          strokeWidth="1.5"
                        />
                        {[0, 90, 180, 270].map((deg) => {
                          const rad = (deg * Math.PI) / 180;
                          return (
                            <circle
                              key={deg}
                              cx={Math.cos(rad) * 22}
                              cy={Math.sin(rad) * 22}
                              r="3"
                              fill={palette.chairFill}
                            />
                          );
                        })}
                      </>
                    )}
                    <text
                      x={0}
                      y={isLounge ? -8 : 3.5}
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="JetBrains Mono, monospace"
                      fill={palette.labelText}
                    >
                      {el.label}
                    </text>
                  </motion.g>
                );
              })}
            </svg>
          </div>

          {/* Blueprint Legend Footer */}
          <div className="px-6 py-3.5 border-t border-[#DCD7CA] bg-[#F7F5EE] text-xs text-[#35373E] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <span>
                Configuration: <strong className="text-[#0B0C0F]">{preview?.unit_label ?? 'Loading...'}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {preview ? `${preview.unit_count} active units` : '—'}
              </span>
              {preview && !preview.within_capacity && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#991B1B] font-medium">
                    Floor plan capped at {preview.max_capacity} seats — reduce guest count or switch to The Aurelia Grand Ballroom.
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-[11px] text-[#52545B] tabular-nums">
              {loading ? 'Recalculating blueprint...' : `Scale 1000x600 · ${venue.dimensions_label}`}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
