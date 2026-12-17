import React, { useEffect, useRef, useState } from 'react';

export interface HeroCameraCopy {
  ariaLabel: string;
  badge: string;
  greetings: string[];
  scrollDownLine: string;
  scrollUpLine: string;
  hoverFocusLine: string;
}

interface HeroInteractiveEyeProps {
  label?: string;
  cameraCopy?: HeroCameraCopy;
}

const DEFAULT_COPY: HeroCameraCopy = {
  ariaLabel:
    'Interactive 2D WaveloT camera looking at you, greeting you, and tracking your cursor and scroll',
  badge: 'WAVELO CAM · ONLINE',
  greetings: [
    'Hello there! Welcome to WaveloT — how are you doing today?',
    'Nice to meet you! My 2D lens follows wherever you point or scroll.',
    'Hope you are having a great day! Scroll down to explore the studio.',
  ],
  scrollDownLine:
    'Scrolling down? I am looking right toward that area with you!',
  scrollUpLine:
    'Welcome back to the top! How is everything looking so far?',
  hoverFocusLine:
    'Right here with you! Move your mouse or scroll and watch me follow.',
};

/**
 * Interactive 2D Optical Camera mounted on a sleek monitor-top clip.
 * Stares forward at the viewer, tracks both pointer coordinates and mouse scroll
 * direction/areas smoothly in 2D, and greets, welcomes, and checks in bilingually (EN / NL).
 */
export const HeroInteractiveEye: React.FC<HeroInteractiveEyeProps> = ({
  label,
  cameraCopy = DEFAULT_COPY,
}) => {
  const headGroupRef = useRef<SVGGElement | null>(null);
  const lensGroupRef = useRef<SVGGElement | null>(null);
  const reticleRingRef = useRef<SVGGElement | null>(null);

  const [greetingIdx, setGreetingIdx] = useState(0);
  const [reactionMode, setReactionMode] = useState<
    'idle' | 'scroll_down' | 'scroll_up' | 'hover'
  >('idle');
  const reactionTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);

  // Cycle warm greeting / welcome / how-are-you lines when idle
  useEffect(() => {
    setGreetingIdx(0);
    setReactionMode('idle');
    const id = window.setInterval(() => {
      setGreetingIdx((prev) => (prev + 1) % cameraCopy.greetings.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [cameraCopy]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    lastScrollYRef.current = window.scrollY || 0;

    const gazeInput = {
      pointerX: 0,
      pointerY: 0,
      pointerFreshMs: 0,
      scrollAimY: 0,
      scrollFreshMs: 0,
    };

    const triggerReaction = (
      mode: 'scroll_down' | 'scroll_up' | 'hover',
      durationMs = 3000
    ) => {
      setReactionMode(mode);
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
      reactionTimerRef.current = window.setTimeout(() => {
        setReactionMode('idle');
      }, durationMs);
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      gazeInput.pointerX = Math.max(-1, Math.min(1, nx));
      gazeInput.pointerY = Math.max(-1, Math.min(1, ny));
      gazeInput.pointerFreshMs = performance.now();
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 4) return;
      const isDown = e.deltaY > 0;
      gazeInput.scrollAimY = isDown ? 0.92 : -0.78;
      gazeInput.scrollFreshMs = performance.now();
      triggerReaction(isDown ? 'scroll_down' : 'scroll_up', 2800);
    };

    const onScroll = () => {
      const curY = window.scrollY || 0;
      const diff = curY - lastScrollYRef.current;
      lastScrollYRef.current = curY;
      if (Math.abs(diff) < 8) return;
      const isDown = diff > 0;
      gazeInput.scrollAimY = isDown
        ? Math.min(1, 0.45 + Math.min(curY / 600, 0.55))
        : -0.72;
      gazeInput.scrollFreshMs = performance.now();
      triggerReaction(isDown ? 'scroll_down' : 'scroll_up', 2800);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    let frameId = 0;
    let curX = 0;
    let curY = 0;
    let lastMs = performance.now();
    let elapsed = 0;

    const tick = (nowMs: number) => {
      const dt = Math.min((nowMs - lastMs) * 0.001, 0.08);
      lastMs = nowMs;
      elapsed += dt;

      const scrollFresh = nowMs - gazeInput.scrollFreshMs < 2400;
      const pointerFresh = nowMs - gazeInput.pointerFreshMs < 2800;

      let targetX = 0;
      let targetY = 0;

      if (!prefersReduced) {
        if (scrollFresh) {
          // Stare firmly toward the scrolled vertical region while gently tracking cursor X
          targetX = pointerFresh
            ? gazeInput.pointerX * 0.55
            : Math.sin(elapsed * 0.9) * 0.14;
          targetY = gazeInput.scrollAimY;
        } else if (pointerFresh) {
          targetX = gazeInput.pointerX;
          targetY = gazeInput.pointerY;
        } else {
          // Warm, attentive forward stare directly at the user with tiny natural micro-motion
          targetX = Math.sin(elapsed * 0.85) * 0.18;
          targetY = Math.cos(elapsed * 1.1) * 0.12;
        }
      }

      const k = 1 - Math.exp(-9.0 * Math.max(dt, 0.016));
      curX += (targetX - curX) * k;
      curY += (targetY - curY) * k;

      const headTx = curX * 9;
      const headTy = curY * 6;
      const lensTx = curX * 16;
      const lensTy = curY * 12;
      const ringTx = curX * 5;
      const ringTy = curY * 4;

      if (headGroupRef.current) {
        headGroupRef.current.setAttribute(
          'transform',
          `translate(${headTx.toFixed(2)} ${headTy.toFixed(2)})`
        );
      }
      if (lensGroupRef.current) {
        lensGroupRef.current.setAttribute(
          'transform',
          `translate(${lensTx.toFixed(2)} ${lensTy.toFixed(2)})`
        );
      }
      if (reticleRingRef.current) {
        reticleRingRef.current.setAttribute(
          'transform',
          `translate(${ringTx.toFixed(2)} ${ringTy.toFixed(2)})`
        );
      }

      if (!prefersReduced) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      if (reactionTimerRef.current !== null) {
        window.clearTimeout(reactionTimerRef.current);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const activeMessage =
    reactionMode === 'scroll_down'
      ? cameraCopy.scrollDownLine
      : reactionMode === 'scroll_up'
        ? cameraCopy.scrollUpLine
        : reactionMode === 'hover'
          ? cameraCopy.hoverFocusLine
          : cameraCopy.greetings[greetingIdx % cameraCopy.greetings.length];

  const handleInteract = () => {
    setReactionMode('hover');
    setGreetingIdx((prev) => (prev + 1) % cameraCopy.greetings.length);
    if (reactionTimerRef.current !== null) {
      window.clearTimeout(reactionTimerRef.current);
    }
    reactionTimerRef.current = window.setTimeout(() => {
      setReactionMode('idle');
    }, 3200);
  };

  // 12 recessed 850nm IR LEDs around the 2D optical aperture
  const irLeds = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return {
      cx: 160 + Math.cos(a) * 43,
      cy: 124 + Math.sin(a) * 43,
    };
  });

  return (
    <div
      role="region"
      aria-label={label || cameraCopy.ariaLabel}
      onMouseEnter={handleInteract}
      onClick={handleInteract}
      className="relative w-full max-w-[330px] sm:max-w-[360px] flex flex-col items-center select-none cursor-pointer"
    >
      {/* Clean Floating 2D Camera Speech Bubble (Greeting, Welcome & How Are You) */}
      <div className="relative z-10 w-full rounded-xl border border-sky-400/35 bg-[#071524]/92 px-4 py-3 shadow-[0_14px_34px_rgba(3,10,18,0.55)]">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="inline-flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-semibold tracking-wider text-sky-300 font-mono">
              {cameraCopy.badge}
            </span>
          </div>
          {/* Tiny animated voice equalizer bars */}
          <div aria-hidden="true" className="flex items-end gap-0.5 h-3">
            <span className="w-0.5 h-1.5 bg-sky-400/80 rounded-full animate-pulse" />
            <span className="w-0.5 h-3 bg-emerald-400 rounded-full animate-pulse" />
            <span className="w-0.5 h-2 bg-sky-300 rounded-full animate-pulse" />
            <span className="w-0.5 h-2.5 bg-emerald-300 rounded-full animate-pulse" />
          </div>
        </div>
        <p className="text-xs sm:text-[13px] leading-snug text-white/95 font-medium min-h-[2.4rem] flex items-center">
          “{activeMessage}”
        </p>
        {/* Downward triangle pointer aiming toward camera */}
        <svg
          width="16"
          height="9"
          viewBox="0 0 16 9"
          aria-hidden="true"
          className="absolute left-1/2 -bottom-[9px] -translate-x-1/2 text-sky-400/35"
        >
          <path d="M0 0 L8 9 L16 0 Z" fill="#071524" />
          <path
            d="M0 0 L8 8.5 L16 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>
      </div>

      {/* Flat Architectural 2D Optical Camera Staring Forward */}
      <div className="w-[250px] h-[195px] sm:w-[290px] sm:h-[220px] mt-1">
        <svg
          viewBox="0 0 320 245"
          className="w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="wavelo-cam2d-aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
              <stop offset="62%" stopColor="#1d5b8c" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#071320" stopOpacity="0" />
            </radialGradient>

            <linearGradient
              id="wavelo-cam2d-body"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#1e3147" />
              <stop offset="50%" stopColor="#101d2d" />
              <stop offset="100%" stopColor="#0a131f" />
            </linearGradient>

            <linearGradient
              id="wavelo-cam2d-blue"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#15476e" />
              <stop offset="50%" stopColor="#266da3" />
              <stop offset="100%" stopColor="#15476e" />
            </linearGradient>

            <radialGradient id="wavelo-cam2d-glass" cx="46%" cy="44%" r="54%">
              <stop offset="0%" stopColor="#020810" />
              <stop offset="38%" stopColor="#0c2640" />
              <stop offset="72%" stopColor="#1d5b8c" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#081422" />
            </radialGradient>
          </defs>

          {/* Soft ambient optical glow behind the camera */}
          <circle cx="160" cy="124" r="112" fill="url(#wavelo-cam2d-aura)" />

          {/* Tracking reticle rings */}
          <g ref={reticleRingRef} opacity="0.6">
            <circle
              cx="160"
              cy="124"
              r="98"
              fill="none"
              stroke="#5bb0f0"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="4 6"
            />
            <path
              d="M 160 14 V 28 M 160 220 V 230 M 46 124 H 60 M 260 124 H 274"
              stroke="#7dd3fc"
              strokeOpacity="0.4"
              strokeWidth="1.2"
            />
          </g>

          {/* Curved Monitor Top Bezel & Mounting Saddle Base (y: 196..242) */}
          <path
            d="M 28 228 Q 160 206 292 228 L 292 242 Q 160 220 28 242 Z"
            fill="#0d1824"
            stroke="#334155"
            strokeWidth="1.2"
          />
          <path
            d="M 42 227 Q 160 208 278 227"
            fill="none"
            stroke="#5bb0f0"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          {/* Saddle Clip Base */}
          <rect
            x="108"
            y="186"
            width="104"
            height="28"
            rx="6"
            fill="#142232"
            stroke="#3b5470"
            strokeWidth="1.2"
          />
          <rect
            x="116"
            y="181"
            width="88"
            height="10"
            rx="4"
            fill="url(#wavelo-cam2d-blue)"
          />

          {/* Fixed Brushed-Aluminum 2-Axis U-Yoke */}
          <path
            d="M 96 112 V 162 Q 96 178 114 178 H 206 Q 224 178 224 162 V 112"
            fill="none"
            stroke="#9fb3c8"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M 96 112 V 162 Q 96 178 114 178 H 206 Q 224 178 224 162 V 112"
            fill="none"
            stroke="#1e293b"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.45"
          />

          {/* Articulated 2D Camera Housing (pans & tilts gently toward cursor/scroll) */}
          <g ref={headGroupRef}>
            {/* Rounded rectangular camera chassis */}
            <rect
              x="104"
              y="62"
              width="112"
              height="108"
              rx="22"
              fill="url(#wavelo-cam2d-body)"
              stroke="#4a7aa4"
              strokeWidth="1.6"
            />
            {/* Top Wave-Blue accent cap + status LED bar */}
            <rect
              x="124"
              y="55"
              width="72"
              height="10"
              rx="4"
              fill="url(#wavelo-cam2d-blue)"
              stroke="#6ec4ff"
              strokeOpacity="0.4"
              strokeWidth="0.8"
            />
            {/* Status green active dot on camera bezel */}
            <circle cx="122" cy="79" r="3" fill="#34d399" />

            {/* Recessed Outer Lens Housing Ring */}
            <circle
              cx="160"
              cy="124"
              r="52"
              fill="#0b1521"
              stroke="#2b71a8"
              strokeWidth="2"
            />

            {/* Moving Inner Lens Barrel, 850nm IR LEDs & Sapphire Pupil Aperture */}
            <g ref={lensGroupRef}>
              <circle
                cx="160"
                cy="124"
                r="47"
                fill="#101f30"
                stroke="#5bb0f0"
                strokeOpacity="0.55"
                strokeWidth="1.4"
              />

              {/* 12x 850nm Infrared Emitter Dots */}
              {irLeds.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.cx}
                  cy={pt.cy}
                  r="2.2"
                  fill="#7dd3fc"
                  fillOpacity="0.85"
                />
              ))}

              {/* Coated Sapphire Optical Objective */}
              <circle
                cx="160"
                cy="124"
                r="34"
                fill="url(#wavelo-cam2d-glass)"
                stroke="#93c5fd"
                strokeOpacity="0.65"
                strokeWidth="1.2"
              />

              {/* Inner Optical Aperture & Iris Ring */}
              <circle
                cx="160"
                cy="124"
                r="17"
                fill="#030912"
                stroke="#38bdf8"
                strokeOpacity="0.7"
                strokeWidth="1"
              />
              <circle cx="160" cy="124" r="7.5" fill="#061626" />
              <circle cx="160" cy="124" r="3.2" fill="#38bdf8" opacity="0.7" />

              {/* Crisp Glass Specular Glints (creates direct "staring at you" life) */}
              <ellipse
                cx="149"
                cy="112"
                rx="6.5"
                ry="3.8"
                transform="rotate(-28 149 112)"
                fill="#ffffff"
                fillOpacity="0.82"
              />
              <circle
                cx="171"
                cy="134"
                r="2.4"
                fill="#7dd3fc"
                fillOpacity="0.75"
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
};
