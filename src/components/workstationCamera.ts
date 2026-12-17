import * as THREE from 'three';
import {
  getMonitorLayoutMetrics,
  MonitorLayoutSpec,
  TRIPLE_MONITOR_LAYOUT,
} from './mouseCursorController';

export interface WorkstationSceneDimensions {
  curveRadius: number;
  arcCenterZ: number;
  monitorStepAngle: number;
  chassisArcAngle: number;
  monitorCenterY: number;
  monitorHeight: number;
  bezelTop: number;
  bezelBot: number;
  cameraMountY: number;
  railHalfX: number;
}

export interface ResponsiveCameraPose {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  isResponsiveMobile: boolean;
}

export const DESKTOP_FOV_DEG = 42;
export const DESKTOP_BEHIND_POS = new THREE.Vector3(0.48, 0.9, 1.56);
export const DESKTOP_BEHIND_TARGET = new THREE.Vector3(0.0, 0.42, -0.16);

export function buildWorkstationDimensionsFromLayout(
  layout: MonitorLayoutSpec = TRIPLE_MONITOR_LAYOUT
): WorkstationSceneDimensions {
  const metrics = getMonitorLayoutMetrics(layout);
  return {
    curveRadius: layout.curveRadius,
    arcCenterZ: layout.arcCenterZ,
    monitorStepAngle: metrics.monitorStepAngle,
    chassisArcAngle: metrics.chassisArcAngle,
    monitorCenterY: layout.screenCenterY,
    monitorHeight: layout.screenHeight,
    bezelTop: layout.bezelTop,
    bezelBot: layout.bezelBot,
    cameraMountY: metrics.cameraMountY,
    railHalfX: layout.railHalfX,
  };
}

export const DEFAULT_WORKSTATION_DIMENSIONS: WorkstationSceneDimensions =
  buildWorkstationDimensionsFromLayout(TRIPLE_MONITOR_LAYOUT);

/**
 * Computes exact world-space bounding corner points for all three curved monitors,
 * overhead aluminum rail, eye-tracker camera rig, hologram banner, and seated operator.
 */
export function buildWorkstationFitPoints(
  dims: WorkstationSceneDimensions = DEFAULT_WORKSTATION_DIMENSIONS
): {
  monitorAndDevicePoints: THREE.Vector3[];
  fullCompositionPoints: THREE.Vector3[];
} {
  const halfArrayAngle = dims.monitorStepAngle + dims.chassisArcAngle * 0.5;
  const outerSin = Math.sin(halfArrayAngle);
  const outerCos = Math.cos(halfArrayAngle);
  const outerX = dims.curveRadius * outerSin;
  const outerZ = dims.arcCenterZ - dims.curveRadius * outerCos;

  const monTopY = dims.monitorCenterY + dims.monitorHeight * 0.5 + dims.bezelTop;
  const monBotY = dims.monitorCenterY - dims.monitorHeight * 0.5 - dims.bezelBot;
  const railTopY = monTopY + 0.012;
  const centerFrontZ = dims.arcCenterZ - dims.curveRadius;
  const eyeTrackerTopY = dims.cameraMountY + 0.14;
  const holoTopY = dims.cameraMountY + 0.295;

  // All 3 monitors + overhead rail + eye-tracking hardware (strictly required inside viewport)
  const monitorAndDevicePoints: THREE.Vector3[] = [
    new THREE.Vector3(-Math.max(outerX, dims.railHalfX), railTopY, outerZ),
    new THREE.Vector3(Math.max(outerX, dims.railHalfX), railTopY, outerZ),
    new THREE.Vector3(-outerX, monBotY, outerZ),
    new THREE.Vector3(outerX, monBotY, outerZ),
    new THREE.Vector3(0, eyeTrackerTopY, centerFrontZ),
    new THREE.Vector3(-0.26, holoTopY, centerFrontZ + 0.02),
    new THREE.Vector3(0.26, holoTopY, centerFrontZ + 0.02),
    new THREE.Vector3(0, monBotY, centerFrontZ),
  ];

  // Include seated character head/shoulders/desk zone for balanced framing
  const fullCompositionPoints: THREE.Vector3[] = [
    ...monitorAndDevicePoints,
    new THREE.Vector3(-0.25, 0.34, 0.84),
    new THREE.Vector3(0.25, 0.34, 0.84),
    new THREE.Vector3(0, 0.56, 0.82),
    new THREE.Vector3(-0.42, -0.18, 0.86),
    new THREE.Vector3(0.42, -0.18, 0.86),
  ];

  return { monitorAndDevicePoints, fullCompositionPoints };
}

const DEFAULT_FIT_POINTS = buildWorkstationFitPoints(DEFAULT_WORKSTATION_DIMENSIONS);

// Pre-allocated scratch math helpers (zero per-frame GC allocation)
const _camForward = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _worldUp = new THREE.Vector3(0, 1, 0);
const _viewDir = new THREE.Vector3();
const _delta = new THREE.Vector3();
const _candidatePos = new THREE.Vector3();

/**
 * Computes the responsive "behind_user" camera position, look target, and FOV.
 * - Preserves the exact desktop composition on desktop viewports (`width >= 1024 && aspect >= 1.15`).
 * - On mobile/compact/portrait viewports, computes horizontal-FOV-aware vertical FOV and
 *   solves exact bounding-point frustum distance so all three curved monitors, the eye-tracking
 *   device, and the seated character remain completely visible without awkward cropping.
 */
export function computeBehindUserCameraPose(
  viewportWidth: number,
  viewportHeight: number,
  gazeTargetX = 0,
  outPose?: ResponsiveCameraPose,
  dims: WorkstationSceneDimensions = DEFAULT_WORKSTATION_DIMENSIONS,
  fitPoints: {
    monitorAndDevicePoints: THREE.Vector3[];
    fullCompositionPoints: THREE.Vector3[];
  } = DEFAULT_FIT_POINTS
): ResponsiveCameraPose {
  const safeW = Math.max(viewportWidth, 240);
  const safeH = Math.max(viewportHeight, 220);
  const aspect = safeW / safeH;

  const result: ResponsiveCameraPose = outPose ?? {
    position: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: DESKTOP_FOV_DEG,
    isResponsiveMobile: false,
  };

  // Preserve exact desktop behavior on wide desktop viewports
  const isDesktopViewport = safeW >= 1024 && aspect >= 1.15;
  if (isDesktopViewport) {
    result.position.set(0.48 - gazeTargetX * 0.2, 0.9, 1.56);
    result.target.set(gazeTargetX * 0.26, 0.44, -0.16);
    result.fov = DESKTOP_FOV_DEG;
    result.isResponsiveMobile = false;
    return result;
  }

  result.isResponsiveMobile = true;
  const isPortrait = aspect < 1.0;

  // Target horizontal FOV ~45° on portrait screens (still narrower than desktop's 68.5° hFOV)
  // so perspective remains natural while sitting closer behind the seated character.
  const portraitTargetTanHalfH = Math.tan(THREE.MathUtils.degToRad(22.5));
  const rawPortraitVOriginDeg = THREE.MathUtils.radToDeg(
    2 * Math.atan(portraitTargetTanHalfH / Math.max(aspect, 0.35))
  );
  const fovDeg = isPortrait
    ? THREE.MathUtils.clamp(rawPortraitVOriginDeg, 48, 74)
    : THREE.MathUtils.clamp(42 + Math.max(0, 1.5 - aspect) * 12, 42, 48);

  const halfVRad = THREE.MathUtils.degToRad(fovDeg * 0.5);
  const tanHalfV = Math.tan(halfVRad);
  const tanHalfH = tanHalfV * aspect;

  // Balanced workstation target:
  // places the 3 monitors + eye-tracker cleanly in the upper-middle frame and the
  // seated character + desk clearly visible above the bottom HUD bar.
  const targetY = isPortrait
    ? THREE.MathUtils.lerp(0.18, 0.28, THREE.MathUtils.clamp((aspect - 0.48) / 0.52, 0, 1))
    : 0.34;
  const targetZ = isPortrait ? 0.04 : -0.08;
  const targetX = gazeTargetX * 0.12;
  result.target.set(targetX, targetY, targetZ);

  // Subtle behind-the-right-shoulder direction keeps operator visible and center monitor clear
  const dirX = isPortrait
    ? THREE.MathUtils.lerp(0.08, 0.135, THREE.MathUtils.clamp((aspect - 0.48) / 0.52, 0, 1))
    : 0.18;
  const dirY = isPortrait ? 0.27 : 0.26;
  const dirZ = 1.0;
  _viewDir.set(dirX, dirY, dirZ).normalize();

  // Orthonormal camera basis matching camera.lookAt(target)
  _camForward.copy(_viewDir).negate().normalize();
  _camRight.crossVectors(_camForward, _worldUp).normalize();
  _camUp.crossVectors(_camRight, _camForward).normalize();

  // Strict frustum margin bounds (reserving side margin, top margin, and bottom HUD clearance)
  const maxAbsNdcX = 0.89;
  const maxTopNdcY = 0.86;
  const minBotNdcY = isPortrait ? -0.74 : -0.64;

  let requiredDist = isPortrait ? 2.55 : 2.02;
  const checkPoints = isPortrait
    ? fitPoints.fullCompositionPoints
    : fitPoints.monitorAndDevicePoints;

  for (let i = 0; i < checkPoints.length; i++) {
    const pt = checkPoints[i];
    _delta.subVectors(pt, result.target);
    const px = _delta.dot(_camRight);
    const py = _delta.dot(_camUp);
    const pForward = _delta.dot(_camForward);

    const needH = Math.abs(px) / (maxAbsNdcX * tanHalfH) - pForward;
    const needTop = py > 0 ? py / (maxTopNdcY * tanHalfV) - pForward : 0;
    const needBot = py < 0 ? -py / (Math.abs(minBotNdcY) * tanHalfV) - pForward : 0;

    if (needH > requiredDist) requiredDist = needH;
    if (needTop > requiredDist) requiredDist = needTop;
    if (needBot > requiredDist) requiredDist = needBot;
  }

  // Clamp along exact _viewDir ray (preserves exact NDC margin guarantee for every aspect ratio)
  const clampedDist = THREE.MathUtils.clamp(requiredDist, 1.9, 4.1);
  _candidatePos.copy(result.target).addScaledVector(_viewDir, clampedDist);

  result.position.copy(_candidatePos);
  result.fov = fovDeg;
  return result;
}
