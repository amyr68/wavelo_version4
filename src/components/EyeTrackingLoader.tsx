import React from 'react';

interface EyeTrackingLoaderProps {
  progress: number;
  title: string;
  subtitle: string;
  variant?: 'fullscreen' | 'viewport';
}

export const EyeTrackingLoader: React.FC<EyeTrackingLoaderProps> = ({
  progress,
  title,
  subtitle,
  variant = 'viewport',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const isFull = variant === 'fullscreen';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${title} ${clamped}%`}
      className={`${
        isFull
          ? 'fixed inset-0 z-[100] bg-[#071320] text-white'
          : 'absolute inset-0 z-20 bg-[#081523]/95 text-white'
      } flex flex-col items-center justify-center p-6 select-none overflow-hidden`}
    >
      {/* Subtle architectural calibration grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(124,235,255,0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(124,235,255,0.14) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Ambient radial Wave Blue optical glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[420px] h-[420px] rounded-full opacity-25"
        style={{
          background:
            'radial-gradient(circle, rgba(43,113,168,0.55) 0%, rgba(7,19,32,0) 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center max-w-md w-full text-center space-y-6">
        {/* Signature WaveloT Waveform + Scanning Aperture Eye Emblem */}
        <div className="relative w-56 h-28 flex items-center justify-center">
          <svg
            viewBox="0 0 280 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="waveStrokeGrad" x1="0" y1="60" x2="280" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2B71A8" stopOpacity="0.35" />
                <stop offset="35%" stopColor="#7CEBFF" />
                <stop offset="65%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#2B71A8" stopOpacity="0.35" />
              </linearGradient>
              <clipPath id="irisApertureClip">
                <circle cx="156" cy="60" r="32" />
              </clipPath>
            </defs>

            {/* Left & Right WaveloT Waveform Signal (inspired directly by brand mark) */}
            <path
              d="M14 60 L26 60 L33 44 L41 78 L51 24 L63 96 L75 34 L86 82 L94 60 L114 60"
              stroke="url(#waveStrokeGrad)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-wave-trace"
            />
            <path
              d="M198 60 L214 60 L221 48 L229 72 L237 52 L244 66 L250 60 L266 60"
              stroke="url(#waveStrokeGrad)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-wave-trace"
            />

            {/* Outer Precision Gimbal Reticle Ring */}
            <circle
              cx="156"
              cy="60"
              r="42"
              stroke="#2B71A8"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="origin-[156px_60px] animate-spin-slow"
            />
            <circle
              cx="156"
              cy="60"
              r="36"
              stroke="#FFFFFF"
              strokeOpacity="0.88"
              strokeWidth="2.4"
            />

            {/* Optical Iris Aperture Blades (inspired by WaveloT logo core) */}
            <g className="origin-[156px_60px] animate-iris-pulse" clipPath="url(#irisApertureClip)">
              <circle cx="156" cy="60" r="31" fill="#0B2238" />
              <path
                d="M156 29 L174 47 L153 47 Z M187 60 L169 78 L169 57 Z M156 91 L138 73 L159 73 Z M125 60 L143 42 L143 63 Z M134 38 L156 44 L141 56 Z M178 82 L156 76 L171 64 Z"
                fill="#5CE1FF"
                fillOpacity="0.82"
              />
              {/* Tracked Dark Pupil Core */}
              <circle cx="156" cy="60" r="11" fill="#06121E" stroke="#7CEBFF" strokeWidth="1.2" />
              {/* Corneal Specular Glint */}
              <circle cx="160" cy="56" r="2.6" fill="#FFFFFF" />
            </g>

            {/* Sweeping Infrared Eye-Scan Laser Line across Aperture */}
            <g clipPath="url(#irisApertureClip)">
              <line
                x1="120"
                y1="60"
                x2="192"
                y2="60"
                stroke="#7CEBFF"
                strokeWidth="2"
                className="animate-iris-scan"
              />
            </g>

            {/* Corner Reticle Brackets around Eye Optics */}
            <path
              d="M110 26 V18 H118 M194 18 H202 V26 M110 94 V102 H118 M194 102 H202 V94"
              stroke="#7CEBFF"
              strokeOpacity="0.7"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Typography & Calibration Progress Readout */}
        <div className="space-y-3 w-full max-w-xs">
          <div className="flex items-center justify-between text-xs font-medium tracking-wide">
            <span className="text-white/90">{title}</span>
            <span className="font-mono tabular-nums text-[#7CEBFF]">
              {clamped}%
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-white/12 overflow-hidden border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1D5B8C] via-[#4FA8E8] to-[#7CEBFF] transition-[width] duration-200 ease-out"
              style={{ width: `${clamped}%` }}
            />
          </div>

          <p className="text-xs text-wave-200/80 leading-relaxed">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};
