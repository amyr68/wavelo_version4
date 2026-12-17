import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  EyeOff,
  Hand,
  Keyboard,
  Lock,
  Maximize2,
  MessageSquare,
  Monitor,
  Mouse,
  MousePointer2,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Unlock,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  createDeviceWaveloBadgeTexture,
  createDynamicMonitorDrawer,
  createHologramSpeechDrawer,
  createNotebookPageTexture,
  createOakDeskTexture,
  createSoftContactShadowTexture,
  createWallBrandPlaqueTexture,
  createWavelotMugTexture,
  MONITOR_MODES,
  MonitorContentMode,
  MonitorConversationState,
  onNaturePhotosReady,
  ResolvedMonitorMode,
  VirtualCursorState,
} from './eyeTrackerTextures';
import {
  createRealisticOperator,
  OperatorActivity,
  OperatorMood,
} from './realisticOperator';
import {
  mapGlobalNormalizedToScreenUV,
  MouseCursorController,
  PHYSICAL_MOUSE_WORKSPACE,
  TRIPLE_MONITOR_LAYOUT,
} from './mouseCursorController';
import {
  createSpeechPlaybackController,
  SpeechPlaybackState,
} from './speechVisemes';
import {
  buildWorkstationFitPoints,
  computeBehindUserCameraPose,
  DEFAULT_WORKSTATION_DIMENSIONS,
  DESKTOP_FOV_DEG,
  ResponsiveCameraPose,
} from './workstationCamera';
import {
  createMobileExplorationStateMachine,
  createTouchDoubleTapDetector,
  DEFAULT_MOBILE_INACTIVITY_MS,
  isMobileExplorationContext,
  MobileExplorationState,
  MobileExplorationStateMachine,
} from './mobileExplorationStateMachine';
import { EyeTrackingLoader } from './EyeTrackingLoader';
import { MobileExploreGlassHint } from './MobileExploreGlassHint';

export type CameraPresetId =
  | 'behind_user'
  | 'camera_chase'
  | 'camera_closeup'
  | 'overhead'
  | 'operator_face'
  | 'hands_desk';
export type SceneModeId = 'calibration' | 'sweep' | 'cursor' | 'exploded';
export type FinishThemeId = 'wave' | 'orange' | 'ash' | 'obsidian' | 'teal';
export type BackdropThemeId = 'dawn' | 'gallery' | 'lab' | 'warm';
export type ReticleStyleId =
  | 'optical_ring'
  | 'mouse_cursor'
  | 'precision_dot'
  | 'heatmap_pulse';
export type InteractionMoodMode = 'auto' | 'curious' | 'happy' | 'sad';
export type OperatorActivityMode = 'auto' | 'typing' | 'mouse' | 'speaking';

export interface EyeTrackerSceneCopy {
  badge: string;
  hint: string;
  hideControls: string;
  showControls: string;
  modeLabel: string;
  modeCalibration: string;
  modeSweep: string;
  modeCursor: string;
  modeExploded: string;
  pauseLabel: string;
  resumeLabel: string;
  voiceOnLabel?: string;
  voiceOffLabel?: string;
  beamsLabel: string;
  cameraLabel: string;
  camBehindUser: string;
  camCameraChase: string;
  camCameraMacro: string;
  camOverhead: string;
  camOperatorFace: string;
  camHandsDesk: string;
  activityLabel: string;
  activityAuto: string;
  activityTyping: string;
  activityMouse: string;
  activitySpeaking: string;
  hudShow: string;
  hudHide: string;
  statusTyping: string;
  statusMouse: string;
  statusSpeaking: string;
  statusReading: string;
  storyLabel: string;
  storyAuto: string;
  storyCurious: string;
  storyHappy: string;
  storySad: string;
  finishLabel: string;
  finishWave: string;
  finishOrange: string;
  finishAsh: string;
  finishObsidian: string;
  finishTeal: string;
  backdropLabel: string;
  backdropDawn: string;
  backdropGallery: string;
  backdropLab: string;
  backdropWarm: string;
  reticleLabel: string;
  reticleOptical: string;
  reticleCursor: string;
  reticleDot: string;
  reticlePulse: string;
  monitorsLabel: string;
  monitorAllRandom: string;
  monitorLeft: string;
  monitorCenter: string;
  monitorRight: string;
  feedWebsite: string;
  feedWebShowcase: string;
  feedDialogue: string;
  feedCode: string;
  feedMath: string;
  feedEyeScan: string;
  feedVideo: string;
  feedDiagram: string;
  feedRandom: string;
  resetView: string;
  telemetryRail: string;
  telemetryAim: string;
  fallbackTitle: string;
  fallbackBody: string;
  touchLockHint: string;
  touchExitLabel: string;
  mobileTouchLockHint?: string;
  mobileExploreExitLabel?: string;
  mobileDiscoverTitle?: string;
  mobileDiscoverSubtitle?: string;
}

export interface RequestedCameraView {
  preset: CameraPresetId;
  mode?: SceneModeId;
  nonce: number;
}

interface EyeTrackerSceneProps {
  copy: EyeTrackerSceneCopy;
  loaderCopy: {
    title: string;
    subtitle: string;
  };
  requestedView?: RequestedCameraView | null;
  mobileInactivityTimeoutMs?: number;
}

interface CameraPresetDef {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetDef> = {
  behind_user: {
    pos: new THREE.Vector3(0.48, 0.9, 1.56),
    target: new THREE.Vector3(0.0, 0.42, -0.16),
  },
  camera_chase: {
    pos: new THREE.Vector3(0.0, 0.88, -0.62),
    target: new THREE.Vector3(0.0, 0.44, 0.78),
  },
  camera_closeup: {
    pos: new THREE.Vector3(0.22, 0.78, -0.02),
    target: new THREE.Vector3(0.0, 0.71, -0.34),
  },
  overhead: {
    pos: new THREE.Vector3(0.0, 2.38, 1.32),
    target: new THREE.Vector3(0.0, 0.3, 0.14),
  },
  operator_face: {
    pos: new THREE.Vector3(0.14, 0.54, 0.16),
    target: new THREE.Vector3(0.0, 0.45, 0.78),
  },
  hands_desk: {
    pos: new THREE.Vector3(0.32, 0.42, 0.96),
    target: new THREE.Vector3(0.05, 0.03, 0.44),
  },
};

const FINISH_COLORS: Record<FinishThemeId, { hex: number; metalness: number }> = {
  wave: { hex: 0x1d5b8c, metalness: 0.68 },
  orange: { hex: 0xea580c, metalness: 0.58 },
  ash: { hex: 0xd0d8e2, metalness: 0.28 },
  obsidian: { hex: 0x1e293b, metalness: 0.72 },
  teal: { hex: 0x0f766e, metalness: 0.64 },
};

const BACKDROP_THEMES: Record<
  BackdropThemeId,
  { hex: number; dark: boolean }
> = {
  dawn: { hex: 0xedf1f5, dark: false },
  gallery: { hex: 0xf8fafc, dark: false },
  lab: { hex: 0x0b1623, dark: true },
  warm: { hex: 0xe8e2d8, dark: false },
};

// Reusable module-scope math helpers (zero per-frame GC allocation)
const _gazeTargetWorld = new THREE.Vector3();
const _operatorGazeWorld = new THREE.Vector3();
const _leftPupilWorld = new THREE.Vector3();
const _rightPupilWorld = new THREE.Vector3();
const _eyeCenterWorld = new THREE.Vector3();
const _lensWorld = new THREE.Vector3();
const _localCamTarget = new THREE.Vector3();
const _localMonitorHit = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3().copy(CAMERA_PRESETS.behind_user.pos);
const _camGoalTarget = new THREE.Vector3().copy(
  CAMERA_PRESETS.behind_user.target
);
const _responsivePose: ResponsiveCameraPose = {
  position: new THREE.Vector3().copy(CAMERA_PRESETS.behind_user.pos),
  target: new THREE.Vector3().copy(CAMERA_PRESETS.behind_user.target),
  fov: DESKTOP_FOV_DEG,
  isResponsiveMobile: false,
};
const _dummy = new THREE.Object3D();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _reticleLocalQuat = new THREE.Quaternion();
const _targetFinishColor = new THREE.Color(FINISH_COLORS.wave.hex);
let mobileDiscoverHintDismissedInSession = false;
const _targetBackdropColor = new THREE.Color(BACKDROP_THEMES.dawn.hex);
const _lockBlueColor = new THREE.Color(0x2b71a8);
const _lockEmeraldColor = new THREE.Color(0x34d399);
const _holoWorldPos = new THREE.Vector3();
const _keyPressMat = new THREE.Matrix4();
const _keyOffsetMat = new THREE.Matrix4();

export const EyeTrackerScene: React.FC<EyeTrackerSceneProps> = ({
  copy,
  loaderCopy,
  requestedView,
  mobileInactivityTimeoutMs = DEFAULT_MOBILE_INACTIVITY_MS,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [controlsCollapsed, setControlsCollapsed] = useState(true);
  const [mode, setMode] = useState<SceneModeId>('calibration');
  const [activePreset, setActivePreset] =
    useState<CameraPresetId>('behind_user');
  const [finish, setFinish] = useState<FinishThemeId>('wave');
  const [backdrop, setBackdrop] = useState<BackdropThemeId>('dawn');
  const [reticleStyle, setReticleStyle] =
    useState<ReticleStyleId>('optical_ring');
  const [interactionMode, setInteractionMode] =
    useState<InteractionMoodMode>('auto');
  const [activityMode, setActivityMode] = useState<OperatorActivityMode>('auto');
  const [liveActivity, setLiveActivity] =
    useState<OperatorActivity>('reading');
  const [hudVisible, setHudVisible] = useState(true);
  const [leftMonitorMode, setLeftMonitorMode] =
    useState<MonitorContentMode>('website');
  const [centerMonitorMode, setCenterMonitorMode] =
    useState<MonitorContentMode>('web_showcase');
  const [rightMonitorMode, setRightMonitorMode] =
    useState<MonitorContentMode>('code');
  const [isPaused, setIsPaused] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showBeams, setShowBeams] = useState(true);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [glbProgress, setGlbProgress] = useState(8);
  const [glbLoaded, setGlbLoaded] = useState(false);
  const [is3dInteractive, setIs3dInteractive] = useState(false);
  const [mobileExplorationState, setMobileExplorationState] =
    useState<MobileExplorationState>('LOCKED');
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isMobileExplorationContext(window.innerWidth)
      : false
  );
  const [discoverHintMounted, setDiscoverHintMounted] = useState(false);
  const [discoverHintVisible, setDiscoverHintVisible] = useState(false);
  const discoverHintDismissedRef = useRef(mobileDiscoverHintDismissedInSession);

  const modeRef = useRef<SceneModeId>(mode);
  const activePresetRef = useRef<CameraPresetId>(activePreset);
  const finishRef = useRef<FinishThemeId>(finish);
  const backdropRef = useRef<BackdropThemeId>(backdrop);
  const reticleStyleRef = useRef<ReticleStyleId>(reticleStyle);
  const interactionModeRef = useRef<InteractionMoodMode>(interactionMode);
  const activityModeRef = useRef<OperatorActivityMode>(activityMode);
  const liveActivityRef = useRef<OperatorActivity>(liveActivity);
  const monitorModesRef = useRef<{
    left: MonitorContentMode;
    center: MonitorContentMode;
    right: MonitorContentMode;
  }>({
    left: leftMonitorMode,
    center: centerMonitorMode,
    right: rightMonitorMode,
  });
  const monitorsDirtyRef = useRef<boolean>(true);
  const pausedRef = useRef<boolean>(isPaused);
  const voiceEnabledRef = useRef<boolean>(voiceEnabled);
  const speechResetSeqRef = useRef<number>(0);
  const showBeamsRef = useRef<boolean>(showBeams);
  const transitionActiveRef = useRef<boolean>(false);
  const followPresetRef = useRef<boolean>(true);
  const stageSizeRef = useRef<{ width: number; height: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? Math.max(window.innerHeight - 116, 260) : 720,
  });
  const controlsRef = useRef<OrbitControls | null>(null);
  const rendererDomRef = useRef<HTMLCanvasElement | null>(null);
  const is3dInteractiveRef = useRef<boolean>(is3dInteractive);
  const mobileExplorationStateRef = useRef<MobileExplorationState>('LOCKED');
  const mobileStateMachineRef = useRef<MobileExplorationStateMachine | null>(null);
  const touchDoubleTapRef = useRef(createTouchDoubleTapDetector());
  const lastTouchToggleMsRef = useRef<number>(0);

  useEffect(() => {
    is3dInteractiveRef.current = is3dInteractive;
  }, [is3dInteractive]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    activePresetRef.current = activePreset;
  }, [activePreset]);

  useEffect(() => {
    finishRef.current = finish;
  }, [finish]);

  useEffect(() => {
    backdropRef.current = backdrop;
  }, [backdrop]);

  useEffect(() => {
    reticleStyleRef.current = reticleStyle;
  }, [reticleStyle]);

  useEffect(() => {
    interactionModeRef.current = interactionMode;
    monitorsDirtyRef.current = true;
  }, [interactionMode]);

  useEffect(() => {
    activityModeRef.current = activityMode;
    monitorsDirtyRef.current = true;
  }, [activityMode]);

  useEffect(() => {
    monitorModesRef.current = {
      left: leftMonitorMode,
      center: centerMonitorMode,
      right: rightMonitorMode,
    };
    monitorsDirtyRef.current = true;
  }, [leftMonitorMode, centerMonitorMode, rightMonitorMode]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    showBeamsRef.current = showBeams;
  }, [showBeams]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setHudVisible((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIs3dInteractive(false);
        mobileStateMachineRef.current?.requestManualLock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const machine = createMobileExplorationStateMachine(
      { inactivityTimeoutMs: mobileInactivityTimeoutMs },
      {
        onStateChange(nextState) {
          mobileExplorationStateRef.current = nextState;
          setMobileExplorationState(nextState);
        },
        onActivateExploration() {
          transitionActiveRef.current = false;
        },
        onStartReturnToLocked() {
          const { width, height } = stageSizeRef.current;
          computeBehindUserCameraPose(
            width,
            height,
            0,
            _responsivePose,
            DEFAULT_WORKSTATION_DIMENSIONS
          );
          _camGoalPos.copy(_responsivePose.position);
          _camGoalTarget.copy(_responsivePose.target);
          activePresetRef.current = 'behind_user';
          setActivePreset('behind_user');
          followPresetRef.current = true;
          transitionActiveRef.current = true;
        },
      }
    );
    mobileStateMachineRef.current = machine;
    return () => {
      machine.destroy();
      mobileStateMachineRef.current = null;
      mobileExplorationStateRef.current = 'LOCKED';
    };
  }, []);

  useEffect(() => {
    mobileStateMachineRef.current?.setInactivityTimeoutMs(
      mobileInactivityTimeoutMs
    );
  }, [mobileInactivityTimeoutMs]);

  const mobileExploreActive =
    mobileExplorationState === 'EXPLORING' ||
    mobileExplorationState === 'IDLE_COUNTDOWN';
  const controlsInteractive = is3dInteractive || mobileExploreActive;

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = controlsInteractive;
    }
    if (rendererDomRef.current) {
      rendererDomRef.current.style.pointerEvents = controlsInteractive
        ? 'auto'
        : 'none';
      rendererDomRef.current.style.touchAction = controlsInteractive
        ? 'none'
        : 'pan-y';
    }
  }, [controlsInteractive]);

  useEffect(() => {
    if (!isMobileViewport || !glbLoaded || webglUnavailable) {
      setDiscoverHintVisible(false);
      return;
    }

    if (mobileExplorationState !== 'LOCKED') {
      discoverHintDismissedRef.current = true;
      mobileDiscoverHintDismissedInSession = true;
      setDiscoverHintVisible(false);
      const unmountTimer = window.setTimeout(() => {
        setDiscoverHintMounted(false);
      }, 520);
      return () => window.clearTimeout(unmountTimer);
    }

    if (discoverHintDismissedRef.current || mobileDiscoverHintDismissedInSession) {
      return;
    }

    setDiscoverHintMounted(true);
    let unmountTimer = 0;
    const enterRaf = requestAnimationFrame(() => {
      setDiscoverHintVisible(true);
    });
    const hideTimer = window.setTimeout(() => {
      discoverHintDismissedRef.current = true;
      mobileDiscoverHintDismissedInSession = true;
      setDiscoverHintVisible(false);
      unmountTimer = window.setTimeout(() => {
        setDiscoverHintMounted(false);
      }, 520);
    }, 5200);

    return () => {
      cancelAnimationFrame(enterRaf);
      window.clearTimeout(hideTimer);
      window.clearTimeout(unmountTimer);
    };
  }, [isMobileViewport, glbLoaded, webglUnavailable, mobileExplorationState]);

  const activateExploration = (allowToggleDesktop = false) => {
    if (webglUnavailable) return;
    if (isMobileExplorationContext(stageSizeRef.current.width)) {
      mobileStateMachineRef.current?.activateFromDoubleTap();
    } else if (allowToggleDesktop) {
      setIs3dInteractive((prev) => !prev);
    } else {
      setIs3dInteractive(true);
    }
  };

  const triggerPreset = (preset: CameraPresetId) => {
    if (preset === 'behind_user') {
      const { width, height } = stageSizeRef.current;
      computeBehindUserCameraPose(
        width,
        height,
        0,
        _responsivePose,
        DEFAULT_WORKSTATION_DIMENSIONS
      );
      _camGoalPos.copy(_responsivePose.position);
      _camGoalTarget.copy(_responsivePose.target);
    } else {
      const def = CAMERA_PRESETS[preset];
      _camGoalPos.copy(def.pos);
      _camGoalTarget.copy(def.target);
    }
    const mState = mobileExplorationStateRef.current;
    if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
      mobileStateMachineRef.current?.recordMeaningfulInteraction();
    }
    transitionActiveRef.current = true;
    followPresetRef.current = true;
    activePresetRef.current = preset;
    setActivePreset(preset);
  };

  useEffect(() => {
    if (!requestedView) return;
    if (requestedView.mode) {
      setMode(requestedView.mode);
    }
    triggerPreset(requestedView.preset);
  }, [requestedView]);

  const handleResetView = () => {
    setMode('calibration');
    setIsPaused(false);
    speechResetSeqRef.current += 1;
    setShowBeams(true);
    setFinish('wave');
    setBackdrop('dawn');
    setReticleStyle('optical_ring');
    setInteractionMode('auto');
    setActivityMode('auto');
    setLeftMonitorMode('website');
    setCenterMonitorMode('web_showcase');
    setRightMonitorMode('code');
    mobileStateMachineRef.current?.requestManualLock();
    triggerPreset('behind_user');
  };

  const handleRandomizeAllMonitors = () => {
    setLeftMonitorMode('random');
    setCenterMonitorMode('random');
    setRightMonitorMode('random');
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    let viewportW = Math.max(container.clientWidth, 240);
    let viewportH = Math.max(container.clientHeight, 220);
    let isMobileGpu = !isSoftwareGl && isMobileExplorationContext(viewportW);
    stageSizeRef.current = { width: viewportW, height: viewportH };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.25 : 1.5)
    );
    renderer.setSize(viewportW, viewportH);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = 0xedf1f5;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.036);

    computeBehindUserCameraPose(
      viewportW,
      viewportH,
      0,
      _responsivePose,
      DEFAULT_WORKSTATION_DIMENSIONS
    );
    const camera = new THREE.PerspectiveCamera(
      _responsivePose.fov,
      viewportW / viewportH,
      0.04,
      48
    );
    camera.position.copy(_responsivePose.position);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Warm/Cool Architectural Executive Office Lighting
    const hemiLight = new THREE.HemisphereLight(0xf6eee2, 0xb8ad9e, 0.88);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1de, 1.44);
    keyLight.position.set(2.8, 4.2, 3.2);
    if (!isSoftwareGl) {
      const shadowRes = isMobileGpu ? 768 : 1024;
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(shadowRes, shadowRes);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 12;
      const d = 1.95;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.015;
    }
    scene.add(keyLight);

    const pendantFillLight = new THREE.PointLight(0xffcf94, 1.15, 7.5, 1.6);
    pendantFillLight.position.set(0, 2.15, 0.05);
    scene.add(pendantFillLight);

    const rimLight = new THREE.DirectionalLight(0xa4c8eb, 0.68);
    rimLight.position.set(-2.8, 2.2, -2.4);
    scene.add(rimLight);

    // Gentle monitor-side studio fill light so the seated operator's face & eyes stay crisp
    const faceFillLight = new THREE.DirectionalLight(0xf8f3eb, 0.92);
    faceFillLight.position.set(1.1, 1.65, -2.6);
    scene.add(faceFillLight);

    // Procedural textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createSoftContactShadowTexture();
    const oakTex = createOakDeskTexture();
    oakTex.anisotropy = maxAniso;
    const wallPlaqueTex = createWallBrandPlaqueTexture();
    wallPlaqueTex.anisotropy = maxAniso;
    const mugTex = createWavelotMugTexture();
    mugTex.anisotropy = maxAniso;
    const notebookTex = createNotebookPageTexture();
    notebookTex.anisotropy = maxAniso;
    const waveloBadgeTex = createDeviceWaveloBadgeTexture();
    waveloBadgeTex.anisotropy = maxAniso;

    const leftMonitorDrawer = createDynamicMonitorDrawer('NODE L-01');
    leftMonitorDrawer.texture.anisotropy = maxAniso;
    const centerMonitorDrawer = createDynamicMonitorDrawer('NODE C-02');
    centerMonitorDrawer.texture.anisotropy = maxAniso;
    const rightMonitorDrawer = createDynamicMonitorDrawer('NODE R-03');
    rightMonitorDrawer.texture.anisotropy = maxAniso;

    const leftScreenTex = leftMonitorDrawer.texture;
    const centerScreenTex = centerMonitorDrawer.texture;
    const rightScreenTex = rightMonitorDrawer.texture;

    const unsubscribePhotos = onNaturePhotosReady(() => {
      monitorsDirtyRef.current = true;
    });

    // Shared PBR Materials
    const waveAccentMat = new THREE.MeshStandardMaterial({
      color: 0x1d5b8c,
      roughness: 0.36,
      metalness: 0.68,
    });

    const brushedAlumMat = new THREE.MeshStandardMaterial({
      color: 0xd5dde6,
      roughness: 0.28,
      metalness: 0.84,
    });

    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x181c22,
      roughness: 0.4,
      metalness: 0.68,
    });

    const matteObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x1b2028,
      roughness: 0.7,
      metalness: 0.16,
    });

    const steelRollerMat = new THREE.MeshStandardMaterial({
      color: 0xe6ecf2,
      roughness: 0.18,
      metalness: 0.94,
    });

    const deskOakMat = new THREE.MeshStandardMaterial({
      map: oakTex,
      color: 0xffffff,
      roughness: 0.46,
      metalness: 0.06,
    });

    const darkBrownWallMat = new THREE.MeshStandardMaterial({
      color: 0x3b2416,
      roughness: 0.84,
      metalness: 0.03,
    });

    const dawnCeramicMat = new THREE.MeshStandardMaterial({
      color: 0xf2eee8,
      roughness: 0.54,
      metalness: 0.06,
    });

    // Coated anti-reflective optical lens glass (avoids costly 2nd full-scene transmission pass)
    const opticalGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbfe0fa,
      roughness: 0.04,
      metalness: 0.14,
      transparent: true,
      opacity: 0.36,
      ior: 1.52,
      clearcoat: 1.0,
      depthWrite: false,
    });

    // =========================================================================
    // 1. CORPORATE TECH-COMPLEX STUDIO ARCHITECTURE & DESK (y = 0 tabletop)
    // =========================================================================
    const workspaceGroup = new THREE.Group();
    scene.add(workspaceGroup);

    const architecturalFloorMat = new THREE.MeshStandardMaterial({
      color: 0xd7cfc4,
      roughness: 0.28,
      metalness: 0.08,
    });
    const studioFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 12),
      architecturalFloorMat
    );
    studioFloor.rotation.x = -Math.PI / 2;
    studioFloor.position.set(0, -0.743, 0.2);
    studioFloor.receiveShadow = !isSoftwareGl;
    workspaceGroup.add(studioFloor);

    // Large Dark Charcoal Executive Area Rug anchored cleanly beneath desk & chair
    const carpetMat = new THREE.MeshStandardMaterial({
      color: 0x262a30,
      roughness: 0.95,
      metalness: 0.02,
    });
    const studioRug = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.006, 3.55),
      carpetMat
    );
    studioRug.position.set(0, -0.739, 0.26);
    studioRug.receiveShadow = !isSoftwareGl;
    workspaceGroup.add(studioRug);

    const floorShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    });
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 3.2),
      floorShadowMat
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -0.735, 0.18);
    workspaceGroup.add(floorShadow);

    // Rear Executive Monochrome Solid Dark Brown Feature Wall (z = -2.25)
    const plasterWallMat = new THREE.MeshStandardMaterial({
      color: 0xd8d0c4,
      roughness: 0.84,
      metalness: 0.02,
    });
    const rearWall = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 3.5, 0.12),
      darkBrownWallMat
    );
    rearWall.position.set(0, 0.98, -2.31);
    rearWall.receiveShadow = !isSoftwareGl;
    workspaceGroup.add(rearWall);

    // Warm architectural LED light strips framing the solid dark brown wall (instanced)
    const warmLedStripMat = new THREE.MeshStandardMaterial({
      color: 0xffe4bd,
      emissive: new THREE.Color(0xffc778),
      emissiveIntensity: 1.45,
      roughness: 0.25,
    });
    const vLedInstanced = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.024, 3.16, 0.02),
      warmLedStripMat,
      2
    );
    [-2.42, 2.42].forEach((lx, idx) => {
      _dummy.position.set(lx, 0.88, -2.238);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      vLedInstanced.setMatrixAt(idx, _dummy.matrix);
    });
    vLedInstanced.instanceMatrix.needsUpdate = true;
    vLedInstanced.computeBoundingSphere();
    workspaceGroup.add(vLedInstanced);

    // Architectural upper ceiling soffit & warm recessed downlights
    const soffitBeam = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.22, 0.62),
      darkAnodizedMat
    );
    soffitBeam.position.set(0, 2.58, -2.02);
    workspaceGroup.add(soffitBeam);

    const coveLightMat = new THREE.MeshStandardMaterial({
      color: 0xfff3de,
      emissive: new THREE.Color(0xffd292),
      emissiveIntensity: 0.95,
      roughness: 0.3,
    });
    const coveStrip = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.02, 0.045),
      coveLightMat
    );
    coveStrip.position.set(0, 2.46, -2.14);
    workspaceGroup.add(coveStrip);

    // Suspended Executive Linear Matte-Black & Warm-LED Pendant Fixture above desk
    const pendantGroup = new THREE.Group();
    pendantGroup.position.set(0, 2.36, -0.02);
    workspaceGroup.add(pendantGroup);
    const pendantBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.048, 0.14),
      darkAnodizedMat
    );
    const pendantGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 0.1),
      warmLedStripMat
    );
    pendantGlow.rotation.x = Math.PI / 2;
    pendantGlow.position.y = -0.025;
    [-0.78, 0.78].forEach((rx) => {
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.005, 0.005, 0.72, 8),
        darkAnodizedMat
      );
      rod.position.set(rx, 0.38, 0);
      pendantGroup.add(rod);
    });
    pendantGroup.add(pendantBar, pendantGlow);

    // Unified Single Wide Executive Backlit Brand Plaque with Header WaveloT Logo
    const plaqueGroup = new THREE.Group();
    plaqueGroup.position.set(0, 1.44, -2.21);
    workspaceGroup.add(plaqueGroup);

    const plaqueBackGlow = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.72, 0.014),
      warmLedStripMat
    );
    plaqueBackGlow.position.z = -0.015;
    plaqueGroup.add(plaqueBackGlow);

    const plaqueFrame = new THREE.Mesh(
      new THREE.BoxGeometry(2.44, 0.66, 0.03),
      darkAnodizedMat
    );
    plaqueGroup.add(plaqueFrame);

    const wallLogoMat = new THREE.MeshStandardMaterial({
      map: wallPlaqueTex,
      emissiveMap: wallPlaqueTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.24,
      roughness: 0.48,
      metalness: 0.04,
    });
    const plaqueFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.62),
      wallLogoMat
    );
    plaqueFace.position.z = 0.016;
    plaqueGroup.add(plaqueFace);

    // Left Executive Glass Office Doors & Walnut Surround (x = -3.35)
    const leftWallGroup = new THREE.Group();
    leftWallGroup.position.set(-3.35, 0, 0.15);
    workspaceGroup.add(leftWallGroup);

    const trackGeoH = new THREE.BoxGeometry(0.065, 0.06, 5.2);
    const floorTrack = new THREE.Mesh(trackGeoH, darkAnodizedMat);
    floorTrack.position.set(0, -0.715, 0);
    const topTrack = new THREE.Mesh(trackGeoH, darkAnodizedMat);
    topTrack.position.set(0, 2.34, 0);
    const walnutHeader = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.34, 5.2),
      deskOakMat
    );
    walnutHeader.position.set(0, 2.52, 0);
    leftWallGroup.add(floorTrack, topTrack, walnutHeader);

    const mullionGeo = new THREE.BoxGeometry(0.055, 3.06, 0.055);
    const mullionPositions = [-2.4, -0.95, 0.02, 0.98, 2.4];
    const mullions = new THREE.InstancedMesh(
      mullionGeo,
      darkAnodizedMat,
      mullionPositions.length
    );
    mullionPositions.forEach((mz, idx) => {
      _dummy.position.set(0, 0.81, mz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      mullions.setMatrixAt(idx, _dummy.matrix);
    });
    mullions.instanceMatrix.needsUpdate = true;
    mullions.computeBoundingSphere();
    leftWallGroup.add(mullions);
    // Matte-black vertical executive glass door handles
    [-0.12, 0.16].forEach((hz) => {
      const handle = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 0.44, 0.026),
        darkAnodizedMat
      );
      handle.position.set(0.02, 0.38, hz);
      leftWallGroup.add(handle);
    });

    const partitionGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6d9c6,
      roughness: 0.08,
      metalness: 0.06,
      transparent: true,
      opacity: 0.24,
      ior: 1.5,
      clearcoat: 0.9,
      depthWrite: false,
    });
    const glassPartitionPane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 3.02),
      partitionGlassMat
    );
    glassPartitionPane.rotation.y = Math.PI / 2;
    glassPartitionPane.position.set(0, 0.81, 0);
    leftWallGroup.add(glassPartitionPane);

    // Warm lit executive corridor beyond glass doors
    const corridorWall = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 3.4),
      plasterWallMat
    );
    corridorWall.rotation.y = Math.PI / 2;
    corridorWall.position.set(-1.15, 0.96, 0);
    leftWallGroup.add(corridorWall);

    // Rich Brown Walnut Low 3-Drawer Credenza on left side (-2.42, -0.74, -1.55)
    const credenza = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.64, 0.92),
      deskOakMat
    );
    credenza.position.set(-2.38, -0.42, -1.55);
    credenza.castShadow = !isSoftwareGl;
    credenza.receiveShadow = !isSoftwareGl;
    workspaceGroup.add(credenza);

    [-0.22, -0.42, -0.61].forEach((dy) => {
      const drawerPull = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 0.014, 0.24),
        darkAnodizedMat
      );
      drawerPull.position.set(-2.065, dy, -1.55);
      workspaceGroup.add(drawerPull);
    });

    const credenzaTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.022, 0.94),
      deskOakMat
    );
    credenzaTop.position.set(-2.38, -0.09, -1.55);
    workspaceGroup.add(credenzaTop);

    // Right Executive Wall + Venetian Blind Window + Warm-Lit Shelving Unit (x = +3.12)
    const shelfUnitGroup = new THREE.Group();
    shelfUnitGroup.position.set(3.05, 0, -1.12);
    workspaceGroup.add(shelfUnitGroup);

    const rightBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 3.5, 5.8),
      plasterWallMat
    );
    rightBackWall.position.set(0.32, 0.98, 1.15);
    rightBackWall.receiveShadow = !isSoftwareGl;
    shelfUnitGroup.add(rightBackWall);

    // Executive window frame with dark Venetian blinds on right wall (z = 1.65 in shelfUnitGroup)
    const windowFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.64, 1.48),
      darkAnodizedMat
    );
    windowFrame.position.set(0.27, 1.08, 1.82);
    shelfUnitGroup.add(windowFrame);

    const windowSkyMat = new THREE.MeshBasicMaterial({ color: 0xdfeaf4 });
    const windowGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 1.52),
      windowSkyMat
    );
    windowGlass.rotation.y = -Math.PI / 2;
    windowGlass.position.set(0.238, 1.08, 1.82);
    shelfUnitGroup.add(windowGlass);

    const blindSlatInstanced = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.024, 0.012, 1.36),
      darkAnodizedMat,
      14
    );
    for (let b = 0; b < 14; b++) {
      _dummy.position.set(0.228, 1.78 - b * 0.062, 1.82);
      _dummy.rotation.set(0, 0, 0.25);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      blindSlatInstanced.setMatrixAt(b, _dummy.matrix);
    }
    blindSlatInstanced.instanceMatrix.needsUpdate = true;
    blindSlatInstanced.computeBoundingSphere();
    shelfUnitGroup.add(blindSlatInstanced);

    // Shelving dark-steel uprights & 4 brown walnut planks with warm under-shelf LED glow (instanced)
    const shelfUprights = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.032, 2.44, 0.032),
      darkAnodizedMat,
      6
    );
    let uIdx = 0;
    [-0.78, 0, 0.78].forEach((sz) => {
      [-0.2, 0.18].forEach((ux) => {
        _dummy.position.set(ux, 0.48, sz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        shelfUprights.setMatrixAt(uIdx++, _dummy.matrix);
      });
    });
    shelfUprights.instanceMatrix.needsUpdate = true;
    shelfUprights.computeBoundingSphere();
    shelfUnitGroup.add(shelfUprights);

    const shelfHeights = [-0.24, 0.34, 0.92, 1.5];
    const shelfPlanks = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.42, 0.03, 1.68),
      deskOakMat,
      shelfHeights.length
    );
    shelfPlanks.castShadow = !isSoftwareGl;
    shelfPlanks.receiveShadow = !isSoftwareGl;

    const shelfLedBars = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.02, 0.008, 1.56),
      warmLedStripMat,
      shelfHeights.length
    );
    shelfHeights.forEach((sy, idx) => {
      _dummy.position.set(0, sy, 0);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      shelfPlanks.setMatrixAt(idx, _dummy.matrix);

      _dummy.position.set(0.14, sy - 0.018, 0);
      _dummy.updateMatrix();
      shelfLedBars.setMatrixAt(idx, _dummy.matrix);
    });
    shelfPlanks.instanceMatrix.needsUpdate = true;
    shelfPlanks.computeBoundingSphere();
    shelfLedBars.instanceMatrix.needsUpdate = true;
    shelfLedBars.computeBoundingSphere();
    shelfUnitGroup.add(shelfPlanks, shelfLedBars);

    // Instanced technical library books across shelves
    const bookGeo = new THREE.BoxGeometry(0.18, 0.24, 0.036);
    const bookMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
    });
    const shelfBooks = new THREE.InstancedMesh(bookGeo, bookMat, 28);
    const bookPalette = [
      new THREE.Color(0x1d5b8c),
      new THREE.Color(0x2d3a49),
      new THREE.Color(0xcfd8e3),
      new THREE.Color(0x475569),
      new THREE.Color(0xd97706),
    ];
    let bIdx = 0;
    [0.34, 0.92].forEach((sy, rowIdx) => {
      for (let b = 0; b < 14; b++) {
        const zPos = -0.68 + b * 0.046 + rowIdx * 0.14;
        const hScale = 0.85 + ((b * 7) % 5) * 0.08;
        _dummy.position.set(-0.02, sy + 0.015 + 0.12 * hScale, zPos);
        _dummy.rotation.set(0, 0, b === 13 ? 0.14 : 0);
        _dummy.scale.set(1, hScale, 1);
        _dummy.updateMatrix();
        shelfBooks.setMatrixAt(bIdx, _dummy.matrix);
        shelfBooks.setColorAt(
          bIdx,
          bookPalette[(b + rowIdx * 2) % bookPalette.length]
        );
        bIdx++;
      }
    });
    shelfBooks.instanceMatrix.needsUpdate = true;
    if (shelfBooks.instanceColor) shelfBooks.instanceColor.needsUpdate = true;
    shelfBooks.computeBoundingSphere();
    shelfUnitGroup.add(shelfBooks);

    // Archive storage boxes & optic sample cylinders on bottom/top shelves (shared geometry)
    const archiveBoxGeo = new THREE.BoxGeometry(0.28, 0.21, 0.38);
    [-0.24, 1.5].forEach((sy, rIdx) => {
      [-0.68, 0.45].forEach((bz, cIdx) => {
        const box = new THREE.Mesh(
          archiveBoxGeo,
          cIdx === 0 && rIdx === 1 ? waveAccentMat : matteObsidianMat
        );
        box.position.set(-0.01, sy + 0.12, bz);
        shelfUnitGroup.add(box);
      });
    });

    // Biophilic Corporate Indoor Planters (Grounded flush at floor y = -0.74)
    const ceramicPotMat = new THREE.MeshStandardMaterial({
      color: 0xeef2f6,
      roughness: 0.48,
      metalness: 0.04,
    });
    const soilMat = new THREE.MeshStandardMaterial({
      color: 0x261d17,
      roughness: 0.96,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.54,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const potProfile = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.14, 0),
      new THREE.Vector2(0.19, 0.36),
      new THREE.Vector2(0.18, 0.4),
      new THREE.Vector2(0.16, 0.4),
      new THREE.Vector2(0.15, 0.34),
      new THREE.Vector2(0, 0.34),
    ];
    const potGeo = new THREE.LatheGeometry(potProfile, 24);
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.09, 0.14, 0.055, 0.34);
    leafShape.quadraticCurveTo(0, 0.42, -0.055, 0.34);
    leafShape.quadraticCurveTo(-0.09, 0.14, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape);

    const buildFloorPlant = (px: number, pz: number, seedOffset: number) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(px, -0.74, pz);
      workspaceGroup.add(pGroup);

      const pot = new THREE.Mesh(potGeo, ceramicPotMat);
      pot.castShadow = !isSoftwareGl;
      pot.receiveShadow = !isSoftwareGl;
      pGroup.add(pot);

      const soil = new THREE.Mesh(new THREE.CircleGeometry(0.155, 20), soilMat);
      soil.rotation.x = -Math.PI / 2;
      soil.position.y = 0.345;
      pGroup.add(soil);

      const leafCount = 16;
      const leaves = new THREE.InstancedMesh(leafGeo, leafMat, leafCount);
      const leafTones = [
        new THREE.Color(0x2d6a4f),
        new THREE.Color(0x40916c),
        new THREE.Color(0x1b4332),
      ];
      for (let i = 0; i < leafCount; i++) {
        const theta = (i / leafCount) * Math.PI * 2 + seedOffset;
        const tilt = 0.38 + (i % 3) * 0.22;
        const sc = 0.85 + (i % 4) * 0.12;
        _dummy.position.set(
          Math.cos(theta) * 0.04,
          0.35 + (i % 3) * 0.09,
          Math.sin(theta) * 0.04
        );
        _dummy.rotation.set(tilt, -theta + Math.PI / 2, (i % 2 === 0 ? 1 : -1) * 0.08);
        _dummy.scale.set(sc, sc, sc);
        _dummy.updateMatrix();
        leaves.setMatrixAt(i, _dummy.matrix);
        leaves.setColorAt(i, leafTones[(i + seedOffset) % leafTones.length]);
      }
      leaves.instanceMatrix.needsUpdate = true;
      if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      leaves.computeBoundingSphere();
      pGroup.add(leaves);
    };

    // Tall Executive Indoor Plants & Rich Walnut Desk (y = 0 tabletop)
    buildFloorPlant(-2.62, -1.35, 1);
    buildFloorPlant(2.58, 1.12, 3);

    // High Open Architectural Ceiling Baffles behind camera zone (instanced)
    const baffleGeo = new THREE.BoxGeometry(6.8, 0.14, 0.035);
    const baffleInstanced = new THREE.InstancedMesh(baffleGeo, deskOakMat, 3);
    [-1.85, -1.45, -1.05].forEach((bz, idx) => {
      _dummy.position.set(0, 2.62, bz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      baffleInstanced.setMatrixAt(idx, _dummy.matrix);
    });
    baffleInstanced.instanceMatrix.needsUpdate = true;
    baffleInstanced.computeBoundingSphere();
    workspaceGroup.add(baffleInstanced);

    // Rich Brown Walnut Executive Desk Tabletop (y = 0 is top surface)
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(3.08, 0.05, 1.22),
      deskOakMat
    );
    deskTop.position.set(0, -0.025, 0.06);
    deskTop.receiveShadow = !isSoftwareGl;
    deskTop.castShadow = !isSoftwareGl;
    workspaceGroup.add(deskTop);

    // Matte-Black Architectural Steel Frame Loop Legs on left & walnut modesty apron
    const legGeo = new THREE.BoxGeometry(0.055, 0.69, 0.055);
    (
      [
        [-1.38, -0.44],
        [-1.38, 0.56],
      ] as [number, number][]
    ).forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, darkAnodizedMat);
      leg.position.set(lx, -0.395, lz);
      leg.castShadow = !isSoftwareGl;
      workspaceGroup.add(leg);
    });
    const leftLoopRunner = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.04, 1.06),
      darkAnodizedMat
    );
    leftLoopRunner.position.set(-1.38, -0.72, 0.06);
    workspaceGroup.add(leftLoopRunner);

    const modestyPanel = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 0.42, 0.03),
      deskOakMat
    );
    modestyPanel.position.set(-0.18, -0.26, -0.42);
    modestyPanel.castShadow = !isSoftwareGl;
    workspaceGroup.add(modestyPanel);

    // Matching Brown Walnut Executive Drawer Pedestal on right side of desk
    const pedestalGroup = new THREE.Group();
    pedestalGroup.position.set(1.18, -0.395, 0.08);
    workspaceGroup.add(pedestalGroup);
    const pedestalBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.69, 1.06),
      deskOakMat
    );
    pedestalBody.castShadow = !isSoftwareGl;
    pedestalBody.receiveShadow = !isSoftwareGl;
    pedestalGroup.add(pedestalBody);
    [-0.18, 0.06].forEach((py) => {
      const seam = new THREE.Mesh(
        new THREE.BoxGeometry(0.49, 0.008, 1.07),
        darkAnodizedMat
      );
      seam.position.y = py;
      pedestalGroup.add(seam);
    });

    // Sleek Executive Desk Accessories: Matte-Black Monitor Speaker (left) & Studio Headphones on Stand (right)
    const deskSpeaker = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.21, 0.13),
      darkAnodizedMat
    );
    deskSpeaker.position.set(-0.88, 0.105, 0.04);
    deskSpeaker.rotation.y = 0.34;
    deskSpeaker.castShadow = !isSoftwareGl;
    workspaceGroup.add(deskSpeaker);

    const hpStandGroup = new THREE.Group();
    hpStandGroup.position.set(0.92, 0, 0.16);
    hpStandGroup.rotation.y = -0.35;
    workspaceGroup.add(hpStandGroup);
    const hpBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.072, 0.012, 24),
      darkAnodizedMat
    );
    hpBase.position.y = 0.006;
    const hpStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.012, 0.24, 14),
      darkAnodizedMat
    );
    hpStem.position.y = 0.125;
    const hpBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.072, 0.012, 12, 24, Math.PI),
      matteObsidianMat
    );
    hpBand.position.y = 0.2;
    [-0.072, 0.072].forEach((hx) => {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.036, 0.028, 20),
        darkAnodizedMat
      );
      cup.rotation.z = Math.PI / 2;
      cup.position.set(hx, 0.155, 0);
      hpStandGroup.add(cup);
    });
    hpStandGroup.add(hpBase, hpStem, hpBand);

    // Warm Ceramic Executive Planter on left rear desk corner (-1.18, 0, -0.02)
    const deskPlanter = new THREE.Group();
    deskPlanter.position.set(-1.18, 0, -0.02);
    workspaceGroup.add(deskPlanter);
    const smallPot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.048, 0.092, 20),
      ceramicPotMat
    );
    smallPot.position.y = 0.046;
    smallPot.castShadow = !isSoftwareGl;
    const smallSoil = new THREE.Mesh(new THREE.CircleGeometry(0.056, 16), soilMat);
    smallSoil.rotation.x = -Math.PI / 2;
    smallSoil.position.y = 0.093;
    const succulentMat = new THREE.MeshStandardMaterial({
      color: 0x3b7a57,
      roughness: 0.58,
    });
    const frondInstanced = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.02, 0.088, 8),
      succulentMat,
      8
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      _dummy.position.set(Math.cos(a) * 0.026, 0.118, Math.sin(a) * 0.026);
      _dummy.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      frondInstanced.setMatrixAt(i, _dummy.matrix);
    }
    frondInstanced.instanceMatrix.needsUpdate = true;
    frondInstanced.computeBoundingSphere();
    deskPlanter.add(frondInstanced, smallPot, smallSoil);

    // =========================================================================
    // 1B. REALISTIC DESK MAT, MECHANICAL KEYBOARD, SCULPTED MOUSE, WAVELOT MUG,
    //     HARDCOVER RESEARCH NOTEBOOK & MACHINED PEN
    // =========================================================================
    // Charcoal wool-felt desk mat under keyboard & mouse
    const feltMat = new THREE.MeshStandardMaterial({
      color: 0x202934,
      roughness: 0.92,
      metalness: 0.02,
    });
    const deskPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.92, 0.003, 0.34),
      feltMat
    );
    deskPad.position.set(0.06, 0.0015, 0.43);
    deskPad.receiveShadow = !isSoftwareGl;
    workspaceGroup.add(deskPad);

    // 4K Mechanical Low-Profile Keyboard at (-0.09, 0.003, 0.43)
    const keyboardGroup = new THREE.Group();
    keyboardGroup.position.set(-0.09, 0.003, 0.43);
    workspaceGroup.add(keyboardGroup);

    // Angled anodized aluminum wedge chassis
    const kbSideProfile = new THREE.Shape();
    kbSideProfile.moveTo(-0.072, 0);
    kbSideProfile.lineTo(0.072, 0);
    kbSideProfile.lineTo(0.072, 0.011);
    kbSideProfile.lineTo(-0.064, 0.02);
    kbSideProfile.lineTo(-0.072, 0.017);
    kbSideProfile.closePath();

    const kbChassisGeo = new THREE.ExtrudeGeometry(kbSideProfile, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    kbChassisGeo.rotateY(Math.PI / 2);
    kbChassisGeo.center();
    const kbChassis = new THREE.Mesh(kbChassisGeo, darkAnodizedMat);
    kbChassis.position.set(0, 0.01, 0);
    kbChassis.castShadow = !isSoftwareGl;
    kbChassis.receiveShadow = !isSoftwareGl;
    keyboardGroup.add(kbChassis);

    // Brushed aluminum keyboard switch plate
    const kbPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.365, 0.003, 0.128),
      brushedAlumMat
    );
    kbPlate.position.set(0, 0.016, 0);
    kbPlate.rotation.x = 0.06;
    keyboardGroup.add(kbPlate);

    // 60 Sculpted matte keycaps + Wave Blue Escape & Enter keys
    const keycapGeo = new THREE.BoxGeometry(0.0195, 0.007, 0.0195);
    const keycaps = new THREE.InstancedMesh(keycapGeo, dawnCeramicMat, 58);
    const keycapBaseMatrices: THREE.Matrix4[] = [];
    let keyIdx = 0;
    for (let row = 0; row < 5; row++) {
      const zOff = -0.046 + row * 0.023;
      const yOff = 0.022 - row * 0.0014;
      const cols = row === 4 ? 10 : 13;
      for (let col = 0; col < cols; col++) {
        // Leave center spacebar gap on bottom row & esc/enter slots
        if (row === 0 && col === 0) continue;
        if (row === 2 && col === 12) continue;
        if (row === 4 && col >= 3 && col <= 6) continue;
        if (keyIdx >= 58) break;
        const xOff = -0.162 + col * 0.0265 + (row === 1 ? 0.005 : 0);
        _dummy.position.set(xOff, yOff, zOff);
        _dummy.rotation.set(0.06, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        keycapBaseMatrices.push(_dummy.matrix.clone());
        keycaps.setMatrixAt(keyIdx++, _dummy.matrix);
      }
    }
    keycaps.count = keyIdx;
    keycaps.instanceMatrix.needsUpdate = true;
    keycaps.computeBoundingSphere();
    keyboardGroup.add(keycaps);

    // Wave Blue Escape key, Enter key, and Spacebar
    const escKey = new THREE.Mesh(keycapGeo, waveAccentMat);
    escKey.position.set(-0.162, 0.022, -0.046);
    escKey.rotation.x = 0.06;
    keyboardGroup.add(escKey);

    const enterKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.007, 0.0195),
      waveAccentMat
    );
    enterKey.position.set(0.148, 0.0192, 0.0);
    enterKey.rotation.x = 0.06;
    keyboardGroup.add(enterKey);

    const spacebar = new THREE.Mesh(
      new THREE.BoxGeometry(0.118, 0.007, 0.02),
      dawnCeramicMat
    );
    spacebar.position.set(-0.014, 0.0165, 0.046);
    spacebar.rotation.x = 0.06;
    keyboardGroup.add(spacebar);

    // Precompute world coordinates for every physical keycap (0..55, 58=spacebar, 59=enter)
    keyboardGroup.updateMatrixWorld(true);
    const keyWorldPositions: THREE.Vector3[] = [];
    const _kPos = new THREE.Vector3();
    for (let i = 0; i < keycapBaseMatrices.length; i++) {
      _kPos.setFromMatrixPosition(keycapBaseMatrices[i]);
      keyboardGroup.localToWorld(_kPos);
      keyWorldPositions[i] = _kPos.clone();
    }
    keyWorldPositions[57] = escKey.getWorldPosition(new THREE.Vector3());
    keyWorldPositions[58] = spacebar.getWorldPosition(new THREE.Vector3());
    keyWorldPositions[59] = enterKey.getWorldPosition(new THREE.Vector3());

    // Braided USB-C keyboard cable routing cleanly toward rear
    const kbCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.012, -0.072),
      new THREE.Vector3(0, 0.006, -0.18),
      new THREE.Vector3(-0.05, 0.004, -0.34),
      new THREE.Vector3(-0.08, 0.003, -0.56),
    ]);
    const kbCable = new THREE.Mesh(
      new THREE.TubeGeometry(kbCableCurve, 20, 0.0026, 8, false),
      matteObsidianMat
    );
    keyboardGroup.add(kbCable);

    // 4K Sculpted Ergonomic Optical Mouse at (0.28, 0.003, 0.43)
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(
      PHYSICAL_MOUSE_WORKSPACE.baseX,
      PHYSICAL_MOUSE_WORKSPACE.baseY,
      PHYSICAL_MOUSE_WORKSPACE.baseZ
    );
    workspaceGroup.add(mouseGroup);

    const mouseBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.031, 0.034, 0.01, 28),
      matteObsidianMat
    );
    mouseBase.scale.set(0.92, 1, 1.62);
    mouseBase.position.set(0, 0.005, 0);
    mouseBase.castShadow = !isSoftwareGl;
    mouseGroup.add(mouseBase);

    const mouseShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.033, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
      darkAnodizedMat
    );
    mouseShell.scale.set(0.9, 0.78, 1.62);
    mouseShell.position.set(0, 0.009, 0.002);
    mouseShell.castShadow = !isSoftwareGl;
    mouseGroup.add(mouseShell);

    const mouseLmbBaseY = 0.0292;
    const mouseLmbCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.0032, 0.034),
      matteObsidianMat
    );
    mouseLmbCap.position.set(-0.0115, mouseLmbBaseY, -0.022);
    mouseLmbCap.rotation.set(0.24, 0.04, 0.14);
    mouseGroup.add(mouseLmbCap);

    const mouseRmbCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.0032, 0.034),
      matteObsidianMat
    );
    mouseRmbCap.position.set(0.0115, mouseLmbBaseY, -0.022);
    mouseRmbCap.rotation.set(0.24, -0.04, -0.14);
    mouseGroup.add(mouseRmbCap);

    const mouseWheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0065, 0.0065, 0.005, 18),
      steelRollerMat
    );
    mouseWheel.rotation.z = Math.PI / 2;
    mouseWheel.position.set(0, 0.029, -0.025);
    mouseGroup.add(mouseWheel);

    const mouseDpiStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.0035, 0.002, 0.014),
      waveAccentMat
    );
    mouseDpiStrip.position.set(0, 0.0335, -0.006);
    mouseGroup.add(mouseDpiStrip);

    // WaveloT / WaVELO Branded Glossy Ceramic Mug at (-0.56, 0, 0.41)
    const mugGroup = new THREE.Group();
    mugGroup.position.set(-0.56, 0, 0.41);
    mugGroup.rotation.y = 0.42;
    workspaceGroup.add(mugGroup);

    const mugProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.038, 0.0),
      new THREE.Vector2(0.041, 0.006),
      new THREE.Vector2(0.043, 0.095),
      new THREE.Vector2(0.0425, 0.101),
      new THREE.Vector2(0.038, 0.101),
      new THREE.Vector2(0.037, 0.012),
      new THREE.Vector2(0.0, 0.012),
    ];
    const mugBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f7fa,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    const mugVessel = new THREE.Mesh(
      new THREE.LatheGeometry(mugProfile, 48),
      mugBodyMat
    );
    mugVessel.castShadow = !isSoftwareGl;
    mugVessel.receiveShadow = !isSoftwareGl;
    mugGroup.add(mugVessel);

    // Cylindrical WaveloT branded artwork sleeve wrapped flush around outer mug wall
    const mugWrapMat = new THREE.MeshPhysicalMaterial({
      map: mugTex,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    });
    const mugSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0432, 0.0414, 0.088, 48, 1, true),
      mugWrapMat
    );
    mugSleeve.position.set(0, 0.052, 0);
    mugGroup.add(mugSleeve);

    // Sculpted C-handle
    const mugHandleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.041, 0.078, 0),
      new THREE.Vector3(-0.068, 0.075, 0),
      new THREE.Vector3(-0.071, 0.049, 0),
      new THREE.Vector3(-0.064, 0.024, 0),
      new THREE.Vector3(-0.04, 0.022, 0),
    ]);
    const mugHandle = new THREE.Mesh(
      new THREE.TubeGeometry(mugHandleCurve, 24, 0.0055, 14, false),
      mugBodyMat
    );
    mugHandle.castShadow = !isSoftwareGl;
    mugGroup.add(mugHandle);

    // Rich dark espresso/coffee surface inside mug
    const coffeeMat = new THREE.MeshPhysicalMaterial({
      color: 0x24150d,
      roughness: 0.06,
      metalness: 0.0,
      clearcoat: 1.0,
    });
    const coffeeTop = new THREE.Mesh(
      new THREE.CircleGeometry(0.0368, 36),
      coffeeMat
    );
    coffeeTop.rotation.x = -Math.PI / 2;
    coffeeTop.position.set(0, 0.082, 0);
    mugGroup.add(coffeeTop);

    // Hardcover Research Notebook & Machined Pen at (0.56, 0, 0.44)
    const notebookGroup = new THREE.Group();
    notebookGroup.position.set(0.56, 0, 0.44);
    notebookGroup.rotation.y = -0.22;
    workspaceGroup.add(notebookGroup);

    const nbCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.005, 0.27),
      waveAccentMat
    );
    nbCover.position.set(0, 0.0025, 0);
    nbCover.castShadow = !isSoftwareGl;
    nbCover.receiveShadow = !isSoftwareGl;
    notebookGroup.add(nbCover);

    const nbSpine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.27, 16),
      darkAnodizedMat
    );
    nbSpine.rotation.x = Math.PI / 2;
    nbSpine.position.set(-0.098, 0.01, 0);
    notebookGroup.add(nbSpine);

    const nbPagesMat = new THREE.MeshStandardMaterial({
      color: 0xf4f0e6,
      roughness: 0.85,
      metalness: 0.0,
    });
    const nbPages = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.014, 0.258),
      nbPagesMat
    );
    nbPages.position.set(0.002, 0.012, 0);
    nbPages.castShadow = !isSoftwareGl;
    nbPages.receiveShadow = !isSoftwareGl;
    notebookGroup.add(nbPages);

    const nbTopPageMat = new THREE.MeshStandardMaterial({
      map: notebookTex,
      roughness: 0.82,
      metalness: 0.0,
    });
    const nbTopPage = new THREE.Mesh(
      new THREE.PlaneGeometry(0.188, 0.256),
      nbTopPageMat
    );
    nbTopPage.rotation.x = -Math.PI / 2;
    nbTopPage.position.set(0.002, 0.0193, 0);
    nbTopPage.receiveShadow = !isSoftwareGl;
    notebookGroup.add(nbTopPage);

    // Woven Wave Blue bookmark ribbon
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.001, 0.045),
      waveAccentMat
    );
    ribbon.position.set(0.036, 0.001, 0.145);
    ribbon.rotation.y = 0.16;
    notebookGroup.add(ribbon);

    // Precision machined pen resting diagonally across notebook
    const penGroup = new THREE.Group();
    penGroup.position.set(0.045, 0.025, -0.02);
    penGroup.rotation.set(0, 0.44, Math.PI / 2);
    notebookGroup.add(penGroup);

    const penProfile = [
      new THREE.Vector2(0.0, -0.072),
      new THREE.Vector2(0.0012, -0.07),
      new THREE.Vector2(0.0048, -0.052),
      new THREE.Vector2(0.0052, 0.056),
      new THREE.Vector2(0.0042, 0.068),
      new THREE.Vector2(0.0, 0.068),
    ];
    const penBarrel = new THREE.Mesh(
      new THREE.LatheGeometry(penProfile, 20),
      waveAccentMat
    );
    penBarrel.castShadow = !isSoftwareGl;
    penGroup.add(penBarrel);

    const penTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.0046, 0.018, 16),
      steelRollerMat
    );
    penTip.position.set(0, -0.062, 0);
    penTip.rotation.x = Math.PI;
    penGroup.add(penTip);

    const penClip = new THREE.Mesh(
      new THREE.BoxGeometry(0.002, 0.04, 0.0025),
      steelRollerMat
    );
    penClip.position.set(0.006, 0.036, 0);
    penGroup.add(penClip);

    // =========================================================================
    // 2. TRIPLE CURVED-MONITOR ARRAY (Side-by-side 1450R ergonomic wrap)
    // =========================================================================
    const CURVE_R = TRIPLE_MONITOR_LAYOUT.curveRadius;
    const ARC_CENTER_Z = TRIPLE_MONITOR_LAYOUT.arcCenterZ;
    const MONITOR_W = TRIPLE_MONITOR_LAYOUT.screenWidth;
    const MONITOR_H = TRIPLE_MONITOR_LAYOUT.screenHeight;
    const MONITOR_CENTER_Y = TRIPLE_MONITOR_LAYOUT.screenCenterY;
    const BEZEL_SIDE = TRIPLE_MONITOR_LAYOUT.bezelSide;
    const BEZEL_TOP = TRIPLE_MONITOR_LAYOUT.bezelTop;
    const BEZEL_BOT = TRIPLE_MONITOR_LAYOUT.bezelBot;
    const CHASSIS_H = MONITOR_H + BEZEL_TOP + BEZEL_BOT;
    const CHASSIS_CENTER_Y = MONITOR_CENTER_Y + (BEZEL_TOP - BEZEL_BOT) * 0.5;
    const MONITOR_TOP_Y = MONITOR_CENTER_Y + MONITOR_H * 0.5 + BEZEL_TOP;

    const SCREEN_ARC_ANGLE = TRIPLE_MONITOR_LAYOUT.screenArcAngle;
    const CHASSIS_ARC_ANGLE = TRIPLE_MONITOR_LAYOUT.chassisArcAngle;
    const MONITOR_SEAM_GAP = TRIPLE_MONITOR_LAYOUT.seamGap;
    const MONITOR_STEP_ANGLE = TRIPLE_MONITOR_LAYOUT.monitorStepAngle;

    const monitorsGroup = new THREE.Group();
    monitorsGroup.position.set(0, 0, ARC_CENTER_Z);
    workspaceGroup.add(monitorsGroup);

    const createCurvedScreenGeometry = (
      radius: number,
      arcAngle: number,
      height: number,
      segX = 36
    ) => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array((segX + 1) * 2 * 3);
      const normals = new Float32Array((segX + 1) * 2 * 3);
      const uvs = new Float32Array((segX + 1) * 2 * 2);
      const indices: number[] = [];

      for (let i = 0; i <= segX; i++) {
        const u = i / segX;
        const phi = (u - 0.5) * arcAngle;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const x = radius * sinP;
        const z = -radius * cosP;
        const nx = -sinP;
        const nz = cosP;

        const botIdx = i * 2;
        const topIdx = i * 2 + 1;

        positions[botIdx * 3] = x;
        positions[botIdx * 3 + 1] = -height * 0.5;
        positions[botIdx * 3 + 2] = z;

        positions[topIdx * 3] = x;
        positions[topIdx * 3 + 1] = height * 0.5;
        positions[topIdx * 3 + 2] = z;

        normals[botIdx * 3] = nx;
        normals[botIdx * 3 + 1] = 0;
        normals[botIdx * 3 + 2] = nz;

        normals[topIdx * 3] = nx;
        normals[topIdx * 3 + 1] = 0;
        normals[topIdx * 3 + 2] = nz;

        uvs[botIdx * 2] = u;
        uvs[botIdx * 2 + 1] = 0;
        uvs[topIdx * 2] = u;
        uvs[topIdx * 2 + 1] = 1;

        if (i < segX) {
          const b0 = botIdx;
          const t0 = topIdx;
          const b1 = (i + 1) * 2;
          const t1 = (i + 1) * 2 + 1;
          indices.push(b0, b1, t1, b0, t1, t0);
        }
      }

      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      return geo;
    };

    const createCurvedArcShellGeometry = (
      innerR: number,
      outerR: number,
      arcAngle: number,
      height: number,
      bevel = 0.0018,
      segX = 32
    ) => {
      const shape = new THREE.Shape();
      const halfA = arcAngle * 0.5;

      for (let i = 0; i <= segX; i++) {
        const phi = -halfA + (i / segX) * arcAngle;
        const x = innerR * Math.sin(phi);
        const y = innerR * Math.cos(phi);
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      for (let i = segX; i >= 0; i--) {
        const phi = -halfA + (i / segX) * arcAngle;
        const x = outerR * Math.sin(phi);
        const y = outerR * Math.cos(phi);
        shape.lineTo(x, y);
      }
      shape.closePath();

      const extrudeDepth = Math.max(height - bevel * 2, 0.002);
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: extrudeDepth,
        bevelEnabled: bevel > 0,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
        curveSegments: segX,
      });
      // Map (x_2d, y_2d, z_extrude) -> (x, z_extrude - depth/2, -y_2d)
      geo.translate(0, 0, -extrudeDepth * 0.5);
      geo.rotateX(-Math.PI / 2);
      return geo;
    };

    const sharedScreenGeo = createCurvedScreenGeometry(
      CURVE_R,
      SCREEN_ARC_ANGLE,
      MONITOR_H,
      36
    );
    const sharedChassisGeo = createCurvedArcShellGeometry(
      CURVE_R + 0.007,
      CURVE_R + 0.026,
      CHASSIS_ARC_ANGLE,
      CHASSIS_H,
      0.002,
      32
    );
    const sharedTopBezelGeo = createCurvedArcShellGeometry(
      CURVE_R - 0.002,
      CURVE_R + 0.0025,
      CHASSIS_ARC_ANGLE,
      BEZEL_TOP,
      0.001,
      32
    );
    const sharedBotBezelGeo = createCurvedArcShellGeometry(
      CURVE_R - 0.002,
      CURVE_R + 0.0025,
      CHASSIS_ARC_ANGLE,
      BEZEL_BOT,
      0.001,
      32
    );
    const sideBezelAngle = BEZEL_SIDE / CURVE_R;
    const sharedSideBezelGeo = createCurvedArcShellGeometry(
      CURVE_R - 0.002,
      CURVE_R + 0.0025,
      sideBezelAngle,
      MONITOR_H,
      0.001,
      4
    );
    const sharedRearHubGeo = createCurvedArcShellGeometry(
      CURVE_R + 0.023,
      CURVE_R + 0.042,
      0.16,
      0.145,
      0.003,
      12
    );

    const createCurvedMonitor = (
      arcRotY: number,
      screenTex: THREE.Texture
    ) => {
      const mGroup = new THREE.Group();
      mGroup.rotation.y = arcRotY;

      const baseFoot = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.012, 0.18),
        darkAnodizedMat
      );
      baseFoot.position.set(0, 0.006, -CURVE_R - 0.032);
      baseFoot.receiveShadow = !isSoftwareGl;
      mGroup.add(baseFoot);

      const neck = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, 0.34, 0.03),
        darkAnodizedMat
      );
      neck.position.set(0, 0.175, -CURVE_R - 0.062);
      mGroup.add(neck);

      const vesaArm = new THREE.Mesh(
        new THREE.BoxGeometry(0.064, 0.055, 0.044),
        brushedAlumMat
      );
      vesaArm.position.set(0, MONITOR_CENTER_Y, -CURVE_R - 0.046);
      mGroup.add(vesaArm);

      const chassis = new THREE.Mesh(sharedChassisGeo, matteObsidianMat);
      chassis.position.set(0, CHASSIS_CENTER_Y, 0);
      chassis.castShadow = !isSoftwareGl;
      chassis.receiveShadow = !isSoftwareGl;
      mGroup.add(chassis);

      const rearHub = new THREE.Mesh(sharedRearHubGeo, darkAnodizedMat);
      rearHub.position.set(0, MONITOR_CENTER_Y, 0);
      mGroup.add(rearHub);

      const topBezel = new THREE.Mesh(sharedTopBezelGeo, darkAnodizedMat);
      topBezel.position.set(
        0,
        MONITOR_CENTER_Y + MONITOR_H * 0.5 + BEZEL_TOP * 0.5,
        0
      );
      mGroup.add(topBezel);

      const botBezel = new THREE.Mesh(sharedBotBezelGeo, darkAnodizedMat);
      botBezel.position.set(
        0,
        MONITOR_CENTER_Y - MONITOR_H * 0.5 - BEZEL_BOT * 0.5,
        0
      );
      mGroup.add(botBezel);

      const sideOffsetAngle = (SCREEN_ARC_ANGLE + sideBezelAngle) * 0.5;
      const leftBezel = new THREE.Mesh(sharedSideBezelGeo, darkAnodizedMat);
      leftBezel.position.set(0, MONITOR_CENTER_Y, 0);
      leftBezel.rotation.y = sideOffsetAngle;
      mGroup.add(leftBezel);

      const rightBezel = new THREE.Mesh(sharedSideBezelGeo, darkAnodizedMat);
      rightBezel.position.set(0, MONITOR_CENTER_Y, 0);
      rightBezel.rotation.y = -sideOffsetAngle;
      mGroup.add(rightBezel);

      const screenMat = new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.85,
        roughness: 0.45,
        metalness: 0.02,
        envMapIntensity: 0.25,
      });
      const screenMesh = new THREE.Mesh(sharedScreenGeo, screenMat);
      screenMesh.position.set(0, MONITOR_CENTER_Y, 0);
      screenMesh.castShadow = false;
      screenMesh.receiveShadow = false;
      mGroup.add(screenMesh);

      return { group: mGroup, screenMat };
    };

    const leftMonitorObj = createCurvedMonitor(
      MONITOR_STEP_ANGLE,
      leftScreenTex
    );
    const centerMonitorObj = createCurvedMonitor(0, centerScreenTex);
    const rightMonitorObj = createCurvedMonitor(
      -MONITOR_STEP_ANGLE,
      rightScreenTex
    );
    const leftMonitor = leftMonitorObj.group;
    const centerMonitor = centerMonitorObj.group;
    const rightMonitor = rightMonitorObj.group;
    monitorsGroup.add(leftMonitor, centerMonitor, rightMonitor);

    // Zero-overhead 60fps 3D Synchronized Gaze Reticle Overlay (4 selectable styles)
    const reticleGroup = new THREE.Group();
    scene.add(reticleGroup);

    // Style 1: Optical Ring + Crosshair (Default)
    const reticleOpticalGroup = new THREE.Group();
    reticleGroup.add(reticleOpticalGroup);

    const reticleHaloMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      color: 0x5bb0f0,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const reticleHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(0.11, 0.11),
      reticleHaloMat
    );
    reticleHalo.position.z = -0.0005;
    reticleOpticalGroup.add(reticleHalo);

    const reticleOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.025, 0.029, 36),
      new THREE.MeshBasicMaterial({
        color: 0x6ec4ff,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      })
    );
    reticleOpticalGroup.add(reticleOuter);

    const reticleInner = new THREE.Mesh(
      new THREE.RingGeometry(0.011, 0.0135, 28),
      new THREE.MeshBasicMaterial({
        color: 0xf6f7f9,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      })
    );
    reticleOpticalGroup.add(reticleInner);

    const reticleDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.0042, 20),
      new THREE.MeshBasicMaterial({
        color: 0x5bb0f0,
        depthWrite: false,
      })
    );
    reticleOpticalGroup.add(reticleDot);

    const crossMat = new THREE.MeshBasicMaterial({
      color: 0xf6f7f9,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const crossH = new THREE.Mesh(
      new THREE.PlaneGeometry(0.072, 0.0018),
      crossMat
    );
    const crossV = new THREE.Mesh(
      new THREE.PlaneGeometry(0.0018, 0.072),
      crossMat
    );
    reticleOpticalGroup.add(crossH, crossV);

    // Style 2: 3D Mouse Cursor Arrow Pointer
    const reticleCursorGroup = new THREE.Group();
    reticleCursorGroup.visible = false;
    reticleGroup.add(reticleCursorGroup);

    const cursorShape = new THREE.Shape();
    cursorShape.moveTo(0, 0);
    cursorShape.lineTo(0, -0.044);
    cursorShape.lineTo(0.0115, -0.032);
    cursorShape.lineTo(0.0195, -0.05);
    cursorShape.lineTo(0.0255, -0.047);
    cursorShape.lineTo(0.0175, -0.029);
    cursorShape.lineTo(0.032, -0.028);
    cursorShape.closePath();

    const cursorOutlineGeo = new THREE.ShapeGeometry(cursorShape);
    const cursorOutlineMesh = new THREE.Mesh(
      cursorOutlineGeo,
      new THREE.MeshBasicMaterial({
        color: 0x0f2338,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    cursorOutlineMesh.scale.setScalar(1.16);
    cursorOutlineMesh.position.set(-0.002, 0.002, 0);
    reticleCursorGroup.add(cursorOutlineMesh);

    const cursorFillMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(cursorShape),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    cursorFillMesh.position.set(0, 0, 0.0015);
    reticleCursorGroup.add(cursorFillMesh);

    const cursorTipHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.009, 0.013, 24),
      new THREE.MeshBasicMaterial({
        color: 0x6ec4ff,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    cursorTipHalo.position.set(0, 0, -0.0005);
    reticleCursorGroup.add(cursorTipHalo);

    // Style 3: Minimal Laser Dot + Corner Brackets
    const reticleDotGroup = new THREE.Group();
    reticleDotGroup.visible = false;
    reticleGroup.add(reticleDotGroup);

    const laserCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.007, 24),
      new THREE.MeshBasicMaterial({ color: 0xf97316, depthWrite: false })
    );
    const laserGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.064, 0.064),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        color: 0xf97316,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    );
    laserGlow.position.z = -0.0004;
    reticleDotGroup.add(laserCore, laserGlow);

    const bracketMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    [
      [-0.018, 0.018, 0.01, 0.0022],
      [-0.022, 0.014, 0.0022, 0.01],
      [0.018, 0.018, 0.01, 0.0022],
      [0.022, 0.014, 0.0022, 0.01],
      [-0.018, -0.018, 0.01, 0.0022],
      [-0.022, -0.014, 0.0022, 0.01],
      [0.018, -0.018, 0.01, 0.0022],
      [0.022, -0.014, 0.0022, 0.01],
    ].forEach(([bx, by, bw, bh]) => {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), bracketMat);
      bar.position.set(bx, by, 0.0005);
      reticleDotGroup.add(bar);
    });

    // Style 4: Animated IR Heatmap Pulse Rings
    const reticlePulseGroup = new THREE.Group();
    reticlePulseGroup.visible = false;
    reticleGroup.add(reticlePulseGroup);

    const pulseRingOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.032, 0.036, 36),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      })
    );
    const pulseRingMid = new THREE.Mesh(
      new THREE.RingGeometry(0.018, 0.021, 32),
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      })
    );
    const pulseRingCore = new THREE.Mesh(
      new THREE.CircleGeometry(0.006, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, depthWrite: false })
    );
    reticlePulseGroup.add(pulseRingOuter, pulseRingMid, pulseRingCore);

    // =========================================================================
    // 3. CURVED 1450R OVERHEAD ALUMINUM RAIL & 2-DOF OPTICAL CAMERA CARRIAGE
    // =========================================================================
    const RAIL_HALF_ANGLE = Math.asin(1.12 / CURVE_R);
    const RAIL_ARC_ANGLE = RAIL_HALF_ANGLE * 2;
    const RAIL_CENTER_Y = MONITOR_TOP_Y + 0.0055; // 0.6235 (bottom 0.619, top 0.628)

    const railBeamMesh = new THREE.Mesh(
      createCurvedArcShellGeometry(
        CURVE_R - 0.002,
        CURVE_R + 0.018,
        RAIL_ARC_ANGLE,
        0.009,
        0.001,
        48
      ),
      brushedAlumMat
    );
    railBeamMesh.position.set(0, RAIL_CENTER_Y, 0);
    railBeamMesh.castShadow = !isSoftwareGl;
    railBeamMesh.receiveShadow = !isSoftwareGl;
    monitorsGroup.add(railBeamMesh);

    const railBeltMesh = new THREE.Mesh(
      createCurvedArcShellGeometry(
        CURVE_R + 0.018,
        CURVE_R + 0.023,
        RAIL_ARC_ANGLE - 0.02,
        0.0055,
        0.0005,
        48
      ),
      darkAnodizedMat
    );
    railBeltMesh.position.set(0, RAIL_CENTER_Y, 0);
    monitorsGroup.add(railBeltMesh);

    const railGuideMesh = new THREE.Mesh(
      createCurvedArcShellGeometry(
        CURVE_R - 0.005,
        CURVE_R - 0.002,
        RAIL_ARC_ANGLE - 0.01,
        0.0042,
        0.0004,
        48
      ),
      steelRollerMat
    );
    railGuideMesh.position.set(0, RAIL_CENTER_Y, 0);
    monitorsGroup.add(railGuideMesh);

    const railEndStopGeo = new THREE.BoxGeometry(0.018, 0.016, 0.036);
    [-RAIL_HALF_ANGLE, RAIL_HALF_ANGLE].forEach((stopAngle) => {
      const stopGroup = new THREE.Group();
      stopGroup.rotation.y = stopAngle;
      const stopCap = new THREE.Mesh(railEndStopGeo, waveAccentMat);
      stopCap.position.set(0, RAIL_CENTER_Y + 0.001, -CURVE_R - 0.009);
      stopGroup.add(stopCap);
      monitorsGroup.add(stopGroup);
    });

    const railPostGeo = new THREE.BoxGeometry(0.044, 0.046, 0.024);
    const railBracketArmGeo = new THREE.BoxGeometry(0.044, 0.01, 0.032);
    [-MONITOR_STEP_ANGLE, 0, MONITOR_STEP_ANGLE].forEach((stanchionAngle) => {
      const stanchionGroup = new THREE.Group();
      stanchionGroup.rotation.y = stanchionAngle;
      const post = new THREE.Mesh(railPostGeo, darkAnodizedMat);
      post.position.set(0, MONITOR_TOP_Y - 0.015, -CURVE_R - 0.028);
      const tieArm = new THREE.Mesh(railBracketArmGeo, darkAnodizedMat);
      tieArm.position.set(0, RAIL_CENTER_Y - 0.004, -CURVE_R - 0.022);
      stanchionGroup.add(post, tieArm);
      monitorsGroup.add(stanchionGroup);
    });

    const CAMERA_MOUNT_Y = MONITOR_TOP_Y + 0.021; // Seated flush atop curved aluminum rail (y = 0.628)
    const cameraRigGroup = new THREE.Group();
    cameraRigGroup.position.set(
      0,
      CAMERA_MOUNT_Y,
      ARC_CENTER_Z - CURVE_R + 0.006
    );
    workspaceGroup.add(cameraRigGroup);

    const badgeMat = new THREE.MeshStandardMaterial({
      map: waveloBadgeTex,
      roughness: 0.28,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    // Sleek anodized linear-bearing saddle wrapping the curved overhead rail
    const mountSaddle = new THREE.Mesh(
      new THREE.BoxGeometry(0.118, 0.008, 0.042),
      darkAnodizedMat
    );
    mountSaddle.position.set(0, -0.007, -0.014);
    cameraRigGroup.add(mountSaddle);

    const mountFrontLip = new THREE.Mesh(
      new THREE.BoxGeometry(0.112, 0.014, 0.005),
      darkAnodizedMat
    );
    mountFrontLip.position.set(0, -0.014, 0.003);
    cameraRigGroup.add(mountFrontLip);

    const mountRearLip = new THREE.Mesh(
      new THREE.BoxGeometry(0.112, 0.018, 0.006),
      darkAnodizedMat
    );
    mountRearLip.position.set(0, -0.015, -0.034);
    cameraRigGroup.add(mountRearLip);

    // Compact rounded beveled base pod holding the 2-DOF gimbal turret
    const podShape = new THREE.Shape();
    const pw = 0.062;
    const ph = 0.015;
    const pr = 0.006;
    podShape.moveTo(-pw + pr, -ph);
    podShape.lineTo(pw - pr, -ph);
    podShape.quadraticCurveTo(pw, -ph, pw, -ph + pr);
    podShape.lineTo(pw, ph - pr);
    podShape.quadraticCurveTo(pw, ph, pw - pr, ph);
    podShape.lineTo(-pw + pr, ph);
    podShape.quadraticCurveTo(-pw, ph, -pw, ph - pr);
    podShape.lineTo(-pw, -ph + pr);
    podShape.quadraticCurveTo(-pw, -ph, -pw + pr, -ph);

    const podGeo = new THREE.ExtrudeGeometry(podShape, {
      depth: 0.066,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 3,
    });
    podGeo.center();
    const podPlate = new THREE.Mesh(podGeo, waveAccentMat);
    podPlate.position.set(0, 0.008, 0.012);
    podPlate.castShadow = !isSoftwareGl;
    cameraRigGroup.add(podPlate);

    const podFrontBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.088, 0.022),
      badgeMat
    );
    podFrontBadge.position.set(0, 0.008, 0.05);
    cameraRigGroup.add(podFrontBadge);

    const podRearBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.088, 0.022),
      badgeMat
    );
    podRearBadge.position.set(0, 0.008, -0.026);
    podRearBadge.rotation.y = Math.PI;
    cameraRigGroup.add(podRearBadge);

    // DOF-2 Gimbal Yaw Turret + Upright U-Yoke (gliding cleanly above monitors)
    const gimbalYawGroup = new THREE.Group();
    gimbalYawGroup.position.set(0, 0.026, 0.012);
    cameraRigGroup.add(gimbalYawGroup);

    const yawCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.038, 0.02, 28),
      darkAnodizedMat
    );
    yawCollar.position.set(0, 0.01, 0);
    gimbalYawGroup.add(yawCollar);

    const yokeBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.114, 0.014, 0.038),
      brushedAlumMat
    );
    yokeBase.position.set(0, 0.025, 0);
    gimbalYawGroup.add(yokeBase);

    [-0.05, 0.05].forEach((yx) => {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.08, 0.034),
        brushedAlumMat
      );
      arm.position.set(yx, 0.064, 0);
      gimbalYawGroup.add(arm);
    });

    // Pitching Optical Camera Head (above rail, completely clear of monitor screens)
    const cameraPitchGroup = new THREE.Group();
    cameraPitchGroup.position.set(0, 0.088, 0);
    gimbalYawGroup.add(cameraPitchGroup);

    const camBodyShape = new THREE.Shape();
    const cw = 0.04;
    const ch = 0.036;
    const cr = 0.01;
    camBodyShape.moveTo(-cw + cr, -ch);
    camBodyShape.lineTo(cw - cr, -ch);
    camBodyShape.quadraticCurveTo(cw, -ch, cw, -ch + cr);
    camBodyShape.lineTo(cw, ch - cr);
    camBodyShape.quadraticCurveTo(cw, ch, cw - cr, ch);
    camBodyShape.lineTo(-cw + cr, ch);
    camBodyShape.quadraticCurveTo(-cw, ch, -cw, ch - cr);
    camBodyShape.lineTo(-cw, -ch + cr);
    camBodyShape.quadraticCurveTo(-cw, -ch, -cw + cr, -ch);

    const camBodyGeo = new THREE.ExtrudeGeometry(camBodyShape, {
      depth: 0.072,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 3,
    });
    camBodyGeo.center();
    const camBody = new THREE.Mesh(camBodyGeo, darkAnodizedMat);
    camBody.castShadow = !isSoftwareGl;
    cameraPitchGroup.add(camBody);

    const camRearCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.072, 0.064, 0.014),
      waveAccentMat
    );
    camRearCap.position.set(0, 0, -0.044);
    cameraPitchGroup.add(camRearCap);

    // WAVELO nameplate on camera top housing & rear cap
    const camTopBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.068, 0.017),
      badgeMat
    );
    camTopBadge.position.set(0, 0.043, 0);
    camTopBadge.rotation.x = -Math.PI / 2;
    cameraPitchGroup.add(camTopBadge);

    const camRearBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.064, 0.016),
      badgeMat
    );
    camRearBadge.position.set(0, 0, -0.0525);
    camRearBadge.rotation.y = Math.PI;
    cameraPitchGroup.add(camRearBadge);

    const lensPoints = [
      new THREE.Vector2(0.018, 0.0),
      new THREE.Vector2(0.028, 0.0),
      new THREE.Vector2(0.028, 0.022),
      new THREE.Vector2(0.024, 0.026),
      new THREE.Vector2(0.024, 0.042),
      new THREE.Vector2(0.019, 0.042),
    ];
    const lensBarrelGeo = new THREE.LatheGeometry(lensPoints, 28);
    lensBarrelGeo.rotateX(Math.PI / 2);
    const lensBarrel = new THREE.Mesh(lensBarrelGeo, matteObsidianMat);
    lensBarrel.position.set(0, 0, 0.036);
    cameraPitchGroup.add(lensBarrel);

    const focusSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.02, 24),
      steelRollerMat
    );
    focusSleeve.rotation.x = Math.PI / 2;
    focusSleeve.position.set(0, 0, 0.07);
    cameraPitchGroup.add(focusSleeve);

    const lensDomeGeo = new THREE.SphereGeometry(
      0.0175,
      20,
      14,
      0,
      Math.PI * 2,
      0,
      Math.PI * 0.42
    );
    lensDomeGeo.rotateX(Math.PI / 2);
    const lensDome = new THREE.Mesh(lensDomeGeo, opticalGlassMat);
    lensDome.position.set(0, 0, 0.07);
    lensDome.renderOrder = 3;
    cameraPitchGroup.add(lensDome);

    const irLedGeo = new THREE.CylinderGeometry(0.0024, 0.0024, 0.004, 10);
    irLedGeo.rotateX(Math.PI / 2);
    const irLedMat = new THREE.MeshStandardMaterial({
      color: 0xaad4f5,
      emissive: new THREE.Color(0x2b71a8),
      emissiveIntensity: 0.7,
      roughness: 0.2,
    });
    const irLeds = new THREE.InstancedMesh(irLedGeo, irLedMat, 12);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      _dummy.position.set(Math.cos(a) * 0.032, Math.sin(a) * 0.032, 0.042);
      _dummy.updateMatrix();
      irLeds.setMatrixAt(i, _dummy.matrix);
    }
    irLeds.computeBoundingSphere();
    cameraPitchGroup.add(irLeds);

    // 3D Camera Speaking Indicators: 5 front LED voice bars + 3 concentric acoustic rings
    const camVoiceBarsGroup = new THREE.Group();
    camVoiceBarsGroup.position.set(0, 0.044, 0.036);
    cameraPitchGroup.add(camVoiceBarsGroup);
    const camVoiceBarMeshes: THREE.Mesh[] = [];
    const camVoiceBarMats: THREE.MeshStandardMaterial[] = [];
    const camVoiceBarGeo = new THREE.BoxGeometry(0.006, 0.012, 0.005);
    for (let i = 0; i < 5; i++) {
      const barMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: new THREE.Color(0x10b981),
        emissiveIntensity: 0.25,
        roughness: 0.2,
      });
      const bar = new THREE.Mesh(camVoiceBarGeo, barMat);
      bar.position.set((i - 2) * 0.011, 0, 0);
      camVoiceBarsGroup.add(bar);
      camVoiceBarMeshes.push(bar);
      camVoiceBarMats.push(barMat);
    }

    const camVoiceRings: THREE.Mesh[] = [];
    const camVoiceRingMats: THREE.MeshBasicMaterial[] = [];
    const camVoiceRingGeo = new THREE.RingGeometry(0.028, 0.034, 36);
    for (let i = 0; i < 3; i++) {
      const rMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(camVoiceRingGeo, rMat);
      ring.position.set(0, 0, 0.095);
      cameraPitchGroup.add(ring);
      camVoiceRings.push(ring);
      camVoiceRingMats.push(rMat);
    }

    // 3D Holographic Speech Banner mounted above the WaveloT Camera
    const holoDrawer = createHologramSpeechDrawer();
    const holoMat = new THREE.MeshBasicMaterial({
      map: holoDrawer.texture,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const holoBanner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.141),
      holoMat
    );
    holoBanner.position.set(0, 0.225, 0.02);
    holoBanner.renderOrder = 6;
    cameraRigGroup.add(holoBanner);

    // =========================================================================
    // 5. FIXED REALISTIC SEATED OPERATOR (Downloaded GLB character rig)
    // =========================================================================
    const operator = createRealisticOperator(
      isSoftwareGl,
      (pct) => {
        if (!disposed) setGlbProgress(pct);
      },
      () => {
        if (!disposed) {
          setGlbProgress(100);
          window.setTimeout(() => {
            if (!disposed) setGlbLoaded(true);
          }, 180);
        }
      }
    );
    scene.add(operator.root);

    // 3D Character Speaking Voice Wave Rings (emitted softly toward the camera when she answers)
    const opVoiceGroup = new THREE.Group();
    scene.add(opVoiceGroup);
    const opVoiceRings: THREE.Mesh[] = [];
    const opVoiceRingMats: THREE.MeshBasicMaterial[] = [];
    const opVoiceRingGeo = new THREE.RingGeometry(0.022, 0.027, 32);
    for (let i = 0; i < 3; i++) {
      const oMat = new THREE.MeshBasicMaterial({
        color: 0x6ec4ff,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const oRing = new THREE.Mesh(opVoiceRingGeo, oMat);
      opVoiceGroup.add(oRing);
      opVoiceRings.push(oRing);
      opVoiceRingMats.push(oMat);
    }

    // Optical Pupil-Lock Vector Beam (Camera Lens -> Tracked Pupil)
    const lockBeamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, CAMERA_MOUNT_Y + 0.11, -0.26),
      new THREE.Vector3(0.034, 0.4, 0.48),
    ]);
    const lockBeamMat = new THREE.LineBasicMaterial({
      color: 0x2b71a8,
      transparent: true,
      opacity: 0.68,
    });
    const lockBeam = new THREE.Line(lockBeamGeo, lockBeamMat);
    scene.add(lockBeam);

    // Synchronized Gaze Sightline (Eyes -> Exact Circle Center on Active Monitor)
    const sightBeamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.44, 0.48),
      new THREE.Vector3(0, 0.37, -0.34),
    ]);
    const sightBeamMat = new THREE.LineBasicMaterial({
      color: 0x5bb0f0,
      transparent: true,
      opacity: 0.52,
    });
    const sightBeam = new THREE.Line(sightBeamGeo, sightBeamMat);
    scene.add(sightBeam);

    // Exact workstation bounds derived from the single authoritative TRIPLE_MONITOR_LAYOUT
    const workstationDims = DEFAULT_WORKSTATION_DIMENSIONS;
    const workstationFitPoints = buildWorkstationFitPoints(workstationDims);
    computeBehindUserCameraPose(
      viewportW,
      viewportH,
      0,
      _responsivePose,
      workstationDims,
      workstationFitPoints
    );
    camera.fov = _responsivePose.fov;
    camera.position.copy(_responsivePose.position);
    camera.updateProjectionMatrix();
    _camGoalPos.copy(_responsivePose.position);
    _camGoalTarget.copy(_responsivePose.target);

    // OrbitControls (locked by default so page scrolls cleanly; double-click toggles 3D orbit/zoom)
    const controls = new OrbitControls(camera, renderer.domElement);
    controlsRef.current = controls;
    rendererDomRef.current = renderer.domElement;
    controls.enabled = false;
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.style.touchAction = 'pan-y';

    controls.target.copy(_responsivePose.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.minDistance = 0.24;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI * 0.49;

    const activeControlPointers = new Set<number>();
    let controlsDragging = false;

    const handleControlsStart = () => {
      transitionActiveRef.current = false;
      followPresetRef.current = false;
      controlsDragging = true;
      const mState = mobileExplorationStateRef.current;
      if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
        mobileStateMachineRef.current?.beginGesture();
      }
    };

    const handleControlsChange = () => {
      if (!controlsDragging && activeControlPointers.size === 0) return;
      const mState = mobileExplorationStateRef.current;
      if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
        mobileStateMachineRef.current?.recordMeaningfulInteraction();
      }
    };

    const handleControlsEnd = () => {
      controlsDragging = false;
      if (activeControlPointers.size === 0) {
        const mState = mobileExplorationStateRef.current;
        if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
          mobileStateMachineRef.current?.endGesture();
        }
      }
    };

    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);
    controls.addEventListener('end', handleControlsEnd);

    const dynamicWorkspaceObjects = new Set<THREE.Object3D>([
      keycaps,
      escKey,
      enterKey,
      spacebar,
      mouseGroup,
      mouseWheel,
      mouseLmbCap,
      mouseRmbCap,
    ]);
    workspaceGroup.traverse((obj) => {
      if (!dynamicWorkspaceObjects.has(obj)) {
        obj.updateMatrix();
        obj.matrixAutoUpdate = false;
      }
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointerNdc = { x: 0, y: 0, active: false, lastMoveMs: 0 };
    let cachedCanvasRect = renderer.domElement.getBoundingClientRect();
    const refreshCanvasRect = () => {
      cachedCanvasRect = renderer.domElement.getBoundingClientRect();
    };
    const handlePointerDown = (e: PointerEvent) => {
      const mState = mobileExplorationStateRef.current;
      if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
        activeControlPointers.add(e.pointerId);
        mobileStateMachineRef.current?.beginGesture();
      }
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (cachedCanvasRect.width <= 0 || cachedCanvasRect.height <= 0) return;
      pointerNdc.x =
        ((e.clientX - cachedCanvasRect.left) / cachedCanvasRect.width) * 2 - 1;
      pointerNdc.y =
        -((e.clientY - cachedCanvasRect.top) / cachedCanvasRect.height) * 2 +
        1;
      pointerNdc.active = true;
      pointerNdc.lastMoveMs = performance.now();

      if (activeControlPointers.has(e.pointerId)) {
        const mState = mobileExplorationStateRef.current;
        if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
          mobileStateMachineRef.current?.recordMeaningfulInteraction();
        }
      }
    };
    const handlePointerUp = (e: PointerEvent) => {
      const removed = activeControlPointers.delete(e.pointerId);
      if (removed && activeControlPointers.size === 0 && !controlsDragging) {
        const mState = mobileExplorationStateRef.current;
        if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
          mobileStateMachineRef.current?.endGesture();
        }
      }
    };
    const handlePointerCancel = (e: PointerEvent) => {
      activeControlPointers.delete(e.pointerId);
      controlsDragging = false;
      if (activeControlPointers.size === 0) {
        mobileStateMachineRef.current?.handleInterruptedGesture();
      }
    };
    const handleTouchCancelDom = () => {
      activeControlPointers.clear();
      controlsDragging = false;
      mobileStateMachineRef.current?.handleInterruptedGesture();
    };
    const handleWheel = () => {
      const mState = mobileExplorationStateRef.current;
      if (mState === 'EXPLORING' || mState === 'IDLE_COUNTDOWN') {
        mobileStateMachineRef.current?.recordMeaningfulInteraction();
      }
    };
    const handleWindowBlurOrHide = () => {
      if (document.visibilityState === 'hidden' || !document.hasFocus()) {
        activeControlPointers.clear();
        controlsDragging = false;
        touchDoubleTapRef.current.reset();
        mobileStateMachineRef.current?.handleInterruptedGesture();
      }
    };
    const handlePointerLeave = () => {
      pointerNdc.active = false;
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerCancel);
    renderer.domElement.addEventListener(
      'lostpointercapture',
      handlePointerCancel
    );
    renderer.domElement.addEventListener('touchcancel', handleTouchCancelDom);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handleWindowBlurOrHide);
    window.addEventListener('scroll', refreshCanvasRect, { passive: true });
    document.addEventListener('visibilitychange', handleWindowBlurOrHide);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      viewportW = Math.max(container.clientWidth, 240);
      viewportH = Math.max(container.clientHeight, 220);
      stageSizeRef.current = { width: viewportW, height: viewportH };
      const mobileCtx = isMobileExplorationContext(viewportW);
      isMobileGpu = !isSoftwareGl && mobileCtx;
      setIsMobileViewport(mobileCtx);
      if (mobileCtx && is3dInteractiveRef.current) {
        setIs3dInteractive(false);
      }
      if (!mobileCtx && mobileExplorationStateRef.current !== 'LOCKED') {
        mobileStateMachineRef.current?.requestManualLock(true);
      }
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.25 : 1.5)
      );
      camera.aspect = viewportW / viewportH;

      if (activePresetRef.current === 'behind_user' && followPresetRef.current) {
        computeBehindUserCameraPose(
          viewportW,
          viewportH,
          _gazeTargetWorld.x,
          _responsivePose,
          workstationDims,
          workstationFitPoints
        );
        camera.fov = _responsivePose.fov;
        _camGoalPos.copy(_responsivePose.position);
        _camGoalTarget.copy(_responsivePose.target);
        camera.position.copy(_responsivePose.position);
        controls.target.copy(_responsivePose.target);
      }

      camera.updateProjectionMatrix();
      renderer.setSize(viewportW, viewportH);
      refreshCanvasRect();
    });
    resizeObserver.observe(container);

    // Animation & Natural Human Gaze State (non-periodic fixations + saccades)
    const clock = new THREE.Clock();
    let animTime = 0;
    let frameId = 0;
    let disposed = false;
    let carriageX = 0;
    let gazeU = 0.04;
    let gazeV = 0.08;
    let fixationU = 0.04;
    let fixationV = 0.08;
    let nextSaccadeAt = 1.4;
    let prngSeed = 137;
    let explodeFactor = 0;
    let lastMonitorStepTime = -1;
    let monitorDrawTurn = 0;
    let lookCameraBlend = 0;
    let lastHoloDrawTime = -1;
    let lastHoloTurnKey = '';
    let lastHoloWordIdx = -2;
    let lastHoloSentenceIdx = -2;
    let lastHoloPlaybackState: SpeechPlaybackState | '' = '';

    // Unified Speech Timeline Clock & Optional Browser Speech Synthesis Bridge
    const speechController = createSpeechPlaybackController();
    let activeTurnKey = '';
    let lastPausedState = pausedRef.current;
    let lastVoiceEnabledState = voiceEnabledRef.current;
    let lastHandledResetSeq = speechResetSeqRef.current;
    let activeTtsSerial = 0;

    const cancelSpeechAudio = () => {
      activeTtsSerial += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore SpeechSynthesis unavailability in headless browsers
        }
      }
    };

    const startSpeechAudio = (
      line: string,
      speaker: 'camera' | 'operator'
    ) => {
      if (
        !voiceEnabledRef.current ||
        pausedRef.current ||
        !line.trim() ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        return;
      }
      cancelSpeechAudio();
      const serial = activeTtsSerial;
      try {
        const utterance = new SpeechSynthesisUtterance(line);
        utterance.lang = 'en-US';
        utterance.rate = 1.0;
        utterance.pitch = speaker === 'camera' ? 1.06 : 0.98;
        utterance.onstart = () => {
          if (disposed || serial !== activeTtsSerial) return;
          speechController.reportAudioStarted();
        };
        utterance.onboundary = (event: SpeechSynthesisEvent) => {
          if (disposed || serial !== activeTtsSerial) return;
          if (event.name && event.name !== 'word') return;
          const elapsedAudioSec =
            typeof event.elapsedTime === 'number' && event.elapsedTime > 0
              ? event.elapsedTime / 1000
              : undefined;
          speechController.reportAudioBoundary(event.charIndex, elapsedAudioSec);
        };
        utterance.onend = () => {
          if (disposed || serial !== activeTtsSerial) return;
          speechController.reportAudioEnded();
        };
        utterance.onerror = () => {
          if (disposed || serial !== activeTtsSerial) return;
          speechController.reportAudioEnded();
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        // Continue cleanly on deterministic timeline clock
      }
    };

    // Physical Keycap, Unified Mouse/Cursor Controller & Virtual Screen Cursor Sync State
    const spacebarBaseY = spacebar.position.y;
    const enterBaseY = enterKey.position.y;
    let lastPressedKeyIdx = -1;
    const mouseCursorController = new MouseCursorController();
    const virtualCursorState: VirtualCursorState = {
      visible: false,
      screen: 'center',
      u: 0.5,
      v: 0.5,
      clicking: false,
      clickButton: 'none',
      clickPulse: 0,
      rightClickPulse: 0,
      scrollOffset: 0,
    };

    const getConversationBeat = (
      tSec: number,
      override: InteractionMoodMode
    ): MonitorConversationState & {
      lookAtCamera: boolean;
      headTiltRoll: number;
      readingU: number;
      readingV: number;
    } => {
      const siteIdx = Math.floor(tSec / 6.8) % 3;
      const activeSiteName =
        siteIdx === 0
          ? 'wavelot.tech'
          : siteIdx === 1
            ? 'nordicphoto.org'
            : 'archstudio.design';

      if (override === 'curious') {
        const camReplying = Math.floor(tSec / 4.2) % 2 === 0;
        return {
          speaker: camReplying ? 'camera' : 'operator',
          mood: 'curious',
          cameraLine: camReplying
            ? 'Hey! Which website photo or design on the screens catches your eye?'
            : 'Good question! I glide along the upper curve to lock onto your pupils.',
          operatorLine: camReplying
            ? 'Wait—how do you keep tracking my eyes across all three curved screens?'
            : 'Wait—how do you track my eyes across these three curved websites?',
          readingLineIndex: 1,
          activeSiteName,
          turnLabel: camReplying
            ? 'CAMERA ASKING CHARACTER'
            : 'CHARACTER ASKING CAMERA',
          lookAtCamera: true,
          headTiltRoll: camReplying ? 0.04 : 0.085,
          readingU: -0.02,
          readingV: 0.14,
        };
      }
      if (override === 'happy') {
        const camReplying = Math.floor(tSec / 4.2) % 2 === 1;
        return {
          speaker: camReplying ? 'camera' : 'operator',
          mood: 'happy',
          cameraLine: camReplying
            ? 'Haha, glad you love it! I saw your smile brighten as you read the photo story!'
            : 'Smile verified! Enjoy exploring the photos and 3D architecture.',
          operatorLine:
            'Haha, I love this sunset mountain photo and the architectural sketch! So smooth!',
          readingLineIndex: 2,
          activeSiteName,
          turnLabel: camReplying
            ? 'CAMERA ANSWERING HAPPILY'
            : 'CHARACTER SMILING & REPLYING',
          lookAtCamera: !camReplying || Math.sin(tSec * 0.9) > -0.2,
          headTiltRoll: 0.055,
          readingU: -0.52,
          readingV: -0.18,
        };
      }
      if (override === 'sad') {
        const camReplying = Math.floor(tSec / 4.2) % 2 === 1;
        return {
          speaker: camReplying ? 'camera' : 'operator',
          mood: 'sad',
          cameraLine: camReplying
            ? 'Never worry! I sense fatigue blinks in 4 ms and soften my IR glow for comfort.'
            : 'Fatigue cues detected... Ready to answer your concern!',
          operatorLine:
            'Hmm, if my eyes get tired reading all these sites, will you lose tracking?',
          readingLineIndex: 2,
          activeSiteName,
          turnLabel: camReplying
            ? 'CAMERA REASSURING CHARACTER'
            : 'CHARACTER ASKING (CONCERNED)',
          lookAtCamera: true,
          headTiltRoll: -0.05,
          readingU: -0.58,
          readingV: -0.22,
        };
      }

      // Auto 6-turn active Research & Camera <-> Character conversation (25.8s cycle)
      const cycle = tSec % 25.8;
      if (cycle < 4.6) {
        return {
          speaker: 'reading',
          mood: 'neutral',
          cameraLine: 'Tracking gaze across the Wikipedia watershed article...',
          operatorLine:
            'Reading Wikipedia: Alpine forest watershed ecology & NDVI metrics...',
          readingLineIndex: Math.floor((cycle / 4.6) * 2),
          activeSiteName: 'en.wikipedia.org',
          turnLabel: 'TURN 1 · RESEARCHING WIKIPEDIA (LEFT)',
          lookAtCamera: false,
          headTiltRoll: 0.025,
          readingU: -0.68,
          readingV: 0.14,
        };
      }
      if (cycle < 8.8) {
        return {
          speaker: 'reading',
          mood: 'happy',
          cameraLine: 'Pupils fixated on alpine lake & forest canopy photograph...',
          operatorLine:
            'Inspecting the emerald alpine lake & conifer forest specimen photo...',
          readingLineIndex: 1,
          activeSiteName: 'nature-specimen',
          turnLabel: 'TURN 2 · INSPECTING NATURE PHOTO (CENTER)',
          lookAtCamera: false,
          headTiltRoll: -0.02,
          readingU: 0.0,
          readingV: 0.04,
        };
      }
      if (cycle < 13.4) {
        return {
          speaker: 'reading',
          mood: 'curious',
          cameraLine: 'Reading VS Code alpine_research.py & live terminal output...',
          operatorLine:
            'Checking VS Code: NDVI=0.847, Canopy 88.4%, R²=0.964 correlation...',
          readingLineIndex: 2,
          activeSiteName: 'vscode-research',
          turnLabel: 'TURN 3 · ANALYZING VS CODE DATA (RIGHT)',
          lookAtCamera: false,
          headTiltRoll: 0.035,
          readingU: 0.68,
          readingV: -0.04,
        };
      }
      if (cycle < 17.4) {
        return {
          speaker: 'camera',
          mood: 'curious',
          cameraLine:
            'How is your alpine watershed research going across the three screens?',
          operatorLine:
            'Checking VS Code: NDVI=0.847, Canopy 88.4%, R²=0.964 correlation...',
          readingLineIndex: 2,
          activeSiteName: 'vscode-research',
          turnLabel: 'TURN 4 · CAMERA ASKING RESEARCHER',
          lookAtCamera: true,
          headTiltRoll: 0.04,
          readingU: 0.0,
          readingV: 0.14,
        };
      }
      if (cycle < 21.8) {
        return {
          speaker: 'operator',
          mood: 'happy',
          cameraLine:
            'How is your alpine watershed research going across the three screens?',
          operatorLine:
            'Matching Wikipedia notes on the left with the nature photo and VS Code NDVI=0.847!',
          readingLineIndex: 1,
          activeSiteName: 'en.wikipedia.org',
          turnLabel: 'TURN 5 · RESEARCHER EXPLAINING FINDINGS',
          lookAtCamera: cycle < 19.8,
          headTiltRoll: 0.05,
          readingU: cycle < 20.8 ? -0.66 : 0.66,
          readingV: 0.06,
        };
      }
      return {
        speaker: 'camera',
        mood: 'happy',
        cameraLine:
          'Verified! Canopy cover 88.4% and R²=0.964 synced with your gaze trace.',
        operatorLine:
          'Matching Wikipedia notes on the left with the nature photo and VS Code NDVI=0.847!',
        readingLineIndex: 2,
        activeSiteName: 'vscode-research',
        turnLabel: 'TURN 6 · CAMERA SYNCING RESEARCH LOG',
        lookAtCamera: true,
        headTiltRoll: 0.03,
        readingU: 0.0,
        readingV: 0.16,
      };
    };

    const resolveMonitorMode = (
      requested: MonitorContentMode,
      tSec: number,
      offsetSec: number
    ): ResolvedMonitorMode => {
      if (requested !== 'random') return requested;
      const idx =
        Math.floor((tSec + offsetSec) / 7.5) % MONITOR_MODES.length;
      return MONITOR_MODES[idx];
    };

    const nextPseudoRand = () => {
      prngSeed = (prngSeed * 1664525 + 1013904223) >>> 0;
      return prngSeed / 4294967296;
    };

    const pickNextNaturalFixation = (wideRange: boolean) => {
      // Natural gaze clusters across Center (45%), Left (28%), Right (27%) monitors
      const zoneRoll = nextPseudoRand();
      const spread = wideRange ? 1.0 : 0.55;
      let candidateU = 0;
      if (zoneRoll < 0.44) {
        candidateU = (nextPseudoRand() - 0.5) * 0.58 * spread;
      } else if (zoneRoll < 0.72) {
        candidateU = (-0.42 - nextPseudoRand() * 0.48) * spread;
      } else {
        candidateU = (0.42 + nextPseudoRand() * 0.48) * spread;
      }
      // Keep consecutive saccades varied (mix short reading hops and cross-screen glances)
      if (Math.abs(candidateU - fixationU) < 0.08) {
        candidateU = THREE.MathUtils.clamp(
          candidateU + (nextPseudoRand() > 0.5 ? 0.24 : -0.24),
          -0.9,
          0.9
        );
      }
      fixationU = candidateU;
      fixationV = (nextPseudoRand() - 0.5) * 0.68 * spread;
      // Irregular natural dwell times between 0.95s and 2.85s
      nextSaccadeAt = animTime + 0.95 + nextPseudoRand() * 1.9;
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        clock.getDelta();
        if (isSoftwareGl) {
          frameId = window.setTimeout(tick, 180);
        } else {
          frameId = requestAnimationFrame(tick);
        }
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.1);
      if (!pausedRef.current) {
        animTime += delta;
      }
      const elapsed = animTime;

      // Finish color interpolation (Wave Blue / Signal Orange / Dawn Ash / Obsidian / Nordic Teal)
      const finishDef = FINISH_COLORS[finishRef.current];
      _targetFinishColor.setHex(finishDef.hex);
      waveAccentMat.color.lerp(_targetFinishColor, 1 - Math.exp(-8 * delta));
      waveAccentMat.metalness = THREE.MathUtils.damp(
        waveAccentMat.metalness,
        finishDef.metalness,
        8,
        delta
      );

      // Studio backdrop & atmospheric fog live transition
      const backdropDef = BACKDROP_THEMES[backdropRef.current];
      _targetBackdropColor.setHex(backdropDef.hex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBackdropColor, 1 - Math.exp(-7 * delta));
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetBackdropColor, 1 - Math.exp(-7 * delta));
      }
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        backdropDef.dark ? 0.65 : 0.92,
        6,
        delta
      );
      floorShadowMat.opacity = THREE.MathUtils.damp(
        floorShadowMat.opacity,
        backdropDef.dark ? 0.22 : 0.48,
        6,
        delta
      );

      // Exploded inspection damping (always responds even when motion paused)
      const targetExplode = modeRef.current === 'exploded' ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 7, delta);
      lensBarrel.position.z = 0.036 + explodeFactor * 0.045;
      focusSleeve.position.z = 0.07 + explodeFactor * 0.09;
      lensDome.position.z = 0.07 + explodeFactor * 0.125;
      camRearCap.position.z = -0.044 - explodeFactor * 0.045;

      // 1. Hybrid Gaze Control + Website Reading / Camera Q&A Conversation:
      //    - calibration (default): follows cursor when active, else reads website text & converses with camera
      //    - sweep: follows cursor when active, else rhythmic L<->R sinusoidal sweep
      //    - cursor: cursor lock
      const nowMs = performance.now();
      const cursorRecentlyMoved =
        pointerNdc.active && nowMs - pointerNdc.lastMoveMs < 2400;
      const useCursorTarget =
        (modeRef.current === 'cursor' && pointerNdc.active) ||
        ((modeRef.current === 'calibration' ||
          modeRef.current === 'sweep') &&
          cursorRecentlyMoved);

      const convBeat = getConversationBeat(elapsed, interactionModeRef.current);

      // Resolve requested Human Workstation Activity into the 8-state Orchestrator:
      // IDLE, SPEAKING, LISTENING, TYPING, USING_MOUSE, LOOKING_AT_MONITOR,
      // LOOKING_AT_KEYBOARD, RETURNING_TO_IDLE (automatically bridged by orchestrator)
      const actOverride = activityModeRef.current;
      let requestedActivity: OperatorActivity = 'LOOKING_AT_MONITOR';
      if (actOverride === 'typing') {
        requestedActivity =
          elapsed % 7.5 > 6.1 ? 'LOOKING_AT_KEYBOARD' : 'TYPING';
      } else if (actOverride === 'mouse') {
        requestedActivity = 'USING_MOUSE';
      } else if (actOverride === 'speaking') {
        requestedActivity = 'SPEAKING';
      } else if (modeRef.current === 'exploded') {
        requestedActivity = 'IDLE';
      } else {
        if (convBeat.speaker === 'operator') {
          requestedActivity = 'SPEAKING';
        } else if (convBeat.speaker === 'camera') {
          requestedActivity = 'LISTENING';
        } else {
          // Research cycle: smooth mouse browsing, 10-finger touch typing, keyboard check & monitor inspection
          const subCycle = elapsed % 25.8;
          if (subCycle < 8.8) {
            requestedActivity = 'USING_MOUSE';
          } else if (subCycle < 12.2) {
            requestedActivity = 'TYPING';
          } else if (subCycle < 13.4) {
            requestedActivity = 'LOOKING_AT_KEYBOARD';
          } else {
            requestedActivity = 'LOOKING_AT_MONITOR';
          }
        }
      }

      const opSpeechTurn =
        convBeat.speaker === 'operator' || actOverride === 'speaking';
      const camSpeechTurn =
        convBeat.speaker === 'camera' && actOverride !== 'speaking';
      const isSpeechTurn = opSpeechTurn || camSpeechTurn;
      const activeSpeechLine = opSpeechTurn
        ? convBeat.operatorLine
        : convBeat.cameraLine;
      const turnSpeakerKey = opSpeechTurn
        ? 'op'
        : camSpeechTurn
          ? 'cam'
          : 'read';
      const speechTurnKey = `${turnSpeakerKey}:${activeSpeechLine}`;

      if (speechResetSeqRef.current !== lastHandledResetSeq) {
        lastHandledResetSeq = speechResetSeqRef.current;
        cancelSpeechAudio();
        speechController.reset();
        if (isSpeechTurn && voiceEnabledRef.current && !pausedRef.current) {
          startSpeechAudio(
            activeSpeechLine,
            opSpeechTurn ? 'operator' : 'camera'
          );
        }
      }

      if (speechTurnKey !== activeTurnKey) {
        activeTurnKey = speechTurnKey;
        cancelSpeechAudio();
        if (isSpeechTurn) {
          speechController.loadUtterance(
            speechTurnKey,
            activeSpeechLine,
            opSpeechTurn && actOverride === 'speaking'
          );
          if (voiceEnabledRef.current && !pausedRef.current) {
            startSpeechAudio(
              activeSpeechLine,
              opSpeechTurn ? 'operator' : 'camera'
            );
          }
        } else {
          speechController.interrupt();
        }
      }

      if (pausedRef.current !== lastPausedState) {
        lastPausedState = pausedRef.current;
        speechController.setPaused(pausedRef.current);
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try {
            if (pausedRef.current) window.speechSynthesis.pause();
            else if (voiceEnabledRef.current) window.speechSynthesis.resume();
          } catch {
            // Ignore SpeechSynthesis pause errors
          }
        }
      }

      if (voiceEnabledRef.current !== lastVoiceEnabledState) {
        lastVoiceEnabledState = voiceEnabledRef.current;
        if (voiceEnabledRef.current) {
          if (isSpeechTurn) {
            speechController.reset();
            if (!pausedRef.current) {
              startSpeechAudio(
                activeSpeechLine,
                opSpeechTurn ? 'operator' : 'camera'
              );
            }
          }
        } else {
          cancelSpeechAudio();
        }
      }

      // Single unified clock step driving audio sync, facial visemes, and progressive text
      const speechFrame = speechController.step(
        pausedRef.current ? 0 : delta,
        isSpeechTurn
      );
      const opIsSpeaking =
        opSpeechTurn &&
        !pausedRef.current &&
        speechFrame.playbackState === 'playing';
      const camSpeaking =
        camSpeechTurn &&
        !pausedRef.current &&
        speechFrame.playbackState === 'playing';

      if (!pausedRef.current) {
        let targetU = 0;
        let targetV = 0;
        let gazeResponsiveness = 9.5;

        if (useCursorTarget) {
          targetU = THREE.MathUtils.clamp(pointerNdc.x, -1, 1);
          targetV = THREE.MathUtils.clamp(pointerNdc.y, -0.8, 0.8);
          gazeResponsiveness = 8.4;
        } else if (modeRef.current === 'sweep') {
          targetU = Math.sin(elapsed * 0.68) * 0.92;
          targetV = Math.sin(elapsed * 1.36) * 0.24;
          gazeResponsiveness = 9.5;
        } else if (
          modeRef.current === 'calibration' &&
          !convBeat.lookAtCamera
        ) {
          // Reading/working gaze across Wikipedia (left), Nature Photo (center), and VS Code (right)
          const focusU =
            actOverride === 'typing'
              ? 0.66
              : actOverride === 'mouse'
                ? Math.sin(elapsed * 0.42) * 0.68
                : convBeat.readingU;
          const readingScanU = Math.sin(elapsed * 1.45) * 0.14;
          const readingScanV = Math.cos(elapsed * 0.92) * 0.05;
          targetU = THREE.MathUtils.clamp(focusU + readingScanU, -0.9, 0.88);
          targetV = THREE.MathUtils.clamp(
            convBeat.readingV + readingScanV,
            -0.7,
            0.7
          );
          gazeResponsiveness = 7.2;
        } else {
          if (elapsed >= nextSaccadeAt) {
            pickNextNaturalFixation(modeRef.current !== 'exploded');
          }
          const microDriftU =
            Math.sin(elapsed * 2.1) * 0.024 +
            Math.cos(elapsed * 4.7) * 0.008;
          const microDriftV =
            Math.sin(elapsed * 1.6) * 0.016 +
            Math.cos(elapsed * 3.9) * 0.006;

          targetU = THREE.MathUtils.clamp(fixationU + microDriftU, -0.94, 0.94);
          targetV = THREE.MathUtils.clamp(fixationV + microDriftV, -0.78, 0.78);
          gazeResponsiveness = 11.2;
        }

        gazeU = THREE.MathUtils.damp(gazeU, targetU, gazeResponsiveness, delta);
        gazeV = THREE.MathUtils.damp(gazeV, targetV, gazeResponsiveness, delta);
      }

      // Synchronized Physical Mouse, LMB/RMB Caps, Scroll Wheel & 3-Screen OS Cursor
      const mouseActive =
        (requestedActivity === 'USING_MOUSE' ||
          requestedActivity === 'LOOKING_AT_MONITOR') &&
        !pausedRef.current;
      const cursorVisible =
        mouseActive ||
        requestedActivity === 'TYPING' ||
        requestedActivity === 'LOOKING_AT_KEYBOARD' ||
        modeRef.current === 'cursor';

      const mouseFrame = mouseCursorController.step({
        delta,
        elapsed,
        paused: pausedRef.current,
        active: mouseActive,
        visible: cursorVisible,
        hasExternalTarget: useCursorTarget,
        externalNormU: pointerNdc.x,
        externalNormV: pointerNdc.y,
        autonomousNormU: gazeU,
        autonomousNormV: gazeV,
      });

      // Update physical 3D Mouse chassis, scroll wheel & independent LMB/RMB micro-button caps
      mouseGroup.position.set(
        mouseFrame.worldX,
        mouseFrame.worldY,
        mouseFrame.worldZ
      );
      mouseWheel.rotation.x = mouseFrame.scrollWheelAngle;
      mouseLmbCap.position.y =
        mouseLmbBaseY - (mouseFrame.leftClicking ? 0.0018 : 0);
      mouseRmbCap.position.y =
        mouseLmbBaseY - (mouseFrame.rightClicking ? 0.0018 : 0);

      // Keep Virtual OS Cursor 100% locked to the MouseCursorController projection
      virtualCursorState.visible = mouseFrame.visible;
      virtualCursorState.screen = mouseFrame.screen;
      virtualCursorState.u = mouseFrame.u;
      virtualCursorState.v = mouseFrame.v;
      virtualCursorState.clicking =
        mouseFrame.leftClicking || mouseFrame.rightClicking;
      virtualCursorState.clickButton = mouseFrame.clickButton;
      virtualCursorState.clickPulse = mouseFrame.leftClickPulse;
      virtualCursorState.rightClickPulse = mouseFrame.rightClickPulse;
      virtualCursorState.scrollOffset = mouseFrame.scrollOffset;

      // In cursor-locked or active mouse mode, align gaze & 3D reticle 1:1 with the live cursor
      const lockGazeToCursor =
        (requestedActivity === 'USING_MOUSE' || useCursorTarget) &&
        modeRef.current !== 'sweep';

      let activeScreen: 'left' | 'center' | 'right' = 'center';
      let screenU = 0.5;
      let screenV = 0.5;
      if (lockGazeToCursor) {
        activeScreen = mouseFrame.screen;
        screenU = mouseFrame.u;
        screenV = mouseFrame.v;
      } else {
        const mappedGaze = mapGlobalNormalizedToScreenUV(
          gazeU,
          gazeV,
          { uMin: 0.08, uMax: 0.92, vMin: 0.1, vMax: 0.9 },
          0.4
        );
        activeScreen = mappedGaze.screen;
        screenU = mappedGaze.u;
        screenV = mappedGaze.v;
      }

      const targetMon =
        activeScreen === 'left'
          ? leftMonitor
          : activeScreen === 'center'
            ? centerMonitor
            : rightMonitor;
      const screenPhi = (screenU - 0.5) * SCREEN_ARC_ANGLE;
      const hitRadius = CURVE_R - 0.004;
      _localMonitorHit.set(
        hitRadius * Math.sin(screenPhi),
        MONITOR_CENTER_Y + (screenV - 0.5) * MONITOR_H,
        -hitRadius * Math.cos(screenPhi)
      );
      _gazeTargetWorld.copy(_localMonitorHit);
      targetMon.localToWorld(_gazeTargetWorld);

      // Keep 3D reticle locked tangent to the active curved monitor surface
      reticleGroup.position.copy(_gazeTargetWorld);
      targetMon.getWorldQuaternion(reticleGroup.quaternion);
      _reticleLocalQuat.setFromAxisAngle(_upAxis, -screenPhi);
      reticleGroup.quaternion.multiply(_reticleLocalQuat);

      const rStyle = reticleStyleRef.current;
      reticleOpticalGroup.visible = rStyle === 'optical_ring';
      reticleCursorGroup.visible = rStyle === 'mouse_cursor';
      reticleDotGroup.visible = rStyle === 'precision_dot';
      reticlePulseGroup.visible = rStyle === 'heatmap_pulse';

      if (rStyle === 'heatmap_pulse') {
        const pPhase = (elapsed * 1.55) % 1;
        pulseRingOuter.scale.setScalar(0.82 + pPhase * 0.58);
        (pulseRingOuter.material as THREE.MeshBasicMaterial).opacity =
          (1 - pPhase) * 0.88;
        pulseRingMid.scale.setScalar(0.9 + Math.sin(elapsed * 4.2) * 0.12);
      } else if (rStyle === 'mouse_cursor') {
        cursorTipHalo.scale.setScalar(0.9 + Math.sin(elapsed * 4.5) * 0.18);
      }

      leftMonitorObj.screenMat.emissiveIntensity =
        activeScreen === 'left' ? 0.96 : 0.78;
      centerMonitorObj.screenMat.emissiveIntensity =
        activeScreen === 'center' ? 0.96 : 0.78;
      rightMonitorObj.screenMat.emissiveIntensity =
        activeScreen === 'right' ? 0.96 : 0.78;

      // Staggered lightweight 640x360 animated monitor canvas redraws with responsive GPU tiering
      const monitorStepInterval = isSoftwareGl
        ? 0.14
        : isMobileGpu
          ? 0.065
          : 0.036;
      if (monitorsDirtyRef.current) {
        monitorsDirtyRef.current = false;
        const modes = monitorModesRef.current;
        leftMonitorDrawer.draw(
          elapsed,
          resolveMonitorMode(modes.left, elapsed, 0),
          gazeU,
          gazeV,
          convBeat,
          virtualCursorState
        );
        centerMonitorDrawer.draw(
          elapsed,
          resolveMonitorMode(modes.center, elapsed, 2.5),
          gazeU,
          gazeV,
          convBeat,
          virtualCursorState
        );
        rightMonitorDrawer.draw(
          elapsed,
          resolveMonitorMode(modes.right, elapsed, 5.0),
          gazeU,
          gazeV,
          convBeat,
          virtualCursorState
        );
        lastMonitorStepTime = clock.elapsedTime;
      } else if (
        !pausedRef.current &&
        clock.elapsedTime - lastMonitorStepTime >= monitorStepInterval
      ) {
        lastMonitorStepTime = clock.elapsedTime;
        const modes = monitorModesRef.current;
        if (monitorDrawTurn === 0) {
          leftMonitorDrawer.draw(
            elapsed,
            resolveMonitorMode(modes.left, elapsed, 0),
            gazeU,
            gazeV,
            convBeat,
            virtualCursorState
          );
        } else if (monitorDrawTurn === 1) {
          centerMonitorDrawer.draw(
            elapsed,
            resolveMonitorMode(modes.center, elapsed, 2.5),
            gazeU,
            gazeV,
            convBeat,
            virtualCursorState
          );
        } else {
          rightMonitorDrawer.draw(
            elapsed,
            resolveMonitorMode(modes.right, elapsed, 5.0),
            gazeU,
            gazeV,
            convBeat,
            virtualCursorState
          );
        }
        monitorDrawTurn = (monitorDrawTurn + 1) % 3;
      }

      // Compute camera lens world position unconditionally so operator can make eye contact
      lensDome.getWorldPosition(_lensWorld);
      const shouldLookAtCamera =
        (convBeat.lookAtCamera || actOverride === 'speaking') &&
        !useCursorTarget &&
        modeRef.current === 'calibration' &&
        actOverride !== 'typing' &&
        actOverride !== 'mouse';
      lookCameraBlend = THREE.MathUtils.damp(
        lookCameraBlend,
        shouldLookAtCamera ? 1 : 0,
        5.8,
        delta
      );
      _operatorGazeWorld.lerpVectors(
        _gazeTargetWorld,
        _lensWorld,
        lookCameraBlend
      );

      // 2. Seated Operator: Unified 8-State Human Activity Orchestrator (9 channels)
      const prevKs = operator.getActiveKeystroke();
      operator.updateGazeAndBlink(_operatorGazeWorld, elapsed, delta, {
        mood: convBeat.mood as OperatorMood,
        isSpeaking: opIsSpeaking,
        speechIntensity: 0.85,
        headTiltRoll: convBeat.headTiltRoll,
        activity: requestedActivity,
        spokenText: activeSpeechLine,
        speechTimeSec: speechFrame.currentTimeSec,
        speechFrame: opSpeechTurn ? speechFrame : undefined,
        mouseOffsetX: mouseFrame.offsetX,
        mouseOffsetZ: mouseFrame.offsetZ,
        mouseClicking: mouseFrame.leftClicking,
        mouseRightClicking: mouseFrame.rightClicking,
        mouseScrolling: mouseFrame.scrolling,
        activeKeyWorldPos: keyWorldPositions[prevKs.keyIndex],
      });

      const currentOrchestratedState = operator.isLoaded()
        ? operator.getOrchestratorFrame().activeState
        : requestedActivity;
      if (currentOrchestratedState !== liveActivityRef.current) {
        liveActivityRef.current = currentOrchestratedState;
        setLiveActivity(currentOrchestratedState);
      }

      // Physical 3D Keycap Depression synced frame-for-frame with operator's active finger strike
      const ks = operator.getActiveKeystroke();
      const targetKeyIdx = ks.active && !pausedRef.current ? ks.keyIndex : -1;
      if (lastPressedKeyIdx >= 0 && lastPressedKeyIdx !== targetKeyIdx) {
        if (lastPressedKeyIdx < keycapBaseMatrices.length) {
          keycaps.setMatrixAt(
            lastPressedKeyIdx,
            keycapBaseMatrices[lastPressedKeyIdx]
          );
          keycaps.instanceMatrix.needsUpdate = true;
        }
        lastPressedKeyIdx = -1;
      }
      if (ks.active && !pausedRef.current) {
        const drop = ks.pressDepth * 0.0028;
        if (ks.keyIndex === 57) {
          escKey.position.y = 0.022 - drop;
          spacebar.position.y = spacebarBaseY;
          enterKey.position.y = enterBaseY;
        } else if (ks.keyIndex === 58) {
          spacebar.position.y = spacebarBaseY - drop;
          enterKey.position.y = enterBaseY;
          escKey.position.y = 0.022;
        } else if (ks.keyIndex === 59) {
          enterKey.position.y = enterBaseY - drop;
          spacebar.position.y = spacebarBaseY;
          escKey.position.y = 0.022;
        } else if (
          ks.keyIndex >= 0 &&
          ks.keyIndex < keycapBaseMatrices.length
        ) {
          spacebar.position.y = spacebarBaseY;
          enterKey.position.y = enterBaseY;
          escKey.position.y = 0.022;
          _keyOffsetMat.makeTranslation(0, -drop, 0);
          _keyPressMat.multiplyMatrices(
            _keyOffsetMat,
            keycapBaseMatrices[ks.keyIndex]
          );
          keycaps.setMatrixAt(ks.keyIndex, _keyPressMat);
          keycaps.instanceMatrix.needsUpdate = true;
          lastPressedKeyIdx = ks.keyIndex;
        }
      } else {
        escKey.position.y = THREE.MathUtils.damp(
          escKey.position.y,
          0.022,
          24,
          delta
        );
        spacebar.position.y = THREE.MathUtils.damp(
          spacebar.position.y,
          spacebarBaseY,
          24,
          delta
        );
        enterKey.position.y = THREE.MathUtils.damp(
          enterKey.position.y,
          enterBaseY,
          24,
          delta
        );
      }

      operator.getEyeWorldPositions(
        _leftPupilWorld,
        _rightPupilWorld,
        _eyeCenterWorld
      );

      // 3. OPTICAL CAMERA KINEMATICS DIRECTLY ABOVE THE 3 CURVED MONITORS
      if (!pausedRef.current) {
        const targetCarriageX = THREE.MathUtils.clamp(
          lookCameraBlend > 0.45 ? 0 : _gazeTargetWorld.x,
          -1.06,
          1.06
        );
        carriageX = THREE.MathUtils.damp(carriageX, targetCarriageX, 5.6, delta);
      }
      const rigArcAngle = Math.asin(
        THREE.MathUtils.clamp(carriageX / CURVE_R, -0.82, 0.82)
      );
      const rigArcZ = ARC_CENTER_Z - CURVE_R * Math.cos(rigArcAngle) + 0.006;
      cameraRigGroup.position.set(carriageX, CAMERA_MOUNT_Y, rigArcZ);
      cameraRigGroup.rotation.y = -rigArcAngle;

      // DOF 2: Gimbal yaw + pitch aimed straight onto _eyeCenterWorld (+ responsive nod when camera speaks)
      cameraRigGroup.updateMatrixWorld(true);
      _localCamTarget.copy(_eyeCenterWorld);
      cameraRigGroup.worldToLocal(_localCamTarget);

      const dx = _localCamTarget.x - gimbalYawGroup.position.x;
      const dy =
        _localCamTarget.y -
        (gimbalYawGroup.position.y + cameraPitchGroup.position.y);
      const dz = _localCamTarget.z - gimbalYawGroup.position.z;

      const cameraSpeakingNod = camSpeaking
        ? Math.sin(elapsed * 5.4) * 0.045
        : 0;
      const targetYaw = Math.atan2(dx, dz);
      const horizDist = Math.max(Math.hypot(dx, dz), 0.001);
      const targetPitch = -Math.atan2(dy, horizDist) + cameraSpeakingNod;

      gimbalYawGroup.rotation.y = THREE.MathUtils.damp(
        gimbalYawGroup.rotation.y,
        targetYaw,
        9.5,
        delta
      );
      cameraPitchGroup.rotation.x = THREE.MathUtils.damp(
        cameraPitchGroup.rotation.x,
        targetPitch,
        9.5,
        delta
      );

      // IR Ring brightness + LED Equalizer Bars + Acoustic Voice Rings when camera or character talks
      const opSpeaking = opIsSpeaking;
      const targetIrIntensity = camSpeaking
        ? 1.65 + Math.sin(elapsed * 8.5) * 0.4
        : lookCameraBlend > 0.5
          ? 1.15
          : 0.7;
      irLedMat.emissiveIntensity = THREE.MathUtils.damp(
        irLedMat.emissiveIntensity,
        targetIrIntensity,
        8,
        delta
      );

      for (let i = 0; i < camVoiceBarMeshes.length; i++) {
        const bar = camVoiceBarMeshes[i];
        const bMat = camVoiceBarMats[i];
        const barAmp = camSpeaking
          ? 0.75 + Math.abs(Math.sin(elapsed * 11 + i * 0.9)) * 1.65
          : 0.35;
        bar.scale.y = THREE.MathUtils.damp(bar.scale.y, barAmp, 14, delta);
        bMat.emissiveIntensity = THREE.MathUtils.damp(
          bMat.emissiveIntensity,
          camSpeaking ? 1.85 : 0.25,
          10,
          delta
        );
      }

      for (let i = 0; i < camVoiceRings.length; i++) {
        const ring = camVoiceRings[i];
        const rMat = camVoiceRingMats[i];
        if (camSpeaking) {
          const phase = (elapsed * 1.25 + i / 3) % 1;
          ring.position.z = 0.088 + phase * 0.24;
          ring.scale.setScalar(0.85 + phase * 1.45);
          rMat.opacity = (1 - phase) * 0.75;
        } else {
          rMat.opacity = THREE.MathUtils.damp(rMat.opacity, 0, 10, delta);
        }
      }

      // Position & animate Character Voice Wave Rings toward the camera lens
      opVoiceGroup.position.set(
        _eyeCenterWorld.x,
        _eyeCenterWorld.y - 0.065,
        _eyeCenterWorld.z - 0.055
      );
      opVoiceGroup.lookAt(_lensWorld);
      for (let i = 0; i < opVoiceRings.length; i++) {
        const oRing = opVoiceRings[i];
        const oMat = opVoiceRingMats[i];
        if (opSpeaking) {
          const phase = (elapsed * 1.2 + i / 3) % 1;
          oRing.position.z = 0.04 + phase * 0.18;
          oRing.scale.setScalar(0.75 + phase * 1.25);
          oMat.opacity = (1 - phase) * 0.72;
        } else {
          oMat.opacity = THREE.MathUtils.damp(oMat.opacity, 0, 10, delta);
        }
      }

      // Update floating 3D Hologram Speech Banner above the camera from unified speech clock
      const holoChanged =
        speechTurnKey !== lastHoloTurnKey ||
        speechFrame.activeWordIndex !== lastHoloWordIdx ||
        speechFrame.activeSentenceIndex !== lastHoloSentenceIdx ||
        speechFrame.playbackState !== lastHoloPlaybackState;
      if (
        holoChanged ||
        clock.elapsedTime - lastHoloDrawTime >= (isSoftwareGl ? 0.16 : 0.05)
      ) {
        lastHoloDrawTime = clock.elapsedTime;
        lastHoloTurnKey = speechTurnKey;
        lastHoloWordIdx = speechFrame.activeWordIndex;
        lastHoloSentenceIdx = speechFrame.activeSentenceIndex;
        lastHoloPlaybackState = speechFrame.playbackState;

        const holoSpeaker = opSpeechTurn
          ? 'operator'
          : camSpeechTurn
            ? 'camera'
            : 'reading';
        holoDrawer.draw(
          elapsed,
          holoSpeaker,
          activeSpeechLine,
          convBeat.mood,
          speechFrame.activeWordIndex,
          isSpeechTurn ? speechFrame : undefined
        );
      }
      holoBanner.getWorldPosition(_holoWorldPos);
      holoBanner.rotation.y =
        Math.atan2(
          camera.position.x - _holoWorldPos.x,
          camera.position.z - _holoWorldPos.z
        ) - cameraRigGroup.rotation.y;

      // Update & Toggle Optical Lock Beam (emerald pulse when camera responds) + Gaze Sightline
      lockBeamMat.color.lerp(
        camSpeaking ? _lockEmeraldColor : _lockBlueColor,
        1 - Math.exp(-9 * delta)
      );
      lockBeamMat.opacity = THREE.MathUtils.damp(
        lockBeamMat.opacity,
        camSpeaking ? 0.92 : 0.65,
        8,
        delta
      );

      lockBeam.visible = showBeamsRef.current;
      sightBeam.visible = showBeamsRef.current;
      if (showBeamsRef.current) {
        lensDome.getWorldPosition(_lensWorld);
        const lockPos = lockBeamGeo.attributes.position as THREE.BufferAttribute;
        lockPos.setXYZ(0, _lensWorld.x, _lensWorld.y, _lensWorld.z);
        lockPos.setXYZ(
          1,
          _rightPupilWorld.x,
          _rightPupilWorld.y,
          _rightPupilWorld.z
        );
        lockPos.needsUpdate = true;

        const sightPos = sightBeamGeo.attributes.position as THREE.BufferAttribute;
        sightPos.setXYZ(
          0,
          _eyeCenterWorld.x,
          _eyeCenterWorld.y,
          _eyeCenterWorld.z
        );
        sightPos.setXYZ(
          1,
          _operatorGazeWorld.x,
          _operatorGazeWorld.y,
          _operatorGazeWorld.z
        );
        sightPos.needsUpdate = true;
      }

      // Dynamic Camera Viewpoint Rig & Preset Choreography (yields immediately on OrbitControls drag)
      let targetFov = DESKTOP_FOV_DEG;
      if (followPresetRef.current) {
        const preset = activePresetRef.current;
        if (preset === 'behind_user') {
          computeBehindUserCameraPose(
            viewportW,
            viewportH,
            _gazeTargetWorld.x,
            _responsivePose,
            workstationDims,
            workstationFitPoints
          );
          _camGoalPos.copy(_responsivePose.position);
          _camGoalTarget.copy(_responsivePose.target);
          targetFov = _responsivePose.fov;
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-3.6 * delta));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-4.2 * delta));
        } else if (preset === 'camera_chase') {
          _camGoalPos.set(
            carriageX + Math.sin(rigArcAngle) * 0.28,
            CAMERA_MOUNT_Y + 0.25,
            rigArcZ - Math.cos(rigArcAngle) * 0.28
          );
          _camGoalTarget.set(_eyeCenterWorld.x * 0.65, 0.45, 0.78);
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.4 * delta));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.4 * delta));
        } else if (preset === 'camera_closeup') {
          _camGoalPos.set(
            carriageX + 0.22,
            CAMERA_MOUNT_Y + 0.15,
            rigArcZ + 0.34
          );
          _camGoalTarget.set(carriageX, CAMERA_MOUNT_Y + 0.08, rigArcZ + 0.02);
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.8 * delta));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.8 * delta));
        } else if (preset === 'operator_face') {
          _camGoalPos.set(0.14 + _eyeCenterWorld.x * 0.35, 0.54, 0.16);
          _camGoalTarget.set(
            _eyeCenterWorld.x,
            _eyeCenterWorld.y - 0.02,
            _eyeCenterWorld.z
          );
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.2 * delta));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.2 * delta));
        } else if (preset === 'hands_desk') {
          _camGoalPos.copy(CAMERA_PRESETS.hands_desk.pos);
          _camGoalTarget.copy(CAMERA_PRESETS.hands_desk.target);
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.4 * delta));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.4 * delta));
        } else if (transitionActiveRef.current) {
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.5 * delta));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.5 * delta));
          if (
            camera.position.distanceTo(_camGoalPos) < 0.01 &&
            controls.target.distanceTo(_camGoalTarget) < 0.01
          ) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            transitionActiveRef.current = false;
          }
        }
      } else if (transitionActiveRef.current) {
        camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.5 * delta));
        controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.5 * delta));
        if (
          camera.position.distanceTo(_camGoalPos) < 0.01 &&
          controls.target.distanceTo(_camGoalTarget) < 0.01
        ) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          transitionActiveRef.current = false;
        }
      }

      if (followPresetRef.current && Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6.0, delta);
        camera.updateProjectionMatrix();
      }

      if (mobileExplorationStateRef.current === 'RETURNING_TO_LOCKED') {
        const posDist = camera.position.distanceTo(_camGoalPos);
        const targetDist = controls.target.distanceTo(_camGoalTarget);
        const fovDiff = Math.abs(camera.fov - targetFov);
        if (posDist < 0.045 && targetDist < 0.045 && fovDiff < 0.35) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          if (fovDiff > 0.005) {
            camera.fov = targetFov;
            camera.updateProjectionMatrix();
          }
          transitionActiveRef.current = false;
          mobileStateMachineRef.current?.completeReturnToLocked();
        }
      }

      controls.update();

      // Smart room-wall collision clamping (prevents clipping outside office walls/floor/ceiling)
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, -2.95, 2.75);
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, -0.45, 2.28);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, -1.92, 4.15);
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -1.45, 1.45);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, -0.32, 1.35);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -1.25, 1.35);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelSpeechAudio();
      unsubscribePhotos();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      controls.removeEventListener('end', handleControlsEnd);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener(
        'pointercancel',
        handlePointerCancel
      );
      renderer.domElement.removeEventListener(
        'lostpointercapture',
        handlePointerCancel
      );
      renderer.domElement.removeEventListener(
        'touchcancel',
        handleTouchCancelDom
      );
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.domElement.removeEventListener(
        'pointerleave',
        handlePointerLeave
      );
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      window.removeEventListener('blur', handleWindowBlurOrHide);
      window.removeEventListener('scroll', refreshCanvasRect);
      document.removeEventListener('visibilitychange', handleWindowBlurOrHide);
      activeControlPointers.clear();
      controlsRef.current = null;
      rendererDomRef.current = null;
      controls.dispose();
      operator.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      shadowTex.dispose();
      oakTex.dispose();
      wallPlaqueTex.dispose();
      mugTex.dispose();
      notebookTex.dispose();
      waveloBadgeTex.dispose();
      leftMonitorDrawer.dispose();
      centerMonitorDrawer.dispose();
      rightMonitorDrawer.dispose();
      holoDrawer.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const cameraPresets: {
    id: CameraPresetId;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'behind_user',
      label: copy.camBehindUser,
      icon: <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'camera_chase',
      label: copy.camCameraChase,
      icon: <Video className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'camera_closeup',
      label: copy.camCameraMacro,
      icon: <Crosshair className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'overhead',
      label: copy.camOverhead,
      icon: <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'operator_face',
      label: copy.camOperatorFace,
      icon: <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'hands_desk',
      label: copy.camHandsDesk,
      icon: <Hand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />,
    },
  ];

  const activityOptions: {
    id: OperatorActivityMode;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'auto',
      label: copy.activityAuto,
      icon: <Shuffle className="w-3 h-3 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'typing',
      label: copy.activityTyping,
      icon: <Keyboard className="w-3 h-3 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'mouse',
      label: copy.activityMouse,
      icon: <Mouse className="w-3 h-3 shrink-0" aria-hidden="true" />,
    },
    {
      id: 'speaking',
      label: copy.activitySpeaking,
      icon: <MessageSquare className="w-3 h-3 shrink-0" aria-hidden="true" />,
    },
  ];

  const liveActivityLabel =
    liveActivity === 'TYPING' || liveActivity === 'typing'
      ? copy.statusTyping
      : liveActivity === 'LOOKING_AT_KEYBOARD'
        ? `${copy.statusTyping} · KB Gaze`
        : liveActivity === 'USING_MOUSE' || liveActivity === 'mouse'
          ? copy.statusMouse
          : liveActivity === 'SPEAKING' || liveActivity === 'speaking'
            ? copy.statusSpeaking
            : liveActivity === 'LISTENING'
              ? 'Listening'
              : liveActivity === 'RETURNING_TO_IDLE'
                ? 'Settling'
                : liveActivity === 'IDLE' || liveActivity === 'idle'
                  ? 'Idle'
                  : copy.statusReading;

  const interactionOptions: { id: InteractionMoodMode; label: string }[] = [
    { id: 'auto', label: copy.storyAuto },
    { id: 'curious', label: copy.storyCurious },
    { id: 'happy', label: copy.storyHappy },
    { id: 'sad', label: copy.storySad },
  ];

  const finishOptions: {
    id: FinishThemeId;
    label: string;
    swatchClass: string;
  }[] = [
    { id: 'wave', label: copy.finishWave, swatchClass: 'bg-[#1D5B8C]' },
    { id: 'orange', label: copy.finishOrange, swatchClass: 'bg-[#EA580C]' },
    {
      id: 'ash',
      label: copy.finishAsh,
      swatchClass: 'bg-[#D0D8E2] border border-dawn-400',
    },
    { id: 'obsidian', label: copy.finishObsidian, swatchClass: 'bg-[#1E293B]' },
    { id: 'teal', label: copy.finishTeal, swatchClass: 'bg-[#0F766E]' },
  ];

  const backdropOptions: {
    id: BackdropThemeId;
    label: string;
    swatchClass: string;
  }[] = [
    {
      id: 'dawn',
      label: copy.backdropDawn,
      swatchClass: 'bg-[#EDF1F5] border border-dawn-300',
    },
    {
      id: 'gallery',
      label: copy.backdropGallery,
      swatchClass: 'bg-white border border-dawn-300',
    },
    { id: 'lab', label: copy.backdropLab, swatchClass: 'bg-[#0B1623]' },
    {
      id: 'warm',
      label: copy.backdropWarm,
      swatchClass: 'bg-[#E8E2D8] border border-dawn-400',
    },
  ];

  const reticleOptions: { id: ReticleStyleId; label: string }[] = [
    { id: 'optical_ring', label: copy.reticleOptical },
    { id: 'mouse_cursor', label: copy.reticleCursor },
    { id: 'precision_dot', label: copy.reticleDot },
    { id: 'heatmap_pulse', label: copy.reticlePulse },
  ];

  const monitorFeedOptions: { id: MonitorContentMode; label: string }[] = [
    { id: 'website', label: copy.feedWebsite },
    { id: 'web_showcase', label: copy.feedWebShowcase },
    { id: 'dialogue', label: copy.feedDialogue },
    { id: 'code', label: copy.feedCode },
    { id: 'math', label: copy.feedMath },
    { id: 'eye_scan', label: copy.feedEyeScan },
    { id: 'video', label: copy.feedVideo },
    { id: 'diagram', label: copy.feedDiagram },
    { id: 'random', label: copy.feedRandom },
  ];

  const perMonitorRows: {
    key: string;
    title: string;
    value: MonitorContentMode;
    onChange: (val: MonitorContentMode) => void;
  }[] = [
    {
      key: 'left',
      title: copy.monitorLeft,
      value: leftMonitorMode,
      onChange: setLeftMonitorMode,
    },
    {
      key: 'center',
      title: copy.monitorCenter,
      value: centerMonitorMode,
      onChange: setCenterMonitorMode,
    },
    {
      key: 'right',
      title: copy.monitorRight,
      value: rightMonitorMode,
      onChange: setRightMonitorMode,
    },
  ];

  const allMonitorsRandom =
    leftMonitorMode === 'random' &&
    centerMonitorMode === 'random' &&
    rightMonitorMode === 'random';

  return (
    <div className="w-full border-b border-dawn-300 bg-[#edf1f5] select-none">
      {/* External Top Quick Toggle Bar (No coordinates overlay on 3D stage) */}
      <div className="border-b border-dawn-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Eye className="w-4 h-4 text-wave-700 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-medium text-dawn-900 truncate">
              {copy.badge}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dawn-300 bg-dawn-100 text-xs font-medium text-dawn-800 hover:border-wave-700 hover:text-wave-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.resumeLabel}</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.pauseLabel}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setVoiceEnabled((prev) => !prev)}
              aria-pressed={voiceEnabled}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 ${
                voiceEnabled
                  ? 'border-wave-700 bg-wave-50 text-wave-800'
                  : 'border-dawn-300 bg-dawn-50 text-dawn-700 hover:border-wave-700 hover:text-wave-800'
              }`}
            >
              {voiceEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.voiceOnLabel ?? 'Voice On'}</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.voiceOffLabel ?? 'Voice Muted'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setControlsCollapsed((prev) => !prev)}
              aria-expanded={!controlsCollapsed}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dawn-300 bg-dawn-50 text-xs font-medium text-dawn-800 hover:border-wave-700 hover:text-wave-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {controlsCollapsed ? copy.showControls : copy.hideControls}
              </span>
              {controlsCollapsed ? (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width / Full-Viewport 3D WebGL Stage (Desktop double-click toggles 3D lock; Mobile double-tap enters timed Smart Exploration) */}
      <div
        onDoubleClick={() => {
          if (webglUnavailable) return;
          if (performance.now() - lastTouchToggleMsRef.current < 450) return;
          activateExploration(true);
        }}
        onTouchStartCapture={(e) => {
          if (webglUnavailable) return;
          const touch = e.touches[0];
          if (!touch) return;
          touchDoubleTapRef.current.onTouchStart({
            x: touch.clientX,
            y: touch.clientY,
            timeMs: performance.now(),
            touchCount: e.touches.length,
          });
        }}
        onTouchMoveCapture={(e) => {
          const touch = e.touches[0];
          if (!touch) return;
          touchDoubleTapRef.current.onTouchMove({
            x: touch.clientX,
            y: touch.clientY,
            timeMs: performance.now(),
            touchCount: e.touches.length,
          });
        }}
        onTouchEndCapture={(e) => {
          if (webglUnavailable) return;
          const touch = e.changedTouches[0];
          if (!touch) return;
          const isDoubleTap = touchDoubleTapRef.current.onTouchEnd({
            x: touch.clientX,
            y: touch.clientY,
            timeMs: performance.now(),
            touchCount: e.touches.length,
          });
          if (isDoubleTap) {
            lastTouchToggleMsRef.current = performance.now();
            activateExploration(true);
          }
        }}
        onTouchCancelCapture={() => {
          touchDoubleTapRef.current.onTouchCancel();
        }}
        style={{
          touchAction: controlsInteractive ? 'none' : 'pan-y',
        }}
        className="relative w-full h-[calc(100svh-7.25rem)] min-h-[260px] [@media(min-width:640px)_and_(min-height:600px)]:min-h-[540px] lg:h-[calc(100svh-4rem)] bg-dawn-200 overflow-hidden"
      >
        <div
          ref={mountRef}
          className={`w-full h-full ${
            controlsInteractive
              ? 'cursor-grab active:cursor-grabbing'
              : 'cursor-pointer'
          }`}
        />

        {/* Initial Mobile Frosted-Glass Discoverability Hint (Non-intercepting) */}
        <MobileExploreGlassHint
          mounted={discoverHintMounted}
          visible={discoverHintVisible}
          title={copy.mobileDiscoverTitle}
          subtitle={copy.mobileDiscoverSubtitle}
        />

        {/* Scroll-Safe Shield when locked (Double-click / double-tap enters 3D orbit/zoom; single scroll/swipe scrolls page) */}
        {!controlsInteractive && !webglUnavailable && (
          <div
            style={{ touchAction: 'pan-y' }}
            className="absolute inset-0 z-10 pointer-events-auto cursor-pointer"
          >
            {!hudVisible && (
              <div className="flex h-full items-end justify-center pb-4 px-4 pointer-events-none">
                <div className="rounded-lg bg-[#081523]/84 border border-white/20 px-3.5 py-2 text-[11px] font-medium text-white shadow-sm">
                  {isMobileViewport
                    ? (copy.mobileTouchLockHint ?? copy.touchLockHint)
                    : copy.touchLockHint}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active 3D Interaction Indicator / Lock Button */}
        {controlsInteractive && !webglUnavailable && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIs3dInteractive(false);
              mobileStateMachineRef.current?.requestManualLock();
            }}
            onDoubleClick={(e) => e.stopPropagation()}
            onTouchEndCapture={(e) => e.stopPropagation()}
            className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-lg bg-[#081523]/90 border border-white/25 px-3 py-1.5 text-xs font-medium text-white shadow-md hover:bg-wave-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Unlock className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
            <span>
              {mobileExploreActive
                ? (copy.mobileExploreExitLabel ?? copy.touchExitLabel)
                : copy.touchExitLabel}
            </span>
          </button>
        )}

        {/* Sleek Collapsible Translucent HUD Dock inside bottom of 3D Stage (Zero backdrop-filter over WebGL) */}
        {!webglUnavailable && glbLoaded && (
          <div
            onClick={(e) => e.stopPropagation()}
            onDoubleClick={(e) => e.stopPropagation()}
            onTouchStartCapture={(e) => e.stopPropagation()}
            onTouchMoveCapture={(e) => e.stopPropagation()}
            onTouchEndCapture={(e) => e.stopPropagation()}
            className="absolute inset-x-3 bottom-3 z-20 flex flex-col items-center gap-1.5 pointer-events-none"
          >
            {hudVisible ? (
              <div className="pointer-events-auto w-full max-w-[1060px] rounded-xl bg-[#071422]/86 border border-white/18 px-3 py-2 text-white shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Live Activity Status & Workstation Mode Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-white/8 border border-white/12 px-2 py-1 text-[11px] font-medium text-sky-200">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{liveActivityLabel}</span>
                    </span>

                    <div className="inline-flex items-center gap-0.5 rounded-lg bg-white/6 p-0.5 border border-white/12">
                      {activityOptions.map((act) => {
                        const active = activityMode === act.id;
                        return (
                          <button
                            key={act.id}
                            type="button"
                            onClick={() => {
                              setIsPaused(false);
                              setActivityMode(act.id);
                            }}
                            aria-pressed={active}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-wave-600 text-white shadow-xs'
                                : 'text-slate-300 hover:text-white hover:bg-white/8'
                            }`}
                          >
                            {act.icon}
                            <span>{act.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quick Camera Angle Presets */}
                  <div className="flex flex-wrap items-center gap-1">
                    {cameraPresets.map((preset) => {
                      const active = activePreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => triggerPreset(preset.id)}
                          aria-pressed={active}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-sky-500/25 border border-sky-300/50 text-white'
                              : 'border border-transparent text-slate-300 hover:text-white hover:bg-white/8'
                          }`}
                        >
                          {preset.icon}
                          <span className="hidden sm:inline">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Viewport Action Controls + HUD Collapse */}
                  <div className="flex items-center gap-1.5">
                    {!controlsInteractive && (
                      <button
                        type="button"
                        onClick={() => activateExploration(false)}
                        className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 px-2 py-1 text-[11px] font-medium text-sky-100 whitespace-nowrap"
                        title={copy.touchLockHint}
                      >
                        <Lock className="w-3 h-3" aria-hidden="true" />
                        <span className="hidden md:inline">3D</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setHudVisible(false)}
                      title={copy.hudHide}
                      aria-label={copy.hudHide}
                      className="inline-flex items-center gap-1 rounded-md bg-white/8 hover:bg-white/18 border border-white/12 px-2 py-1 text-[11px] font-medium text-slate-200 whitespace-nowrap"
                    >
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="hidden lg:inline">{copy.hudHide}</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setHudVisible(true)}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-[#071422]/85 border border-white/20 px-3 py-1.5 text-[11px] font-medium text-white shadow-lg hover:bg-[#0c2136]"
              >
                <ChevronUp className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                <span>{copy.hudShow}</span>
              </button>
            )}
          </div>
        )}

        {/* Optical Eye-Scan Loading Overlay while GLB Rig Initializes */}
        {!glbLoaded && !webglUnavailable && (
          <EyeTrackingLoader
            variant="viewport"
            progress={glbProgress}
            title={loaderCopy.title}
            subtitle={loaderCopy.subtitle}
          />
        )}

        {/* WebGL unavailable fallback */}
        {webglUnavailable && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-dawn-200 text-dawn-800">
            <p className="font-display text-lg font-semibold">
              {copy.fallbackTitle}
            </p>
            <p className="text-sm text-dawn-600 mt-1 max-w-sm">
              {copy.fallbackBody}
            </p>
          </div>
        )}
      </div>

      {/* External Collapsible Architectural Studio Control Deck (Hidden by default) */}
      {!controlsCollapsed && (
        <div className="border-t border-dawn-200 bg-dawn-50">
          <div className="mx-auto max-w-[1200px] p-4 sm:p-6 space-y-5">
          {/* Row 1: Camera Viewpoints + Rays / Reset */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="block text-xs font-medium text-dawn-600">
                {copy.cameraLabel}
              </span>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                {cameraPresets.map((preset) => {
                  const active = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => triggerPreset(preset.id)}
                      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 ${
                        active
                          ? 'bg-wave-700 text-white border-wave-700 shadow-xs'
                          : 'bg-white text-dawn-800 border-dawn-300 hover:border-wave-600 hover:text-wave-800'
                      }`}
                    >
                      {preset.icon}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:self-end">
              <button
                type="button"
                onClick={() => setShowBeams((prev) => !prev)}
                aria-pressed={showBeams}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 ${
                  showBeams
                    ? 'bg-wave-50 text-wave-800 border-wave-200'
                    : 'bg-white text-dawn-600 border-dawn-300 hover:text-dawn-900'
                }`}
              >
                {showBeams ? (
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copy.beamsLabel}</span>
              </button>

              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-dawn-300 bg-white text-xs font-medium text-dawn-700 hover:border-wave-700 hover:text-wave-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.resetView}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Motion Mode + Monitor Pointer Style */}
          <div className="pt-4 border-t border-dawn-200 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Motion Mode */}
            <div className="lg:col-span-7 space-y-2">
              <span className="block text-xs font-medium text-dawn-600">
                {copy.modeLabel}
              </span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-dawn-200 border border-dawn-300 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(false);
                    setMode('calibration');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'calibration'
                      ? 'bg-white text-wave-800 shadow-xs'
                      : 'text-dawn-600 hover:text-dawn-900'
                  }`}
                >
                  {copy.modeCalibration}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(false);
                    setMode('sweep');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'sweep'
                      ? 'bg-white text-wave-800 shadow-xs'
                      : 'text-dawn-600 hover:text-dawn-900'
                  }`}
                >
                  {copy.modeSweep}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(false);
                    setMode('cursor');
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'cursor'
                      ? 'bg-white text-wave-800 shadow-xs'
                      : 'text-dawn-600 hover:text-dawn-900'
                  }`}
                >
                  {copy.modeCursor}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('exploded')}
                  className={`inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mode === 'exploded'
                      ? 'bg-white text-wave-800 shadow-xs'
                      : 'text-dawn-600 hover:text-dawn-900'
                  }`}
                >
                  <MoveHorizontal className="w-3 h-3" aria-hidden="true" />
                  <span>{copy.modeExploded}</span>
                </button>
              </div>
            </div>

            {/* Monitor Pointer Style */}
            <div className="lg:col-span-5 space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-dawn-600">
                <MousePointer2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.reticleLabel}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {reticleOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setReticleStyle(item.id)}
                    aria-pressed={reticleStyle === item.id}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      reticleStyle === item.id
                        ? 'bg-wave-700 text-white border-wave-700 shadow-xs'
                        : 'bg-white text-dawn-700 border-dawn-300 hover:border-wave-600'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2B: Character ↔ Camera Q&A, Workstation Activity & Facial Mood Controls */}
          <div className="pt-4 border-t border-dawn-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-dawn-600">
                <MessageSquare className="w-3.5 h-3.5 text-wave-700" aria-hidden="true" />
                <span>{copy.storyLabel}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {interactionOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setIsPaused(false);
                      setMode('calibration');
                      setInteractionMode(opt.id);
                    }}
                    aria-pressed={interactionMode === opt.id}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      interactionMode === opt.id
                        ? 'bg-wave-700 text-white border-wave-700 shadow-xs'
                        : 'bg-white text-dawn-700 border-dawn-300 hover:border-wave-600'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-dawn-600">
                <Hand className="w-3.5 h-3.5 text-wave-700" aria-hidden="true" />
                <span>{copy.activityLabel}</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {activityOptions.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setIsPaused(false);
                      setActivityMode(act.id);
                    }}
                    aria-pressed={activityMode === act.id}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activityMode === act.id
                        ? 'bg-wave-700 text-white border-wave-700 shadow-xs'
                        : 'bg-white text-dawn-700 border-dawn-300 hover:border-wave-600'
                    }`}
                  >
                    {act.icon}
                    <span>{act.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Hardware Finish (incl. Orange) & Studio Background */}
          <div className="pt-4 border-t border-dawn-200 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Hardware Finish Swatches */}
            <div className="md:col-span-7 space-y-2">
              <span className="block text-xs font-medium text-dawn-600">
                {copy.finishLabel}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {finishOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFinish(item.id)}
                    aria-pressed={finish === item.id}
                    className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      finish === item.id
                        ? 'bg-white text-wave-800 border-wave-700 shadow-xs'
                        : 'bg-white/70 text-dawn-700 border-dawn-300 hover:border-dawn-400'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-3 h-3 rounded-sm shrink-0 ${item.swatchClass}`}
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Studio Background Color Swatches */}
            <div className="md:col-span-5 space-y-2">
              <span className="block text-xs font-medium text-dawn-600">
                {copy.backdropLabel}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {backdropOptions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBackdrop(item.id)}
                    aria-pressed={backdrop === item.id}
                    className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      backdrop === item.id
                        ? 'bg-white text-wave-800 border-wave-700 shadow-xs'
                        : 'bg-white/70 text-dawn-700 border-dawn-300 hover:border-dawn-400'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-3 h-3 rounded-full shrink-0 ${item.swatchClass}`}
                    />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 4: Per-Monitor Animated Live Feeds & All-Random */}
          <div className="pt-4 border-t border-dawn-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-medium text-dawn-700">
                <Monitor className="w-3.5 h-3.5 text-wave-700" aria-hidden="true" />
                <span>{copy.monitorsLabel}</span>
              </span>

              <button
                type="button"
                onClick={handleRandomizeAllMonitors}
                aria-pressed={allMonitorsRandom}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  allMonitorsRandom
                    ? 'bg-wave-700 text-white border-wave-700 shadow-xs'
                    : 'bg-white text-dawn-800 border-dawn-300 hover:border-wave-700 hover:text-wave-800'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.monitorAllRandom}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {perMonitorRows.map((mon) => (
                <div
                  key={mon.key}
                  className="rounded-lg border border-dawn-200 bg-white p-3 space-y-2"
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-wide text-dawn-600">
                    {mon.title}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {monitorFeedOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => mon.onChange(opt.id)}
                        aria-pressed={mon.value === opt.id}
                        className={`px-2 py-1 rounded-md border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                          mon.value === opt.id
                            ? 'bg-wave-700 text-white border-wave-700'
                            : 'bg-dawn-50 text-dawn-700 border-dawn-200 hover:border-wave-500'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-dawn-600 pt-1">{copy.hint}</p>
          </div>
        </div>
      )}
    </div>
  );
};
