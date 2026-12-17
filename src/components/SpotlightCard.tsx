import React, { useRef, useState } from 'react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  enableTilt?: boolean;
}

export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  enableTilt = true,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{
    x: number;
    y: number;
    rx: number;
    ry: number;
    active: boolean;
  }>({
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = (px / Math.max(rect.width, 1)) * 2 - 1;
    const ny = (py / Math.max(rect.height, 1)) * 2 - 1;
    setCoords({
      x: px,
      y: py,
      rx: enableTilt ? -ny * 4.2 : 0,
      ry: enableTilt ? nx * 4.2 : 0,
      active: true,
    });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() =>
        setCoords((prev) => ({ ...prev, rx: 0, ry: 0, active: false }))
      }
      style={{
        transform: coords.active
          ? `perspective(960px) rotateX(${coords.rx}deg) rotateY(${coords.ry}deg) translateY(-2px)`
          : 'perspective(960px) rotateX(0deg) rotateY(0deg) translateY(0px)',
      }}
      className={`group/card relative overflow-hidden rounded-xl border border-dawn-300 bg-dawn-50 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-wave-600/60 hover:shadow-[0_18px_40px_-20px_rgba(29,91,140,0.28)] ${className}`}
    >
      {/* Dynamic cursor border sheen & radial optical illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, rgba(29, 91, 140, 0.11), rgba(91, 176, 240, 0.04) 40%, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
