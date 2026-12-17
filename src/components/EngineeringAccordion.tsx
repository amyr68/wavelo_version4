import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SubsystemChapter } from '../i18n/translations';
import { CameraPresetId, SceneModeId } from './EyeTrackerScene';
import { PrecisionButton } from './PrecisionButton';
import { ResilientImage } from './ResilientImage';

interface EngineeringAccordionProps {
  chapters: SubsystemChapter[];
  onInspect: (preset: CameraPresetId, mode?: SceneModeId) => void;
}

/**
 * 21st.dev / ReactBits-inspired Expanding Architectural Image Accordion.
 * Desktop renders interactive side-by-side panels that smoothly unfold at a
 * calm natural pace via GPU-composited transforms and hover-intent buffering;
 * mobile renders clean collapsible accordion rows.
 */
export const EngineeringAccordion: React.FC<EngineeringAccordionProps> = ({
  chapters,
  onInspect,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const hoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const cancelHoverIntent = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handlePanelHoverIntent = (idx: number) => {
    cancelHoverIntent();
    hoverTimerRef.current = window.setTimeout(() => {
      setActiveIndex(idx);
      hoverTimerRef.current = null;
    }, 115);
  };

  const handlePanelSelect = (idx: number) => {
    cancelHoverIntent();
    setActiveIndex(idx);
  };

  return (
    <div className="space-y-4">
      {/* Desktop Expanding Horizontal Image Accordion */}
      <div
        onMouseLeave={cancelHoverIntent}
        className="hidden lg:flex items-stretch gap-3 h-[470px]"
      >
        {chapters.map((chapter, idx) => {
          const isOpen = idx === activeIndex;
          return (
            <div
              key={chapter.index}
              role="button"
              tabIndex={0}
              aria-expanded={isOpen}
              onClick={() => handlePanelSelect(idx)}
              onMouseEnter={() => handlePanelHoverIntent(idx)}
              onMouseLeave={cancelHoverIntent}
              onFocus={() => handlePanelSelect(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handlePanelSelect(idx);
                }
              }}
              className={`group relative overflow-hidden rounded-xl border transition-[flex-grow,border-color,box-shadow] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[flex-grow] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 ${
                isOpen
                  ? 'flex-[3.4] border-wave-700/70 shadow-[0_24px_48px_-20px_rgba(8,23,38,0.35)]'
                  : 'flex-[1] border-dawn-300 hover:flex-[1.08] hover:border-wave-600/60'
              }`}
            >
              <ResilientImage
                src={chapter.imageSrc}
                alt={chapter.imageAlt}
                aspectClassName="h-full w-full"
                fallbackTitle={chapter.title}
                priority
                className={`w-full h-full object-cover transform-gpu will-change-transform transition-[transform,filter] duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? 'scale-100 brightness-100'
                    : 'scale-[1.045] brightness-[0.80] group-hover:scale-[1.02] group-hover:brightness-[0.92]'
                }`}
              />

              {/* Directional dark gradient veil for WCAG AA readability */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-[700ms] ease-out ${
                  isOpen
                    ? 'bg-gradient-to-t from-[#071320]/95 via-[#071320]/58 via-50% to-[#071320]/20 opacity-100'
                    : 'bg-gradient-to-t from-[#071320]/90 via-[#071320]/45 to-[#071320]/25 opacity-100'
                }`}
              />

              {/* Panel Top Index */}
              <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2 text-xs font-medium text-wave-200">
                <span className="tabular-nums">{chapter.index}</span>
                <span
                  className={`truncate text-white/80 transition-opacity duration-500 ${
                    isOpen ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  {chapter.eyebrow}
                </span>
              </div>

              {/* Persistent Crossfading Collapsed Label */}
              <div
                aria-hidden={isOpen}
                className={`pointer-events-none absolute inset-x-5 bottom-6 transition-opacity duration-500 ease-out ${
                  isOpen ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <h3 className="font-display text-base font-semibold text-white leading-snug line-clamp-2">
                  {chapter.title}
                </h3>
              </div>

              {/* Persistent Smooth Expanded Architectural Readout */}
              <div
                aria-hidden={!isOpen}
                className={`absolute inset-x-6 bottom-6 space-y-3.5 max-w-xl transform-gpu transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 translate-y-4 pointer-events-none'
                }`}
              >
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white headline-balance">
                  {chapter.title}
                </h3>
                <p className="text-sm leading-relaxed text-white/85">
                  {chapter.description}
                </p>
                <p className="pt-2.5 border-t border-white/15 text-xs leading-relaxed text-wave-100">
                  {chapter.motionDetail}
                </p>
                <div className="pt-1">
                  <PrecisionButton
                    variant="primary"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect(chapter.preset, chapter.mode);
                    }}
                  >
                    <span>{chapter.inspectLabel}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </PrecisionButton>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile & Tablet Clean Interactive Accordion */}
      <div className="lg:hidden space-y-3">
        {chapters.map((chapter, idx) => {
          const isOpen = idx === activeIndex;
          return (
            <div
              key={chapter.index}
              className={`rounded-xl border overflow-hidden transition-colors duration-200 ${
                isOpen
                  ? 'border-wave-700 bg-white shadow-xs'
                  : 'border-dawn-300 bg-dawn-50'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setActiveIndex(idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="text-xs font-semibold text-wave-700 tabular-nums shrink-0">
                    {chapter.index}
                  </span>
                  <span className="font-display text-base font-semibold text-dawn-900 truncate">
                    {chapter.title}
                  </span>
                </div>
                <span className="text-xs font-medium text-wave-700 shrink-0">
                  {isOpen ? '−' : '+'}
                </span>
              </button>

              {isOpen && (
                <div className="px-5 pb-5 space-y-4">
                  <div className="overflow-hidden rounded-lg border border-dawn-200">
                    <ResilientImage
                      src={chapter.imageSrc}
                      alt={chapter.imageAlt}
                      aspectClassName="aspect-[16/9]"
                      fallbackTitle={chapter.title}
                      className="w-full aspect-[16/9] object-cover block"
                    />
                  </div>
                  <p className="text-sm leading-relaxed text-dawn-700">
                    {chapter.description}
                  </p>
                  <p className="text-xs leading-relaxed text-dawn-600 pt-2 border-t border-dawn-200">
                    {chapter.motionDetail}
                  </p>
                  <PrecisionButton
                    variant="surface"
                    onClick={() => onInspect(chapter.preset, chapter.mode)}
                  >
                    <span>{chapter.inspectLabel}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </PrecisionButton>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
