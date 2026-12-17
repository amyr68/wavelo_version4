import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

export interface TeamMemberItem {
  index: string;
  name: string;
  role: string;
  bio: string;
  imageSrc: string;
}

interface TeamScrollGalleryProps {
  eyebrow: string;
  title: string;
  lead: string;
  members: TeamMemberItem[];
  language?: 'en' | 'nl';
}

const DISCIPLINES_EN = [
  'Optical Architecture',
  'Computer Vision',
  '2-DOF Mechatronics',
  'Hardware Operations',
];

const DISCIPLINES_NL = [
  'Optische Architectuur',
  'Computer Vision',
  '2-DOF Mechatronica',
  'Hardware Operaties',
];

/**
 * Interactive Expanding Architectural Spotlight Showcase.
 * Desktop renders 4 vertical full-bleed photographic curtain plates that smoothly
 * expand on click/hover with a pointer-reactive optical crosshair and unboxed editorial dossier.
 * Mobile & tablet render a clean spotlight card paired with a 4-portrait thumbnail dock.
 */
export const TeamScrollGallery: React.FC<TeamScrollGalleryProps> = ({
  eyebrow,
  title,
  lead,
  members,
  language = 'en',
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [pointer, setPointer] = useState({ x: 50, y: 38, inside: false });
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
      setActiveIdx(idx);
      hoverTimerRef.current = null;
    }, 115);
  };

  const handlePanelSelect = (idx: number) => {
    cancelHoverIntent();
    setActiveIdx(idx);
  };

  const isNl = language === 'nl';
  const disciplines = isNl ? DISCIPLINES_NL : DISCIPLINES_EN;
  const activeMember = members[activeIdx] ?? members[0];
  const activeDiscipline = disciplines[activeIdx] ?? disciplines[0];

  const handlePrev = () => {
    cancelHoverIntent();
    setActiveIdx((i) => (i > 0 ? i - 1 : members.length - 1));
  };

  const handleNext = () => {
    cancelHoverIntent();
    setActiveIdx((i) => (i < members.length - 1 ? i + 1 : 0));
  };

  const handleStageKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    }
  };

  if (!activeMember) return null;

  return (
    <section
      aria-label={title}
      className="border-t border-dawn-300 bg-[#edf1f5]/60 py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-8 space-y-8">
        {/* Editorial Section Header + Navigation Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-wave-700 tracking-wide">
              {eyebrow}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-semibold tracking-tight text-dawn-900 headline-balance leading-[1.14]">
              {title}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-dawn-600">
              {lead}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-end shrink-0">
            <span className="text-xs font-semibold text-wave-800 tabular-nums">
              0{activeIdx + 1} / 0{members.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={isNl ? 'Vorig teamlid' : 'Previous team member'}
                className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-lg border border-dawn-300 bg-white text-dawn-800 hover:border-wave-700 hover:text-wave-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={isNl ? 'Volgend teamlid' : 'Next team member'}
                className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-lg border border-dawn-300 bg-white text-dawn-800 hover:border-wave-700 hover:text-wave-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* DESKTOP (lg+): Expanding Architectural Vertical Curtain Stage */}
        <div
          onKeyDown={handleStageKeyDown}
          onMouseLeave={cancelHoverIntent}
          className="hidden lg:flex h-[500px] xl:h-[530px] rounded-2xl overflow-hidden border border-dawn-300 bg-[#071320] divide-x divide-white/15 shadow-sm"
        >
          {members.map((member, idx) => {
            const isExpanded = idx === activeIdx;
            const discipline = disciplines[idx] ?? 'Tilburg Studio';

            return (
              <div
                key={member.index}
                role="button"
                tabIndex={0}
                aria-expanded={isExpanded}
                aria-label={`${member.name} — ${member.role}`}
                onClick={() => handlePanelSelect(idx)}
                onMouseEnter={() => handlePanelHoverIntent(idx)}
                onMouseLeave={cancelHoverIntent}
                onFocus={() => handlePanelSelect(idx)}
                onPointerMove={(e) => {
                  if (!isExpanded) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setPointer({
                    x: Math.max(
                      0,
                      Math.min(100, ((e.clientX - r.left) / Math.max(r.width, 1)) * 100)
                    ),
                    y: Math.max(
                      0,
                      Math.min(100, ((e.clientY - r.top) / Math.max(r.height, 1)) * 100)
                    ),
                    inside: true,
                  });
                }}
                onPointerLeave={() => {
                  if (isExpanded) setPointer((p) => ({ ...p, inside: false }));
                }}
                className={`group relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-300 transition-[flex-grow] duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[flex-grow] ${
                  isExpanded
                    ? 'flex-[3.4]'
                    : 'flex-[0.78] hover:flex-[0.94]'
                }`}
              >
                {/* Full-Bleed Architectural Portrait */}
                <ResilientImage
                  src={member.imageSrc}
                  alt={`${member.name} — ${member.role}`}
                  aspectClassName="h-full w-full"
                  fallbackTitle={member.name}
                  priority
                  className={`w-full h-full object-cover object-[50%_14%] transform-gpu will-change-transform transition-[transform,filter] duration-[1250ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                      ? 'scale-100 brightness-100'
                      : 'scale-[1.045] brightness-[0.65] grayscale-[18%] group-hover:scale-[1.02] group-hover:brightness-[0.84] group-hover:grayscale-0'
                  }`}
                />

                {/* Calibrated Contrast Atmospheric Scrim */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-[700ms] ease-out ${
                    isExpanded
                      ? 'bg-gradient-to-t from-[#06121e]/95 via-[#06121e]/42 to-[#06121e]/15 opacity-100'
                      : 'bg-gradient-to-t from-[#06121e]/92 via-[#06121e]/38 to-[#06121e]/55 opacity-100'
                  }`}
                />

                {/* Pointer-Reactive Subtle Optical Calibration Illumination & Reticle (Active Panel Only) */}
                {isExpanded && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                      style={{
                        opacity: pointer.inside ? 0.95 : 0.25,
                        background: `radial-gradient(380px circle at ${pointer.x}% ${pointer.y}%, rgba(91, 176, 240, 0.16), transparent 65%)`,
                      }}
                    />
                    {pointer.inside && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sky-300/45 flex items-center justify-center transition-[left,top] duration-150 ease-out"
                        style={{
                          left: `${pointer.x}%`,
                          top: `${pointer.y}%`,
                        }}
                      >
                        <div className="w-1 h-1 rounded-full bg-sky-200/80" />
                      </div>
                    )}
                  </>
                )}

                {/* Top Corner Index & Expand Cue */}
                <div className="absolute inset-x-0 top-0 p-5 flex items-center justify-between text-xs font-semibold tabular-nums">
                  <span
                    className={`transition-colors duration-500 ${
                      isExpanded ? 'text-sky-300' : 'text-white/75 group-hover:text-white'
                    }`}
                  >
                    {member.index}
                  </span>

                  {!isExpanded && (
                    <ArrowUpRight
                      className="w-4 h-4 text-white/50 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-500"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Collapsed Vertical Nameplate */}
                <div
                  aria-hidden={isExpanded}
                  className={`pointer-events-none absolute inset-x-0 bottom-6 flex justify-center transition-opacity duration-500 ease-out ${
                    isExpanded ? 'opacity-0' : 'opacity-100'
                  }`}
                >
                  <span className="[writing-mode:vertical-rl] rotate-180 font-display text-sm font-medium tracking-wide text-white/90 whitespace-nowrap">
                    {member.name}
                  </span>
                </div>

                {/* Expanded Specialist Dossier Typography */}
                <div
                  className={`absolute inset-x-0 bottom-0 p-7 xl:p-8 transform-gpu transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExpanded
                      ? 'opacity-100 translate-y-0 pointer-events-auto'
                      : 'opacity-0 translate-y-4 pointer-events-none'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-200/90 tabular-nums">
                    <span>{discipline}</span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <span>Tilburg Lab</span>
                  </div>

                  <h3 className="mt-2 font-display text-2xl xl:text-[1.85rem] font-semibold tracking-tight text-white leading-tight">
                    {member.name}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-sky-300">
                    {member.role}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-white/85 max-w-lg">
                    {member.bio}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP (lg+): Quick Architectural Ledger Row */}
        <div className="hidden lg:grid lg:grid-cols-4 gap-5 pt-2">
          {members.map((member, idx) => {
            const active = idx === activeIdx;
            const discipline = disciplines[idx] ?? 'Tilburg Lab';
            return (
              <button
                key={member.index}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-pressed={active}
                className="group text-left pt-3 border-t-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 rounded-b-sm"
                style={{
                  borderColor: active ? '#1D5B8C' : 'rgba(184, 196, 209, 0.55)',
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={`font-display text-sm font-semibold transition-colors truncate ${
                      active
                        ? 'text-wave-800'
                        : 'text-dawn-800 group-hover:text-wave-700'
                    }`}
                  >
                    {member.name}
                  </span>
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 ${
                      active ? 'text-wave-700' : 'text-dawn-500'
                    }`}
                  >
                    {member.index}
                  </span>
                </div>
                <span className="block text-xs text-dawn-600 mt-0.5 truncate">
                  {discipline}
                </span>
              </button>
            );
          })}
        </div>

        {/* MOBILE & TABLET (< lg): Unclipped Spotlight Card + 4-Portrait Thumbnail Dock */}
        <div className="lg:hidden space-y-4">
          <article className="overflow-hidden rounded-2xl border border-dawn-300 bg-[#071320] text-white shadow-xs">
            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-[#0a1622]">
              <ResilientImage
                src={activeMember.imageSrc}
                alt={`${activeMember.name} — ${activeMember.role}`}
                aspectClassName="h-full w-full"
                fallbackTitle={activeMember.name}
                className="w-full h-full object-cover object-[50%_14%] block"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071320] via-transparent to-[#071320]/25"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-sky-200/90 tabular-nums">
                <span>{activeMember.index}</span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span>{activeDiscipline}</span>
                <span aria-hidden="true" className="text-white/35">
                  ·
                </span>
                <span>Tilburg Lab</span>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white">
                {activeMember.name}
              </h3>

              <p className="text-xs sm:text-sm font-medium text-sky-300">
                {activeMember.role}
              </p>

              <p className="text-sm leading-relaxed text-white/82 pt-0.5">
                {activeMember.bio}
              </p>
            </div>
          </article>

          {/* 4-Portrait Interactive Thumbnail Dock */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {members.map((member, idx) => {
              const active = idx === activeIdx;
              const shortName = member.name.replace(/^Dr\.\s+/i, '').split(' ')[0];
              return (
                <button
                  key={member.index}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-pressed={active}
                  className={`group text-left rounded-xl border overflow-hidden transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 ${
                    active
                      ? 'border-wave-700 bg-white ring-1 ring-wave-700/30 shadow-xs'
                      : 'border-dawn-300 bg-white/80 hover:border-wave-600'
                  }`}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-dawn-200">
                    <ResilientImage
                      src={member.imageSrc}
                      alt={member.name}
                      aspectClassName="h-full w-full"
                      fallbackTitle={member.name}
                      className={`w-full h-full object-cover object-[50%_15%] transition-transform duration-300 ${
                        active ? 'scale-100' : 'opacity-80 group-hover:opacity-100'
                      }`}
                    />
                  </div>
                  <div className="px-2 py-2 min-w-0">
                    <span className="block text-[10px] font-semibold text-wave-700 tabular-nums">
                      {member.index}
                    </span>
                    <span className="block font-display text-xs font-semibold text-dawn-900 truncate">
                      {shortName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
