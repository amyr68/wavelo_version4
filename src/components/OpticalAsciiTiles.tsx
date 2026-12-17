import React, { useEffect, useRef, useState } from 'react';

interface OpticalAsciiTilesProps {
  eyebrow: string;
  title: string;
  description: string;
  hint: string;
}

type FieldMode = 'reticle' | 'iris' | 'vectors';

const GLYPHS_RETICLE = ['·', '∘', '+', '◦', '◎', '◉', '╋'];
const GLYPHS_IRIS = ['.', ':', '∗', '◈', '◉', '❖', '✦'];
const GLYPHS_VECTORS = ['─', '╲', '╱', '┼', '╳', '◈', '╬'];

export const OpticalAsciiTiles: React.FC<OpticalAsciiTilesProps> = ({
  eyebrow,
  title,
  description,
  hint,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; inside: boolean }>({
    x: 0.72,
    y: 0.5,
    inside: false,
  });
  const rippleRef = useRef<{ x: number; y: number; birthMs: number } | null>(
    null
  );
  const fieldModeRef = useRef<FieldMode>('reticle');

  const [fieldMode, setFieldMode] = useState<FieldMode>('reticle');
  const [isVisible, setIsVisible] = useState(false);
  const [readout, setReadout] = useState({ u: 72, v: 50 });

  useEffect(() => {
    fieldModeRef.current = fieldMode;
  }, [fieldMode]);

  useEffect(() => {
    const target = containerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.05 }
    );
    io.observe(target);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let focusX = 0.72;
    let focusY = 0.5;
    let lastReadoutSync = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = (timeMs: number) => {
      const t = timeMs * 0.001;
      const targetX = pointerRef.current.inside
        ? pointerRef.current.x
        : 0.58 + Math.sin(t * 0.72) * 0.24;
      const targetY = pointerRef.current.inside
        ? pointerRef.current.y
        : 0.48 + Math.cos(t * 0.95) * 0.16;

      focusX += (targetX - focusX) * (prefersReduced ? 1 : 0.12);
      focusY += (targetY - focusY) * (prefersReduced ? 1 : 0.12);

      if (timeMs - lastReadoutSync > 120) {
        lastReadoutSync = timeMs;
        setReadout({
          u: Math.round(focusX * 100),
          v: Math.round(focusY * 100),
        });
      }

      ctx.clearRect(0, 0, width, height);

      const activeMode = fieldModeRef.current;
      const glyphs =
        activeMode === 'iris'
          ? GLYPHS_IRIS
          : activeMode === 'vectors'
            ? GLYPHS_VECTORS
            : GLYPHS_RETICLE;

      const cellSize = width < 640 ? 22 : 24;
      const cols = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      const fx = focusX * width;
      const fy = focusY * height;
      const radius = Math.min(width, height) * 0.52;

      const ripple = rippleRef.current;
      const rippleAge = ripple ? (timeMs - ripple.birthMs) * 0.001 : 99;
      const rippleRadius = rippleAge * 420;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 13px "Plus Jakarta Sans", monospace';

      for (let r = 0; r < rows; r++) {
        const py = r * cellSize + cellSize * 0.5;
        for (let c = 0; c < cols; c++) {
          const px = c * cellSize + cellSize * 0.5;
          const dx = px - fx;
          const dy = py - fy;
          const dist = Math.hypot(dx, dy);
          const proximity = Math.max(0, 1 - dist / radius);

          let waveRipple =
            0.5 + 0.5 * Math.sin(dist * 0.045 - t * 2.4 + (c + r) * 0.15);

          if (ripple && rippleAge < 1.35) {
            const rDist = Math.hypot(px - ripple.x * width, py - ripple.y * height);
            const ringDelta = Math.abs(rDist - rippleRadius);
            if (ringDelta < 56) {
              waveRipple = Math.min(1, waveRipple + (1 - ringDelta / 56) * 0.85);
            }
          }

          const energy = Math.min(
            1,
            proximity * 0.82 + proximity * waveRipple * 0.28
          );

          const glyphIdx = Math.min(
            glyphs.length - 1,
            Math.floor(energy * glyphs.length)
          );
          const glyph = glyphs[glyphIdx];

          if (proximity > 0.62) {
            ctx.fillStyle =
              activeMode === 'iris'
                ? `rgba(125, 211, 252, ${0.48 + proximity * 0.52})`
                : activeMode === 'vectors'
                  ? `rgba(251, 191, 36, ${0.42 + proximity * 0.54})`
                  : `rgba(92, 184, 245, ${0.44 + proximity * 0.55})`;
          } else if (proximity > 0.2) {
            ctx.fillStyle = `rgba(43, 113, 168, ${0.26 + proximity * 0.48})`;
          } else {
            ctx.fillStyle = 'rgba(200, 218, 232, 0.22)';
          }

          ctx.fillText(glyph, px, py);
        }
      }

      // Crisp optical target ring & crosshairs around gaze focus
      ctx.strokeStyle = 'rgba(124, 235, 255, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(fx, fy, 20, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(124, 235, 255, 0.22)';
      ctx.beginPath();
      ctx.arc(fx, fy, 36, 0, Math.PI * 2);
      ctx.stroke();

      if (isVisible && !prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) {
      draw(0);
    } else if (isVisible) {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isVisible]);

  const updatePointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    pointerRef.current = {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      inside: true,
    };
  };

  const triggerRipple = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    rippleRef.current = {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
      birthMs: performance.now(),
    };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onClick={(e) => triggerRipple(e.clientX, e.clientY)}
      onPointerLeave={() => {
        pointerRef.current.inside = false;
      }}
      className="relative overflow-hidden rounded-xl border border-wave-900/25 bg-[#091827] text-white cursor-crosshair"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Contrast veil on left text column so copy remains crystal-clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#091827]/95 via-[#091827]/74 to-transparent"
      />

      <div className="relative z-10 p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-medium text-wave-200 tracking-wide">
            {eyebrow}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white headline-balance">
            {title}
          </h3>
          <p className="text-sm sm:text-base leading-relaxed text-white/80 max-w-xl">
            {description}
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col lg:items-end gap-3">
          <div
            role="group"
            aria-label="Optical grid modes"
            className="inline-flex items-center gap-1 p-1 rounded-lg border border-white/15 bg-white/5"
            onClick={(e) => e.stopPropagation()}
          >
            {(
              [
                { id: 'reticle', label: 'Reticle Field' },
                { id: 'iris', label: 'Iris Matrix' },
                { id: 'vectors', label: 'Beam Vectors' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setFieldMode(m.id)}
                aria-pressed={fieldMode === m.id}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  fieldMode === m.id
                    ? 'bg-wave-700 text-white shadow-xs'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <p className="text-xs font-medium text-wave-200/90 border border-white/15 bg-white/5 rounded-lg px-4 py-2.5 tabular-nums">
            {hint} · ({readout.u}%, {readout.v}%)
          </p>
        </div>
      </div>
    </div>
  );
};
