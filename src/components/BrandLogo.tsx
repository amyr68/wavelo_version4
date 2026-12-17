import React, { useState } from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'header' | 'footer';
  variant?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'header',
  variant = 'dark',
}) => {
  const [imgError, setImgError] = useState(false);

  const src =
    variant === 'light'
      ? '/assets/aistudio/wavelo-logo-white.webp'
      : '/assets/aistudio/wavelo-logo-dark.webp';

  if (imgError) {
    return (
      <span
        className={`inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors duration-200 ${
          variant === 'light' ? 'text-white' : 'text-wave-900'
        } ${className}`}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M2 12C4.5 7 6.5 17 9 12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle
            cx="15"
            cy="12"
            r="5.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle
            cx="15"
            cy="12"
            r="2.2"
            fill={variant === 'light' ? '#7CEBFF' : '#1D5B8C'}
          />
        </svg>
        <span>WaveloT.tech</span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      <img
        src={src}
        alt="WaveloT.tech"
        width={215}
        height={44}
        decoding="async"
        loading="eager"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${
          size === 'footer' ? 'h-9 sm:h-10' : 'h-8 sm:h-9'
        } w-auto object-contain block transition-opacity duration-200 ${
          variant === 'light'
            ? 'drop-shadow-[0_1px_8px_rgba(7,19,32,0.55)]'
            : ''
        }`}
      />
    </span>
  );
};
