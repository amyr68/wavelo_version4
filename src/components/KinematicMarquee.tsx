import React from 'react';

interface KinematicMarqueeProps {
  items: string[];
}

export const KinematicMarquee: React.FC<KinematicMarqueeProps> = ({ items }) => {
  const renderTrack = (keyPrefix: string) => (
    <div className="flex items-center shrink-0">
      {items.map((item, idx) => (
        <div
          key={`${keyPrefix}-${idx}`}
          className="inline-flex items-center shrink-0"
        >
          <span className="px-5 sm:px-7 py-3.5 text-xs sm:text-[13px] font-medium text-dawn-700 whitespace-nowrap tracking-wide tabular-nums">
            {item}
          </span>
          <span
            aria-hidden="true"
            className="text-wave-600/70 text-xs select-none"
          >
            ·
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      aria-label="Optical hardware capabilities"
      className="group relative w-full overflow-hidden border-y border-dawn-300 bg-white select-none"
    >
      {/* Edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-white to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-white to-transparent"
      />

      <div className="flex w-max animate-wavelo-marquee">
        {renderTrack('a')}
        {renderTrack('b')}
      </div>
    </div>
  );
};
