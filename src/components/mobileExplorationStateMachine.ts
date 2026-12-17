export type MobileExplorationState =
  | 'LOCKED'
  | 'EXPLORING'
  | 'IDLE_COUNTDOWN'
  | 'RETURNING_TO_LOCKED';

export interface MobileExplorationConfig {
  /** Total inactivity duration before automatic locking begins (default: 5000 ms). */
  inactivityTimeoutMs?: number;
  /** Maximum safety duration in RETURNING_TO_LOCKED before snapping cleanly to LOCKED (default: 1500 ms). */
  maxReturnDurationMs?: number;
  /** Max time between two taps to qualify as a mobile double-tap (default: 340 ms). */
  doubleTapMaxDelayMs?: number;
  /** Max pixel distance between two taps to qualify as a double-tap (default: 36 px). */
  doubleTapMaxDistancePx?: number;
  /** Max touch travel before a touch is treated as scroll/drag instead of a tap (default: 12 px). */
  tapMoveThresholdPx?: number;
  /** Max touch press duration for a single tap to prevent slow scroll-holds triggering (default: 280 ms). */
  tapMaxPressDurationMs?: number;
}

export interface MobileExplorationCallbacks {
  onStateChange?: (
    nextState: MobileExplorationState,
    prevState: MobileExplorationState
  ) => void;
  /** Called immediately when transitioning into EXPLORING from LOCKED or RETURNING_TO_LOCKED. */
  onActivateExploration?: () => void;
  /** Called immediately when inactivity expires and RETURNING_TO_LOCKED starts: stop rotation, restore scroll, restore default camera. */
  onStartReturnToLocked?: () => void;
  /** Called when RETURNING_TO_LOCKED finishes and transitions cleanly into LOCKED. */
  onCompleteLocked?: () => void;
}

export interface MobileExplorationSnapshot {
  state: MobileExplorationState;
  controlsEnabled: boolean;
  scrollRestored: boolean;
  gestureActive: boolean;
  inactivityTimeoutMs: number;
  remainingIdleMs: number;
}

export interface TouchPointSample {
  x: number;
  y: number;
  timeMs: number;
  touchCount: number;
}

export interface TouchDoubleTapDetector {
  onTouchStart: (sample: TouchPointSample) => void;
  onTouchMove: (sample: TouchPointSample) => void;
  onTouchEnd: (sample: TouchPointSample) => boolean;
  onTouchCancel: () => void;
  reset: () => void;
}

export const DEFAULT_MOBILE_INACTIVITY_MS = 5000;
export const DEFAULT_MAX_RETURN_DURATION_MS = 1500;
export const DEFAULT_DOUBLE_TAP_MAX_DELAY_MS = 340;
export const DEFAULT_DOUBLE_TAP_MAX_DISTANCE_PX = 36;
export const DEFAULT_TAP_MOVE_THRESHOLD_PX = 12;
export const DEFAULT_TAP_MAX_PRESS_DURATION_MS = 280;

/**
 * Determines whether the current runtime context is a mobile touch viewport
 * so desktop mouse double-click and desktop trackpad/touch double-tap remain untouched.
 */
export function isMobileExplorationContext(viewportWidth: number): boolean {
  if (typeof window === 'undefined') {
    return viewportWidth < 1024;
  }
  const coarsePointer = Boolean(
    window.matchMedia?.('(pointer: coarse)')?.matches
  );
  return coarsePointer || viewportWidth < 1024;
}

/**
 * Scroll-safe mobile double-tap detector.
 * Ignores multi-touch gestures, swipes > tapMoveThresholdPx, slow scroll holds, and cancelled touches.
 */
export function createTouchDoubleTapDetector(
  config: Pick<
    MobileExplorationConfig,
    | 'doubleTapMaxDelayMs'
    | 'doubleTapMaxDistancePx'
    | 'tapMoveThresholdPx'
    | 'tapMaxPressDurationMs'
  > = {}
): TouchDoubleTapDetector {
  const maxDelay = config.doubleTapMaxDelayMs ?? DEFAULT_DOUBLE_TAP_MAX_DELAY_MS;
  const maxDist =
    config.doubleTapMaxDistancePx ?? DEFAULT_DOUBLE_TAP_MAX_DISTANCE_PX;
  const moveThreshold =
    config.tapMoveThresholdPx ?? DEFAULT_TAP_MOVE_THRESHOLD_PX;
  const maxPressDuration =
    config.tapMaxPressDurationMs ?? DEFAULT_TAP_MAX_PRESS_DURATION_MS;

  let activeCandidate = false;
  let movedOrInvalid = false;
  let startX = 0;
  let startY = 0;
  let startTimeMs = 0;
  let lastTapTimeMs = 0;
  let lastTapX = 0;
  let lastTapY = 0;

  const invalidate = (clearPreviousTap: boolean) => {
    activeCandidate = false;
    movedOrInvalid = true;
    if (clearPreviousTap) {
      lastTapTimeMs = 0;
      lastTapX = 0;
      lastTapY = 0;
    }
  };

  return {
    onTouchStart(sample) {
      if (sample.touchCount !== 1) {
        invalidate(true);
        return;
      }
      activeCandidate = true;
      movedOrInvalid = false;
      startX = sample.x;
      startY = sample.y;
      startTimeMs = sample.timeMs;
    },

    onTouchMove(sample) {
      if (!activeCandidate || movedOrInvalid) return;
      if (sample.touchCount !== 1) {
        invalidate(true);
        return;
      }
      const dist = Math.hypot(sample.x - startX, sample.y - startY);
      if (dist > moveThreshold) {
        invalidate(true);
      }
    },

    onTouchEnd(sample) {
      const wasValid = activeCandidate && !movedOrInvalid;
      activeCandidate = false;
      if (!wasValid) {
        return false;
      }
      const pressDuration = sample.timeMs - startTimeMs;
      const travel = Math.hypot(sample.x - startX, sample.y - startY);
      if (pressDuration > maxPressDuration || travel > moveThreshold) {
        invalidate(true);
        return false;
      }

      if (
        lastTapTimeMs > 0 &&
        sample.timeMs - lastTapTimeMs <= maxDelay &&
        Math.hypot(sample.x - lastTapX, sample.y - lastTapY) <= maxDist
      ) {
        lastTapTimeMs = 0;
        lastTapX = 0;
        lastTapY = 0;
        return true;
      }

      lastTapTimeMs = sample.timeMs;
      lastTapX = sample.x;
      lastTapY = sample.y;
      return false;
    },

    onTouchCancel() {
      invalidate(true);
    },

    reset() {
      invalidate(true);
    },
  };
}

export interface MobileExplorationStateMachine {
  getState: () => MobileExplorationState;
  getSnapshot: () => MobileExplorationSnapshot;
  activateFromDoubleTap: () => void;
  beginGesture: () => void;
  recordMeaningfulInteraction: () => void;
  endGesture: () => void;
  handleInterruptedGesture: () => void;
  completeReturnToLocked: () => void;
  requestManualLock: (immediate?: boolean) => void;
  setInactivityTimeoutMs: (timeoutMs: number) => void;
  destroy: () => void;
}

/**
 * Formal state machine for mobile 3D smart exploration:
 * LOCKED <-> EXPLORING <-> IDLE_COUNTDOWN -> RETURNING_TO_LOCKED -> LOCKED.
 */
export function createMobileExplorationStateMachine(
  config: MobileExplorationConfig = {},
  callbacks: MobileExplorationCallbacks = {}
): MobileExplorationStateMachine {
  let inactivityTimeoutMs = Math.max(
    100,
    config.inactivityTimeoutMs ?? DEFAULT_MOBILE_INACTIVITY_MS
  );
  const maxReturnDurationMs = Math.max(
    150,
    config.maxReturnDurationMs ?? DEFAULT_MAX_RETURN_DURATION_MS
  );

  let state: MobileExplorationState = 'LOCKED';
  let gestureActive = false;
  let destroyed = false;
  let idleDeadlineMs = 0;

  let countdownPhaseTimer: ReturnType<typeof setTimeout> | null = null;
  let inactivityExpireTimer: ReturnType<typeof setTimeout> | null = null;
  let returnSafetyTimer: ReturnType<typeof setTimeout> | null = null;

  const clearIdleTimers = () => {
    if (countdownPhaseTimer !== null) {
      clearTimeout(countdownPhaseTimer);
      countdownPhaseTimer = null;
    }
    if (inactivityExpireTimer !== null) {
      clearTimeout(inactivityExpireTimer);
      inactivityExpireTimer = null;
    }
    idleDeadlineMs = 0;
  };

  const clearReturnTimer = () => {
    if (returnSafetyTimer !== null) {
      clearTimeout(returnSafetyTimer);
      returnSafetyTimer = null;
    }
  };

  const transitionTo = (nextState: MobileExplorationState) => {
    if (destroyed || nextState === state) return;
    const prevState = state;
    state = nextState;
    callbacks.onStateChange?.(nextState, prevState);
  };

  const beginReturnToLocked = () => {
    if (destroyed) return;
    if (state !== 'EXPLORING' && state !== 'IDLE_COUNTDOWN') return;
    if (gestureActive) return;

    clearIdleTimers();
    clearReturnTimer();
    transitionTo('RETURNING_TO_LOCKED');
    callbacks.onStartReturnToLocked?.();

    returnSafetyTimer = setTimeout(() => {
      returnSafetyTimer = null;
      completeReturnToLocked();
    }, maxReturnDurationMs);
  };

  const scheduleIdleTimers = () => {
    if (destroyed || gestureActive) return;
    if (state !== 'EXPLORING' && state !== 'IDLE_COUNTDOWN') return;

    clearIdleTimers();
    const totalMs = inactivityTimeoutMs;
    const settleDelayMs = Math.min(1200, Math.floor(totalMs * 0.25));
    idleDeadlineMs = Date.now() + totalMs;

    if (settleDelayMs > 0 && settleDelayMs < totalMs && state === 'EXPLORING') {
      countdownPhaseTimer = setTimeout(() => {
        countdownPhaseTimer = null;
        if (!destroyed && !gestureActive && state === 'EXPLORING') {
          transitionTo('IDLE_COUNTDOWN');
        }
      }, settleDelayMs);
    } else if (state === 'EXPLORING') {
      transitionTo('IDLE_COUNTDOWN');
    }

    inactivityExpireTimer = setTimeout(() => {
      inactivityExpireTimer = null;
      if (!destroyed && !gestureActive) {
        beginReturnToLocked();
      }
    }, totalMs);
  };

  const completeReturnToLocked = () => {
    if (destroyed || state !== 'RETURNING_TO_LOCKED') return;
    clearReturnTimer();
    clearIdleTimers();
    gestureActive = false;
    transitionTo('LOCKED');
    callbacks.onCompleteLocked?.();
  };

  return {
    getState() {
      return state;
    },

    getSnapshot() {
      const controlsEnabled =
        state === 'EXPLORING' || state === 'IDLE_COUNTDOWN';
      const remainingIdleMs =
        controlsEnabled && !gestureActive && idleDeadlineMs > 0
          ? Math.max(0, idleDeadlineMs - Date.now())
          : controlsEnabled && gestureActive
            ? inactivityTimeoutMs
            : 0;
      return {
        state,
        controlsEnabled,
        scrollRestored: !controlsEnabled,
        gestureActive,
        inactivityTimeoutMs,
        remainingIdleMs,
      };
    },

    activateFromDoubleTap() {
      if (destroyed) return;
      if (state === 'LOCKED' || state === 'RETURNING_TO_LOCKED') {
        clearReturnTimer();
        gestureActive = false;
        transitionTo('EXPLORING');
        callbacks.onActivateExploration?.();
        scheduleIdleTimers();
        return;
      }
      // Mobile never locks via a second double-tap: refresh active exploration countdown instead.
      transitionTo('EXPLORING');
      if (!gestureActive) {
        scheduleIdleTimers();
      }
    },

    beginGesture() {
      if (destroyed) return;
      if (state !== 'EXPLORING' && state !== 'IDLE_COUNTDOWN') return;
      gestureActive = true;
      clearIdleTimers();
      transitionTo('EXPLORING');
    },

    recordMeaningfulInteraction() {
      if (destroyed) return;
      if (state !== 'EXPLORING' && state !== 'IDLE_COUNTDOWN') return;
      transitionTo('EXPLORING');
      if (gestureActive) {
        clearIdleTimers();
      } else {
        scheduleIdleTimers();
      }
    },

    endGesture() {
      if (destroyed) return;
      gestureActive = false;
      if (state === 'EXPLORING' || state === 'IDLE_COUNTDOWN') {
        transitionTo('EXPLORING');
        scheduleIdleTimers();
      }
    },

    handleInterruptedGesture() {
      if (destroyed) return;
      gestureActive = false;
      if (state === 'EXPLORING' || state === 'IDLE_COUNTDOWN') {
        scheduleIdleTimers();
      }
    },

    completeReturnToLocked,

    requestManualLock(immediate = false) {
      if (destroyed) return;
      gestureActive = false;
      clearIdleTimers();
      if (immediate) {
        clearReturnTimer();
        if (state !== 'LOCKED') {
          transitionTo('LOCKED');
          callbacks.onCompleteLocked?.();
        }
        return;
      }
      if (state === 'EXPLORING' || state === 'IDLE_COUNTDOWN') {
        beginReturnToLocked();
      } else if (state === 'RETURNING_TO_LOCKED') {
        completeReturnToLocked();
      }
    },

    setInactivityTimeoutMs(timeoutMs: number) {
      inactivityTimeoutMs = Math.max(100, timeoutMs);
      if (
        !destroyed &&
        !gestureActive &&
        (state === 'EXPLORING' || state === 'IDLE_COUNTDOWN')
      ) {
        scheduleIdleTimers();
      }
    },

    destroy() {
      destroyed = true;
      gestureActive = false;
      clearIdleTimers();
      clearReturnTimer();
    },
  };
}
