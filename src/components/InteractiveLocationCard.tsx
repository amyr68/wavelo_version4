import React, { useState } from 'react';
import { Building2, Check, Copy, ExternalLink, MapPin } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

interface InteractiveLocationCardProps {
  mapTitle: string;
  mapCta: string;
  hqImageAlt: string;
}

/**
 * Interactive Studio HQ & Location Map Card for Tilburg, Netherlands.
 * Lets users switch between the architectural company headquarters exterior photo
 * and an interactive vector street/radar locator map, plus copy coordinates in one click.
 */
export const InteractiveLocationCard: React.FC<
  InteractiveLocationCardProps
> = ({ mapTitle, mapCta, hqImageAlt }) => {
  const [viewMode, setViewMode] = useState<'hq' | 'map'>('map');
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(
        'Waveiot.tech B.V., Renkumlaan 117, 5035 EC Tilburg, Netherlands'
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl border border-dawn-300 bg-white overflow-hidden shadow-xs">
      {/* Top Interactive Mode Header */}
      <div className="px-4 py-3 border-b border-dawn-200 bg-dawn-50 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-dawn-900">
          <MapPin className="w-3.5 h-3.5 text-wave-700" aria-hidden="true" />
          <span>{mapTitle}</span>
        </div>

        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-dawn-200 border border-dawn-300">
          <button
            type="button"
            onClick={() => setViewMode('map')}
            aria-pressed={viewMode === 'map'}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              viewMode === 'map'
                ? 'bg-white text-wave-800 shadow-xs'
                : 'text-dawn-600 hover:text-dawn-900'
            }`}
          >
            Studio Map
          </button>
          <button
            type="button"
            onClick={() => setViewMode('hq')}
            aria-pressed={viewMode === 'hq'}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              viewMode === 'hq'
                ? 'bg-white text-wave-800 shadow-xs'
                : 'text-dawn-600 hover:text-dawn-900'
            }`}
          >
            <Building2 className="w-3 h-3" aria-hidden="true" />
            <span>HQ Building</span>
          </button>
        </div>
      </div>

      {/* Viewport: Vector Locator Map or Company HQ Photo */}
      {viewMode === 'hq' ? (
        <div className="relative h-56 bg-dawn-200 overflow-hidden">
          <ResilientImage
            src="/src/assets/images/company_hq_tilburg.webp"
            alt={hqImageAlt}
            aspectClassName="h-full w-full"
            fallbackTitle="Waveiot.tech B.V. · Tilburg HQ"
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <a
          href="https://www.google.com/maps/search/?api=1&query=Renkumlaan+117%2C+5035+EC+Tilburg%2C+Netherlands"
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block h-56 bg-[#EDF1F5] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700"
        >
          <svg
            viewBox="0 0 460 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          >
            <rect width="460" height="220" fill="#EDF1F5" />
            <path
              d="M0 44 H460 M0 96 H460 M0 152 H460 M64 0 V220 M158 0 V220 M256 0 V220 M360 0 V220"
              stroke="#DCE3EC"
              strokeWidth="2"
            />
            <path
              d="M-12 146 Q135 120 230 102 T475 58"
              stroke="#C5D9EA"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M142 0 Q186 105 246 220"
              stroke="#FFFFFF"
              strokeWidth="6"
            />
            <path
              d="M32 184 L208 90 L422 156"
              stroke="#FFFFFF"
              strokeWidth="4"
            />
            {/* Optical Locator Rings */}
            <circle
              cx="230"
              cy="102"
              r="46"
              fill="#1D5B8C"
              fillOpacity="0.08"
              stroke="#1D5B8C"
              strokeOpacity="0.24"
              strokeDasharray="4 4"
            />
            <circle
              cx="230"
              cy="102"
              r="24"
              fill="#1D5B8C"
              fillOpacity="0.16"
            />
            <circle cx="230" cy="102" r="9" fill="#1D5B8C" />
            <circle cx="230" cy="102" r="3.5" fill="#FFFFFF" />
          </svg>

          <div className="absolute bottom-3 left-3 rounded-md bg-white/95 border border-dawn-300 px-2.5 py-1 text-[11px] font-medium text-dawn-800 tabular-nums">
            51.5719° N · 5.0168° E · Tilburg
          </div>
        </a>
      )}

      {/* Footer Actions */}
      <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-t border-dawn-200 bg-white">
        <button
          type="button"
          onClick={handleCopyAddress}
          className="inline-flex items-center gap-1.5 text-xs text-dawn-700 hover:text-wave-800 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              <span className="font-medium text-emerald-700">
                Copied Tilburg address
              </span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-dawn-500" aria-hidden="true" />
              <span>Renkumlaan 117, 5035 EC Tilburg</span>
            </>
          )}
        </button>

        <a
          href="https://www.google.com/maps/search/?api=1&query=Renkumlaan+117%2C+5035+EC+Tilburg%2C+Netherlands"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-wave-700 hover:text-wave-900 whitespace-nowrap shrink-0"
        >
          <span>{mapCta}</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};
