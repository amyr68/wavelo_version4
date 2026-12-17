import * as THREE from 'three';

/**
 * Procedural amber-hazel fibrous iris & dark pupil texture modeled after
 * real corneal macro photography for the 3D anatomical eye rig.
 */
export function createDetailedIrisTexture(): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = s / 2;
    const cy = s / 2;

    // Warm sclera perimeter fallback
    ctx.fillStyle = '#e7e2da';
    ctx.fillRect(0, 0, s, s);

    // Outer dark limbal ring & base amber/brown stroma gradient
    const baseGrad = ctx.createRadialGradient(cx, cy, s * 0.14, cx, cy, s * 0.49);
    baseGrad.addColorStop(0.0, '#3a2210');
    baseGrad.addColorStop(0.24, '#7a4718');
    baseGrad.addColorStop(0.62, '#9c6224');
    baseGrad.addColorStop(0.84, '#5a3b1f');
    baseGrad.addColorStop(0.95, '#1d2b3a');
    baseGrad.addColorStop(1.0, '#cbd5e1');
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.49, 0, Math.PI * 2);
    ctx.fill();

    // Fine radial iris stromal fibers & crypt highlights (deterministic pseudo-random)
    for (let i = 0; i < 420; i++) {
      const a = (i / 420) * Math.PI * 2 + Math.sin(i * 1.7) * 0.025;
      const rIn = s * (0.14 + (i % 5) * 0.015);
      const rOut = s * (0.42 + ((i * 7) % 11) * 0.005);
      ctx.strokeStyle =
        i % 3 === 0
          ? 'rgba(218, 165, 92, 0.36)'
          : i % 2 === 0
            ? 'rgba(92, 46, 14, 0.42)'
            : 'rgba(180, 125, 58, 0.28)';
      ctx.lineWidth = i % 4 === 0 ? 1.8 : 1.0;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      const bend = Math.sin(i * 3.1) * 0.035;
      ctx.quadraticCurveTo(
        cx + Math.cos(a + bend) * ((rIn + rOut) * 0.5),
        cy + Math.sin(a + bend) * ((rIn + rOut) * 0.5),
        cx + Math.cos(a) * rOut,
        cy + Math.sin(a) * rOut
      );
      ctx.stroke();
    }

    // Contraction furrows (subtle concentric iris folds)
    [0.27, 0.34, 0.4].forEach((rFrac) => {
      ctx.strokeStyle = 'rgba(255, 224, 178, 0.16)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, s * rFrac, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Crisp jet-black physiological pupil aperture + subtle corneal spec glint
    ctx.fillStyle = '#04060a';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.145, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx + s * 0.06, cy - s * 0.055, s * 0.022, s * 0.014, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Natural ivory sclera texture with delicate physiological surface veining.
 */
export function createScleraCapillaryTexture(): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#ede9e2';
    ctx.fillRect(0, 0, s, s);

    // Subtle soft warm tint near equatorial region
    const grad = ctx.createRadialGradient(s / 2, s / 2, 30, s / 2, s / 2, s * 0.65);
    grad.addColorStop(0, '#f3efe9');
    grad.addColorStop(1, '#dfd7cc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    // Fine delicate capillary veins away from front corneal pole
    ctx.strokeStyle = 'rgba(182, 84, 84, 0.19)';
    ctx.lineWidth = 1.1;
    for (let v = 0; v < 26; v++) {
      const y = (v / 26) * s;
      const sideLeft = v % 2 === 0;
      ctx.beginPath();
      let x = sideLeft ? 0 : s;
      ctx.moveTo(x, y);
      for (let step = 1; step <= 5; step++) {
        x += (sideLeft ? 1 : -1) * (18 + ((v * step) % 12));
        const yy = y + Math.sin(step * 1.4 + v) * 9;
        ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Clean 3D PCCR reticle sprite texture reproducing Red Pupil Crosshair,
 * Green Corneal Glint Crosshair, and Blue Gaze Vector offset.
 */
export function createPccrReticleOverlayTexture(): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, s, s);

    // Pupil center (red lines) at exact center (cx, cy)
    const cx = s * 0.5;
    const cy = s * 0.5;
    // Purkinje corneal glint center (green lines) slightly offset (gx, gy)
    const gx = s * 0.61;
    const gy = s * 0.41;

    // Red crosshair (Pupil Center P)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(s, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, s);
    ctx.stroke();

    // Green crosshair (Corneal Reflection CR Glint)
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(s, gy);
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, s);
    ctx.stroke();

    // Crisp white glint halo at (gx, gy)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(gx, gy, 7, 0, Math.PI * 2);
    ctx.fill();

    // Blue P-CR Vector Arrow from (cx, cy) -> (gx, gy)
    ctx.strokeStyle = '#3b82f6';
    ctx.fillStyle = '#3b82f6';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(gx - 5, gy + 4);
    ctx.stroke();

    const angle = Math.atan2(gy - cy, gx - cx);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(
      gx - 18 * Math.cos(angle - 0.45),
      gy - 18 * Math.sin(angle - 0.45)
    );
    ctx.lineTo(
      gx - 18 * Math.cos(angle + 0.45),
      gy - 18 * Math.sin(angle + 0.45)
    );
    ctx.closePath();
    ctx.fill();

    // Crisp corner vector labels
    ctx.font = '700 22px monospace';
    ctx.fillStyle = '#f87171';
    ctx.fillText('P (Pupil)', 18, cy - 12);
    ctx.fillStyle = '#4ade80';
    ctx.fillText('CR (Glint)', gx + 12, 34);
    ctx.fillStyle = '#93c5fd';
    ctx.fillText('V = CR - P', 18, s - 22);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Multi-monitor crisp UI textures (Left telemetry code, Center gaze workspace, Right heatmap wave).
 */
export function createMonitorScreenTexture(
  zone: 'left' | 'center' | 'right'
): THREE.CanvasTexture {
  const w = 512;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#091726');
    bg.addColorStop(1, '#0c233a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle calibration grid
    ctx.strokeStyle = 'rgba(91, 176, 240, 0.14)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Header strip
    ctx.fillStyle = '#112c47';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 13px monospace';
    ctx.fillText(
      zone === 'left'
        ? 'WAVELO // TELEMETRY MATRIX'
        : zone === 'center'
          ? 'WAVELO // ACTIVE GAZE VECTOR'
          : 'WAVELO // CORNEAL CALIBRATION',
      16,
      22
    );

    if (zone === 'left') {
      ctx.fillStyle = '#93c5fd';
      ctx.font = '500 13px monospace';
      const lines = [
        'const pupil = fitEllipse(nirFrame);',
        'const cr = detectPurkinje12(nirFrame);',
        'const vec = sub(cr.centroid, pupil.xy);',
        'const railX = clamp(vec.x * K_RAIL, -540, 540);',
        'gimbal.aimAt(pupil.worldPos);',
      ];
      lines.forEach((ln, i) => {
        ctx.fillStyle = i % 2 === 0 ? '#bae6fd' : '#7dd3fc';
        ctx.fillText(ln, 20, 74 + i * 32);
      });
    } else if (zone === 'center') {
      // Mathematical coordinate grid & target reticle
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(48, 56, w - 96, h - 84);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2 + 12, 68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.font = '600 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FOV TARGET LOCK · 0.42°', w / 2, h / 2 + 18);
      ctx.textAlign = 'left';
    } else {
      // Signal waveform chart
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let x = 24; x < w - 24; x += 6) {
        const y =
          175 +
          Math.sin(x * 0.04) * 38 +
          Math.cos(x * 0.09) * 16;
        if (x === 24) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.font = '600 13px monospace';
      ctx.fillText('90 Hz · 11.1 ms Pipeline', 24, 272);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBenchGridTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 600);
    grad.addColorStop(0, '#0d1e30');
    grad.addColorStop(0.65, '#081321');
    grad.addColorStop(1, '#040a12');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(91, 176, 240, 0.13)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.font = '600 13px monospace';
    ctx.textAlign = 'center';
    const scaleY = h - 64;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(90, scaleY);
    ctx.lineTo(w - 90, scaleY);
    ctx.stroke();

    [-540, -360, -180, 0, 180, 360, 540].forEach((mm) => {
      const mx = w / 2 + (mm / 540) * (w / 2 - 110);
      ctx.beginPath();
      ctx.moveTo(mx, scaleY - 8);
      ctx.lineTo(mx, scaleY + 8);
      ctx.stroke();
      ctx.fillText(`${mm > 0 ? `+${mm}` : mm} mm`, mx, scaleY + 24);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSensorWaferTexture(): THREE.CanvasTexture {
  const s = 512;
  const canvas = document.createElement('canvas');
  canvas.width = s;
  canvas.height = s;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#09111a';
    ctx.fillRect(0, 0, s, s);

    ctx.strokeStyle = '#d4a348';
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, s - 56, s - 56);

    ctx.fillStyle = '#e0b458';
    for (let i = 0; i < 16; i++) {
      const p = 52 + i * 26;
      ctx.fillRect(p, 14, 10, 16);
      ctx.fillRect(p, s - 30, 10, 16);
      ctx.fillRect(14, p, 16, 10);
      ctx.fillRect(s - 30, p, 16, 10);
    }

    const dieGrad = ctx.createLinearGradient(110, 110, 402, 402);
    dieGrad.addColorStop(0, '#164e63');
    dieGrad.addColorStop(0.5, '#1d5b8c');
    dieGrad.addColorStop(1, '#312e81');
    ctx.fillStyle = dieGrad;
    ctx.fillRect(108, 108, s - 216, s - 216);

    ctx.strokeStyle = 'rgba(147, 197, 253, 0.25)';
    ctx.lineWidth = 1;
    for (let k = 124; k < s - 108; k += 18) {
      ctx.beginPath();
      ctx.moveTo(k, 108);
      ctx.lineTo(k, s - 108);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(108, k);
      ctx.lineTo(s - 108, k);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
