import React, { useEffect, useRef, useState } from 'react';
import { Cpu, Layers, MoveHorizontal, Sparkles } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

export interface ProductSpecRow {
  parameter: string;
  value: string;
  notes: string;
}

interface ProductSpecMatrixProps {
  title: string;
  specs: ProductSpecRow[];
  language?: 'en' | 'nl';
}

const ASCII_MODES = [
  ['·', '∘', '+', '◦', '◎', '◉', '╋'], // Rail envelope
  ['─', '╲', '╱', '┼', '╳', '◈', '╬'], // 2-DOF vectors
  ['.', ':', '∗', '◈', '◉', '❖', '✦'], // 850nm IR glint
  ['░', '▒', '▓', '▪', '■', '◆', '❖'], // Finish lattice
];

/**
 * ReactBits ascii-tiles + 21st.dev Interactive Hardware Specification Matrix.
 * Clicking or hovering any specification card reconfigures the live ASCII optical wave matrix
 * above it while presenting Uiverse-inspired micro-gauges and material swatches.
 */
export const ProductSpecMatrix: React.FC<ProductSpecMatrixProps> = ({
  title,
  specs,
  language = 'en',
}) => {
  const isNl = language === 'nl';
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.65, y: 0.5, inside: false });
  const activeIdxRef = useRef(0);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    activeIdxRef.current = selectedIdx;
  }, [selectedIdx]);

  useEffect(() => {
    const el = canvasBoxRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = canvasBoxRef.current;
    if (!canvas || !box) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let fx = 0.65;
    let fy = 0.5;

    const resize = () => {
      const rect = box.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = (ms: number) => {
      const t = ms * 0.001;
      const modeIdx = activeIdxRef.current % ASCII_MODES.length;
      const glyphs = ASCII_MODES[modeIdx];

      const tx = pointerRef.current.inside
        ? pointerRef.current.x
        : 0.55 + Math.sin(t * 0.8 + modeIdx) * 0.25;
      const ty = pointerRef.current.inside
        ? pointerRef.current.y
        : 0.5 + Math.cos(t * 1.1) * 0.18;

      fx += (tx - fx) * (prefersReduced ? 1 : 0.14);
      fy += (ty - fy) * (prefersReduced ? 1 : 0.14);

      ctx.clearRect(0, 0, width, height);

      const cell = width < 640 ? 22 : 24;
      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const cx = fx * width;
      const cy = fy * height;
      const radius = Math.min(width, height) * 0.56;

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '600 13px "Plus Jakarta Sans", monospace';

      for (let r = 0; r < rows; r++) {
        const py = r * cell + cell * 0.5;
        for (let c = 0; c < cols; c++) {
          const px = c * cell + cell * 0.5;
          const dist = Math.hypot(px - cx, py - cy);
          const prox = Math.max(0, 1 - dist / radius);
          const wave = 0.5 + 0.5 * Math.sin(dist * 0.05 - t * 2.5 + modeIdx);
          const e = Math.min(1, prox * 0.8 + prox * wave * 0.3);
          const g = glyphs[Math.min(glyphs.length - 1, Math.floor(e * glyphs.length))];

          if (prox > 0.58) {
            ctx.fillStyle =
              modeIdx === 1
                ? `rgba(125, 211, 252, ${0.46 + prox * 0.54})`
                : modeIdx === 2
                  ? `rgba(251, 191, 36, ${0.42 + prox * 0.55})`
                  : `rgba(92, 184, 245, ${0.46 + prox * 0.54})`;
          } else if (prox > 0.18) {
            ctx.fillStyle = `rgba(43, 113, 168, ${0.26 + prox * 0.5})`;
          } else {
            ctx.fillStyle = 'rgba(200, 218, 232, 0.2)';
          }

          ctx.fillText(g, px, py);
        }
      }

      if (visible && !prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    if (prefersReduced) {
      draw(0);
    } else if (visible) {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  const icons = [MoveHorizontal, Cpu, Sparkles, Layers];
  const barPcts = [100, 82, 90, 76];
  const activeSpec = specs[selectedIdx] ?? specs[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-wave-700">
            {isNl ? 'Optische & Mechanische Envelope' : 'Optical & Mechanical Envelope'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-dawn-900">
            {title}
          </h2>
        </div>

        <span className="text-xs font-medium text-dawn-600">
          {isNl
            ? 'Klik op een specificatie om het ASCII-optiekveld te schakelen'
            : 'Click any spec tile to inspect its optical matrix signature'}
        </span>
      </div>

      {/* Live ReactBits Ascii-Tiles Optical Telemetry Header Card */}
      <div
        ref={canvasBoxRef}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointerRef.current = {
            x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
            y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
            inside: true,
          };
        }}
        onPointerLeave={() => {
          pointerRef.current.inside = false;
        }}
        className="relative overflow-hidden rounded-2xl border border-wave-900/30 bg-[#081624] text-white cursor-crosshair"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#081624]/95 via-[#081624]/75 to-transparent"
        />

        <div className="relative z-10 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-1.5 max-w-xl min-w-0">
            <p className="text-xs font-semibold text-sky-300 tabular-nums">
              SPEC 0{selectedIdx + 1} / 0{specs.length} · {activeSpec?.parameter}
            </p>
            <p className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-white tabular-nums">
              {activeSpec?.value}
            </p>
            <p className="text-sm text-white/80 leading-relaxed">
              {activeSpec?.notes}
            </p>
          </div>

          {/* Interactive Material Swatch Strip when Finish card active, or Coordinate Lock */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {selectedIdx === 3 ? (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/15">
                <span className="w-4 h-4 rounded-full bg-[#1D5B8C] border border-white/50" />
                <span className="w-4 h-4 rounded-full bg-[#F6F7F9] border border-white/50" />
                <span className="w-4 h-4 rounded-full bg-[#E86F1A] border border-white/50" />
                <span className="text-xs font-medium text-white/90 pl-1">
                  CNC Anodized
                </span>
              </div>
            ) : (
              <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-medium text-wave-100 tabular-nums">
                {isNl ? 'Beweeg cursor over ASCII-raster' : 'Move cursor across ASCII field'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Interactive 4-Column Bento Cards (Replacing Plain Table) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {specs.map((row, idx) => {
          const Icon = icons[idx % icons.length];
          const isSelected = idx === selectedIdx;
          const pct = barPcts[idx % barPcts.length];
          return (
            <button
              key={row.parameter}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="w-full h-full flex text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 rounded-xl"
            >
              <SpotlightCard
                className={`w-full p-5 h-full flex flex-col justify-between gap-4 transition-colors ${
                  isSelected
                    ? 'border-wave-700 bg-white shadow-[0_14px_34px_-16px_rgba(29,91,140,0.3)]'
                    : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-wave-50 border border-wave-200 text-wave-700">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <span className="text-[11px] font-semibold text-dawn-500 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-dawn-600">
                      {row.parameter}
                    </p>
                    <p className="mt-0.5 font-display text-xl font-semibold text-wave-800 tabular-nums">
                      {row.value}
                    </p>
                  </div>

                  <p className="text-xs leading-relaxed text-dawn-600">
                    {row.notes}
                  </p>
                </div>

                {/* Micro Tolerance Progress Gauge */}
                <div className="pt-2 border-t border-dawn-200">
                  <div className="h-1 w-full rounded-full bg-dawn-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#1d5b8c] to-[#5bb0f0]'
                          : 'bg-wave-600/60'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </SpotlightCard>
            </button>
          );
        })}
      </div>
    </div>
  );
};
