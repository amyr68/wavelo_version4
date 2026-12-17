import React, { useEffect, useRef, useState } from 'react';
import { decodedImageCache, preloadImageAsset } from '../utils/assetPreloader';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  aspectClassName = '',
  fallbackTitle = 'WaveloT.tech',
  priority = false,
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [hasError, setHasError] = useState(false);
  const isAlreadyCached = decodedImageCache.has(src);
  const [loaded, setLoaded] = useState(isAlreadyCached);

  useEffect(() => {
    setHasError(false);
    if (decodedImageCache.has(src)) {
      setLoaded(true);
      return;
    }
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      decodedImageCache.add(src);
      setLoaded(true);
      return;
    }
    setLoaded(false);
    void preloadImageAsset(src).then(() => {
      if (decodedImageCache.has(src)) {
        setLoaded(true);
      }
    });
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-dawn-200 via-dawn-100 to-wave-100 text-dawn-700 p-8 ${aspectClassName} ${className}`}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-wave-700 opacity-80"
        >
          <path
            d="M3 14C6 11 9 11 12 14C15 17 18 17 21 14"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M3 9.5C6 6.5 9 6.5 12 9.5C15 12.5 18 12.5 21 9.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
        <span className="text-sm font-medium text-dawn-700">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full bg-dawn-200/70 ${aspectClassName}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="eager"
        decoding={priority || isAlreadyCached ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onLoad={() => {
          decodedImageCache.add(src);
          setLoaded(true);
        }}
        onError={() => setHasError(true)}
        className={`${
          isAlreadyCached ? 'opacity-100' : 'transition-opacity duration-200 ease-out'
        } ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
      />
    </div>
  );
};
