import React from 'react';

interface MobileExploreGlassHintProps {
  visible: boolean;
  mounted: boolean;
  title?: string;
  subtitle?: string;
}

/**
 * Non-interactive frosted glassmorphism overlay shown briefly on initial mobile entry.
 * Uses strictly pointer-events-none and compositor-only transforms/opacity so it never
 * intercepts double-tap activation or vertical page scrolling.
 */
export const MobileExploreGlassHint: React.FC<MobileExploreGlassHintProps> = ({
  visible,
  mounted,
  title = 'Double Tap to Explore',
  subtitle = 'Rotate & inspect 3D',
}) => {
  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none select-none absolute top-3.5 left-1/2 -translate-x-1/2 z-20 w-max max-w-[calc(100%-2rem)] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-opacity ${
        visible
          ? 'opacity-100 translate-y-0 scale-100'
          : 'opacity-0 -translate-y-2 scale-[0.97]'
      }`}
    >
      <div className="relative overflow-hidden rounded-2xl border border-white/30 ring-1 ring-inset ring-white/12 bg-[#0b1928]/58 backdrop-blur-lg backdrop-saturate-150 px-3.5 py-2 sm:px-4 sm:py-2.5 shadow-[0_16px_38px_-8px_rgba(8,21,35,0.34),0_2px_8px_-2px_rgba(8,21,35,0.18),inset_0_1px_0_rgba(255,255,255,0.42)]">
        {/* Subtle top-left specular lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/18 via-white/4 to-transparent"
        />

        <div className="relative flex items-center gap-3">
          {/* Recognizable Double-Tap Gesture Symbol */}
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.34)]">
            <svg
              viewBox="0 0 36 36"
              className="h-6 w-6 text-white"
              fill="none"
              aria-hidden="true"
            >
              {/* Concentric double-tap ripple rings */}
              <circle
                cx="14"
                cy="13"
                r="9.2"
                stroke="rgba(125, 211, 252, 0.55)"
                strokeWidth="1.15"
                className="animate-double-tap-ring-outer"
              />
              <circle
                cx="14"
                cy="13"
                r="6.2"
                stroke="rgba(125, 211, 252, 0.92)"
                strokeWidth="1.45"
                className="animate-double-tap-ring"
              />
              <circle
                cx="14"
                cy="13"
                r="2.9"
                fill="rgba(186, 230, 253, 0.95)"
              />
              {/* Clean fingertip touch-tap silhouette */}
              <g className="animate-double-tap-finger">
                <path
                  d="M15.6 12.8V21.2M15.6 14.2C15.6 13.2 16.4 12.4 17.4 12.4C18.4 12.4 19.2 13.2 19.2 14.2V18.4M19.2 16.5C19.2 15.6 19.9 14.9 20.8 14.9C21.7 14.9 22.4 15.6 22.4 16.5V19.6M22.4 17.9C22.4 17.1 23.1 16.5 23.9 16.5C24.7 16.5 25.3 17.1 25.3 17.9V22.4C25.3 25.7 22.8 28.2 19.5 28.2H18.1C16.2 28.2 14.5 27.2 13.5 25.5L11.7 22.5C11.2 21.7 11.5 20.6 12.3 20.1C13.1 19.6 14.1 19.9 14.6 20.7L15.6 22.2"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </svg>
          </div>

          <div className="min-w-0">
            <p className="font-display text-[13px] sm:text-sm font-semibold tracking-[-0.01em] text-white leading-tight whitespace-nowrap">
              {title}
            </p>
            <p className="font-sans text-[11px] font-medium text-sky-100/90 leading-tight mt-0.5 whitespace-nowrap">
              {subtitle}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
