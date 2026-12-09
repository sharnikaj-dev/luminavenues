import { Moon, Sun, Sunset } from 'lucide-react';
import type { AmbianceMode } from '../types/venue';

interface AmbianceLightingToggleProps {
  ambiance: AmbianceMode;
  onChange: (mode: AmbianceMode) => void;
}

const AMBIANCE_OPTIONS: {
  id: AmbianceMode;
  label: string;
  kelvin: string;
  note: string;
  Icon: typeof Sun;
}[] = [
  {
    id: 'daylight',
    label: 'Daylight',
    kelvin: '5200K Natural Clerestory',
    note: 'Crisp architectural daylight for conferences, exhibitions, and sunlit ceremonies.',
    Icon: Sun,
  },
  {
    id: 'golden_hour',
    label: 'Golden Hour',
    kelvin: '3400K Amber Wash',
    note: 'Warm late-afternoon perimeter glow calibrated for cocktail receptions and toasts.',
    Icon: Sunset,
  },
  {
    id: 'evening_gala',
    label: 'Evening Gala',
    kelvin: '2700K Pin-Spot & Brass',
    note: 'Intimate nocturnal slate floorplate illuminated by table pin-spots and warm chandeliers.',
    Icon: Moon,
  },
];

export function AmbianceLightingToggle({ ambiance, onChange }: AmbianceLightingToggleProps) {
  const activeOption = AMBIANCE_OPTIONS.find((opt) => opt.id === ambiance) ?? AMBIANCE_OPTIONS[0];

  return (
    <div id="ambiance" className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4 px-5 rounded-xl bg-white border border-[#DCD7CA]">
      <div>
        <p className="text-xs font-medium text-[#0B0C0F]">
          Hall Ambiance Illumination <span className="text-[#52545B] font-normal">· {activeOption.kelvin}</span>
        </p>
        <p className="text-xs text-[#52545B] mt-0.5">{activeOption.note}</p>
      </div>

      <div
        role="group"
        aria-label="Hall ambiance lighting mode"
        className="inline-flex items-center p-1 bg-[#EFECE3] rounded-lg border border-[#DCD7CA] shrink-0 self-start md:self-auto"
      >
        {AMBIANCE_OPTIONS.map(({ id, label, Icon }) => {
          const isActive = ambiance === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0B0C0F] ${
                isActive
                  ? 'bg-[#0B0C0F] text-[#C8FF3D] shadow-sm'
                  : 'text-[#35373E] hover:text-[#0B0C0F]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
