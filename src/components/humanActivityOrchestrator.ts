export type HumanActivityState =
  | 'IDLE'
  | 'SPEAKING'
  | 'LISTENING'
  | 'TYPING'
  | 'USING_MOUSE'
  | 'LOOKING_AT_MONITOR'
  | 'LOOKING_AT_KEYBOARD'
  | 'RETURNING_TO_IDLE';

export type LegacyOperatorActivity =
  | 'typing'
  | 'mouse'
  | 'speaking'
  | 'reading'
  | 'idle';

export type AnyOperatorActivity = HumanActivityState | LegacyOperatorActivity;

export interface HumanActivityInput {
  /** Requested target activity (legacy lower-case or full 8-state enum) */
  requestedActivity: AnyOperatorActivity;
  /** True while operator lips & speech clock are actively producing words */
  isSpeaking: boolean;
  /** Speech modulation amplitude (0..1) */
  speechIntensity: number;
  /** Emotional mood tint */
  mood: 'neutral' | 'happy' | 'sad' | 'curious';
  /** Optional explicit head roll target (rad) */
  headTiltRoll?: number;
  /** Optional discrete nod impulse (rad) */
  nodImpulse?: number;
  /** Elapsed deterministic animation clock (sec) */
  elapsed: number;
  /** Frame delta time (sec) */
  delta: number;
}

export interface HumanStateWeights {
  IDLE: number;
  SPEAKING: number;
  LISTENING: number;
  TYPING: number;
  USING_MOUSE: number;
  LOOKING_AT_MONITOR: number;
  LOOKING_AT_KEYBOARD: number;
  RETURNING_TO_IDLE: number;
}

/**
 * Single pre-allocated snapshot covering all 9 coordinated human behavioral channels:
 * facial expression, mouth animation, head rotation, eye direction,
 * shoulders, elbows, wrists, fingers, and body posture.
 */
export interface HumanOrchestratorFrame {
  activeState: HumanActivityState;
  previousState: HumanActivityState;
  weights: HumanStateWeights;
  transitionProgress: number;

  // 1. Facial expression channel
  happyWeight: number;
  sadWeight: number;
  curiousWeight: number;
  attentiveSmileBoost: number;
  focusSquintBoost: number;
  attentiveBrowLift: number;
  attentiveEyeWide: number;

  // 2. Mouth animation channel
  speechGate: number;

  // 3. Head rotation & 9. Body posture channels
  headPitchBias: number;
  headYawScale: number;
  headRollTarget: number;
  headNodOffset: number;
  spinePitchBias: number;
  spineSwayScale: number;
  torsoBreathScale: number;

  // 4. Eye direction channel
  eyeKeyboardBlend: number;
  eyeIdleHorizonBlend: number;
  eyeCameraLockBias: number;

  // 5-8. Upper-limb & finger drive weights
  keyboardLimbWeight: number;
  mouseLimbWeight: number;
  speakingLimbWeight: number;
  listeningLimbWeight: number;
  idleLimbWeight: number;
  typingFingerDrive: number;
  mouseFingerDrive: number;
  speakingFingerDrive: number;
  listeningFingerDrive: number;
}

const ALL_STATES: HumanActivityState[] = [
  'IDLE',
  'SPEAKING',
  'LISTENING',
  'TYPING',
  'USING_MOUSE',
  'LOOKING_AT_MONITOR',
  'LOOKING_AT_KEYBOARD',
  'RETURNING_TO_IDLE',
];

function dampValue(
  current: number,
  target: number,
  lambda: number,
  delta: number
): number {
  if (delta <= 0) return current;
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

export function normalizeHumanActivityState(
  input: AnyOperatorActivity
): HumanActivityState {
  switch (input) {
    case 'IDLE':
    case 'idle':
      return 'IDLE';
    case 'SPEAKING':
    case 'speaking':
      return 'SPEAKING';
    case 'LISTENING':
      return 'LISTENING';
    case 'TYPING':
    case 'typing':
      return 'TYPING';
    case 'USING_MOUSE':
    case 'mouse':
      return 'USING_MOUSE';
    case 'LOOKING_AT_MONITOR':
    case 'reading':
      return 'LOOKING_AT_MONITOR';
    case 'LOOKING_AT_KEYBOARD':
      return 'LOOKING_AT_KEYBOARD';
    case 'RETURNING_TO_IDLE':
      return 'RETURNING_TO_IDLE';
    default:
      return 'LOOKING_AT_MONITOR';
  }
}

/**
 * Unified Human Activity Animation Orchestrator (Workstream 11).
 * Manages the 8 canonical activity states with priority-safe transitions,
 * monotonic `RETURNING_TO_IDLE -> IDLE` wind-down, smooth exponential blending,
 * and zero per-frame heap allocations across all 9 anatomical channels.
 */
export class HumanActivityOrchestrator {
  private committedState: HumanActivityState = 'TYPING';
  private previousState: HumanActivityState = 'TYPING';
  private stateElapsedSec = 0;
  private returnElapsedSec = 0;
  private returningActive = false;

  private readonly weights: HumanStateWeights = {
    IDLE: 0,
    SPEAKING: 0,
    LISTENING: 0,
    TYPING: 1,
    USING_MOUSE: 0,
    LOOKING_AT_MONITOR: 0,
    LOOKING_AT_KEYBOARD: 0,
    RETURNING_TO_IDLE: 0,
  };

  private readonly frame: HumanOrchestratorFrame;

  constructor(initialState: HumanActivityState = 'TYPING') {
    this.committedState = initialState;
    this.previousState = initialState;
    for (let i = 0; i < ALL_STATES.length; i++) {
      this.weights[ALL_STATES[i]] = ALL_STATES[i] === initialState ? 1 : 0;
    }

    this.frame = {
      activeState: initialState,
      previousState: initialState,
      weights: this.weights,
      transitionProgress: 1,

      happyWeight: 0,
      sadWeight: 0,
      curiousWeight: 0,
      attentiveSmileBoost: 0,
      focusSquintBoost: 0,
      attentiveBrowLift: 0,
      attentiveEyeWide: 0,

      speechGate: 0,

      headPitchBias: 0,
      headYawScale: 1,
      headRollTarget: 0,
      headNodOffset: 0,
      spinePitchBias: 0,
      spineSwayScale: 1,
      torsoBreathScale: 1,

      eyeKeyboardBlend: 0,
      eyeIdleHorizonBlend: 0,
      eyeCameraLockBias: 0,

      keyboardLimbWeight: initialState === 'TYPING' ? 1 : 0,
      mouseLimbWeight: initialState === 'USING_MOUSE' ? 1 : 0,
      speakingLimbWeight: initialState === 'SPEAKING' ? 1 : 0,
      listeningLimbWeight: initialState === 'LISTENING' ? 1 : 0,
      idleLimbWeight: initialState === 'IDLE' ? 1 : 0,
      typingFingerDrive: initialState === 'TYPING' ? 1 : 0,
      mouseFingerDrive: initialState === 'USING_MOUSE' ? 1 : 0,
      speakingFingerDrive: initialState === 'SPEAKING' ? 1 : 0,
      listeningFingerDrive: initialState === 'LISTENING' ? 1 : 0,
    };
  }

  public getFrame(): HumanOrchestratorFrame {
    return this.frame;
  }

  public step(input: HumanActivityInput): HumanOrchestratorFrame {
    const dt = Math.min(Math.max(input.delta, 0), 0.1);
    const { elapsed, mood, isSpeaking, speechIntensity } = input;

    let desired = normalizeHumanActivityState(input.requestedActivity);
    // Active vocal delivery takes top conversational priority
    if (isSpeaking && desired !== 'IDLE' && desired !== 'RETURNING_TO_IDLE') {
      desired = 'SPEAKING';
    }

    // Automatic `RETURNING_TO_IDLE` transition stage whenever settling down from work
    if (desired === 'IDLE') {
      const residualActive =
        this.weights.SPEAKING +
        this.weights.LISTENING +
        this.weights.TYPING +
        this.weights.USING_MOUSE +
        this.weights.LOOKING_AT_MONITOR +
        this.weights.LOOKING_AT_KEYBOARD;

      if (
        !this.returningActive &&
        this.committedState !== 'IDLE' &&
        this.committedState !== 'RETURNING_TO_IDLE' &&
        residualActive > 0.16
      ) {
        this.returningActive = true;
        this.returnElapsedSec = 0;
        this.previousState = this.committedState;
        this.committedState = 'RETURNING_TO_IDLE';
        this.stateElapsedSec = 0;
      }

      if (this.returningActive) {
        this.returnElapsedSec += dt;
        const settled =
          (residualActive < 0.12 && this.returnElapsedSec >= 0.42) ||
          this.returnElapsedSec >= 0.95;
        if (settled) {
          this.returningActive = false;
          this.previousState = 'RETURNING_TO_IDLE';
          this.committedState = 'IDLE';
          this.stateElapsedSec = 0;
        } else {
          desired = 'RETURNING_TO_IDLE';
        }
      }
    } else {
      this.returningActive = false;
      if (desired !== this.committedState) {
        this.previousState = this.committedState;
        this.committedState = desired;
        this.stateElapsedSec = 0;
      }
    }

    this.stateElapsedSec += dt;
    const effectiveState = this.committedState;

    // Frame-rate-independent exponential weight blending across all 8 states
    let weightSum = 0;
    for (let i = 0; i < ALL_STATES.length; i++) {
      const st = ALL_STATES[i];
      const target = st === effectiveState ? 1 : 0;
      const rate =
        st === 'SPEAKING' || st === 'LISTENING'
          ? 5.8
          : st === 'LOOKING_AT_KEYBOARD'
            ? 7.2
            : st === 'RETURNING_TO_IDLE'
              ? 4.6
              : 5.2;
      const nextW = dampValue(this.weights[st], target, rate, dt);
      this.weights[st] = nextW < 1e-4 && target === 0 ? 0 : nextW;
      weightSum += this.weights[st];
    }

    if (weightSum > 1e-5) {
      const invSum = 1 / weightSum;
      for (let i = 0; i < ALL_STATES.length; i++) {
        this.weights[ALL_STATES[i]] *= invSum;
      }
    } else {
      this.weights[effectiveState] = 1;
    }

    const wIdle = this.weights.IDLE;
    const wSpeak = this.weights.SPEAKING;
    const wListen = this.weights.LISTENING;
    const wType = this.weights.TYPING;
    const wMouse = this.weights.USING_MOUSE;
    const wMonitor = this.weights.LOOKING_AT_MONITOR;
    const wKeyboard = this.weights.LOOKING_AT_KEYBOARD;
    const wReturn = this.weights.RETURNING_TO_IDLE;

    // 1. Facial Expression Channel (modulated gracefully by active activity state)
    const happyTarget = mood === 'happy' ? 1 : 0;
    const sadTarget = mood === 'sad' ? 1 : 0;
    const curiousTarget = mood === 'curious' ? 1 : 0;

    this.frame.happyWeight = dampValue(this.frame.happyWeight, happyTarget, 5.2, dt);
    this.frame.sadWeight = dampValue(this.frame.sadWeight, sadTarget, 5.2, dt);
    this.frame.curiousWeight = dampValue(this.frame.curiousWeight, curiousTarget, 5.2, dt);

    const idleDamp = 1 - (wIdle * 0.45 + wReturn * 0.25);
    this.frame.attentiveSmileBoost =
      (wListen * 0.08 + wSpeak * 0.04) * idleDamp * (1 - this.frame.sadWeight);
    this.frame.focusSquintBoost = wType * 0.035 + wKeyboard * 0.045 + wMouse * 0.02;
    this.frame.attentiveBrowLift =
      (wListen * 0.14 + wMonitor * 0.04) * (1 - this.frame.sadWeight * 0.5);
    this.frame.attentiveEyeWide = wListen * 0.055;

    // 2. Mouth Animation Gate (silences non-speaking postures cleanly without mouth snaps)
    const targetSpeechGate =
      isSpeaking && wSpeak + wListen * 0.12 > 0.05
        ? speechIntensity * Math.min(1, wSpeak + (effectiveState === 'SPEAKING' ? 0.35 : 0))
        : 0;
    this.frame.speechGate = dampValue(
      this.frame.speechGate,
      targetSpeechGate,
      10.5,
      dt
    );

    // 3. Head Rotation & Posture Channels
    //    - TYPING: lowers naturally toward keyboard
    //    - LOOKING_AT_KEYBOARD: deliberate clear downward pitch onto keystrokes
    //    - LOOKING_AT_MONITOR: raised sightline across active curved display
    //    - USING_MOUSE: balanced screen-oriented tracking posture
    //    - LISTENING: attentive tilted head + gentle empathetic listening micro-nods
    //    - SPEAKING: conversational eye-contact pitch + dynamic cadence nods
    //    - RETURNING_TO_IDLE -> IDLE: calm neutral studio posture
    this.frame.headPitchBias =
      wType * 0.092 +
      wKeyboard * 0.165 -
      wMonitor * 0.03 -
      wListen * 0.014 -
      wSpeak * 0.01 +
      wMouse * 0.006 -
      wReturn * 0.004 -
      wIdle * 0.006;

    this.frame.headYawScale = Math.max(
      0.28,
      1 - wType * 0.24 - wKeyboard * 0.48 - wReturn * 0.45 - wIdle * 0.65
    );

    const speechNod =
      this.frame.speechGate *
      (Math.sin(elapsed * 4.1) * 0.02 + Math.sin(elapsed * 2.3) * 0.012);
    const listeningNod =
      wListen *
      (Math.sin(elapsed * 1.9) * 0.014 + Math.max(0, Math.sin(elapsed * 0.85)) * 0.009);
    this.frame.headNodOffset =
      (input.nodImpulse ?? 0) + speechNod + listeningNod;

    const autoRoll =
      this.frame.curiousWeight * 0.078 -
      this.frame.sadWeight * 0.055 +
      this.frame.happyWeight * Math.sin(elapsed * 2.2) * 0.026 +
      wListen * (0.038 + Math.sin(elapsed * 1.1) * 0.012) +
      Math.sin(elapsed * 0.75) *
        (0.014 * (1 - wType * 0.5 - wKeyboard * 0.75 - wIdle * 0.4));

    this.frame.headRollTarget =
      input.headTiltRoll !== undefined
        ? input.headTiltRoll * (1 - wIdle * 0.75 - wReturn * 0.5)
        : autoRoll;

    // 9. Body Posture Channel (spine pitch + relaxed breathing sway)
    this.frame.spinePitchBias =
      this.frame.sadWeight * 0.016 +
      wType * 0.015 +
      wKeyboard * 0.024 -
      wMonitor * 0.006 +
      wMouse * 0.004 -
      wListen * 0.005 -
      wSpeak * 0.004 +
      wIdle * 0.002;

    this.frame.spineSwayScale = Math.max(
      0.35,
      1 - wType * 0.55 - wKeyboard * 0.7 - wIdle * 0.35
    );
    this.frame.torsoBreathScale = 1 + wListen * 0.12 + wSpeak * 0.18 - wIdle * 0.15;

    // 4. Eye Direction Channel
    const typingSubGlance =
      wType > 0.35 && !isSpeaking
        ? (Math.max(0, Math.sin(elapsed * 1.95) - 0.55) / 0.45) * 0.48 * wType
        : 0;
    this.frame.eyeKeyboardBlend = Math.min(
      1,
      wKeyboard * 0.94 + typingSubGlance
    );
    this.frame.eyeIdleHorizonBlend = Math.min(1, wIdle * 0.55 + wReturn * 0.3);
    this.frame.eyeCameraLockBias = Math.min(1, wSpeak + wListen * 0.92);

    // 5-8. Upper-Limb (Shoulders, Elbows, Wrists) & Finger Channel Weights
    this.frame.keyboardLimbWeight = wType + wKeyboard * 0.95;
    this.frame.mouseLimbWeight = wMouse + wMonitor;
    this.frame.speakingLimbWeight = wSpeak;
    this.frame.listeningLimbWeight = wListen;
    this.frame.idleLimbWeight = wIdle + wReturn * 0.85;

    this.frame.typingFingerDrive = Math.min(1, wType + wKeyboard * 0.9);
    this.frame.mouseFingerDrive = Math.min(1, wMouse + wMonitor);
    this.frame.speakingFingerDrive = wSpeak;
    this.frame.listeningFingerDrive = wListen;

    this.frame.activeState = effectiveState;
    this.frame.previousState = this.previousState;
    this.frame.transitionProgress = this.weights[effectiveState];

    return this.frame;
  }
}
