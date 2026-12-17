import React, { useState } from 'react';
import { Crosshair, MoveHorizontal, Sliders } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface DofCardItem {
  index: string;
  title: string;
  axisLabel: string;
  description: string;
}

interface ProductDofBentoProps {
  kinematicsTitle: string;
  kinematicsBody: string;
  dofCards: DofCardItem[];
  language?: 'en' | 'nl';
}

/**
 * 21st.dev + Uiverse-inspired interactive 2-DOF Mechanical Bento Grid.
 * Card 01 embeds a tactile miniature linear rail shuttle the user can glide from -540 to +540mm;
 * Card 02 embeds an interactive optical gimbal crosshair dial reacting to cursor offset.
 */
export const ProductDofBento: React.FC<ProductDofBentoProps> = ({
  kinematicsTitle,
  kinematicsBody,
  dofCards,
  language = 'en',
}) => {
  const [miniRailX, setMiniRailX] = useState(0); // -540 .. +540
  const [dialAim, setDialAim] = useState({ x: 0, y: 0, active: false });

  const isNl = language === 'nl';
  const card1 = dofCards[0];
  const card2 = dofCards[1];

  const handleDialMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
    setDialAim({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
      active: true,
    });
  };

  const shuttlePct = ((miniRailX + 540) / 1080) * 100;
  const yawReadout = Math.round(dialAim.x * 32 * 10) / 10;
  const pitchReadout = Math.round((-22 + dialAim.y * 10) * 10) / 10;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
      {/* Left Architectural Thesis Column */}
      <div className="lg:col-span-4 flex flex-col justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-wave-700">
            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isNl ? 'Mechanische Architectuur' : 'Kinematic Architecture'}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-dawn-900 headline-balance">
            {kinematicsTitle}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-dawn-600">
            {kinematicsBody}
          </p>
        </div>

        {/* Crisp Uiverse-style Tactile Telemetry Readout Block */}
        <div className="rounded-xl border border-dawn-300 bg-white p-4 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between text-xs">
            <span className="text-dawn-600">
              {isNl ? 'Slaglengte-omvang' : 'Horizontal Gantry Span'}
            </span>
            <span className="font-display font-semibold text-wave-800 tabular-nums">
              1,080 mm
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-dawn-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#1d5b8c] to-[#5bb0f0] transition-all duration-200"
              style={{ width: `${Math.max(12, shuttlePct)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-dawn-500 tabular-nums">
            <span>−540 mm</span>
            <span>
              {miniRailX > 0 ? `+${miniRailX}` : miniRailX} mm
            </span>
            <span>+540 mm</span>
          </div>
        </div>
      </div>

      {/* Right Interactive 2-DOF Tactile Cards */}
      <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 01: Interactive Linear Rail Shuttle Widget */}
        {card1 && (
          <SpotlightCard className="p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-wave-700 tabular-nums">
                  {card1.index}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-wave-50 border border-wave-200 text-wave-800 font-medium tabular-nums">
                  {card1.axisLabel}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-dawn-900">
                {card1.title}
              </h3>
              <p className="text-sm leading-relaxed text-dawn-600">
                {card1.description}
              </p>
            </div>

            {/* Interactive Brushed Rail Track Widget */}
            <div className="rounded-xl bg-[#091827] border border-wave-900/30 p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-wave-200 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <MoveHorizontal className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>{isNl ? 'Sleep railwagen' : 'Slide Carriage'}</span>
                </span>
                <span className="font-semibold text-white">
                  {miniRailX > 0 ? `+${miniRailX}` : miniRailX} mm
                </span>
              </div>

              <div className="relative h-11 flex items-center touch-none">
                {/* Aluminum extrusion groove track */}
                <div className="w-full h-2 rounded-full bg-slate-700 border border-slate-600 relative overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#1d5b8c] to-[#6ec4ff]"
                    style={{ width: `${shuttlePct}%` }}
                  />
                </div>

                {/* Tactile CNC Wave Blue Carriage Block riding along track */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-6 rounded-md bg-[#1D5B8C] border border-sky-300/80 shadow-[0_4px_14px_rgba(56,189,248,0.45)] flex items-center justify-center text-[9px] font-bold tracking-wider text-white"
                  style={{ left: `calc(${shuttlePct}% * 0.84 + 8%)` }}
                >
                  X-AXIS
                </div>

                <input
                  type="range"
                  min={-540}
                  max={540}
                  step={10}
                  value={miniRailX}
                  onChange={(e) => setMiniRailX(Number(e.target.value))}
                  aria-label="Test DOF-1 lateral carriage slider"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                />
              </div>
            </div>
          </SpotlightCard>
        )}

        {/* Card 02: Cursor-Tracking Optical Gimbal Reticle Widget */}
        {card2 && (
          <SpotlightCard className="p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-wave-700 tabular-nums">
                  {card2.index}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-wave-50 border border-wave-200 text-wave-800 font-medium tabular-nums">
                  {card2.axisLabel}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-dawn-900">
                {card2.title}
              </h3>
              <p className="text-sm leading-relaxed text-dawn-600">
                {card2.description}
              </p>
            </div>

            {/* Interactive 2-Axis Gimbal Vector Scope */}
            <div
              onPointerDown={handleDialMove}
              onPointerMove={handleDialMove}
              onPointerLeave={() => setDialAim({ x: 0, y: 0, active: false })}
              className="relative rounded-xl bg-[#091827] border border-wave-900/30 p-4 overflow-hidden cursor-crosshair select-none touch-none"
            >
              <div className="flex items-center justify-between text-[11px] text-wave-200 tabular-nums mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                  <span>{isNl ? 'Richt met cursor' : 'Aim Gimbal Axis'}</span>
                </span>
                <span className="font-semibold text-white">
                  {yawReadout}° / {pitchReadout}°
                </span>
              </div>

              <div className="relative h-11 flex items-center justify-center">
                {/* Crosshair horizon rule */}
                <div className="w-full h-px bg-sky-400/25" />
                <div className="absolute inset-y-0 left-1/2 w-px bg-sky-400/25" />

                {/* Moving Sapphire Gimbal Lock Ring */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-sky-300 bg-[#1d5b8c]/65 flex items-center justify-center transition-[left,top] duration-75 ease-out"
                  style={{
                    left: `calc(50% + ${dialAim.x * 40}%)`,
                    top: `calc(50% + ${dialAim.y * 30}%)`,
                  }}
                >
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              </div>
            </div>
          </SpotlightCard>
        )}
      </div>
    </div>
  );
};
