import * as THREE from 'three';
import type { SpeechSyncFrame } from './speechVisemes';
import natureAlpinePhotoUrl from '../assets/images/nature_alpine_forest_1797083578201.jpg';
import natureWaterfallPhotoUrl from '../assets/images/nature_green_waterfall_1797083578953.jpg';

const naturePhotoListeners = new Set<() => void>();

const loadCachedPhoto = (src: string): HTMLImageElement | null => {
  if (typeof Image === 'undefined') return null;
  const img = new Image();
  img.onload = () => {
    naturePhotoListeners.forEach((cb) => cb());
  };
  img.src = src;
  return img;
};

const NATURE_ALPINE_IMG = loadCachedPhoto(natureAlpinePhotoUrl);
const NATURE_WATERFALL_IMG = loadCachedPhoto(natureWaterfallPhotoUrl);

export function onNaturePhotosReady(cb: () => void): () => void {
  if (
    (NATURE_ALPINE_IMG &&
      NATURE_ALPINE_IMG.complete &&
      NATURE_ALPINE_IMG.naturalWidth > 0) ||
    (NATURE_WATERFALL_IMG &&
      NATURE_WATERFALL_IMG.complete &&
      NATURE_WATERFALL_IMG.naturalWidth > 0)
  ) {
    cb();
  }
  naturePhotoListeners.add(cb);
  return () => {
    naturePhotoListeners.delete(cb);
  };
}

const drawCoverImage = (
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) => {
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (sw <= 0 || sh <= 0) return;
  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;
  if (srcRatio > dstRatio) {
    sWidth = sh * dstRatio;
    sx = (sw - sWidth) * 0.5;
  } else {
    sHeight = sw / dstRatio;
    sy = (sh - sHeight) * 0.5;
  }
  c.drawImage(img, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
};

export type MonitorContentMode =
  | 'website'
  | 'web_showcase'
  | 'dialogue'
  | 'code'
  | 'math'
  | 'eye_scan'
  | 'video'
  | 'diagram'
  | 'random';

export type ResolvedMonitorMode = Exclude<MonitorContentMode, 'random'>;

export const MONITOR_MODES: ResolvedMonitorMode[] = [
  'website',
  'web_showcase',
  'dialogue',
  'code',
  'math',
  'eye_scan',
  'video',
  'diagram',
];

export interface MonitorConversationState {
  speaker: 'operator' | 'camera' | 'reading';
  mood: 'neutral' | 'happy' | 'sad' | 'curious';
  operatorLine: string;
  cameraLine: string;
  readingLineIndex: number;
  activeSiteName?: string;
  turnLabel?: string;
}

export interface VirtualCursorState {
  visible: boolean;
  screen: 'left' | 'center' | 'right';
  /** Normalized horizontal screen UV [0..1] (left to right) */
  u: number;
  /** Normalized vertical screen UV [0..1] (bottom to top) */
  v: number;
  clicking: boolean;
  clickButton?: 'none' | 'left' | 'right';
  clickPulse: number;
  rightClickPulse?: number;
  scrollOffset: number;
}

/**
 * 512x512 rich executive brown walnut wood-grain texture for desk & cabinetry.
 */
export function createOakDeskTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const baseGrad = ctx.createLinearGradient(0, 0, size, size);
    baseGrad.addColorStop(0.0, '#6e472b');
    baseGrad.addColorStop(0.5, '#5b3920');
    baseGrad.addColorStop(1.0, '#492c18');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    const staveCount = 6;
    const staveH = size / staveCount;
    for (let s = 0; s < staveCount; s++) {
      const shade = ((s % 3) - 1) * 7;
      ctx.fillStyle = `rgba(${94 + shade}, ${58 + shade}, ${32 + shade}, 0.18)`;
      ctx.fillRect(0, s * staveH, size, staveH - 1);
      ctx.fillStyle = 'rgba(34, 18, 9, 0.22)';
      ctx.fillRect(0, s * staveH, size, 1.5);
    }

    let seed = 31337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 240; i++) {
      const y0 = rand() * size;
      const amp = 1 + rand() * 3.5;
      const freq = 0.008 + rand() * 0.012;
      ctx.strokeStyle =
        rand() > 0.35
          ? `rgba(38, 20, 10, ${0.12 + rand() * 0.14})`
          : `rgba(148, 98, 60, ${0.09 + rand() * 0.1})`;
      ctx.lineWidth = 0.7 + rand() * 1.4;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      for (let x = 24; x <= size; x += 24) {
        ctx.lineTo(x, y0 + Math.sin(x * freq + i) * amp);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/**
 * 256x256 deep espresso-walnut architectural wood texture for acoustic wall slats.
 */
export function createWalnutSlatTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, size);
    g.addColorStop(0, '#3e2b1d');
    g.addColorStop(0.5, '#312116');
    g.addColorStop(1, '#261910');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 90; i++) {
      const x = (i / 90) * size;
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(20, 12, 7, 0.28)' : 'rgba(92, 64, 42, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + Math.sin(i) * 2, size);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * 1024x288 unified executive backlit wall plaque texture displaying the exact header WaveloT logo.
 */
export function createWallBrandPlaqueTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 288;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const paintBase = () => {
    if (!ctx) return;
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#f5f2ed');
    bg.addColorStop(0.5, '#efebe4');
    bg.addColorStop(1, '#e6e0d6');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle crisp architectural inset frame border
    ctx.strokeStyle = 'rgba(29, 91, 140, 0.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);
  };

  paintBase();
  if (ctx) {
    // Immediate procedural fallback until wavelo-logo-dark.webp finishes decoding
    ctx.fillStyle = '#0f2338';
    ctx.font = '700 72px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WaveloT.tech', w / 2, h / 2 - 4);
    ctx.fillStyle = '#475569';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText('OPTICAL GAZE ARCHITECTURE · TILBURG', w / 2, h / 2 + 54);
    ctx.textAlign = 'left';
  }

  if (typeof Image !== 'undefined') {
    const logoImg = new Image();
    logoImg.onload = () => {
      if (!ctx || logoImg.naturalWidth <= 0) return;
      paintBase();
      const maxW = w * 0.72;
      const maxH = h * 0.56;
      const aspect = logoImg.naturalWidth / Math.max(logoImg.naturalHeight, 1);
      let drawW = maxW;
      let drawH = drawW / aspect;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * aspect;
      }
      ctx.drawImage(
        logoImg,
        (w - drawW) * 0.5,
        (h - drawH) * 0.5,
        drawW,
        drawH
      );
      tex.needsUpdate = true;
    };
    logoImg.src = '/assets/aistudio/wavelo-logo-dark.webp';
  }

  return tex;
}

/**
 * Crisp engraved/printed WAVELO hardware nameplate texture for carriage & optical pod.
 */
export function createDeviceWaveloBadgeTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#0e1724';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#5bb0f0';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Mini optical iris emblem on left
    const cx = 66;
    const cy = h / 2;
    ctx.strokeStyle = '#6ec4ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#5bb0f0';
    ctx.beginPath();
    ctx.arc(cx, cy, 9, 0, Math.PI * 2);
    ctx.fill();

    // Bold WAVELO hardware wordmark
    ctx.fillStyle = '#f8fafc';
    ctx.font = '800 54px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('WAVELO', 112, cy - 2);

    ctx.fillStyle = '#8cc9f8';
    ctx.font = '700 18px monospace';
    ctx.fillText('2-DOF', 390, cy + 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 1024x512 crisp ceramic wrap texture for the WaveloT / WAVELO studio mug.
 */
export function createWavelotMugTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#f5f7fa';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#1d5b8c';
    ctx.fillRect(0, 0, w, 46);
    ctx.fillRect(0, h - 54, w, 54);

    ctx.fillStyle = '#5bb0f0';
    ctx.fillRect(0, 46, w, 7);
    ctx.fillRect(0, h - 61, w, 7);

    ctx.strokeStyle = 'rgba(29, 91, 140, 0.14)';
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const y = h * 0.56 + Math.sin(x * 0.016 + k * 0.7) * 20 + k * 9;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    [w * 0.25, w * 0.72].forEach((cx) => {
      const cy = h * 0.44;
      ctx.strokeStyle = '#1d5b8c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy - 40, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#3c85c4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy - 40, 21, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#0e2d48';
      ctx.beginPath();
      ctx.arc(cx, cy - 40, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f5f7fa';
      ctx.beginPath();
      ctx.arc(cx + 3.5, cy - 43.5, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f2338';
      ctx.font = '700 42px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WAVELO', cx, cy + 26);

      ctx.fillStyle = '#1d5b8c';
      ctx.font = '600 16px Inter, system-ui, sans-serif';
      ctx.fillText('WAVELOT · OPTICAL LAB', cx, cy + 53);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 512x512 dot-grid research notebook page with WAVELO math & optical calibration sketches.
 */
export function createNotebookPageTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(0, 0, size, size);

    const spineG = ctx.createLinearGradient(0, 0, 48, 0);
    spineG.addColorStop(0, 'rgba(30, 40, 52, 0.16)');
    spineG.addColorStop(1, 'rgba(30, 40, 52, 0)');
    ctx.fillStyle = spineG;
    ctx.fillRect(0, 0, 48, size);

    ctx.fillStyle = 'rgba(29, 91, 140, 0.22)';
    for (let y = 36; y < size - 24; y += 20) {
      for (let x = 36; x < size - 24; x += 20) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = 'rgba(29, 91, 140, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(32, 60);
    ctx.lineTo(size - 32, 60);
    ctx.stroke();

    ctx.fillStyle = '#1d5b8c';
    ctx.font = '700 16px Inter, system-ui, sans-serif';
    ctx.fillText('WAVELO · Lab Telemetry Notes', 36, 46);

    ctx.fillStyle = '#1b2d42';
    ctx.font = '600 14px monospace';
    ctx.fillText('1. Pupil-Glint Vector:', 38, 94);
    ctx.fillStyle = '#1d5b8c';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText('v_pc(t) = u_pupil(t) − u_P1(t)', 52, 118);

    ctx.fillStyle = '#1b2d42';
    ctx.font = '600 14px monospace';
    ctx.fillText('2. Screen Homography:', 38, 154);
    ctx.fillStyle = '#1d5b8c';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText('p_s = K · H · [ v_pc , 1 ]ᵀ', 52, 178);

    ctx.fillStyle = '#1b2d42';
    ctx.font = '600 14px monospace';
    ctx.fillText('3. Rail & Gimbal Law:', 38, 214);
    ctx.fillStyle = '#1d5b8c';
    ctx.font = '600 14px Georgia, serif';
    ctx.fillText('θ_aim = −atan2(Δy, √(Δx² + Δz²))', 52, 238);

    const diagX = 256;
    const diagY = 365;
    ctx.strokeStyle = '#1d5b8c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(diagX - 88, diagY, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(diagX - 88, diagY, 13, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#2b71a8';
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(diagX - 88, diagY);
    ctx.lineTo(diagX + 104, diagY - 38);
    ctx.moveTo(diagX - 88, diagY);
    ctx.lineTo(diagX + 108, diagY + 24);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#162332';
    ctx.strokeRect(diagX + 96, diagY - 54, 52, 36);
    ctx.fillStyle = '#162332';
    ctx.font = '600 11px monospace';
    ctx.fillText('CAM DOF-2', diagX + 94, diagY - 62);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Radial studio floor contact shadow texture.
 */
export function createSoftContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.48);
    grad.addColorStop(0.0, 'rgba(18, 34, 52, 0.42)');
    grad.addColorStop(0.55, 'rgba(18, 34, 52, 0.16)');
    grad.addColorStop(1.0, 'rgba(18, 34, 52, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface DynamicMonitorHandle {
  texture: THREE.CanvasTexture;
  draw: (
    timeSec: number,
    mode: ResolvedMonitorMode,
    gazeNormU: number,
    gazeNormV: number,
    conversation?: MonitorConversationState,
    virtualCursor?: VirtualCursorState
  ) => void;
  dispose: () => void;
}

const CODE_LINES = [
  'import numpy as np',
  'from eco_lab import WikiCorpus, NatureVision, Telemetry',
  '',
  'study = WikiCorpus.fetch("Alpine_forest_watershed")',
  'frame = NatureVision.load("alpine_lake_04.jpg")',
  '',
  'def analyze_watershed_research(frame, wiki_refs):',
  '    # Correlate canopy density & glacial runoff data',
  '    ndvi_mean = frame.compute_ndvi(band_nir=850)',
  '    canopy_pct = round(frame.evergreen_cover * 100, 1)',
  '    dissolved_o2 = Telemetry.water_oxygen(elev_m=2140)',
  '    r_squared = np.corrcoef(ndvi_mean, wiki_refs.idx)[0, 1]',
  '',
  '    return {',
  '        "biome": "Subalpine Conifer Watershed",',
  '        "ndvi": round(ndvi_mean, 3),        # 0.847 verified',
  '        "canopy": f"{canopy_pct}%",         # 88.4% dense',
  '        "o2_mg_l": dissolved_o2,            # 9.84 mg/L',
  '        "r2_fit": round(r_squared, 3),      # 0.964',
  '    }',
  '',
  'results = analyze_watershed_research(frame, study)',
  'print(f"[SYNC] Research complete: {results}")',
];

const MATH_STREAM = [
  { label: '1. Ocular Gaze Rotation', eq: 'g(t) = R_y(ψ) · R_x(θ) · ê₀  ∈ ℝ³' },
  { label: '2. Pupil–Corneal Vector', eq: 'v_pc(t) = u_pupil(t) − (1/N) Σ u_P1,k(t)' },
  { label: '3. Homography Screen Map', eq: 'p̃_s ~ K · H · [ v_pc,x , v_pc,y , 1 ]ᵀ' },
  { label: '4. Linear Rail Servo Law', eq: 'x_rail(t) = clamp(p_s,x , −0.54 , +0.54)' },
  { label: '5. Dual-Axis Gimbal Pitch', eq: 'θ_aim = −atan2(Δy , √(Δx² + Δz²))' },
  { label: '6. Saccadic Velocity Norm', eq: 'ω(t) = ||dg/dt||₂ · (180 / π)  [°/s]' },
];

/**
 * Lightweight 640x360 live-updating procedural monitor renderer.
 * Designed to run smoothly at ~15-18fps staggered across 3 screens with zero UI stutter.
 */
export function createDynamicMonitorDrawer(
  screenLabel: string,
  slotOverride?: 'left' | 'center' | 'right'
): DynamicMonitorHandle {
  const w = 640;
  const h = 360;
  const monitorSlot: 'left' | 'center' | 'right' =
    slotOverride ??
    (screenLabel.includes('L-')
      ? 'left'
      : screenLabel.includes('R-')
        ? 'right'
        : 'center');
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  const getLocalCursor = (vc?: VirtualCursorState) => {
    if (!vc || !vc.visible || vc.screen !== monitorSlot) return null;
    return {
      x: Math.max(5, Math.min(w - 16, vc.u * w)),
      y: Math.max(5, Math.min(h - 22, (1 - vc.v) * h)),
      clicking: vc.clicking,
      clickButton: vc.clickButton ?? (vc.clicking ? 'left' : 'none'),
      clickPulse: vc.clickPulse,
      rightClickPulse: vc.rightClickPulse ?? 0,
      scrollOffset: vc.scrollOffset,
    };
  };

  const drawVirtualOsCursor = (
    c: CanvasRenderingContext2D,
    vc?: VirtualCursorState
  ) => {
    const cur = getLocalCursor(vc);
    if (!cur) return;

    // Expanding LMB click ripple ring synchronized with RightIndex press
    if (cur.clickPulse > 0.02) {
      const r = 6 + (1 - cur.clickPulse) * 20;
      c.save();
      c.strokeStyle = `rgba(56, 189, 248, ${Math.min(0.95, cur.clickPulse * 0.95)})`;
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(cur.x, cur.y, r, 0, Math.PI * 2);
      c.stroke();

      c.fillStyle = `rgba(110, 196, 255, ${cur.clickPulse * 0.25})`;
      c.beginPath();
      c.arc(cur.x, cur.y, r * 0.65, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    // Expanding RMB context-click double-ring & menu preview synchronized with RightMiddle press
    if (cur.rightClickPulse > 0.02) {
      const r = 7 + (1 - cur.rightClickPulse) * 22;
      const alpha = Math.min(0.95, cur.rightClickPulse * 0.95);
      c.save();
      c.strokeStyle = `rgba(245, 158, 11, ${alpha})`;
      c.lineWidth = 2.0;
      c.beginPath();
      c.arc(cur.x, cur.y, r, 0, Math.PI * 2);
      c.stroke();

      c.strokeStyle = `rgba(251, 191, 36, ${alpha * 0.7})`;
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(cur.x, cur.y, r * 0.58, 0, Math.PI * 2);
      c.stroke();

      const menuW = 68;
      const menuH = 38;
      const mx = cur.x + menuW + 14 < w - 6 ? cur.x + 12 : cur.x - menuW - 8;
      const my = cur.y + menuH + 10 < h - 6 ? cur.y + 8 : cur.y - menuH - 6;
      c.globalAlpha = Math.min(1, cur.rightClickPulse * 1.15);
      c.fillStyle = 'rgba(10, 22, 36, 0.92)';
      c.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      c.lineWidth = 1;
      c.beginPath();
      c.roundRect(mx, my, menuW, menuH, 4);
      c.fill();
      c.stroke();
      c.fillStyle = '#fde68a';
      c.font = '600 8px monospace';
      c.fillText('Inspect', mx + 7, my + 14);
      c.fillStyle = '#cbd5e1';
      c.fillText('Mark Gaze', mx + 7, my + 27);
      c.restore();
    }

    // Soft hover halo beneath tip
    c.save();
    c.fillStyle =
      cur.clickButton === 'right'
        ? 'rgba(245, 158, 11, 0.34)'
        : cur.clicking
          ? 'rgba(56, 189, 248, 0.35)'
          : 'rgba(110, 196, 255, 0.16)';
    c.beginPath();
    c.arc(cur.x, cur.y, cur.clicking ? 7 : 10, 0, Math.PI * 2);
    c.fill();

    // Crisp black-outlined white OS pointer arrow
    const scale = cur.clicking ? 0.86 : 1.0;
    c.translate(cur.x, cur.y);
    c.scale(scale, scale);

    c.shadowColor = 'rgba(0, 0, 0, 0.45)';
    c.shadowBlur = 4;
    c.shadowOffsetX = 1;
    c.shadowOffsetY = 2;

    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, 18);
    c.lineTo(4.5, 13.5);
    c.lineTo(7.8, 20.5);
    c.lineTo(10.5, 19.2);
    c.lineTo(7.2, 12.2);
    c.lineTo(13, 12.0);
    c.closePath();

    c.fillStyle = '#ffffff';
    c.fill();
    c.shadowColor = 'transparent';
    c.lineWidth = 1.6;
    c.strokeStyle = '#0b1623';
    c.stroke();
    c.restore();
  };

  let cachedFrameBaseBg: CanvasGradient | null = null;

  const drawFrameBase = (
    c: CanvasRenderingContext2D,
    modeTag: string,
    timeSec: number
  ) => {
    if (!cachedFrameBaseBg) {
      const bg = c.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#07121e');
      bg.addColorStop(1, '#0d1e30');
      cachedFrameBaseBg = bg;
    }
    c.fillStyle = cachedFrameBaseBg;
    c.fillRect(0, 0, w, h);

    // Subtle dark coordinate grid
    c.strokeStyle = 'rgba(43, 113, 168, 0.12)';
    c.lineWidth = 1;
    for (let x = 40; x < w; x += 64) {
      c.beginPath();
      c.moveTo(x, 34);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 40; y < h; y += 64) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }

    // Header Bar
    c.fillStyle = 'rgba(11, 29, 48, 0.96)';
    c.fillRect(0, 0, w, 34);
    c.fillStyle = '#1d5b8c';
    c.fillRect(0, 33, w, 1.5);

    // Small WAVELO pill in header corner
    c.fillStyle = '#1d5b8c';
    c.beginPath();
    c.roundRect(12, 7, 74, 20, 4);
    c.fill();
    c.fillStyle = '#f6f7f9';
    c.font = '800 11px Inter, system-ui, sans-serif';
    c.fillText('WAVELO', 24, 21);

    c.fillStyle = '#cbe0f5';
    c.font = '600 11px monospace';
    c.fillText(`${screenLabel} · ${modeTag}`, 98, 21);

    const pulseDot = Math.floor(timeSec * 2) % 2 === 0;
    c.fillStyle = pulseDot ? '#5bb0f0' : '#2b71a8';
    c.beginPath();
    c.arc(w - 22, 17, 4, 0, Math.PI * 2);
    c.fill();

    // Small discrete WAVELO watermark in bottom-right corner
    c.fillStyle = 'rgba(148, 198, 240, 0.55)';
    c.font = '700 10px Inter, system-ui, sans-serif';
    c.fillText('WAVELO OPTICAL · 240Hz', w - 144, h - 10);
  };

  const drawCodeMode = (
    c: CanvasRenderingContext2D,
    timeSec: number,
    virtualCursor?: VirtualCursorState
  ) => {
    const cur = getLocalCursor(virtualCursor);
    const wheelShift = virtualCursor ? virtualCursor.scrollOffset : 0;

    // Authentic VS Code Dark+ Workspace
    c.fillStyle = '#1e1e1e';
    c.fillRect(0, 0, w, h);

    // 1. VS Code Top Title Bar (#323233)
    c.fillStyle = '#323233';
    c.fillRect(0, 0, w, 24);
    const macDots = ['#ff5f56', '#ffbd2e', '#27c93f'];
    for (let d = 0; d < macDots.length; d++) {
      c.fillStyle = macDots[d];
      c.beginPath();
      c.arc(14 + d * 13, 12, 4, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#cccccc';
    c.font = '500 10px Inter, system-ui, sans-serif';
    c.fillText('alpine_research.py — wavelo-eco-lab — Visual Studio Code', 165, 16);

    // 2. Far-left Activity Bar (#333333)
    c.fillStyle = '#333333';
    c.fillRect(0, 24, 30, h - 44);
    // Active Explorer indicator bar
    c.fillStyle = '#ffffff';
    c.fillRect(0, 28, 2, 26);
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.4;
    c.strokeRect(8, 34, 13, 15);
    // Activity icons (Search, Git, Debug, Extensions)
    c.strokeStyle = '#858585';
    c.beginPath();
    c.arc(14, 72, 5.5, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.moveTo(18, 76);
    c.lineTo(22, 80);
    c.stroke();
    c.strokeRect(9, 96, 11, 11);
    c.fillStyle = '#007acc';
    c.beginPath();
    c.arc(21, 106, 5.5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.font = '700 7.5px monospace';
    c.fillText('3', 19, 108.5);
    c.strokeStyle = '#858585';
    c.strokeRect(9, 124, 11, 11);

    // 3. Explorer Sidebar (#252526)
    c.fillStyle = '#252526';
    c.fillRect(30, 24, 122, h - 44);
    c.fillStyle = '#bbbbbb';
    c.font = '700 9px Inter, system-ui, sans-serif';
    c.fillText('EXPLORER', 38, 39);
    c.fillStyle = '#cccccc';
    c.font = '700 9.5px monospace';
    c.fillText('v WAVELO-ECO-LAB', 36, 57);

    const vsTree = [
      { label: 'v data/', indent: 42, active: false, folder: true },
      { label: 'alpine_samples.csv', indent: 52, active: false, folder: false },
      { label: 'wiki_taxonomy.json', indent: 52, active: false, folder: false },
      { label: 'v src/', indent: 42, active: false, folder: true },
      { label: 'alpine_research.py', indent: 52, active: true, folder: false },
      { label: 'canopy_ndvi.ts', indent: 52, active: false, folder: false },
      { label: 'gaze_log.py', indent: 52, active: false, folder: false },
      { label: 'README.md', indent: 42, active: false, folder: false },
    ];
    for (let f = 0; f < vsTree.length; f++) {
      const row = vsTree[f];
      const ry = 74 + f * 20;
      const isHovered =
        cur !== null &&
        cur.x >= 30 &&
        cur.x <= 152 &&
        cur.y >= ry - 13 &&
        cur.y <= ry + 6;
      if (row.active || isHovered) {
        c.fillStyle = row.active ? '#37373d' : '#2a2d2e';
        c.fillRect(30, ry - 13, 122, 19);
      }
      c.fillStyle =
        row.active || isHovered
          ? '#ffffff'
          : row.folder
            ? '#d4d4d4'
            : '#9cdcfe';
      c.font = row.folder ? '700 9.5px monospace' : '500 9.5px monospace';
      c.fillText(row.label, row.indent, ry, 102);
    }

    // Research summary mini-panel in Explorer bottom
    c.fillStyle = '#1b2632';
    c.fillRect(36, 250, 110, 74);
    c.strokeStyle = '#007acc';
    c.lineWidth = 1;
    c.strokeRect(36, 250, 110, 74);
    c.fillStyle = '#4ec9b0';
    c.font = '700 8.5px monospace';
    c.fillText('LIVE DATASET', 43, 265);
    c.fillStyle = '#d4d4d4';
    c.font = '500 9px monospace';
    c.fillText('NDVI  : 0.847', 43, 282);
    c.fillText('Cover : 88.4%', 43, 297);
    c.fillText('R^2   : 0.964', 43, 312);

    // 4. Editor Tab Bar (#2d2d2d)
    const edX = 152;
    const edW = w - edX;
    c.fillStyle = '#252526';
    c.fillRect(edX, 24, edW, 24);
    const vsTabs = ['alpine_research.py', 'alpine_samples.csv', 'wiki_taxonomy.json'];
    for (let t = 0; t < vsTabs.length; t++) {
      const tx = edX + t * 136;
      const isAct = t === 0;
      const isTabHover =
        cur !== null &&
        cur.x >= tx &&
        cur.x <= tx + 135 &&
        cur.y >= 24 &&
        cur.y <= 48;
      c.fillStyle = isAct ? '#1e1e1e' : isTabHover ? '#38383a' : '#2d2d2d';
      c.fillRect(tx, 24, 135, 24);
      if (isAct || isTabHover) {
        c.fillStyle = isAct ? '#007acc' : '#5bb0f0';
        c.fillRect(tx, 24, 135, 2);
      }
      c.fillStyle = isAct || isTabHover ? '#ffffff' : '#969696';
      c.font = '500 9.5px monospace';
      c.fillText(vsTabs[t], tx + 10, 40, 118);
    }

    // Breadcrumb strip
    c.fillStyle = '#1e1e1e';
    c.fillRect(edX, 48, edW, 18);
    c.fillStyle = '#8e8e8e';
    c.font = '500 9px monospace';
    c.fillText('src  >  alpine_research.py  >  analyze_watershed_research()', edX + 10, 60);

    // 5. Code Editor Area (y: 66..244) synced with physical mouse scroll wheel
    c.save();
    c.beginPath();
    c.rect(edX, 66, edW - 36, 178);
    c.clip();

    const lineH = 19;
    const totalScrollH = CODE_LINES.length * lineH;
    const scrollPx = (timeSec * 12 + wheelShift * 26) % totalScrollH;
    const activeLine = Math.floor(timeSec * 1.6) % CODE_LINES.length;

    for (let repeat = 0; repeat < 2; repeat++) {
      for (let i = 0; i < CODE_LINES.length; i++) {
        const y = 84 + i * lineH + repeat * totalScrollH - scrollPx;
        if (y < 60 || y > 246) continue;

        const isLineHover =
          cur !== null &&
          cur.x >= edX &&
          cur.x <= w - 36 &&
          cur.y >= y - 13 &&
          cur.y <= y + 6;

        if (i === activeLine || isLineHover) {
          c.fillStyle = i === activeLine ? '#28282b' : '#24292f';
          c.fillRect(edX, y - 13, edW - 36, lineH);
          c.strokeStyle = i === activeLine ? '#3a3a40' : '#007acc';
          c.strokeRect(edX, y - 13, edW - 36, lineH);
        }

        // Line numbers (#858585)
        c.fillStyle = i === activeLine ? '#c6c6c6' : '#6e7681';
        c.font = '500 10px monospace';
        c.fillText(String(i + 1).padStart(2, ' '), edX + 8, y);

        const text = CODE_LINES[i];
        if (text.trim().startsWith('#')) {
          c.fillStyle = '#6a9955';
        } else if (
          text.startsWith('import ') ||
          text.startsWith('from ') ||
          text.startsWith('def ') ||
          text.includes('return ')
        ) {
          c.fillStyle = '#569cd6';
        } else if (text.includes('"')) {
          c.fillStyle = '#ce9178';
        } else if (text.includes('Telemetry') || text.includes('WikiCorpus') || text.includes('NatureVision')) {
          c.fillStyle = '#4ec9b0';
        } else if (text.includes('(')) {
          c.fillStyle = '#dcdcaa';
        } else {
          c.fillStyle = '#d4d4d4';
        }
        c.font = '500 11px monospace';
        c.fillText(text, edX + 32, y, edW - 72);
      }
    }
    c.restore();

    // VS Code Right Minimap
    c.fillStyle = '#1b1b1c';
    c.fillRect(w - 36, 66, 36, 178);
    c.fillStyle = 'rgba(255, 255, 255, 0.08)';
    c.fillRect(w - 35, 76 + ((scrollPx * 0.25) % 85), 34, 42);
    for (let m = 0; m < 18; m++) {
      c.fillStyle = m % 4 === 0 ? '#569cd6' : m % 3 === 0 ? '#ce9178' : '#555555';
      c.fillRect(w - 31, 72 + m * 8, 12 + ((m * 7) % 16), 3);
    }

    // 6. VS Code Integrated Terminal Panel (y: 244..340)
    c.fillStyle = '#181818';
    c.fillRect(edX, 244, edW, 96);
    c.fillStyle = '#3c3c3c';
    c.fillRect(edX, 244, edW, 1);

    c.fillStyle = '#858585';
    c.font = '600 8.5px Inter, system-ui, sans-serif';
    c.fillText('PROBLEMS   OUTPUT   DEBUG CONSOLE', edX + 12, 259);
    c.fillStyle = '#ffffff';
    c.fillText('TERMINAL', edX + 206, 259);
    c.fillStyle = '#007acc';
    c.fillRect(edX + 204, 263, 46, 1.5);

    c.fillStyle = '#4ec9b0';
    c.font = '500 9.5px monospace';
    c.fillText('$ python3 src/alpine_research.py --correlate wiki,photo', edX + 12, 281);
    c.fillStyle = '#cccccc';
    const sampleIdx = (Math.floor(timeSec * 3) % 88) + 12;
    c.fillText(
      `[DATA #0${sampleIdx}] NDVI=0.847 · Canopy=88.4% · O2=9.84 mg/L`,
      edX + 12,
      299
    );
    c.fillStyle = '#6a9955';
    c.fillText(
      `[RESEARCH] R²=0.964 verified against Wikipedia biome notes ${Math.floor(timeSec * 2) % 2 ? '█' : ''}`,
      edX + 12,
      317
    );

    // 7. Signature VS Code Blue Status Bar (#007acc)
    c.fillStyle = '#007acc';
    c.fillRect(0, h - 20, w, 20);
    c.fillStyle = '#ffffff';
    c.font = '600 9.5px Inter, system-ui, sans-serif';
    c.fillText('main*   0 Errors  0 Warnings', 12, h - 6.5);
    c.fillText('Ln 14, Col 28   Spaces: 4   UTF-8   Python 3.12 (Research)', w - 285, h - 6.5);
  };

  const drawMathMode = (c: CanvasRenderingContext2D, timeSec: number) => {
    drawFrameBase(c, 'MATH & VECTOR FIELD', timeSec);

    // Left column: scrolling formula blocks
    c.save();
    c.beginPath();
    c.rect(14, 42, 338, h - 54);
    c.clip();

    const blockH = 78;
    const totalH = MATH_STREAM.length * blockH;
    const offset = (timeSec * 20) % totalH;

    for (let rep = 0; rep < 2; rep++) {
      for (let i = 0; i < MATH_STREAM.length; i++) {
        const y = 46 + i * blockH + rep * totalH - offset;
        if (y < -40 || y > h) continue;
        const item = MATH_STREAM[i];

        c.fillStyle = 'rgba(11, 29, 48, 0.9)';
        c.strokeStyle = 'rgba(91, 176, 240, 0.32)';
        c.lineWidth = 1;
        c.beginPath();
        c.roundRect(16, y, 332, 66, 7);
        c.fill();
        c.stroke();

        c.fillStyle = '#9ec3e6';
        c.font = '600 11px Inter, system-ui, sans-serif';
        c.fillText(item.label, 28, y + 22);

        c.fillStyle = '#74c8ff';
        c.font = '700 13.5px Georgia, serif';
        c.fillText(item.eq, 28, y + 48);
      }
    }
    c.restore();

    // Right panel: animated live phase convergence curve & gaze heatmap
    c.fillStyle = 'rgba(11, 29, 48, 0.9)';
    c.strokeStyle = 'rgba(91, 176, 240, 0.32)';
    c.beginPath();
    c.roundRect(366, 46, 258, h - 72, 8);
    c.fill();
    c.stroke();

    c.fillStyle = '#6ec4ff';
    c.font = '700 11px monospace';
    c.fillText('CONVERGENCE FIELD · ψ(t)', 382, 68);

    // Moving Lissajous / ocular trajectory inside plot
    c.strokeStyle = 'rgba(91, 176, 240, 0.25)';
    c.lineWidth = 1;
    c.strokeRect(384, 82, 222, 134);

    c.strokeStyle = '#6ec4ff';
    c.lineWidth = 2;
    c.beginPath();
    for (let t = 0; t <= 48; t++) {
      const p = t / 48;
      const px = 495 + Math.sin(p * Math.PI * 2 + timeSec * 1.4) * 86;
      const py = 149 + Math.sin(p * Math.PI * 4 + timeSec * 2.1) * 46;
      if (t === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.stroke();

    // Moving live sample dot
    const dotX = 495 + Math.sin(timeSec * 1.4) * 86;
    const dotY = 149 + Math.sin(timeSec * 2.1) * 46;
    c.fillStyle = '#f59e0b';
    c.beginPath();
    c.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
    c.fill();

    // Moving numeric solver readouts
    c.fillStyle = '#dceaf7';
    c.font = '600 11px monospace';
    const rmse = (0.12 + Math.abs(Math.sin(timeSec * 1.3)) * 0.05).toFixed(2);
    const vel = (14 + Math.abs(Math.cos(timeSec * 1.9)) * 42).toFixed(1);
    c.fillText(`RMSE : ${rmse}°`, 384, 244);
    c.fillText(`VEL  : ${vel} °/s`, 384, 266);
    c.fillText(`SNR  : 38.6 dB`, 384, 288);
  };

  const drawEyeScanMode = (
    c: CanvasRenderingContext2D,
    timeSec: number,
    gazeNormU: number,
    gazeNormV: number
  ) => {
    drawFrameBase(c, '940nm EYE SCANNING', timeSec);

    // Left panel: Animated NIR Iris & Pupil Tracker
    c.fillStyle = 'rgba(11, 29, 48, 0.9)';
    c.strokeStyle = 'rgba(91, 176, 240, 0.34)';
    c.beginPath();
    c.roundRect(16, 46, 290, h - 72, 8);
    c.fill();
    c.stroke();

    const cx = 161 + gazeNormU * 14;
    const cy = 176 - gazeNormV * 10;
    const irisR = 78;

    // Iris radial fill
    const ig = c.createRadialGradient(cx, cy, 16, cx, cy, irisR);
    ig.addColorStop(0, '#071422');
    ig.addColorStop(0.35, '#1d5b8c');
    ig.addColorStop(0.82, '#3b88c8');
    ig.addColorStop(1, '#091826');
    c.fillStyle = ig;
    c.beginPath();
    c.arc(cx, cy, irisR, 0, Math.PI * 2);
    c.fill();

    // Breathing pupil + detection ring
    const pupilR = 26 + Math.sin(timeSec * 2.6) * 2.5;
    c.fillStyle = '#03080f';
    c.beginPath();
    c.arc(cx, cy, pupilR, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#6ec4ff';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(cx, cy, pupilR + 4, 0, Math.PI * 2);
    c.stroke();

    // Rotating scanner arc around iris
    const scanAng = timeSec * 2.2;
    c.strokeStyle = '#f59e0b';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(cx, cy, irisR + 8, scanAng, scanAng + 1.15);
    c.stroke();

    // 12 IR corneal glint dots
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + timeSec * 0.15;
      c.fillStyle = '#eef7ff';
      c.beginPath();
      c.arc(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44, 2.2, 0, Math.PI * 2);
      c.fill();
    }

    // Sweeping horizontal laser scan line inside eye box
    const scanLineY = 72 + ((timeSec * 90) % 210);
    c.strokeStyle = 'rgba(110, 196, 255, 0.55)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(28, scanLineY);
    c.lineTo(294, scanLineY);
    c.stroke();

    c.fillStyle = '#e2effb';
    c.font = '600 11px monospace';
    c.fillText(
      `PUPIL Ø ${(3.2 + Math.sin(timeSec * 2.6) * 0.25).toFixed(2)}mm · LOCKED`,
      56,
      308
    );

    // Right panel: Scrolling Saccadic Velocity Waveforms
    c.fillStyle = 'rgba(11, 29, 48, 0.9)';
    c.strokeStyle = 'rgba(91, 176, 240, 0.34)';
    c.beginPath();
    c.roundRect(320, 46, 304, h - 72, 8);
    c.fill();
    c.stroke();

    c.fillStyle = '#6ec4ff';
    c.font = '700 11px monospace';
    c.fillText('LIVE OCULOMOTOR TRACE', 336, 68);

    const drawSignal = (yMid: number, amp: number, freq: number, col: string) => {
      c.strokeStyle = col;
      c.lineWidth = 2;
      c.beginPath();
      for (let x = 336; x <= 608; x += 6) {
        const p = (x - 336) / 272;
        const y =
          yMid +
          Math.sin(p * Math.PI * freq - timeSec * 5.2) * amp +
          Math.cos(p * Math.PI * freq * 2.2 - timeSec * 3.1) * (amp * 0.35);
        if (x === 336) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    };
    drawSignal(124, 24, 5, '#5bb0f0');
    drawSignal(200, 20, 8, '#9fd6ff');
    drawSignal(272, 16, 4, '#f59e0b');
  };

  const drawVideoMode = (c: CanvasRenderingContext2D, timeSec: number) => {
    drawFrameBase(c, 'OPTICAL CALIBRATION REEL', timeSec);

    // Simulated animated video frame viewport
    c.fillStyle = '#050c15';
    c.strokeStyle = 'rgba(91, 176, 240, 0.38)';
    c.beginPath();
    c.roundRect(16, 44, w - 32, h - 88, 8);
    c.fill();
    c.stroke();

    c.save();
    c.beginPath();
    c.roundRect(16, 44, w - 32, h - 88, 8);
    c.clip();

    // Animated perspective horizon grid (camera tracking motion)
    const horizonY = 148;
    const shiftX = Math.sin(timeSec * 0.9) * 48;
    c.strokeStyle = 'rgba(43, 113, 168, 0.35)';
    c.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      c.beginPath();
      c.moveTo(w / 2 + shiftX + i * 16, horizonY);
      c.lineTo(w / 2 + i * 92, h - 40);
      c.stroke();
    }
    for (let r = 0; r < 6; r++) {
      const prog = ((r / 6 + timeSec * 0.35) % 1);
      const y = horizonY + Math.pow(prog, 1.8) * (h - 40 - horizonY);
      c.beginPath();
      c.moveTo(16, y);
      c.lineTo(w - 16, y);
      c.stroke();
    }

    // Moving glowing calibration target orb in the video feed
    const orbX = w / 2 + Math.sin(timeSec * 1.45) * 195;
    const orbY = 152 + Math.cos(timeSec * 2.15) * 58;
    const orbGlow = c.createRadialGradient(orbX, orbY, 4, orbX, orbY, 48);
    orbGlow.addColorStop(0, 'rgba(110, 196, 255, 0.95)');
    orbGlow.addColorStop(0.4, 'rgba(29, 91, 140, 0.48)');
    orbGlow.addColorStop(1, 'rgba(29, 91, 140, 0)');
    c.fillStyle = orbGlow;
    c.beginPath();
    c.arc(orbX, orbY, 48, 0, Math.PI * 2);
    c.fill();

    c.strokeStyle = '#f8fafc';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(orbX, orbY, 16, 0, Math.PI * 2);
    c.stroke();

    // REC overlay & frame timecode
    c.fillStyle = '#ef4444';
    c.beginPath();
    c.arc(34, 62, 5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#f8fafc';
    c.font = '700 11px monospace';
    const secs = Math.floor(timeSec % 60)
      .toString()
      .padStart(2, '0');
    const frames = Math.floor((timeSec * 60) % 60)
      .toString()
      .padStart(2, '0');
    c.fillText(`REC · 00:${secs}:${frames} · WAVELO TEST REEL`, 46, 66);
    c.restore();

    // Video player timeline scrubber
    c.fillStyle = 'rgba(13, 33, 54, 0.92)';
    c.fillRect(16, h - 38, w - 32, 18);
    const playProg = (timeSec * 0.08) % 1;
    c.fillStyle = '#2b71a8';
    c.fillRect(24, h - 31, w - 168, 4);
    c.fillStyle = '#6ec4ff';
    c.fillRect(24, h - 31, (w - 168) * playProg, 4);
    c.fillStyle = '#f8fafc';
    c.beginPath();
    c.arc(24 + (w - 168) * playProg, h - 29, 5, 0, Math.PI * 2);
    c.fill();
  };

  const drawDiagramMode = (
    c: CanvasRenderingContext2D,
    timeSec: number,
    gazeNormU: number
  ) => {
    drawFrameBase(c, '2-DOF RAIL SCHEMATIC', timeSec);

    c.fillStyle = 'rgba(11, 29, 48, 0.9)';
    c.strokeStyle = 'rgba(91, 176, 240, 0.34)';
    c.beginPath();
    c.roundRect(16, 46, w - 32, h - 72, 8);
    c.fill();
    c.stroke();

    // Overhead linear rail bar
    c.fillStyle = '#475569';
    c.fillRect(58, 92, w - 116, 12);
    c.fillStyle = '#94a3b8';
    c.fillRect(58, 96, w - 116, 4);

    // Moving camera carriage synced with gazeNormU
    const camX = w / 2 + gazeNormU * 200;
    c.fillStyle = '#1d5b8c';
    c.beginPath();
    c.roundRect(camX - 24, 82, 48, 28, 5);
    c.fill();
    c.fillStyle = '#f8fafc';
    c.font = '700 9px monospace';
    c.fillText('WAVELO', camX - 18, 99);

    // Triple-monitor arc schematic below
    const monY = 236;
    [-165, 0, 165].forEach((ox) => {
      c.strokeStyle = '#6ec4ff';
      c.lineWidth = 2;
      c.strokeRect(w / 2 + ox - 58, monY - 34, 116, 68);
    });

    // Animated optical rays from carriage to operator eye & monitor
    const eyeX = w / 2;
    const eyeY = 285;
    c.strokeStyle = '#f59e0b';
    c.setLineDash([6, 4]);
    c.lineDashOffset = -timeSec * 28;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(camX, 110);
    c.lineTo(eyeX, eyeY);
    c.stroke();

    c.strokeStyle = '#6ec4ff';
    c.beginPath();
    c.moveTo(eyeX, eyeY);
    c.lineTo(w / 2 + gazeNormU * 205, monY);
    c.stroke();
    c.setLineDash([]);

    // Eye symbol
    c.fillStyle = '#0f2338';
    c.strokeStyle = '#f8fafc';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(eyeX, eyeY, 13, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#6ec4ff';
    c.beginPath();
    c.arc(eyeX + gazeNormU * 4, eyeY, 5, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = '#cde2f7';
    c.font = '600 11px monospace';
    c.fillText(
      `DOF-1 CARRIAGE X: ${Math.round(gazeNormU * 540)} mm   |   DOF-2 GIMBAL LOCKED`,
      92,
      316
    );
  };

  const drawWrappedText = (
    c: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    maxLines = 3
  ) => {
    const words = text.split(' ');
    let line = '';
    let lineIdx = 0;
    for (let i = 0; i < words.length; i++) {
      const testLine = line ? `${line} ${words[i]}` : words[i];
      if (c.measureText(testLine).width > maxWidth && line) {
        c.fillText(line, x, y + lineIdx * lineHeight);
        line = words[i];
        lineIdx++;
        if (lineIdx >= maxLines - 1) {
          const rest = [line, ...words.slice(i + 1)].join(' ');
          c.fillText(rest, x, y + lineIdx * lineHeight, maxWidth);
          return;
        }
      } else {
        line = testLine;
      }
    }
    if (line) {
      c.fillText(line, x, y + lineIdx * lineHeight, maxWidth);
    }
  };

  const WEBSITE_CARDS = [
    {
      tag: '01 · OPTICAL ARCHITECTURE',
      title: 'Dual-axis tracking built around natural human gaze.',
      body: 'Follows your pupils smoothly across three 1450R curved displays with zero headsets.',
    },
    {
      tag: '02 · SUB-MILLIMETER SPEED',
      title: '240 Hz sapphire lens lock · 11.1 ms latency.',
      body: 'Instant corneal reflection solver keeps reticle steady from center to outer screen.',
    },
    {
      tag: '03 · ADAPTIVE EYE COMFORT',
      title: 'Low-glare 850 nm infrared protection mode.',
      body: 'Detects user fatigue or discomfort and softens IR illumination automatically.',
    },
  ];

  const drawWebsiteMode = (
    c: CanvasRenderingContext2D,
    timeSec: number,
    conversation?: MonitorConversationState,
    virtualCursor?: VirtualCursorState
  ) => {
    const cur = getLocalCursor(virtualCursor);
    const activePara =
      conversation?.readingLineIndex ?? Math.floor(timeSec / 3.4) % 3;
    const wheelScroll =
      virtualCursor ? Math.sin(virtualCursor.scrollOffset * 0.45) * 18 + 18 : 0;

    // Classic Wikipedia White Article Canvas
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);

    // Left Wikipedia Sidebar (#f8f9fa)
    c.fillStyle = '#f8f9fa';
    c.fillRect(0, 0, 108, h);
    c.fillStyle = '#a7d7f9';
    c.fillRect(108, 0, 1, h);

    // Classic Wikipedia Globe Crest + Wordmark
    c.fillStyle = '#eaecf0';
    c.strokeStyle = '#a2a9b1';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(54, 34, 18, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#202122';
    c.font = '700 16px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('W', 54, 40);
    c.font = '700 10.5px Georgia, serif';
    c.fillText('WIKIPEDIA', 54, 66);
    c.fillStyle = '#54595d';
    c.font = '400 7.5px Georgia, serif';
    c.fillText('The Free Encyclopedia', 54, 77);
    c.textAlign = 'left';

    // Sidebar Navigation Links (with interactive mouse hover highlight)
    const wikiNav = [
      'Main page',
      'Contents',
      'Current events',
      'Random article',
      'About Wikipedia',
      'Tools',
      'Cite this page',
      'Download PDF',
    ];
    for (let n = 0; n < wikiNav.length; n++) {
      const ny = 102 + n * 18;
      const navHovered =
        cur !== null &&
        cur.x >= 8 &&
        cur.x <= 104 &&
        cur.y >= ny - 12 &&
        cur.y <= ny + 5;
      if (navHovered) {
        c.fillStyle = 'rgba(51, 102, 204, 0.12)';
        c.fillRect(6, ny - 11, 96, 16);
      }
      c.fillStyle = navHovered ? '#0645ad' : n === 1 ? '#202122' : '#3366cc';
      c.font =
        n === 1 || navHovered ? '700 9.5px sans-serif' : '400 9.5px sans-serif';
      c.fillText(wikiNav[n], 12, ny);
    }

    // Top Wikipedia Header Bar (Browser URL + Search Box)
    c.fillStyle = '#f8f9fa';
    c.fillRect(109, 0, w - 109, 34);
    c.fillStyle = '#a7d7f9';
    c.fillRect(109, 33, w - 109, 1);

    // Tabs: Article | Talk | Read | Edit
    c.fillStyle = '#ffffff';
    c.fillRect(120, 10, 56, 24);
    c.strokeStyle = '#a7d7f9';
    c.strokeRect(120, 10, 56, 24);
    c.fillStyle = '#202122';
    c.font = '600 9.5px sans-serif';
    c.fillText('Article', 131, 25);
    c.fillStyle = '#3366cc';
    c.fillText('Talk', 186, 25);
    c.fillText('Read   Edit   View history', 240, 25);

    // Wikipedia Search Input
    c.fillStyle = '#ffffff';
    c.strokeStyle = '#a2a9b1';
    c.fillRect(422, 7, 206, 20);
    c.strokeRect(422, 7, 206, 20);
    c.fillStyle = '#54595d';
    c.font = '400 9.5px sans-serif';
    c.fillText('Search Wikipedia', 430, 20);

    // Article Heading (Georgia serif)
    const bodyX = 122;
    const bodyW = 326;
    c.fillStyle = '#000000';
    c.font = '400 20px Georgia, serif';
    c.fillText('Alpine forest watershed', bodyX, 58);
    c.fillStyle = '#a2a9b1';
    c.fillRect(bodyX, 64, w - bodyX - 14, 1);

    c.fillStyle = '#54595d';
    c.font = '400 9.5px sans-serif';
    c.fillText('From Wikipedia, the free encyclopedia', bodyX, 78);

    // Main Encyclopedia Article Paragraphs (scrollable via physical mouse wheel)
    const wikiParas = [
      {
        heading: '',
        text: 'An alpine forest watershed is a high-elevation catchment basin where evergreen conifer canopies regulate glacial snowmelt, soil moisture, and freshwater clarity [1]. Field studies measure Normalized Difference Vegetation Index (NDVI) alongside dissolved oxygen across pristine lakes [2].',
      },
      {
        heading: '1  Optical Canopy Survey',
        text: 'Near-infrared imagery reveals subalpine spruce and pine stands covering 88.4% of intact drainage basins, stabilizing riparian water temperatures [3].',
      },
      {
        heading: '2  Hydrological Modeling',
        text: 'Combining aerial imagery with Python regression correlates canopy reflectivity (NDVI 0.847) and oxygen saturation (R² = 0.964) across alpine habitats [4].',
      },
    ];

    c.save();
    c.beginPath();
    c.rect(bodyX - 6, 84, bodyW + 14, h - 106);
    c.clip();

    let curY = 98 - wheelScroll;
    for (let p = 0; p < wikiParas.length; p++) {
      const para = wikiParas[p];
      const isFocused = p === activePara;
      const paraHovered =
        cur !== null &&
        cur.x >= bodyX - 4 &&
        cur.x <= bodyX + bodyW + 4 &&
        cur.y >= curY - 12 &&
        cur.y <= curY + (p === 0 ? 74 : 66);

      if (para.heading) {
        c.fillStyle = '#000000';
        c.font = '600 12.5px Georgia, serif';
        c.fillText(para.heading, bodyX, curY);
        c.fillStyle = '#c8ccd1';
        c.fillRect(bodyX, curY + 4, bodyW, 1);
        curY += 18;
      }

      if (isFocused || paraHovered) {
        c.fillStyle = paraHovered
          ? 'rgba(51, 102, 204, 0.13)'
          : 'rgba(51, 102, 204, 0.08)';
        c.fillRect(bodyX - 4, curY - 12, bodyW + 8, p === 0 ? 74 : 52);
        c.fillStyle = '#3366cc';
        c.fillRect(bodyX - 4, curY - 12, 2.5, p === 0 ? 74 : 52);
      }

      c.fillStyle = '#202122';
      c.font = '400 10.5px sans-serif';
      drawWrappedText(c, para.text, bodyX, curY, bodyW, 15, p === 0 ? 5 : 4);
      curY += p === 0 ? 84 : 58;
    }
    c.restore();

    // Subtle browser scrollbar indicator for article column
    c.fillStyle = '#eaecf0';
    c.fillRect(454, 84, 5, h - 108);
    c.fillStyle = '#a2a9b1';
    c.fillRect(454, 86 + (wheelScroll / 36) * (h - 165), 5, 52);

    // Blue inline citation links hint
    c.fillStyle = '#3366cc';
    c.font = '400 9px sans-serif';
    c.fillText('[1] Alpine Ecology Journal   [2] Hydrology Atlas   [3] Eco-Sensor Lab', bodyX, h - 10);

    // Classic Right-Side Wikipedia Infobox (#f8f9fa)
    const boxX = 466;
    const boxW = w - boxX - 12;
    c.fillStyle = '#f8f9fa';
    c.strokeStyle = '#a2a9b1';
    c.lineWidth = 1;
    c.fillRect(boxX, 74, boxW, 268);
    c.strokeRect(boxX, 74, boxW, 268);

    c.fillStyle = '#cedff2';
    c.fillRect(boxX + 4, 78, boxW - 8, 22);
    c.fillStyle = '#202122';
    c.font = '700 10px sans-serif';
    c.textAlign = 'center';
    c.fillText('Alpine Watershed', boxX + boxW / 2, 93);
    c.textAlign = 'left';

    // Thumbnail photo inside Infobox
    c.save();
    c.beginPath();
    c.rect(boxX + 10, 106, boxW - 20, 74);
    c.clip();
    if (NATURE_ALPINE_IMG && NATURE_ALPINE_IMG.complete && NATURE_ALPINE_IMG.naturalWidth > 0) {
      drawCoverImage(c, NATURE_ALPINE_IMG, boxX + 10, 106, boxW - 20, 74);
    } else {
      c.fillStyle = '#1e6b52';
      c.fillRect(boxX + 10, 106, boxW - 20, 74);
    }
    c.restore();

    c.fillStyle = '#54595d';
    c.font = '400 8.5px sans-serif';
    c.fillText('Subalpine glacial basin & conifers', boxX + 12, 192);

    const infoRows: [string, string][] = [
      ['Biome', 'Subalpine forest'],
      ['Elevation', '2,140 m (7,021 ft)'],
      ['Canopy', '88.4% Evergreen'],
      ['NDVI Mean', '0.847 (High)'],
      ['Dissolved O₂', '9.84 mg/L'],
      ['Model Fit', 'R² = 0.964'],
    ];
    for (let r = 0; r < infoRows.length; r++) {
      const ry = 214 + r * 20;
      const rowHovered =
        cur !== null &&
        cur.x >= boxX + 6 &&
        cur.x <= boxX + boxW - 6 &&
        cur.y >= ry - 11 &&
        cur.y <= ry + 7;
      if (rowHovered) {
        c.fillStyle = 'rgba(51, 102, 204, 0.12)';
        c.fillRect(boxX + 6, ry - 11, boxW - 12, 18);
      }
      c.fillStyle = '#eaecf0';
      c.fillRect(boxX + 6, ry - 11, boxW - 12, 1);
      c.fillStyle = '#202122';
      c.font = '700 9px sans-serif';
      c.fillText(infoRows[r][0], boxX + 10, ry);
      c.fillStyle = '#3366cc';
      c.font = '400 9px sans-serif';
      c.fillText(infoRows[r][1], boxX + 74, ry, boxW - 80);
    }
  };

  const drawWebShowcaseMode = (
    c: CanvasRenderingContext2D,
    timeSec: number,
    conversation?: MonitorConversationState,
    virtualCursor?: VirtualCursorState
  ) => {
    const cur = getLocalCursor(virtualCursor);
    // Full-Frame High-Resolution Nature Photography Viewer on Center Monitor
    const photoIdx = Math.floor(timeSec / 9.5) % 2;
    const isAlpine = photoIdx === 0;
    const activeImg = isAlpine ? NATURE_ALPINE_IMG : NATURE_WATERFALL_IMG;

    c.fillStyle = '#061513';
    c.fillRect(0, 0, w, h);

    // Edge-to-edge crisp nature photograph (aspect-preserving cover fit)
    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
      drawCoverImage(c, activeImg, 0, 0, w, h);
    } else {
      const fallbackG = c.createLinearGradient(0, 0, 0, h);
      fallbackG.addColorStop(0, isAlpine ? '#0284c7' : '#14532d');
      fallbackG.addColorStop(0.55, '#0f766e');
      fallbackG.addColorStop(1, '#064e3b');
      c.fillStyle = fallbackG;
      c.fillRect(0, 0, w, h);
    }

    // Subtle bottom gradient scrim so caption text stays legible over photography
    const scrim = c.createLinearGradient(0, h - 86, 0, h);
    scrim.addColorStop(0, 'rgba(4, 15, 13, 0)');
    scrim.addColorStop(1, 'rgba(4, 15, 13, 0.88)');
    c.fillStyle = scrim;
    c.fillRect(0, h - 86, w, 86);

    // Minimal top-left specimen badge
    c.fillStyle = 'rgba(6, 22, 20, 0.78)';
    c.beginPath();
    c.roundRect(14, 12, 232, 24, 6);
    c.fill();
    c.fillStyle = '#6ee7b7';
    c.font = '700 10px monospace';
    c.fillText(
      isAlpine ? 'NATURE SPECIMEN · ALPINE LAKE' : 'NATURE SPECIMEN · FOREST WATERFALL',
      24,
      28
    );

    // Top-right specimen selector strip (reacts to virtual cursor hover)
    const tabLabels = ['01 ALPINE', '02 WATERFALL'];
    for (let i = 0; i < 2; i++) {
      const bx = w - 182 + i * 84;
      const hovered =
        cur !== null && cur.x >= bx && cur.x <= bx + 78 && cur.y >= 12 && cur.y <= 34;
      const active = photoIdx === i;
      c.fillStyle = active
        ? 'rgba(16, 185, 129, 0.88)'
        : hovered
          ? 'rgba(110, 231, 183, 0.32)'
          : 'rgba(6, 22, 20, 0.78)';
      c.beginPath();
      c.roundRect(bx, 12, 78, 22, 5);
      c.fill();
      c.fillStyle = active ? '#042f2e' : '#a7f3d0';
      c.font = '700 9px monospace';
      c.fillText(tabLabels[i], bx + 8, 26);
    }

    // Bottom Specimen Research Caption
    c.fillStyle = '#ffffff';
    c.font = '700 15px Inter, system-ui, sans-serif';
    c.fillText(
      isAlpine
        ? 'Emerald Alpine Lake & Conifer Watershed'
        : 'Moss Canyon Forest Waterfall & Stream',
      18,
      h - 32
    );
    c.fillStyle = '#a7f3d0';
    c.font = '500 10.5px monospace';
    c.fillText(
      isAlpine
        ? 'ELEV 2,140m · CANOPY 88.4% · NDVI 0.847 · FIELD PHOTO #04'
        : 'CANOPY STREAM · PURE O2 9.84 mg/L · FIELD PHOTO #07',
      18,
      h - 13
    );

    if (conversation?.mood === 'happy' || cur?.clicking) {
      c.fillStyle = 'rgba(16, 185, 129, 0.88)';
      c.beginPath();
      c.roundRect(w - 150, h - 38, 134, 22, 5);
      c.fill();
      c.fillStyle = '#042f2e';
      c.font = '800 9.5px monospace';
      c.fillText(
        cur?.clicking ? 'SAMPLING PIXEL' : 'INSPECTING SPECIMEN',
        w - 140,
        h - 23
      );
    }
  };

  const drawDialogueMode = (
    c: CanvasRenderingContext2D,
    timeSec: number,
    conversation?: MonitorConversationState,
    virtualCursor?: VirtualCursorState
  ) => {
    const cur = getLocalCursor(virtualCursor);
    const webTopicIdx = Math.floor((timeSec + 1.6) / 6.8) % 3;
    const topicUrls = [
      'https://techpulse.news/ai-optics',
      'https://voyageplate.com/coastal-journal',
      'https://oceanatlas.org/blue-expedition',
    ];
    const topicTabs = ['TechPulse', 'VoyagePlate', 'OceanAtlas'];

    drawFrameBase(c, 'WEB PORTAL & LIVE CAMERA Q&A', timeSec);

    const mood = conversation?.mood ?? 'curious';
    const speaker = conversation?.speaker ?? 'camera';
    const operatorLine =
      conversation?.operatorLine ??
      'I love this coastal photo and the optical article on the screen!';
    const cameraLine =
      conversation?.cameraLine ??
      'Hello! Which website photo or article catches your eye the most?';

    const moodLabel =
      mood === 'happy'
        ? 'HAPPY · SMILE'
        : mood === 'sad'
          ? 'SAD · CONCERNED'
          : mood === 'curious'
            ? 'CURIOUS · ASKING'
            : 'CALM · READING';
    const moodColor =
      mood === 'happy'
        ? '#34d399'
        : mood === 'sad'
          ? '#f59e0b'
          : mood === 'curious'
            ? '#6ec4ff'
            : '#94a3b8';

    // Top Browser Bar + Mood Badge
    c.fillStyle = 'rgba(9, 24, 40, 0.96)';
    c.fillRect(0, 34, w, 28);
    for (let t = 0; t < topicTabs.length; t++) {
      const tx = 14 + t * 94;
      const sel = t === webTopicIdx;
      const tabHover =
        cur !== null &&
        cur.x >= tx &&
        cur.x <= tx + 88 &&
        cur.y >= 37 &&
        cur.y <= 59;
      c.fillStyle = sel
        ? '#1d5b8c'
        : tabHover
          ? 'rgba(43, 113, 168, 0.65)'
          : 'rgba(19, 43, 68, 0.85)';
      c.beginPath();
      c.roundRect(tx, 37, 88, 22, 5);
      c.fill();
      c.fillStyle = sel || tabHover ? '#ffffff' : '#8cc9f8';
      c.font = '700 10px Inter, system-ui, sans-serif';
      c.fillText(topicTabs[t], tx + 10, 51);
    }

    c.fillStyle = 'rgba(13, 33, 54, 0.94)';
    c.beginPath();
    c.roundRect(300, 37, 198, 22, 5);
    c.fill();
    c.fillStyle = '#7dd3fc';
    c.font = '600 9.5px monospace';
    c.fillText(topicUrls[webTopicIdx], 308, 51);

    c.fillStyle = moodColor;
    c.beginPath();
    c.roundRect(w - 134, 37, 120, 22, 5);
    c.fill();
    c.fillStyle = '#07121e';
    c.font = '800 9.5px monospace';
    c.fillText(moodLabel, w - 126, 51);

    // Upper Half: Open Website Article + Photo (y: 68..194)
    c.fillStyle = 'rgba(10, 24, 40, 0.92)';
    c.strokeStyle = 'rgba(91, 176, 240, 0.28)';
    c.lineWidth = 1;
    c.beginPath();
    c.roundRect(14, 68, w - 28, 124, 8);
    c.fill();
    c.stroke();

    // Website Photo Thumbnail (x: 22..204, y: 76..184)
    c.save();
    c.beginPath();
    c.roundRect(22, 76, 182, 108, 6);
    c.clip();
    if (webTopicIdx === 0) {
      // TechPulse futuristic cityscape + glowing optical wave photo
      const cg = c.createLinearGradient(22, 76, 204, 184);
      cg.addColorStop(0, '#0f172a');
      cg.addColorStop(0.55, '#1e3a8a');
      cg.addColorStop(1, '#06b6d4');
      c.fillStyle = cg;
      c.fillRect(22, 76, 182, 108);
      c.fillStyle = '#0f172a';
      const bars = [38, 64, 52, 78, 46, 70, 42];
      for (let b = 0; b < bars.length; b++) {
        c.fillRect(28 + b * 24, 184 - bars[b], 18, bars[b]);
      }
      c.strokeStyle = '#67e8f9';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(113, 114, 24 + Math.sin(timeSec * 2) * 2, 0, Math.PI * 2);
      c.stroke();
    } else if (webTopicIdx === 1) {
      // VoyagePlate warm Mediterranean coastal sunset & coffee terrace photo
      const vg = c.createLinearGradient(22, 76, 22, 184);
      vg.addColorStop(0, '#fb923c');
      vg.addColorStop(0.55, '#fde047');
      vg.addColorStop(0.56, '#0284c7');
      vg.addColorStop(1, '#0369a1');
      c.fillStyle = vg;
      c.fillRect(22, 76, 182, 108);
      c.fillStyle = '#fffbeb';
      c.beginPath();
      c.arc(146, 112, 16, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#fef3c7';
      c.fillRect(22, 160, 182, 24);
      c.fillStyle = '#78350f';
      c.beginPath();
      c.arc(62, 158, 12, 0, Math.PI);
      c.fill();
    } else {
      // OceanAtlas deep turquoise reef & sunlight rays photo
      const og = c.createLinearGradient(22, 76, 22, 184);
      og.addColorStop(0, '#38bdf8');
      og.addColorStop(0.5, '#0284c7');
      og.addColorStop(1, '#0c4a6e');
      c.fillStyle = og;
      c.fillRect(22, 76, 182, 108);
      c.fillStyle = 'rgba(255,255,255,0.18)';
      c.beginPath();
      c.moveTo(64, 76);
      c.lineTo(98, 76);
      c.lineTo(132, 184);
      c.lineTo(84, 184);
      c.closePath();
      c.fill();
      c.fillStyle = '#f97316';
      c.beginPath();
      c.ellipse(134, 146, 15, 8, -0.2, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();

    // Website Headline & Readable Article Snippet
    const siteTitles = [
      {
        tag: 'TECHNOLOGY · OPTICAL AI & INTERFACES',
        head: 'Smart Cameras That Converse Naturally',
        body: 'Next-generation desktop sensors read subtle gaze cues and engage in calm visual dialogue across multi-screen setups.',
      },
      {
        tag: 'TRAVEL & LIFESTYLE · COASTAL NOTES',
        head: 'Morning Espresso Along the Amalfi Coast',
        body: 'Sunlit terraces, warm stone architecture, and vibrant Mediterranean photography featured in this week’s travel edition.',
      },
      {
        tag: 'SCIENCE & NATURE · MARINE ATLAS',
        head: 'Sunlight & Coral Ecosystems at 20 Meters',
        body: 'Exploring crystal-clear coastal reefs and underwater optical mapping with non-invasive ocean research drones.',
      },
    ][webTopicIdx];

    c.fillStyle = '#7dd3fc';
    c.font = '700 9.5px monospace';
    c.fillText(siteTitles.tag, 216, 92);
    c.fillStyle = '#ffffff';
    c.font = '700 14.5px Inter, system-ui, sans-serif';
    c.fillText(siteTitles.head, 216, 114, w - 242);
    c.fillStyle = '#cbd5e1';
    c.font = '400 11.5px Inter, system-ui, sans-serif';
    drawWrappedText(c, siteTitles.body, 216, 136, w - 242, 16, 3);

    // Lower Half: Side-by-side Live Camera <-> Character Q&A
    const camTalking = speaker === 'camera';
    c.fillStyle = camTalking
      ? 'rgba(15, 118, 110, 0.36)'
      : 'rgba(11, 29, 48, 0.88)';
    c.strokeStyle = camTalking ? '#34d399' : 'rgba(91, 176, 240, 0.25)';
    c.lineWidth = camTalking ? 2.2 : 1;
    c.beginPath();
    c.roundRect(14, 200, 300, 142, 8);
    c.fill();
    c.stroke();

    c.fillStyle = camTalking ? '#34d399' : '#8cc9f8';
    c.font = '700 10px monospace';
    c.fillText(
      camTalking ? 'CAMERA · SPEAKING' : 'CAMERA · LISTENING',
      26,
      220
    );
    if (camTalking) {
      for (let b = 0; b < 5; b++) {
        const bh = 5 + Math.abs(Math.cos(timeSec * 9.2 + b * 0.8)) * 11;
        c.fillStyle = '#34d399';
        c.fillRect(262 + b * 7, 217 - bh * 0.5, 4, bh);
      }
    }
    c.fillStyle = '#ffffff';
    c.font = '600 13px Inter, system-ui, sans-serif';
    drawWrappedText(c, `“${cameraLine}”`, 26, 246, 276, 19, 4);

    const opTalking = speaker === 'operator';
    c.fillStyle = opTalking
      ? 'rgba(29, 91, 140, 0.4)'
      : 'rgba(11, 29, 48, 0.88)';
    c.strokeStyle = opTalking ? '#6ec4ff' : 'rgba(91, 176, 240, 0.25)';
    c.lineWidth = opTalking ? 2.2 : 1;
    c.beginPath();
    c.roundRect(324, 200, w - 338, 142, 8);
    c.fill();
    c.stroke();

    c.fillStyle = '#6ec4ff';
    c.font = '700 10px monospace';
    c.fillText(
      opTalking ? 'CHARACTER · REPLYING' : 'CHARACTER · WATCHING',
      336,
      220
    );
    if (opTalking) {
      for (let b = 0; b < 5; b++) {
        const bh = 5 + Math.abs(Math.sin(timeSec * 9.5 + b * 0.9)) * 11;
        c.fillStyle = '#6ec4ff';
        c.fillRect(w - 64 + b * 7, 217 - bh * 0.5, 4, bh);
      }
    }
    c.fillStyle = '#e2effb';
    c.font = '600 13px Inter, system-ui, sans-serif';
    drawWrappedText(c, `“${operatorLine}”`, 336, 246, w - 362, 19, 4);
  };

  const draw = (
    timeSec: number,
    mode: ResolvedMonitorMode,
    gazeNormU: number,
    gazeNormV: number,
    conversation?: MonitorConversationState,
    virtualCursor?: VirtualCursorState
  ) => {
    if (!ctx) return;
    if (mode === 'website')
      drawWebsiteMode(ctx, timeSec, conversation, virtualCursor);
    else if (mode === 'web_showcase')
      drawWebShowcaseMode(ctx, timeSec, conversation, virtualCursor);
    else if (mode === 'dialogue')
      drawDialogueMode(ctx, timeSec, conversation, virtualCursor);
    else if (mode === 'code') drawCodeMode(ctx, timeSec, virtualCursor);
    else if (mode === 'math') drawMathMode(ctx, timeSec);
    else if (mode === 'eye_scan') {
      drawEyeScanMode(ctx, timeSec, gazeNormU, gazeNormV);
      if (conversation) {
        const moodText =
          conversation.mood === 'happy'
            ? 'HAPPY / SMILE'
            : conversation.mood === 'sad'
              ? 'SAD / CONCERNED'
              : conversation.mood === 'curious'
                ? 'CURIOUS / ASKING'
                : 'CALM / READING';
        ctx.fillStyle = '#8cc9f8';
        ctx.font = '700 10.5px monospace';
        ctx.fillText(
          `EXPR: ${moodText} · ${conversation.speaker === 'camera' ? 'CAM REPLY' : 'OP VOICE'}`,
          336,
          312
        );
      }
    } else if (mode === 'video') drawVideoMode(ctx, timeSec);
    else drawDiagramMode(ctx, timeSec, gazeNormU);

    // Overlay synchronized OS Virtual Mouse Cursor & click ripple onto active screen
    drawVirtualOsCursor(ctx, virtualCursor);
    tex.needsUpdate = true;
  };

  // Initial paint on construction
  draw(0, 'website', 0, 0);

  return {
    texture: tex,
    draw,
    dispose: () => tex.dispose(),
  };
}

export interface HologramSpeechHandle {
  texture: THREE.CanvasTexture;
  draw: (
    timeSec: number,
    speaker: 'camera' | 'operator' | 'reading',
    text: string,
    mood: 'neutral' | 'happy' | 'sad' | 'curious',
    activeWordIndex?: number,
    speechFrame?: SpeechSyncFrame
  ) => void;
  dispose: () => void;
}

/**
 * Compact translucent 3D holographic speech banner mounted directly above the WaveloT camera.
 * Renders progressive word-by-word appearance, progressive line filling, and current-word
 * highlighting driven strictly by the shared `SpeechSyncFrame` clock.
 */
export function createHologramSpeechDrawer(): HologramSpeechHandle {
  const w = 560;
  const h = 152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  interface LaidOutToken {
    wordIdx: number;
    token: string;
    x: number;
    width: number;
  }

  let cachedTextKey = '';
  let cachedLayoutX = -1;
  let cachedMaxWidth = -1;
  let cachedWords: string[] = [];
  let cachedLines: LaidOutToken[][] = [];
  let cachedWordToLineIdx: number[] = [];

  const getCachedLineLayout = (
    c: CanvasRenderingContext2D,
    text: string,
    x: number,
    maxWidth: number
  ): {
    words: string[];
    lines: LaidOutToken[][];
    wordToLineIdx: number[];
  } => {
    if (
      text === cachedTextKey &&
      x === cachedLayoutX &&
      maxWidth === cachedMaxWidth
    ) {
      return {
        words: cachedWords,
        lines: cachedLines,
        wordToLineIdx: cachedWordToLineIdx,
      };
    }

    const words = text.trim().split(/\s+/).filter(Boolean);
    const spaceW = c.measureText(' ').width;
    const lines: LaidOutToken[][] = [[]];
    const wordToLineIdx: number[] = new Array(words.length);
    let curX = x;

    for (let i = 0; i < words.length; i++) {
      const token =
        i === 0
          ? `“${words[i]}`
          : i === words.length - 1
            ? `${words[i]}”`
            : words[i];
      const measuredW = c.measureText(token).width;
      const clampedW = Math.min(measuredW, maxWidth);

      if (curX > x && curX + clampedW > x + maxWidth) {
        lines.push([]);
        curX = x;
      }

      const lineIdx = lines.length - 1;
      lines[lineIdx].push({
        wordIdx: i,
        token,
        x: curX,
        width: clampedW,
      });
      wordToLineIdx[i] = lineIdx;
      curX += clampedW + spaceW;
    }

    cachedTextKey = text;
    cachedLayoutX = x;
    cachedMaxWidth = maxWidth;
    cachedWords = words;
    cachedLines = lines;
    cachedWordToLineIdx = wordToLineIdx;
    return { words, lines, wordToLineIdx };
  };

  const drawProgressiveLines = (
    c: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    speaker: 'camera' | 'operator' | 'reading',
    activeWordIdx: number,
    speechFrame?: SpeechSyncFrame
  ) => {
    const { words, lines, wordToLineIdx } = getCachedLineLayout(
      c,
      text,
      x,
      maxWidth
    );
    if (words.length === 0) return;

    const isSyncedSpeech = Boolean(
      speechFrame &&
        speaker !== 'reading' &&
        speechFrame.playbackState !== 'idle' &&
        speechFrame.timeline.text === text
    );

    const effActiveIdx = isSyncedSpeech
      ? speechFrame!.activeWordIndex
      : activeWordIdx;

    const effVisibleCount = isSyncedSpeech
      ? speechFrame!.playbackState === 'completed'
        ? words.length
        : Math.max(0, speechFrame!.visibleWordCount)
      : words.length;

    // O(1) lookup for which wrapped line holds the active word
    let activeLineIdx = 0;
    if (effActiveIdx >= 0 && effActiveIdx < wordToLineIdx.length) {
      activeLineIdx = wordToLineIdx[effActiveIdx];
    } else if (isSyncedSpeech && effVisibleCount > 0) {
      const lastVis = effVisibleCount - 1;
      if (lastVis >= 0 && lastVis < wordToLineIdx.length) {
        activeLineIdx = wordToLineIdx[lastVis];
      }
    }

    const maxVisibleLines = 2;
    const startLine =
      lines.length <= maxVisibleLines
        ? 0
        : Math.max(
            0,
            Math.min(lines.length - maxVisibleLines, activeLineIdx - 1)
          );
    const endLine = Math.min(lines.length - 1, startLine + maxVisibleLines - 1);

    const isCam = speaker === 'camera';
    const pillBg = isCam
      ? 'rgba(52, 211, 153, 0.28)'
      : 'rgba(110, 196, 255, 0.30)';
    const pillBorder = isCam
      ? 'rgba(52, 211, 153, 0.65)'
      : 'rgba(125, 211, 252, 0.68)';
    const activeFill = isCam ? '#6ee7b7' : '#7dd3fc';

    c.save();
    c.beginPath();
    c.rect(x - 6, y - 22, maxWidth + 12, maxVisibleLines * lineHeight + 16);
    c.clip();

    for (let l = startLine; l <= endLine; l++) {
      const rowOffset = l - startLine;
      const drawY = y + rowOffset * lineHeight;
      const lineTokens = lines[l];

      for (let t = 0; t < lineTokens.length; t++) {
        const item = lineTokens[t];
        if (isSyncedSpeech && item.wordIdx >= effVisibleCount) {
          continue;
        }

        const isCompleted = speechFrame?.playbackState === 'completed';
        const isActiveWord =
          !isCompleted &&
          effActiveIdx >= 0 &&
          item.wordIdx === effActiveIdx;

        // Smooth fade-in of newly revealed word
        let wordAlpha = 0.94;
        if (isSyncedSpeech && !isCompleted && isActiveWord && speechFrame) {
          wordAlpha = speechFrame.isWordPause
            ? 0.92
            : Math.min(1, 0.42 + speechFrame.wordProgress * 1.45);
        }

        c.globalAlpha = wordAlpha;
        if (isActiveWord) {
          c.fillStyle = pillBg;
          c.strokeStyle = pillBorder;
          c.lineWidth = 1.2;
          c.beginPath();
          c.roundRect(item.x - 4, drawY - 18, item.width + 8, 23, 5);
          c.fill();
          c.stroke();
          c.fillStyle = activeFill;
        } else {
          c.fillStyle = '#f8fafc';
        }

        c.fillText(item.token, item.x, drawY, maxWidth);
      }
    }

    c.restore();
    c.globalAlpha = 1;

    // Subtle scroll continuation hint only when scrolled or idle long reading line
    if (endLine < lines.length - 1 && !isSyncedSpeech) {
      c.fillStyle = '#94a3b8';
      c.fillText('…', x + maxWidth - 14, y + lineHeight + 4);
    }
  };

  const draw = (
    timeSec: number,
    speaker: 'camera' | 'operator' | 'reading',
    text: string,
    mood: 'neutral' | 'happy' | 'sad' | 'curious',
    activeWordIndex = -1,
    speechFrame?: SpeechSyncFrame
  ) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const isCam = speaker === 'camera';
    const isReading = speaker === 'reading';
    const accent = isCam ? '#34d399' : isReading ? '#fbbf24' : '#6ec4ff';

    ctx.fillStyle = isCam
      ? 'rgba(6, 36, 34, 0.92)'
      : isReading
        ? 'rgba(20, 26, 38, 0.92)'
        : 'rgba(10, 26, 46, 0.92)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(6, 6, w - 12, h - 18, 16);
    ctx.fill();
    ctx.stroke();

    // Small downward pointer triangle toward camera lens
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - 10, h - 12);
    ctx.lineTo(w * 0.5 + 10, h - 12);
    ctx.lineTo(w * 0.5, h - 2);
    ctx.closePath();
    ctx.fill();

    const sentenceTotal = speechFrame?.timeline.sentences.length ?? 0;
    const sentenceCur = Math.min(
      Math.max(1, (speechFrame?.activeSentenceIndex ?? 0) + 1),
      Math.max(1, sentenceTotal)
    );
    const playbackActivelyPlaying =
      !isReading && speechFrame?.playbackState === 'playing';
    const stateTag =
      speechFrame?.playbackState === 'paused'
        ? ' · PAUSED'
        : speechFrame?.playbackState === 'completed'
          ? ' · DONE'
          : '';

    // Header badge + sentence counter + waveform synced to playback state
    ctx.fillStyle = accent;
    ctx.font = '800 13px monospace';
    const header = isCam
      ? `WAVELO CAMERA · SPEAKING${stateTag}`
      : isReading
        ? 'CHARACTER · RESEARCHING SCREENS'
        : `CHARACTER (${mood.toUpperCase()}) · REPLYING${stateTag}`;
    ctx.fillText(header, 22, 33);

    if (!isReading && sentenceTotal > 1) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      ctx.font = '700 11px monospace';
      ctx.fillText(`${sentenceCur}/${sentenceTotal}`, w - 112, 33);
    }

    for (let b = 0; b < 6; b++) {
      const bh = isReading
        ? 4 + Math.abs(Math.sin(timeSec * 3.5 + b * 0.6)) * 4
        : playbackActivelyPlaying
          ? 5 + Math.abs(Math.sin(timeSec * 10 + b * 0.8)) * 12
          : 3.5;
      ctx.fillStyle = accent;
      ctx.fillRect(w - 72 + b * 8, 29 - bh * 0.5, 4.5, bh);
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    drawProgressiveLines(
      ctx,
      text,
      24,
      68,
      w - 48,
      27,
      speaker,
      activeWordIndex,
      speechFrame
    );

    tex.needsUpdate = true;
  };

  draw(
    0,
    'camera',
    'Hello! Which website layout on the screens catches your eye the most?',
    'curious'
  );

  return {
    texture: tex,
    draw,
    dispose: () => tex.dispose(),
  };
}
