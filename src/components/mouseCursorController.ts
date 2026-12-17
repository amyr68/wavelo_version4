import * as THREE from 'three';

export type MonitorSlot = 'left' | 'center' | 'right';
export type MouseClickButton = 'none' | 'left' | 'right';

/**
 * Physical mouse movement space over the dark desk pad, keeping guaranteed
 * clearance from the right edge of the mechanical keyboard (x <= 0.104) and
 * the left edge of the notebook/pen (x >= 0.42).
 */
export const PHYSICAL_MOUSE_WORKSPACE = {
  baseX: 0.28,
  baseY: 0.003,
  baseZ: 0.43,
  maxOffsetX: 0.055,
  maxOffsetZ: 0.038,
} as const;

export interface MonitorLayoutSpec {
  curveRadius: number;
  arcCenterZ: number;
  screenWidth: number;
  screenHeight: number;
  screenCenterY: number;
  bezelSide: number;
  bezelTop: number;
  bezelBot: number;
  seamGap: number;
  railHalfX: number;
  cameraMountOffsetY: number;
}

export interface MonitorLayoutMetrics {
  screenArcAngle: number;
  chassisArcAngle: number;
  monitorStepAngle: number;
  cameraMountY: number;
}

export function getMonitorLayoutMetrics(
  layout: MonitorLayoutSpec
): MonitorLayoutMetrics {
  const screenArcAngle = layout.screenWidth / layout.curveRadius;
  const chassisArcAngle =
    (layout.screenWidth + layout.bezelSide * 2) / layout.curveRadius;
  const monitorStepAngle =
    (layout.screenWidth + layout.bezelSide * 2 + layout.seamGap) /
    layout.curveRadius;
  const cameraMountY =
    layout.screenCenterY +
    layout.screenHeight * 0.5 +
    layout.bezelTop +
    layout.cameraMountOffsetY;
  return {
    screenArcAngle,
    chassisArcAngle,
    monitorStepAngle,
    cameraMountY,
  };
}

/**
 * Triple 1450R curved monitor array layout (single authoritative geometry specification).
 */
export const TRIPLE_MONITOR_LAYOUT: MonitorLayoutSpec & MonitorLayoutMetrics = {
  curveRadius: 1.45,
  arcCenterZ: 1.1,
  screenWidth: 0.84,
  screenHeight: 0.47,
  screenCenterY: 0.37,
  bezelSide: 0.011,
  bezelTop: 0.013,
  bezelBot: 0.022,
  seamGap: 0.004,
  railHalfX: 1.14,
  cameraMountOffsetY: 0.021,
  get screenArcAngle(): number {
    return this.screenWidth / this.curveRadius;
  },
  get chassisArcAngle(): number {
    return (this.screenWidth + this.bezelSide * 2) / this.curveRadius;
  },
  get monitorStepAngle(): number {
    return (
      (this.screenWidth + this.bezelSide * 2 + this.seamGap) / this.curveRadius
    );
  },
  get cameraMountY(): number {
    return (
      this.screenCenterY +
      this.screenHeight * 0.5 +
      this.bezelTop +
      this.cameraMountOffsetY
    );
  },
};

export interface ScreenUVBounds {
  uMin: number;
  uMax: number;
  vMin: number;
  vMax: number;
}

/**
 * Screen-space UV safe bounds so the 13x20.5px pointer arrow sprite on a
 * 640x360 display texture always stays cleanly inside the visible bezel.
 */
export const CURSOR_UV_BOUNDS: ScreenUVBounds = {
  uMin: 0.025,
  uMax: 0.968,
  vMin: 0.068,
  vMax: 0.975,
};

/**
 * Shared authoritative mapping from global triple-screen normalized coordinates
 * (normU in [-1..1], normV in [-1..1]) to an individual monitor slot and clamped [0..1] UVs.
 */
export function mapGlobalNormalizedToScreenUV(
  normU: number,
  normV: number,
  uvBounds: ScreenUVBounds = CURSOR_UV_BOUNDS,
  vScale = 0.45
): { screen: MonitorSlot; u: number; v: number } {
  const globalU = THREE.MathUtils.clamp(normU, -1, 1);
  const globalV = THREE.MathUtils.clamp(normV, -1, 1);

  let screen: MonitorSlot = 'center';
  let rawU = 0.5;
  if (globalU < -1 / 3) {
    screen = 'left';
    rawU = (globalU + 1.0) / (2 / 3);
  } else if (globalU <= 1 / 3) {
    screen = 'center';
    rawU = (globalU + 1 / 3) / (2 / 3);
  } else {
    screen = 'right';
    rawU = (globalU - 1 / 3) / (2 / 3);
  }

  const u = THREE.MathUtils.clamp(rawU, uvBounds.uMin, uvBounds.uMax);
  const v = THREE.MathUtils.clamp(
    0.5 + globalV * vScale,
    uvBounds.vMin,
    uvBounds.vMax
  );

  return { screen, u, v };
}

/**
 * Projects a monitor-local (screen, u, v) coordinate onto the exact 3D curved
 * surface world point for any `MonitorLayoutSpec`.
 */
export function projectScreenUVToWorld(
  screen: MonitorSlot,
  u: number,
  v: number,
  outWorld?: THREE.Vector3,
  layout: MonitorLayoutSpec = TRIPLE_MONITOR_LAYOUT
): { worldX: number; worldY: number; worldZ: number } {
  const { screenArcAngle, monitorStepAngle } = getMonitorLayoutMetrics(layout);
  const screenPhi = (u - 0.5) * screenArcAngle;
  const baseArcRotY =
    screen === 'left'
      ? monitorStepAngle
      : screen === 'center'
        ? 0
        : -monitorStepAngle;
  const hitR = layout.curveRadius - 0.004;

  const localX = hitR * Math.sin(screenPhi);
  const localZ = -hitR * Math.cos(screenPhi);
  const cosR = Math.cos(baseArcRotY);
  const sinR = Math.sin(baseArcRotY);
  const worldX = localX * cosR + localZ * sinR;
  const worldY = layout.screenCenterY + (v - 0.5) * layout.screenHeight;
  const worldZ = -localX * sinR + localZ * cosR + layout.arcCenterZ;

  if (outWorld) {
    outWorld.set(worldX, worldY, worldZ);
  }

  return { worldX, worldY, worldZ };
}

export interface MouseCursorFrame {
  /** Physical mouse displacement relative to neutral (meters) */
  offsetX: number;
  offsetZ: number;
  /** Physical mouse world position on the desk pad (meters) */
  worldX: number;
  worldY: number;
  worldZ: number;
  /** Normalized global span across the 3-monitor array */
  globalU: number;
  globalV: number;
  /** Target monitor slot & clamped screen-local UV [0..1] */
  screen: MonitorSlot;
  u: number;
  v: number;
  /** Button & scroll wheel synchronized state */
  visible: boolean;
  clickButton: MouseClickButton;
  leftClicking: boolean;
  rightClicking: boolean;
  leftClickPulse: number;
  rightClickPulse: number;
  scrolling: boolean;
  scrollWheelAngle: number;
  scrollOffset: number;
  /** Exact 3D curved-monitor world position under the cursor tip */
  screenWorldX: number;
  screenWorldY: number;
  screenWorldZ: number;
}

export interface MouseCursorStepInput {
  delta: number;
  elapsed: number;
  paused: boolean;
  active: boolean;
  visible: boolean;
  /** External pointer control override normalized across all 3 screens [-1..1] */
  hasExternalTarget: boolean;
  externalNormU: number;
  externalNormV: number;
  /** Autonomous workstation fixation target across all 3 screens [-1..1] */
  autonomousNormU: number;
  autonomousNormV: number;
}

/**
 * Single source of truth synchronizing physical mouse displacement on the desk pad,
 * hand/arm IK offset, LMB/RMB button & scroll wheel articulation, and the 3-screen
 * curved monitor OS cursor + 3D surface world coordinates.
 */
export class MouseCursorController {
  private readonly layout: MonitorLayoutSpec;
  private offsetX = 0;
  private offsetZ = 0;
  private targetOffsetX = 0;
  private targetOffsetZ = 0;

  private scrollWheelAngle = 0;
  private scrollOffset = 0;
  private leftClickPulse = 0;
  private rightClickPulse = 0;
  private wasLeftClicking = false;
  private wasRightClicking = false;

  private manualClickButton: MouseClickButton = 'none';
  private manualClickRemainingSec = 0;

  private readonly state: MouseCursorFrame;

  constructor(layout: MonitorLayoutSpec = TRIPLE_MONITOR_LAYOUT) {
    this.layout = layout;
    this.state = {
      offsetX: 0,
      offsetZ: 0,
      worldX: PHYSICAL_MOUSE_WORKSPACE.baseX,
      worldY: PHYSICAL_MOUSE_WORKSPACE.baseY,
      worldZ: PHYSICAL_MOUSE_WORKSPACE.baseZ,
      globalU: 0,
      globalV: 0,
      screen: 'center',
      u: 0.5,
      v: 0.5,
      visible: false,
      clickButton: 'none',
      leftClicking: false,
      rightClicking: false,
      leftClickPulse: 0,
      rightClickPulse: 0,
      scrolling: false,
      scrollWheelAngle: 0,
      scrollOffset: 0,
      screenWorldX: 0,
      screenWorldY: layout.screenCenterY,
      screenWorldZ: layout.arcCenterZ - layout.curveRadius,
    };
  }

  /**
   * Maps global 3-screen normalized coordinates (u in [-1..1], v in [-1..1]) into
   * clamped physical mouse pad target coordinates.
   */
  public setTargetFromGlobalNormalized(normU: number, normV: number): void {
    const clampedU = THREE.MathUtils.clamp(normU, -1, 1);
    const clampedV = THREE.MathUtils.clamp(normV, -1, 1);
    this.targetOffsetX = THREE.MathUtils.clamp(
      clampedU * PHYSICAL_MOUSE_WORKSPACE.maxOffsetX,
      -PHYSICAL_MOUSE_WORKSPACE.maxOffsetX,
      PHYSICAL_MOUSE_WORKSPACE.maxOffsetX
    );
    this.targetOffsetZ = THREE.MathUtils.clamp(
      -clampedV * PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ,
      -PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ,
      PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ
    );
  }

  /**
   * Moves the physical mouse target by an incremental pad delta (meters) while
   * clamping cleanly inside the physical pad workspace.
   */
  public moveByPhysicalDelta(dxMeters: number, dzMeters: number): void {
    this.targetOffsetX = THREE.MathUtils.clamp(
      this.targetOffsetX + dxMeters,
      -PHYSICAL_MOUSE_WORKSPACE.maxOffsetX,
      PHYSICAL_MOUSE_WORKSPACE.maxOffsetX
    );
    this.targetOffsetZ = THREE.MathUtils.clamp(
      this.targetOffsetZ + dzMeters,
      -PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ,
      PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ
    );
  }

  /**
   * Positions the mouse target at an exact (screen, u, v) monitor coordinate.
   */
  public setTargetFromScreenUV(
    screen: MonitorSlot,
    u: number,
    v: number
  ): void {
    const cu = THREE.MathUtils.clamp(
      u,
      CURSOR_UV_BOUNDS.uMin,
      CURSOR_UV_BOUNDS.uMax
    );
    const cv = THREE.MathUtils.clamp(
      v,
      CURSOR_UV_BOUNDS.vMin,
      CURSOR_UV_BOUNDS.vMax
    );
    const thirdSpan = 2 / 3;
    let globalU = 0;
    if (screen === 'left') {
      globalU = -1.0 + cu * thirdSpan;
    } else if (screen === 'center') {
      globalU = -1 / 3 + cu * thirdSpan;
    } else {
      globalU = 1 / 3 + cu * thirdSpan;
    }
    const globalV = (cv - 0.5) / 0.45;
    this.setTargetFromGlobalNormalized(globalU, globalV);
  }

  /**
   * Snaps current physical mouse state straight to its target (useful in deterministic tests).
   */
  public snapToTarget(): MouseCursorFrame {
    this.offsetX = this.targetOffsetX;
    this.offsetZ = this.targetOffsetZ;
    this.syncProjection(false, false, false, true);
    return this.state;
  }

  /**
   * Triggers a timed LMB or RMB click event synchronized across hand finger, mouse cap, and monitor UI.
   */
  public triggerClick(button: 'left' | 'right', durationSec = 0.18): void {
    this.manualClickButton = button;
    this.manualClickRemainingSec = Math.max(0.05, durationSec);
  }

  /**
   * Injects a physical scroll wheel delta (radians) and keeps monitor content scroll synced.
   */
  public applyScrollDelta(wheelRadians: number): void {
    this.scrollWheelAngle += wheelRadians;
    this.scrollOffset += -wheelRadians * 0.18;
  }

  public getFrame(): Readonly<MouseCursorFrame> {
    return this.state;
  }

  /**
   * Pure deterministic projection from physical pad displacement -> active curved monitor (screen, u, v)
   * and world-space hit point for any `MonitorLayoutSpec`.
   */
  public static mapPhysicalToCursor(
    offsetX: number,
    offsetZ: number,
    outWorld?: THREE.Vector3,
    layout: MonitorLayoutSpec = TRIPLE_MONITOR_LAYOUT
  ): {
    globalU: number;
    globalV: number;
    screen: MonitorSlot;
    u: number;
    v: number;
    worldX: number;
    worldY: number;
    worldZ: number;
  } {
    const clampedOffX = THREE.MathUtils.clamp(
      offsetX,
      -PHYSICAL_MOUSE_WORKSPACE.maxOffsetX,
      PHYSICAL_MOUSE_WORKSPACE.maxOffsetX
    );
    const clampedOffZ = THREE.MathUtils.clamp(
      offsetZ,
      -PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ,
      PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ
    );

    const globalU = THREE.MathUtils.clamp(
      clampedOffX / PHYSICAL_MOUSE_WORKSPACE.maxOffsetX,
      -1,
      1
    );
    const globalV = THREE.MathUtils.clamp(
      -clampedOffZ / PHYSICAL_MOUSE_WORKSPACE.maxOffsetZ,
      -1,
      1
    );

    const { screen, u, v } = mapGlobalNormalizedToScreenUV(
      globalU,
      globalV,
      CURSOR_UV_BOUNDS,
      0.45
    );
    const { worldX, worldY, worldZ } = projectScreenUVToWorld(
      screen,
      u,
      v,
      outWorld,
      layout
    );

    return { globalU, globalV, screen, u, v, worldX, worldY, worldZ };
  }

  private syncProjection(
    leftClicking: boolean,
    rightClicking: boolean,
    scrolling: boolean,
    visible: boolean
  ): void {
    const projected = MouseCursorController.mapPhysicalToCursor(
      this.offsetX,
      this.offsetZ,
      undefined,
      this.layout
    );

    this.state.offsetX = this.offsetX;
    this.state.offsetZ = this.offsetZ;
    this.state.worldX = PHYSICAL_MOUSE_WORKSPACE.baseX + this.offsetX;
    this.state.worldY = PHYSICAL_MOUSE_WORKSPACE.baseY;
    this.state.worldZ = PHYSICAL_MOUSE_WORKSPACE.baseZ + this.offsetZ;

    this.state.globalU = projected.globalU;
    this.state.globalV = projected.globalV;
    this.state.screen = projected.screen;
    this.state.u = projected.u;
    this.state.v = projected.v;

    this.state.visible = visible;
    this.state.leftClicking = leftClicking;
    this.state.rightClicking = rightClicking;
    this.state.clickButton = leftClicking
      ? 'left'
      : rightClicking
        ? 'right'
        : 'none';
    this.state.leftClickPulse = this.leftClickPulse;
    this.state.rightClickPulse = this.rightClickPulse;
    this.state.scrolling = scrolling;
    this.state.scrollWheelAngle = this.scrollWheelAngle;
    this.state.scrollOffset = this.scrollOffset;

    this.state.screenWorldX = projected.worldX;
    this.state.screenWorldY = projected.worldY;
    this.state.screenWorldZ = projected.worldZ;
  }

  public step(input: MouseCursorStepInput): Readonly<MouseCursorFrame> {
    const {
      delta,
      elapsed,
      paused,
      active,
      visible,
      hasExternalTarget,
      externalNormU,
      externalNormV,
      autonomousNormU,
      autonomousNormV,
    } = input;

    let leftClicking = false;
    let rightClicking = false;
    let scrolling = false;

    if (!paused) {
      if (hasExternalTarget) {
        this.setTargetFromGlobalNormalized(
          externalNormU * 0.94,
          externalNormV * 0.9
        );
      } else if (active) {
        this.setTargetFromGlobalNormalized(autonomousNormU, autonomousNormV);
      } else {
        this.targetOffsetX = 0;
        this.targetOffsetZ = 0;
      }

      const damping = hasExternalTarget ? 11.5 : 7.8;
      this.offsetX = THREE.MathUtils.damp(
        this.offsetX,
        this.targetOffsetX,
        damping,
        delta
      );
      this.offsetZ = THREE.MathUtils.damp(
        this.offsetZ,
        this.targetOffsetZ,
        damping,
        delta
      );

      if (this.manualClickRemainingSec > 0) {
        this.manualClickRemainingSec = Math.max(
          0,
          this.manualClickRemainingSec - delta
        );
        leftClicking = this.manualClickButton === 'left';
        rightClicking = this.manualClickButton === 'right';
        if (this.manualClickRemainingSec <= 0) {
          this.manualClickButton = 'none';
        }
      } else if (active) {
        // Natural alternating LMB selection clicks + occasional RMB context inspection
        const cycle = elapsed % 5.2;
        if (cycle > 1.35 && cycle < 1.54) {
          leftClicking = true;
        } else if (cycle > 2.95 && cycle < 3.12) {
          leftClicking = true;
        } else if (cycle > 4.25 && cycle < 4.46) {
          rightClicking = true;
        }
      }

      scrolling = active && !leftClicking && !rightClicking && Math.sin(elapsed * 0.95) > 0.38;
      if (scrolling) {
        const wheelDelta = -delta * 7.5;
        this.scrollWheelAngle += wheelDelta;
        this.scrollOffset += delta * 1.35;
      }
    }

    if (leftClicking && !this.wasLeftClicking) {
      this.leftClickPulse = 1.0;
    }
    if (rightClicking && !this.wasRightClicking) {
      this.rightClickPulse = 1.0;
    }
    this.wasLeftClicking = leftClicking;
    this.wasRightClicking = rightClicking;

    this.leftClickPulse *= Math.exp(-4.8 * delta);
    this.rightClickPulse *= Math.exp(-4.4 * delta);

    this.syncProjection(leftClicking, rightClicking, scrolling, visible);
    return this.state;
  }
}
