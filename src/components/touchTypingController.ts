export type HandSide = 'left' | 'right';
export type TypingFingerName = 'Thumb' | 'Index' | 'Middle' | 'Ring' | 'Pinky';
export type FingerKey =
  | 'left:Thumb'
  | 'left:Index'
  | 'left:Middle'
  | 'left:Ring'
  | 'left:Pinky'
  | 'right:Thumb'
  | 'right:Index'
  | 'right:Middle'
  | 'right:Ring'
  | 'right:Pinky';

export type KeyPhase = 'idle' | 'approach' | 'press' | 'release' | 'return';

export interface TouchKeyMapping {
  /** Exact keycap index on the 3D keyboard (0..55 InstancedMesh, 57=Esc, 58=Space, 59=Enter) */
  keyIndex: number;
  side: HandSide;
  finger: TypingFingerName;
  /** Physical row: 0=number, 1=top(QWERTY), 2=home(ASDF), 3=bottom(ZXCV), 4=space */
  row: number;
  /** Physical column (0..12) */
  col: number;
  /** Horizontal offset (keys) relative to the assigned finger's home-row column (+ = right, - = left) */
  reachCol: number;
  /** Vertical offset (rows) relative to the assigned finger's home-row (- = reach forward/up, + = tuck back/down) */
  reachRow: number;
  /** True when uppercase or shifted symbol requires holding opposite-hand Shift */
  needsShift: boolean;
}

export interface FingerArticulationTarget {
  /** Proximal phalanx (MCP/CMC) flexion/extension offset from bind pose (rad) */
  mcpCurl: number;
  /** Middle + distal phalanges (PIP/DIP) flexion/extension offset from bind pose (rad) */
  pipCurl: number;
  /** Lateral finger splay/reach yaw on proximal bone (+ = rightward +X, - = leftward -X) */
  yaw: number;
  /** Current normalized key depression (0..1) */
  pressDepth: number;
  phase: KeyPhase;
  activeKeyIndex: number;
}

export interface TouchTypingFrame {
  fingers: Record<FingerKey, FingerArticulationTarget>;
  leftWristOffsetX: number;
  leftWristOffsetZ: number;
  rightWristOffsetX: number;
  rightWristOffsetZ: number;
  primaryActive: boolean;
  primaryKeyIndex: number;
  primaryPressDepth: number;
  primarySide: HandSide;
  primaryFinger: TypingFingerName;
  currentChar: string;
}

interface ActiveFingerEnvelope {
  fingerKey: FingerKey;
  mapping: TouchKeyMapping;
  char: string;
  elapsed: number;
  duration: number;
  isShiftHold: boolean;
}

const FINGER_ORDER: FingerKey[] = [
  'left:Thumb',
  'left:Index',
  'left:Middle',
  'left:Ring',
  'left:Pinky',
  'right:Thumb',
  'right:Index',
  'right:Middle',
  'right:Ring',
  'right:Pinky',
];

const HOME_COL: Record<FingerKey, number> = {
  'left:Pinky': 1, // A
  'left:Ring': 2, // S
  'left:Middle': 3, // D
  'left:Index': 4, // F
  'left:Thumb': 4.5, // Left half of Spacebar
  'right:Thumb': 6.0, // Right half of Spacebar
  'right:Index': 7, // J
  'right:Middle': 8, // K
  'right:Ring': 9, // L
  'right:Pinky': 10, // ;
};

const HOME_ROW: Record<FingerKey, number> = {
  'left:Pinky': 2,
  'left:Ring': 2,
  'left:Middle': 2,
  'left:Index': 2,
  'left:Thumb': 4,
  'right:Thumb': 4,
  'right:Index': 2,
  'right:Middle': 2,
  'right:Ring': 2,
  'right:Pinky': 2,
};

interface BaseKeySpec {
  keyIndex: number;
  side: HandSide;
  finger: TypingFingerName;
  row: number;
  col: number;
}

/**
 * Exact QWERTY map aligned 1-to-1 with the 3D mechanical keyboard geometry
 * (rows 0..4, InstancedMesh 0..55, 57=Esc, 58=Spacebar, 59=Enter).
 */
const BASE_KEY_MAP: Record<string, BaseKeySpec> = {
  // Row 0 (Number & Symbol Row)
  Escape: { keyIndex: 57, side: 'left', finger: 'Pinky', row: 0, col: 0 },
  '1': { keyIndex: 0, side: 'left', finger: 'Pinky', row: 0, col: 1 },
  '2': { keyIndex: 1, side: 'left', finger: 'Ring', row: 0, col: 2 },
  '3': { keyIndex: 2, side: 'left', finger: 'Middle', row: 0, col: 3 },
  '4': { keyIndex: 3, side: 'left', finger: 'Index', row: 0, col: 4 },
  '5': { keyIndex: 4, side: 'left', finger: 'Index', row: 0, col: 5 },
  '6': { keyIndex: 5, side: 'right', finger: 'Index', row: 0, col: 6 },
  '7': { keyIndex: 6, side: 'right', finger: 'Index', row: 0, col: 7 },
  '8': { keyIndex: 7, side: 'right', finger: 'Middle', row: 0, col: 8 },
  '9': { keyIndex: 8, side: 'right', finger: 'Ring', row: 0, col: 9 },
  '0': { keyIndex: 9, side: 'right', finger: 'Pinky', row: 0, col: 10 },
  '-': { keyIndex: 10, side: 'right', finger: 'Pinky', row: 0, col: 11 },
  '=': { keyIndex: 11, side: 'right', finger: 'Pinky', row: 0, col: 12 },
  Backspace: { keyIndex: 11, side: 'right', finger: 'Pinky', row: 0, col: 12 },

  // Row 1 (QWERTY Top Row)
  '\t': { keyIndex: 12, side: 'left', finger: 'Pinky', row: 1, col: 0 },
  Tab: { keyIndex: 12, side: 'left', finger: 'Pinky', row: 1, col: 0 },
  q: { keyIndex: 13, side: 'left', finger: 'Pinky', row: 1, col: 1 },
  w: { keyIndex: 14, side: 'left', finger: 'Ring', row: 1, col: 2 },
  e: { keyIndex: 15, side: 'left', finger: 'Middle', row: 1, col: 3 },
  r: { keyIndex: 16, side: 'left', finger: 'Index', row: 1, col: 4 },
  t: { keyIndex: 17, side: 'left', finger: 'Index', row: 1, col: 5 },
  y: { keyIndex: 18, side: 'right', finger: 'Index', row: 1, col: 6 },
  u: { keyIndex: 19, side: 'right', finger: 'Index', row: 1, col: 7 },
  i: { keyIndex: 20, side: 'right', finger: 'Middle', row: 1, col: 8 },
  o: { keyIndex: 21, side: 'right', finger: 'Ring', row: 1, col: 9 },
  p: { keyIndex: 22, side: 'right', finger: 'Pinky', row: 1, col: 10 },
  '[': { keyIndex: 23, side: 'right', finger: 'Pinky', row: 1, col: 11 },
  ']': { keyIndex: 24, side: 'right', finger: 'Pinky', row: 1, col: 12 },

  // Row 2 (Home Row: A S D F  J K L ;)
  CapsLock: { keyIndex: 25, side: 'left', finger: 'Pinky', row: 2, col: 0 },
  a: { keyIndex: 26, side: 'left', finger: 'Pinky', row: 2, col: 1 },
  s: { keyIndex: 27, side: 'left', finger: 'Ring', row: 2, col: 2 },
  d: { keyIndex: 28, side: 'left', finger: 'Middle', row: 2, col: 3 },
  f: { keyIndex: 29, side: 'left', finger: 'Index', row: 2, col: 4 },
  g: { keyIndex: 30, side: 'left', finger: 'Index', row: 2, col: 5 },
  h: { keyIndex: 31, side: 'right', finger: 'Index', row: 2, col: 6 },
  j: { keyIndex: 32, side: 'right', finger: 'Index', row: 2, col: 7 },
  k: { keyIndex: 33, side: 'right', finger: 'Middle', row: 2, col: 8 },
  l: { keyIndex: 34, side: 'right', finger: 'Ring', row: 2, col: 9 },
  ';': { keyIndex: 35, side: 'right', finger: 'Pinky', row: 2, col: 10 },
  "'": { keyIndex: 36, side: 'right', finger: 'Pinky', row: 2, col: 11 },
  '\n': { keyIndex: 59, side: 'right', finger: 'Pinky', row: 2, col: 12 },
  Enter: { keyIndex: 59, side: 'right', finger: 'Pinky', row: 2, col: 12 },

  // Row 3 (Bottom Row)
  ShiftLeft: { keyIndex: 37, side: 'left', finger: 'Pinky', row: 3, col: 0 },
  z: { keyIndex: 38, side: 'left', finger: 'Pinky', row: 3, col: 1 },
  x: { keyIndex: 39, side: 'left', finger: 'Ring', row: 3, col: 2 },
  c: { keyIndex: 40, side: 'left', finger: 'Middle', row: 3, col: 3 },
  v: { keyIndex: 41, side: 'left', finger: 'Index', row: 3, col: 4 },
  b: { keyIndex: 42, side: 'left', finger: 'Index', row: 3, col: 5 },
  n: { keyIndex: 43, side: 'right', finger: 'Index', row: 3, col: 6 },
  m: { keyIndex: 44, side: 'right', finger: 'Index', row: 3, col: 7 },
  ',': { keyIndex: 45, side: 'right', finger: 'Middle', row: 3, col: 8 },
  '.': { keyIndex: 46, side: 'right', finger: 'Ring', row: 3, col: 9 },
  '/': { keyIndex: 47, side: 'right', finger: 'Pinky', row: 3, col: 10 },
  ShiftRight: { keyIndex: 48, side: 'right', finger: 'Pinky', row: 3, col: 11 },
  '\\': { keyIndex: 49, side: 'right', finger: 'Pinky', row: 3, col: 12 },

  // Row 4 (Spacebar — Thumbs)
  ' ': { keyIndex: 58, side: 'right', finger: 'Thumb', row: 4, col: 6 },
};

const SHIFTED_CHAR_TO_BASE: Record<string, string> = {
  '!': '1',
  '@': '2',
  '#': '3',
  $: '4',
  '%': '5',
  '^': '6',
  '&': '7',
  '*': '8',
  '(': '9',
  ')': '0',
  _: '-',
  '+': '=',
  '{': '[',
  '}': ']',
  ':': ';',
  '"': "'",
  '<': ',',
  '>': '.',
  '?': '/',
  '|': '\\',
};

const DEFAULT_TYPING_CORPUS: string[] = [
  'def compute_ndvi(nir, red):\n',
  '    return (nir - red) / (nir + red + 1e-6)\n',
  'canopy_density = 0.884  # alpine watershed r2=0.964\n',
  'gaze_vector = track_pupil(left_eye, right_eye, calib=0.94)\n',
  'telemetry.publish("alpine_research", status="synced")\n',
];

const FINGER_KEY_BY_INDEX: FingerKey[] = [
  'left:Thumb',
  'left:Index',
  'left:Middle',
  'left:Ring',
  'left:Pinky',
  'right:Thumb',
  'right:Index',
  'right:Middle',
  'right:Ring',
  'right:Pinky',
];

const FINGER_INDEX_BY_KEY: Record<FingerKey, number> = {
  'left:Thumb': 0,
  'left:Index': 1,
  'left:Middle': 2,
  'left:Ring': 3,
  'left:Pinky': 4,
  'right:Thumb': 5,
  'right:Index': 6,
  'right:Middle': 7,
  'right:Ring': 8,
  'right:Pinky': 9,
};

const MAPPING_CACHE_RIGHT = new Map<string, TouchKeyMapping>();
const MAPPING_CACHE_LEFT = new Map<string, TouchKeyMapping>();

const FALLBACK_KEY_MAPPING: TouchKeyMapping = {
  keyIndex: 58,
  side: 'right',
  finger: 'Thumb',
  row: 4,
  col: 6,
  reachCol: 0,
  reachRow: 0,
  needsShift: false,
};

interface PooledFingerEnvelope {
  active: boolean;
  fingerKey: FingerKey;
  mapping: TouchKeyMapping;
  char: string;
  elapsed: number;
  duration: number;
  isShiftHold: boolean;
}

function makeFingerKey(side: HandSide, finger: TypingFingerName): FingerKey {
  if (side === 'left') {
    if (finger === 'Thumb') return 'left:Thumb';
    if (finger === 'Index') return 'left:Index';
    if (finger === 'Middle') return 'left:Middle';
    if (finger === 'Ring') return 'left:Ring';
    return 'left:Pinky';
  }
  if (finger === 'Thumb') return 'right:Thumb';
  if (finger === 'Index') return 'right:Index';
  if (finger === 'Middle') return 'right:Middle';
  if (finger === 'Ring') return 'right:Ring';
  return 'right:Pinky';
}

export function resolveTouchKeyMapping(
  rawKey: string,
  preferLeftThumbSpace = false
): TouchKeyMapping {
  const cache = preferLeftThumbSpace ? MAPPING_CACHE_LEFT : MAPPING_CACHE_RIGHT;
  const cached = cache.get(rawKey);
  if (cached) return cached;

  let baseKey = rawKey;
  let needsShift = false;

  if (rawKey.length === 1 && rawKey >= 'A' && rawKey <= 'Z') {
    baseKey = rawKey.toLowerCase();
    needsShift = true;
  } else if (SHIFTED_CHAR_TO_BASE[rawKey]) {
    baseKey = SHIFTED_CHAR_TO_BASE[rawKey];
    needsShift = true;
  }

  let spec = BASE_KEY_MAP[baseKey];
  if (!spec) {
    spec = BASE_KEY_MAP[' '];
  }

  let side = spec.side;
  let col = spec.col;
  if (baseKey === ' ' && preferLeftThumbSpace) {
    side = 'left';
    col = 4.5;
  }

  const fk = makeFingerKey(side, spec.finger);
  const mapping: TouchKeyMapping = {
    keyIndex: spec.keyIndex,
    side,
    finger: spec.finger,
    row: spec.row,
    col,
    reachCol: col - HOME_COL[fk],
    reachRow: spec.row - HOME_ROW[fk],
    needsShift,
  };
  cache.set(rawKey, mapping);
  return mapping;
}

function hashStepJitter(index: number): number {
  const s = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Genuine 10-finger touch-typing kinematic scheduler supporting character/key
 * sequences, standard home-row finger assignment, opposite-hand Shift chords,
 * thumb spacebar strikes, variable cadence, and multi-phase per-finger envelopes.
 */
export class TouchTypingController {
  private sequence: string[] = [];
  private cursor = 0;
  private queuedChars: string[] = [];
  private timeToNextStroke = 0.08;
  private strokeCounter = 0;
  private prevSide: HandSide | null = null;
  private prevFingerKey: FingerKey | null = null;
  private readonly envelopePool: PooledFingerEnvelope[];
  private readonly fingerOutputs: FingerArticulationTarget[];
  private readonly frame: TouchTypingFrame;

  constructor(initialText?: string) {
    const fingers = {} as Record<FingerKey, FingerArticulationTarget>;
    this.fingerOutputs = [];
    this.envelopePool = [];

    for (let i = 0; i < FINGER_ORDER.length; i++) {
      const fk = FINGER_ORDER[i];
      const isThumb = i === 0 || i === 5;
      const targetObj: FingerArticulationTarget = {
        mcpCurl: isThumb ? -0.17 : 0.04,
        pipCurl: isThumb ? -0.17 : 0.04,
        yaw: 0,
        pressDepth: 0,
        phase: 'idle',
        activeKeyIndex: -1,
      };
      fingers[fk] = targetObj;
      this.fingerOutputs.push(targetObj);
      this.envelopePool.push({
        active: false,
        fingerKey: FINGER_KEY_BY_INDEX[i],
        mapping: FALLBACK_KEY_MAPPING,
        char: '',
        elapsed: 0,
        duration: 0.25,
        isShiftHold: false,
      });
    }

    this.frame = {
      fingers,
      leftWristOffsetX: 0,
      leftWristOffsetZ: 0,
      rightWristOffsetX: 0,
      rightWristOffsetZ: 0,
      primaryActive: false,
      primaryKeyIndex: 29,
      primaryPressDepth: 0,
      primarySide: 'left',
      primaryFinger: 'Index',
      currentChar: '',
    };

    this.setSequence(initialText ?? DEFAULT_TYPING_CORPUS.join(''));
  }

  public setSequence(text: string): void {
    this.sequence = Array.from(text && text.length > 0 ? text : 'asdf jkl; ');
    this.cursor = 0;
  }

  public enqueueText(text: string): void {
    if (!text) return;
    const chars = Array.from(text);
    for (let i = 0; i < chars.length; i++) {
      this.queuedChars.push(chars[i]);
    }
  }

  public triggerKey(key: string): void {
    if (!key) return;
    this.dispatchStroke(key, 0.24);
    this.timeToNextStroke = Math.max(this.timeToNextStroke, 0.19);
  }

  private nextCharacter(): string {
    if (this.queuedChars.length > 0) {
      return this.queuedChars.shift() as string;
    }
    if (this.sequence.length === 0) {
      return ' ';
    }
    const ch = this.sequence[this.cursor % this.sequence.length];
    this.cursor = (this.cursor + 1) % this.sequence.length;
    return ch;
  }

  private computeInterKeyInterval(
    ch: string,
    mapping: TouchKeyMapping,
    fingerKey: FingerKey,
    speedMultiplier: number
  ): number {
    const jitter = hashStepJitter(this.strokeCounter) * 0.045 - 0.015;
    let ikt = 0.148;

    // Alternating-hand bigrams type faster than same-hand chords
    if (this.prevSide && this.prevSide !== mapping.side) {
      ikt = 0.118;
    } else if (this.prevFingerKey === fingerKey) {
      // Same-finger repeats require physical release + reposition
      ikt = 0.205;
    } else if (this.prevSide === mapping.side) {
      ikt = 0.156;
    }

    // Far reaches (number row, pinky stretches, Shift chords) take slightly longer
    ikt += Math.abs(mapping.reachRow) * 0.016;
    ikt += Math.abs(mapping.reachCol) * 0.014;
    if (mapping.needsShift) ikt += 0.042;
    if (mapping.finger === 'Pinky') ikt += 0.018;

    // Natural phrasing micro-pauses on whitespace, punctuation, and line breaks
    if (ch === ' ') ikt += 0.032;
    else if (ch === ',' || ch === ';' || ch === ':') ikt += 0.085;
    else if (ch === '.' || ch === '?' || ch === '!') ikt += 0.16;
    else if (ch === '\n' || ch === 'Enter') ikt += 0.24;

    // Periodic cognitive phrase hesitation (~every 14..21 characters)
    if (this.strokeCounter > 0 && this.strokeCounter % 17 === 0) {
      ikt += 0.22;
    }

    const scale = Math.max(0.4, speedMultiplier);
    return Math.max(0.085, (ikt + jitter) / scale);
  }

  private activateSlot(
    fk: FingerKey,
    mapping: TouchKeyMapping,
    char: string,
    duration: number,
    isShiftHold: boolean
  ): void {
    const slot = this.envelopePool[FINGER_INDEX_BY_KEY[fk]];
    slot.active = true;
    slot.fingerKey = fk;
    slot.mapping = mapping;
    slot.char = char;
    slot.elapsed = 0;
    slot.duration = duration;
    slot.isShiftHold = isShiftHold;
  }

  private dispatchStroke(ch: string, strokeDuration = 0.25): void {
    // Alternate thumbs smoothly on spacebar when preceded by right-hand key vs left-hand key
    const preferLeftThumb =
      ch === ' ' && this.prevSide === 'right' && this.strokeCounter % 3 === 0;
    const mapping = resolveTouchKeyMapping(ch, preferLeftThumb);
    const fk = makeFingerKey(mapping.side, mapping.finger);

    if (mapping.needsShift) {
      const shiftKey = mapping.side === 'left' ? 'ShiftRight' : 'ShiftLeft';
      const shiftMapping = resolveTouchKeyMapping(shiftKey, false);
      const shiftFk = makeFingerKey(shiftMapping.side, shiftMapping.finger);
      if (shiftFk !== fk) {
        this.activateSlot(
          shiftFk,
          shiftMapping,
          shiftKey,
          strokeDuration * 1.18,
          true
        );
      }
    }

    this.activateSlot(fk, mapping, ch, strokeDuration, false);

    this.strokeCounter++;
    this.prevSide = mapping.side;
    this.prevFingerKey = fk;
  }

  public step(
    delta: number,
    typingActive: boolean,
    elapsedTime: number,
    speedMultiplier = 1.0
  ): TouchTypingFrame {
    const dt = Math.min(Math.max(delta, 0), 0.05);

    if (typingActive && dt > 0) {
      this.timeToNextStroke -= dt;
      if (this.timeToNextStroke <= 0) {
        const ch = this.nextCharacter();
        const mapping = resolveTouchKeyMapping(ch, false);
        const fk = makeFingerKey(mapping.side, mapping.finger);
        const ikt = this.computeInterKeyInterval(
          ch,
          mapping,
          fk,
          speedMultiplier
        );
        // Overlapping co-articulation: envelope lasts ~1.55x IKT so next finger approaches while previous releases
        const duration = Math.max(0.21, Math.min(0.32, ikt * 1.55));
        this.dispatchStroke(ch, duration);
        this.timeToNextStroke = ikt;
      }
    }

    let bestPressPriority = -1;
    let bestPrimaryEnv: PooledFingerEnvelope | null = null;

    let leftShiftXAccum = 0;
    let leftShiftZAccum = 0;
    let leftShiftWeight = 0;
    let rightShiftXAccum = 0;
    let rightShiftZAccum = 0;
    let rightShiftWeight = 0;

    // Advance & evaluate all 10 pooled finger slots with zero heap allocations
    for (let i = 0; i < 10; i++) {
      const env = this.envelopePool[i];
      if (env.active) {
        env.elapsed += dt;
        if (env.elapsed >= env.duration) {
          env.active = false;
        }
      }

      const out = this.fingerOutputs[i];
      const isThumb = i === 0 || i === 5;
      const isPinky = i === 4 || i === 9;

      // Base idle home-row hover posture (subtle asynchronous breathing micro-motion)
      const idleBreath = Math.sin(elapsedTime * 2.1 + i * 0.73) * 0.008;
      const baseMcp = isThumb ? -0.17 : 0.036;
      const basePip = isThumb ? -0.17 : 0.044;

      if (!env.active || !typingActive) {
        out.mcpCurl = baseMcp + idleBreath;
        out.pipCurl = basePip + idleBreath * 0.6;
        out.yaw = 0;
        out.pressDepth = 0;
        out.phase = 'idle';
        out.activeKeyIndex = -1;
        continue;
      }

      const p = Math.min(1, env.elapsed / env.duration);
      const { reachCol, reachRow, keyIndex } = env.mapping;
      out.activeKeyIndex = keyIndex;

      // Lateral splay (+yaw moves fingertip rightward +X, -yaw moves leftward -X)
      const yawScale = isThumb ? 0.095 : isPinky ? 0.145 : 0.165;
      const targetYaw = Math.max(-0.28, Math.min(0.28, reachCol * yawScale));

      // Row reach shaping
      const reachMcpBias = reachRow * 0.038;
      const reachPipBias =
        reachRow < 0 ? reachRow * 0.055 : reachRow * 0.068;

      let phase: KeyPhase = 'approach';
      let mcpCurl = baseMcp;
      let pipCurl = basePip;
      let yawWeight = 0;
      let pressDepth = 0;
      let wristGuideWeight = 0;

      if (p < 0.3) {
        phase = 'approach';
        const u = p / 0.3;
        const ease = u * u * (3 - 2 * u);
        const liftPulse = Math.sin(u * Math.PI) * (isThumb ? 0.045 : 0.065);
        mcpCurl = baseMcp + ease * (reachMcpBias - 0.025) - liftPulse;
        pipCurl = basePip + ease * reachPipBias - liftPulse * 0.45;
        yawWeight = ease;
        wristGuideWeight = ease;
      } else if (p < 0.56) {
        phase = 'press';
        const u = (p - 0.3) / 0.26;
        const strike = Math.sin(Math.min(1, u * 1.15) * (Math.PI * 0.5));
        const strikeMcp = isThumb ? 0.135 : isPinky ? 0.105 : 0.076;
        const strikePip = isThumb ? 0.105 : isPinky ? 0.078 : 0.052;
        mcpCurl = baseMcp + reachMcpBias + strike * strikeMcp;
        pipCurl = basePip + reachPipBias + strike * strikePip;
        yawWeight = 1;
        pressDepth = env.isShiftHold ? 0.65 : strike;
        wristGuideWeight = 1;
      } else if (p < 0.78) {
        phase = 'release';
        const u = (p - 0.56) / 0.22;
        const ease = u * u * (3 - 2 * u);
        const strikeMcp = isThumb ? 0.135 : isPinky ? 0.105 : 0.076;
        const strikePip = isThumb ? 0.105 : isPinky ? 0.078 : 0.052;
        const reboundLift = Math.sin(u * Math.PI) * 0.032;
        mcpCurl =
          baseMcp +
          reachMcpBias * (1 - ease * 0.3) +
          strikeMcp * (1 - ease) -
          reboundLift;
        pipCurl =
          basePip +
          reachPipBias * (1 - ease * 0.3) +
          strikePip * (1 - ease);
        yawWeight = 1 - ease * 0.25;
        pressDepth = (env.isShiftHold ? 0.65 : 1) * (1 - ease);
        wristGuideWeight = 1 - ease * 0.35;
      } else {
        phase = 'return';
        const u = (p - 0.78) / 0.22;
        const ease = u * u * (3 - 2 * u);
        const rem = 1 - ease;
        mcpCurl = baseMcp + reachMcpBias * 0.7 * rem + idleBreath * ease;
        pipCurl = basePip + reachPipBias * 0.7 * rem + idleBreath * 0.6 * ease;
        yawWeight = 0.75 * rem;
        pressDepth = 0;
        wristGuideWeight = 0.65 * rem;
      }

      out.mcpCurl = mcpCurl;
      out.pipCurl = pipCurl;
      out.yaw = targetYaw * yawWeight;
      out.pressDepth = pressDepth;
      out.phase = phase;

      const wDx = reachCol * 0.011 * wristGuideWeight;
      const wDz = reachRow * 0.012 * wristGuideWeight;
      if (env.mapping.side === 'left') {
        leftShiftXAccum += wDx;
        leftShiftZAccum += wDz;
        leftShiftWeight += wristGuideWeight;
      } else {
        rightShiftXAccum += wDx;
        rightShiftZAccum += wDz;
        rightShiftWeight += wristGuideWeight;
      }

      if (!env.isShiftHold && pressDepth > bestPressPriority) {
        bestPressPriority = pressDepth;
        bestPrimaryEnv = env;
      } else if (!env.isShiftHold && !bestPrimaryEnv) {
        bestPrimaryEnv = env;
      }
    }

    this.frame.leftWristOffsetX =
      leftShiftWeight > 0.01
        ? Math.max(-0.026, Math.min(0.026, leftShiftXAccum / Math.max(1, leftShiftWeight)))
        : 0;
    this.frame.leftWristOffsetZ =
      leftShiftWeight > 0.01
        ? Math.max(-0.022, Math.min(0.022, leftShiftZAccum / Math.max(1, leftShiftWeight)))
        : 0;
    this.frame.rightWristOffsetX =
      rightShiftWeight > 0.01
        ? Math.max(-0.028, Math.min(0.032, rightShiftXAccum / Math.max(1, rightShiftWeight)))
        : 0;
    this.frame.rightWristOffsetZ =
      rightShiftWeight > 0.01
        ? Math.max(-0.022, Math.min(0.022, rightShiftZAccum / Math.max(1, rightShiftWeight)))
        : 0;

    if (bestPrimaryEnv && typingActive) {
      const pOut = this.fingerOutputs[FINGER_INDEX_BY_KEY[bestPrimaryEnv.fingerKey]];
      this.frame.primaryActive = pOut.pressDepth > 0.08;
      this.frame.primaryKeyIndex = bestPrimaryEnv.mapping.keyIndex;
      this.frame.primaryPressDepth = pOut.pressDepth;
      this.frame.primarySide = bestPrimaryEnv.mapping.side;
      this.frame.primaryFinger = bestPrimaryEnv.mapping.finger;
      this.frame.currentChar = bestPrimaryEnv.char;
    } else {
      this.frame.primaryActive = false;
      this.frame.primaryPressDepth = 0;
    }

    return this.frame;
  }
}
