/**
 * Unified Speech Data Architecture, Phoneme/Viseme Lip-Sync Mapper,
 * and Single-Source Playback Clock for WaveloT Eye Tracking.
 *
 * Audio (Web Speech boundaries when active), facial lip-sync morphs,
 * and progressive word-level text display all read from the exact same
 * `SpeechSyncFrame` produced by `SpeechPlaybackController`.
 */

export type OculusVisemeName =
  | 'viseme_sil'
  | 'viseme_PP'
  | 'viseme_FF'
  | 'viseme_TH'
  | 'viseme_DD'
  | 'viseme_kk'
  | 'viseme_CH'
  | 'viseme_SS'
  | 'viseme_nn'
  | 'viseme_RR'
  | 'viseme_aa'
  | 'viseme_E'
  | 'viseme_I'
  | 'viseme_O'
  | 'viseme_U';

export type PhonemeSymbol =
  | 'AA'
  | 'AE'
  | 'EH'
  | 'IH'
  | 'IY'
  | 'OW'
  | 'UW'
  | 'P'
  | 'B'
  | 'M'
  | 'F'
  | 'V'
  | 'TH'
  | 'T'
  | 'D'
  | 'S'
  | 'Z'
  | 'SH'
  | 'CH'
  | 'J'
  | 'K'
  | 'G'
  | 'N'
  | 'L'
  | 'R'
  | 'W'
  | 'Y'
  | 'SIL';

export type PauseType = 'none' | 'comma' | 'sentence';
export type SpeechPlaybackState = 'idle' | 'playing' | 'paused' | 'completed';

export interface WordSpan {
  wordIndex: number;
  word: string;
  clean: string;
  charStart: number;
  charEnd: number;
  startSec: number;
  endSec: number;
  pauseAfterSec: number;
  pauseType: PauseType;
  sentenceIndex: number;
  isSentenceStart: boolean;
  isSentenceEnd: boolean;
  phonemes: PhonemeSymbol[];
  visemes: OculusVisemeName[];
}

export interface SentenceSpan {
  sentenceIndex: number;
  text: string;
  startWordIndex: number;
  endWordIndex: number;
  startSec: number;
  endSec: number;
}

export interface SpeechTimeline {
  text: string;
  spans: WordSpan[];
  sentences: SentenceSpan[];
  totalSpeechDuration: number;
  totalDuration: number;
}

export interface SpeechSyncFrame {
  visemes: Record<OculusVisemeName, number>;
  /** Open jaw (`AA`, `E`, `O`, open consonants) */
  jawOpen: number;
  /** Subtle secondary mouth opening */
  mouthOpen: number;
  /** Rounded lip funnel (`O`, `SH`, `CH`) */
  mouthFunnel: number;
  /** Rounded lip pucker (`UW`, `W`) */
  mouthPucker: number;
  /** Closed bilabial seal (`P`, `B`, `M` + pause seal) */
  mouthClose: number;
  /** Closed lip pressure (`P`, `B`, `M`) */
  mouthPress: number;
  /** Wide horizontal mouth spread (`EH`, `IY`) */
  mouthStretch: number;
  /** Upper lip elevation showing upper teeth (`F`, `V`, `TH`, `S`, `Z`, `SH`) */
  mouthUpperUp: number;
  /** Lower lip depression showing teeth (`S`, `Z`, `DD`, `AA`) */
  mouthLowerDown: number;
  activeWordIndex: number;
  activeWord: string;
  wordProgress: number;
  visibleWordCount: number;
  activeSentenceIndex: number;
  isWordPause: boolean;
  isSentencePause: boolean;
  playbackState: SpeechPlaybackState;
  currentTimeSec: number;
  totalDurationSec: number;
  audioSynced: boolean;
  timeline: SpeechTimeline;
}

const ALL_VISEMES: OculusVisemeName[] = [
  'viseme_sil',
  'viseme_PP',
  'viseme_FF',
  'viseme_TH',
  'viseme_DD',
  'viseme_kk',
  'viseme_CH',
  'viseme_SS',
  'viseme_nn',
  'viseme_RR',
  'viseme_aa',
  'viseme_E',
  'viseme_I',
  'viseme_O',
  'viseme_U',
];

function wordToPhonemeVisemeSequence(cleanWord: string): {
  phonemes: PhonemeSymbol[];
  visemes: OculusVisemeName[];
} {
  const phonemes: PhonemeSymbol[] = [];
  const visemes: OculusVisemeName[] = [];

  const pushPV = (p: PhonemeSymbol, v: OculusVisemeName) => {
    phonemes.push(p);
    visemes.push(v);
  };

  let i = 0;
  while (i < cleanWord.length) {
    const three = cleanWord.slice(i, i + 3);
    if (three === 'sch') {
      pushPV('S', 'viseme_SS');
      i += 3;
      continue;
    }

    const two = cleanWord.slice(i, i + 2);
    if (two === 'th') {
      pushPV('TH', 'viseme_TH');
      i += 2;
      continue;
    }
    if (two === 'ch') {
      pushPV('CH', 'viseme_CH');
      i += 2;
      continue;
    }
    if (two === 'sh' || two === 'zh') {
      pushPV('SH', 'viseme_CH');
      i += 2;
      continue;
    }
    if (two === 'ge') {
      pushPV('J', 'viseme_CH');
      i += 2;
      continue;
    }
    if (two === 'oo' || two === 'ui' || two === 'eu') {
      pushPV('OW', 'viseme_O');
      i += 2;
      continue;
    }
    if (two === 'ou' || two === 'ow' || two === 'oe' || two === 'au') {
      pushPV('UW', 'viseme_U');
      i += 2;
      continue;
    }
    if (two === 'ee' || two === 'ea' || two === 'ie' || two === 'ij') {
      pushPV('IY', 'viseme_I');
      i += 2;
      continue;
    }
    if (two === 'aa') {
      pushPV('AA', 'viseme_aa');
      i += 2;
      continue;
    }
    if (two === 'ai' || two === 'ay' || two === 'ey' || two === 'ei') {
      pushPV('EH', 'viseme_E');
      i += 2;
      continue;
    }
    if (two === 'ph') {
      pushPV('F', 'viseme_FF');
      i += 2;
      continue;
    }
    if (two === 'ng' || two === 'nd') {
      pushPV('N', 'viseme_nn');
      i += 2;
      continue;
    }
    if (two === 'qu') {
      pushPV('K', 'viseme_kk');
      pushPV('W', 'viseme_U');
      i += 2;
      continue;
    }

    const ch = cleanWord[i];
    if (ch === 'p') pushPV('P', 'viseme_PP');
    else if (ch === 'b') pushPV('B', 'viseme_PP');
    else if (ch === 'm') pushPV('M', 'viseme_PP');
    else if (ch === 'f') pushPV('F', 'viseme_FF');
    else if (ch === 'v') pushPV('V', 'viseme_FF');
    else if (ch === 'd') pushPV('D', 'viseme_DD');
    else if (ch === 't') pushPV('T', 'viseme_DD');
    else if (ch === 'k' || ch === 'q' || ch === 'c') pushPV('K', 'viseme_kk');
    else if (ch === 'g') pushPV('G', 'viseme_kk');
    else if (ch === 'j') pushPV('J', 'viseme_CH');
    else if (ch === 's' || ch === 'x') pushPV('S', 'viseme_SS');
    else if (ch === 'z') pushPV('Z', 'viseme_SS');
    else if (ch === 'n') pushPV('N', 'viseme_nn');
    else if (ch === 'l') pushPV('L', 'viseme_nn');
    else if (ch === 'r') pushPV('R', 'viseme_RR');
    else if (ch === 'a') pushPV('AA', 'viseme_aa');
    else if (ch === 'e') pushPV('EH', 'viseme_E');
    else if (ch === 'i') pushPV('IH', 'viseme_I');
    else if (ch === 'y') pushPV('Y', 'viseme_I');
    else if (ch === 'o') pushPV('OW', 'viseme_O');
    else if (ch === 'u') pushPV('UW', 'viseme_U');
    else if (ch === 'w') pushPV('W', 'viseme_U');
    else if (ch >= '0' && ch <= '9') pushPV('T', 'viseme_DD');

    i += 1;
  }

  if (visemes.length === 0) {
    pushPV('AA', 'viseme_aa');
  }
  return { phonemes, visemes };
}

const timelineCache = new Map<string, SpeechTimeline>();

/**
 * Builds a reusable speech timeline containing exact word character spans,
 * start/end timestamps, phoneme & viseme sequences, pause durations, and
 * sentence boundary markers.
 */
export function buildSpeechTimeline(text: string): SpeechTimeline {
  const cached = timelineCache.get(text);
  if (cached) return cached;

  const spans: WordSpan[] = [];
  const sentences: SentenceSpan[] = [];

  const tokenRegex = /\S+/g;
  const rawTokens: Array<{ word: string; charStart: number; charEnd: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(text)) !== null) {
    rawTokens.push({
      word: match[0],
      charStart: match.index,
      charEnd: match.index + match[0].length,
    });
  }

  let cursor = 0.06;
  let sentenceIdx = 0;
  let sentenceStartWord = 0;
  let sentenceStartSec = cursor;
  let isNextSentenceStart = true;

  for (let i = 0; i < rawTokens.length; i++) {
    const tok = rawTokens[i];
    const word = tok.word;
    const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
    const { phonemes, visemes } = wordToPhonemeVisemeSequence(clean);

    const isLastToken = i === rawTokens.length - 1;
    const hasStop = /[.!?]["”’')\]]*$/.test(word);
    const hasComma = !hasStop && /[,;:\-—]["”’')\]]*$/.test(word);
    const pauseType: PauseType = hasStop
      ? 'sentence'
      : hasComma
        ? 'comma'
        : 'none';

    const speakDur = Math.min(
      0.56,
      Math.max(0.16, 0.11 + Math.max(clean.length, 1) * 0.042)
    );
    const pauseAfterSec =
      pauseType === 'sentence'
        ? isLastToken
          ? 0.22
          : 0.28
        : pauseType === 'comma'
          ? 0.14
          : 0.05;

    const startSec = cursor;
    const endSec = cursor + speakDur;
    const isSentenceEnd = hasStop || isLastToken;

    spans.push({
      wordIndex: i,
      word,
      clean,
      charStart: tok.charStart,
      charEnd: tok.charEnd,
      startSec,
      endSec,
      pauseAfterSec,
      pauseType,
      sentenceIndex: sentenceIdx,
      isSentenceStart: isNextSentenceStart,
      isSentenceEnd,
      phonemes,
      visemes,
    });

    if (isSentenceEnd) {
      const sentenceWords = spans
        .slice(sentenceStartWord, i + 1)
        .map((s) => s.word)
        .join(' ');
      sentences.push({
        sentenceIndex: sentenceIdx,
        text: sentenceWords,
        startWordIndex: sentenceStartWord,
        endWordIndex: i,
        startSec: sentenceStartSec,
        endSec,
      });
      sentenceIdx += 1;
      sentenceStartWord = i + 1;
      sentenceStartSec = endSec + pauseAfterSec;
      isNextSentenceStart = true;
    } else {
      isNextSentenceStart = false;
    }

    cursor = endSec + pauseAfterSec;
  }

  const totalSpeechDuration =
    spans.length > 0 ? spans[spans.length - 1].endSec : 0;
  const totalDuration =
    spans.length > 0 ? Math.max(cursor + 0.12, 0.8) : 0.6;

  const result: SpeechTimeline = {
    text,
    spans,
    sentences,
    totalSpeechDuration,
    totalDuration,
  };

  if (timelineCache.size > 64) {
    timelineCache.clear();
  }
  timelineCache.set(text, result);
  return result;
}

const EMPTY_TIMELINE: SpeechTimeline = {
  text: '',
  spans: [],
  sentences: [],
  totalSpeechDuration: 0,
  totalDuration: 0.6,
};

function createEmptyVisemeMap(): Record<OculusVisemeName, number> {
  return {
    viseme_sil: 0,
    viseme_PP: 0,
    viseme_FF: 0,
    viseme_TH: 0,
    viseme_DD: 0,
    viseme_kk: 0,
    viseme_CH: 0,
    viseme_SS: 0,
    viseme_nn: 0,
    viseme_RR: 0,
    viseme_aa: 0,
    viseme_E: 0,
    viseme_I: 0,
    viseme_O: 0,
    viseme_U: 0,
  };
}

function resetFrameToNeutral(
  frame: SpeechSyncFrame,
  timeline: SpeechTimeline,
  playbackState: SpeechPlaybackState,
  currentTimeSec: number,
  audioSynced: boolean
) {
  for (let i = 0; i < ALL_VISEMES.length; i++) {
    frame.visemes[ALL_VISEMES[i]] = 0;
  }
  frame.visemes.viseme_sil = 1;
  frame.jawOpen = 0;
  frame.mouthOpen = 0;
  frame.mouthFunnel = 0;
  frame.mouthPucker = 0;
  frame.mouthClose = 0;
  frame.mouthPress = 0;
  frame.mouthStretch = 0;
  frame.mouthUpperUp = 0;
  frame.mouthLowerDown = 0;
  frame.activeWordIndex = -1;
  frame.activeWord = '';
  frame.wordProgress = 0;
  frame.visibleWordCount = 0;
  frame.activeSentenceIndex = 0;
  frame.isWordPause = true;
  frame.isSentencePause = false;
  frame.playbackState = playbackState;
  frame.currentTimeSec = currentTimeSec;
  frame.totalDurationSec = timeline.totalDuration;
  frame.audioSynced = audioSynced;
  frame.timeline = timeline;
}

/**
 * Evaluates a `SpeechTimeline` at an exact clock timestamp `timeSec`
 * and populates `outFrame` in place (zero heap allocations).
 */
export function evaluateSpeechTimelineFrame(
  timeline: SpeechTimeline,
  timeSec: number,
  playbackState: SpeechPlaybackState,
  audioSynced: boolean,
  outFrame: SpeechSyncFrame
): SpeechSyncFrame {
  const { spans } = timeline;
  const clampedTime = Math.max(0, Math.min(timeSec, timeline.totalDuration));

  resetFrameToNeutral(outFrame, timeline, playbackState, clampedTime, audioSynced);

  if (spans.length === 0 || playbackState === 'idle') {
    return outFrame;
  }

  if (playbackState === 'completed') {
    outFrame.visibleWordCount = spans.length;
    outFrame.activeWordIndex = spans.length - 1;
    outFrame.activeWord = spans[spans.length - 1].word;
    outFrame.activeSentenceIndex = spans[spans.length - 1].sentenceIndex;
    outFrame.wordProgress = 1;
    outFrame.isWordPause = true;
    outFrame.isSentencePause = true;
    outFrame.visemes.viseme_sil = 1;
    return outFrame;
  }

  // Count how many words have been revealed on screen (`startSec <= clampedTime`)
  let visibleCount = 0;
  let activeIdx = -1;
  let lastStartedIdx = -1;

  for (let i = 0; i < spans.length; i++) {
    const sp = spans[i];
    if (clampedTime >= sp.startSec) {
      visibleCount = i + 1;
      lastStartedIdx = i;
      if (clampedTime <= sp.endSec) {
        activeIdx = i;
        break;
      }
    } else {
      break;
    }
  }
  outFrame.visibleWordCount = visibleCount;

  if (activeIdx === -1) {
    // Pause window before word 0 or between words / sentences
    if (lastStartedIdx >= 0) {
      const prevSpan = spans[lastStartedIdx];
      outFrame.activeWordIndex = lastStartedIdx;
      outFrame.activeWord = prevSpan.word;
      outFrame.activeSentenceIndex = prevSpan.sentenceIndex;
      outFrame.wordProgress = 1;
      outFrame.isWordPause = true;
      outFrame.isSentencePause = prevSpan.pauseType === 'sentence';
      outFrame.visemes.viseme_sil = prevSpan.pauseType === 'sentence' ? 0.96 : 0.82;
      outFrame.mouthClose = prevSpan.pauseType === 'sentence' ? 0.22 : 0.14;
      outFrame.mouthPress = prevSpan.pauseType === 'sentence' ? 0.08 : 0.03;
    } else {
      outFrame.activeWordIndex = 0;
      outFrame.activeWord = spans[0].word;
      outFrame.visibleWordCount = 1;
      outFrame.wordProgress = 0.08;
      outFrame.isWordPause = true;
    }
    return outFrame;
  }

  const span = spans[activeIdx];
  outFrame.activeWordIndex = activeIdx;
  outFrame.activeWord = span.word;
  outFrame.activeSentenceIndex = span.sentenceIndex;
  outFrame.isWordPause = false;
  outFrame.isSentencePause = false;

  const wordProgress =
    (clampedTime - span.startSec) / Math.max(span.endSec - span.startSec, 0.01);
  const normProg = Math.min(1, Math.max(0, wordProgress));
  outFrame.wordProgress = normProg;

  // Smooth bell envelope across each spoken word
  const wordEnv = Math.sin(normProg * Math.PI);
  const env = 0.34 + 0.66 * wordEnv;

  const seq = span.visemes;
  const fPos = normProg * seq.length;
  const idxA = Math.min(seq.length - 1, Math.floor(fPos));
  const idxB = Math.min(seq.length - 1, idxA + 1);
  const frac = fPos - idxA;

  const visA = seq[idxA];
  const visB = seq[idxB];

  outFrame.visemes.viseme_sil = 0;
  const wA = (1 - frac) * env * 0.78;
  const wB = frac * env * 0.78;
  outFrame.visemes[visA] = Math.max(outFrame.visemes[visA], wA);
  outFrame.visemes[visB] = Math.max(outFrame.visemes[visB], wB);

  const v = outFrame.visemes;

  // Phase C: Phoneme-driven secondary ARKit lip & jaw geometry
  // 1. Open jaw (AA/E/O/KK/DD)
  const rawJaw =
    v.viseme_aa * 0.36 +
    v.viseme_E * 0.23 +
    v.viseme_O * 0.27 +
    v.viseme_I * 0.14 +
    v.viseme_U * 0.15 +
    v.viseme_kk * 0.14 +
    v.viseme_DD * 0.11 +
    v.viseme_RR * 0.1;
  outFrame.jawOpen = Math.min(0.34, rawJaw * 0.94);
  outFrame.mouthOpen = outFrame.jawOpen * 0.24;

  // 2. Rounded lips (O/U/CH)
  outFrame.mouthFunnel = Math.min(
    0.48,
    v.viseme_O * 0.44 + v.viseme_CH * 0.22 + v.viseme_RR * 0.16
  );
  outFrame.mouthPucker = Math.min(0.42, v.viseme_U * 0.46 + v.viseme_O * 0.12);

  // 3. Closed lips (P/B/M bilabials)
  outFrame.mouthClose = Math.min(0.55, v.viseme_PP * 0.56);
  outFrame.mouthPress = Math.min(0.45, v.viseme_PP * 0.42);

  // 4. Wide mouth (E/IY)
  outFrame.mouthStretch = Math.min(0.42, v.viseme_I * 0.38 + v.viseme_E * 0.28);

  // 5. Teeth-visible shapes (F/V, TH, S/Z, SH/CH, D/T)
  outFrame.mouthUpperUp = Math.min(
    0.34,
    v.viseme_FF * 0.32 +
      v.viseme_TH * 0.24 +
      v.viseme_SS * 0.22 +
      v.viseme_CH * 0.2
  );
  outFrame.mouthLowerDown = Math.min(
    0.36,
    v.viseme_SS * 0.28 +
      v.viseme_DD * 0.22 +
      v.viseme_TH * 0.22 +
      v.viseme_aa * 0.16
  );

  return outFrame;
}

// Legacy compatibility scratch frame
const _legacyScratchFrame: SpeechSyncFrame = {
  visemes: createEmptyVisemeMap(),
  jawOpen: 0,
  mouthOpen: 0,
  mouthFunnel: 0,
  mouthPucker: 0,
  mouthClose: 0,
  mouthPress: 0,
  mouthStretch: 0,
  mouthUpperUp: 0,
  mouthLowerDown: 0,
  activeWordIndex: -1,
  activeWord: '',
  wordProgress: 0,
  visibleWordCount: 0,
  activeSentenceIndex: 0,
  isWordPause: true,
  isSentencePause: false,
  playbackState: 'idle',
  currentTimeSec: 0,
  totalDurationSec: 0.6,
  audioSynced: false,
  timeline: EMPTY_TIMELINE,
};

/**
 * Convenience stateless evaluator delegating to the unified timeline model.
 */
export function evaluateSpeechVisemes(
  text: string,
  localTimeSec: number,
  isSpeaking: boolean
): SpeechSyncFrame {
  if (!isSpeaking || !text.trim()) {
    resetFrameToNeutral(_legacyScratchFrame, EMPTY_TIMELINE, 'idle', 0, false);
    return _legacyScratchFrame;
  }
  const timeline = buildSpeechTimeline(text);
  const t =
    ((localTimeSec % timeline.totalDuration) + timeline.totalDuration) %
    timeline.totalDuration;
  return evaluateSpeechTimelineFrame(
    timeline,
    t,
    'playing',
    false,
    _legacyScratchFrame
  );
}

export interface SpeechPlaybackController {
  loadUtterance: (turnKey: string, text: string, loop?: boolean) => void;
  setPaused: (paused: boolean) => void;
  reset: () => void;
  interrupt: () => void;
  reportAudioStarted: () => void;
  reportAudioBoundary: (charIndex: number, elapsedAudioSec?: number) => void;
  reportAudioEnded: () => void;
  step: (deltaSec: number, isSpeaking: boolean) => SpeechSyncFrame;
  getTimeline: () => SpeechTimeline;
  getFrame: () => SpeechSyncFrame;
}

/**
 * Single shared playback clock controller driving audio drift correction,
 * word-level progressive hologram text, and facial viseme lip-sync together.
 */
export function createSpeechPlaybackController(): SpeechPlaybackController {
  let currentTurnKey = '';
  let timeline: SpeechTimeline = EMPTY_TIMELINE;
  let currentTimeSec = 0;
  let paused = false;
  let loopUtterance = false;
  let playbackState: SpeechPlaybackState = 'idle';
  let audioActive = false;
  let audioEnded = false;
  let rateScale = 1.0;

  const frame: SpeechSyncFrame = {
    visemes: createEmptyVisemeMap(),
    jawOpen: 0,
    mouthOpen: 0,
    mouthFunnel: 0,
    mouthPucker: 0,
    mouthClose: 0,
    mouthPress: 0,
    mouthStretch: 0,
    mouthUpperUp: 0,
    mouthLowerDown: 0,
    activeWordIndex: -1,
    activeWord: '',
    wordProgress: 0,
    visibleWordCount: 0,
    activeSentenceIndex: 0,
    isWordPause: true,
    isSentencePause: false,
    playbackState: 'idle',
    currentTimeSec: 0,
    totalDurationSec: 0.6,
    audioSynced: false,
    timeline: EMPTY_TIMELINE,
  };

  const resetInternal = () => {
    currentTimeSec = 0;
    playbackState = timeline.spans.length > 0 ? 'playing' : 'idle';
    audioEnded = false;
    rateScale = 1.0;
  };

  const loadUtterance = (turnKey: string, text: string, loop = false) => {
    if (turnKey === currentTurnKey && text === timeline.text && loop === loopUtterance) {
      return;
    }
    currentTurnKey = turnKey;
    timeline = text.trim() ? buildSpeechTimeline(text) : EMPTY_TIMELINE;
    loopUtterance = loop;
    audioActive = false;
    resetInternal();
  };

  const setPaused = (nextPaused: boolean) => {
    paused = nextPaused;
    if (paused && playbackState === 'playing') {
      playbackState = 'paused';
    } else if (!paused && playbackState === 'paused') {
      playbackState = 'playing';
    }
  };

  const reset = () => {
    audioActive = false;
    resetInternal();
  };

  const interrupt = () => {
    audioActive = false;
    audioEnded = false;
    playbackState = 'idle';
    currentTimeSec = 0;
    rateScale = 1.0;
  };

  const reportAudioStarted = () => {
    audioActive = true;
    audioEnded = false;
    if (currentTimeSec > 0.25) {
      currentTimeSec = 0.04;
    }
    rateScale = 1.0;
    if (!paused && timeline.spans.length > 0) {
      playbackState = 'playing';
    }
  };

  const reportAudioBoundary = (charIndex: number, elapsedAudioSec?: number) => {
    if (timeline.spans.length === 0) return;
    audioActive = true;

    // Locate the exact word span containing `charIndex` from actual audio boundary
    let matchedIdx = -1;
    for (let i = 0; i < timeline.spans.length; i++) {
      const sp = timeline.spans[i];
      if (charIndex >= sp.charStart && charIndex < sp.charEnd) {
        matchedIdx = i;
        break;
      }
      if (sp.charStart > charIndex) {
        matchedIdx = i > 0 && charIndex === timeline.spans[i - 1].charEnd ? i - 1 : i;
        break;
      }
    }
    if (matchedIdx === -1) {
      matchedIdx = timeline.spans.length - 1;
    }

    const span = timeline.spans[matchedIdx];
    const drift = span.startSec - currentTimeSec;
    if (Math.abs(drift) > 0.04) {
      // Snap cleanly when audio jumps ahead or back by > 40ms; smoothly adapt rate otherwise
      currentTimeSec = span.startSec;
    }
    if (typeof elapsedAudioSec === 'number' && elapsedAudioSec > 0.15) {
      const ratio = span.startSec / elapsedAudioSec;
      rateScale = Math.max(0.7, Math.min(1.45, ratio));
    }
  };

  const reportAudioEnded = () => {
    audioActive = false;
    audioEnded = true;
    if (!loopUtterance && timeline.spans.length > 0) {
      currentTimeSec = timeline.totalDuration;
      playbackState = 'completed';
    }
  };

  const step = (deltaSec: number, isSpeaking: boolean): SpeechSyncFrame => {
    if (!isSpeaking || timeline.spans.length === 0) {
      playbackState = 'idle';
      return evaluateSpeechTimelineFrame(
        timeline,
        0,
        'idle',
        false,
        frame
      );
    }

    if (paused) {
      playbackState = 'paused';
    } else if (audioEnded && !loopUtterance) {
      playbackState = 'completed';
    } else if (playbackState !== 'completed') {
      playbackState = 'playing';
      const safeDelta = Math.max(0, Math.min(deltaSec, 0.1));
      currentTimeSec += safeDelta * rateScale;

      if (currentTimeSec >= timeline.totalDuration) {
        if (loopUtterance) {
          currentTimeSec = currentTimeSec % timeline.totalDuration;
        } else {
          currentTimeSec = timeline.totalDuration;
          playbackState = 'completed';
        }
      }
    }

    return evaluateSpeechTimelineFrame(
      timeline,
      currentTimeSec,
      playbackState,
      audioActive,
      frame
    );
  };

  return {
    loadUtterance,
    setPaused,
    reset,
    interrupt,
    reportAudioStarted,
    reportAudioBoundary,
    reportAudioEnded,
    step,
    getTimeline: () => timeline,
    getFrame: () => frame,
  };
}
