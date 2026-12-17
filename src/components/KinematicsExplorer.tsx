import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  EyeOff,
  Layers,
  Monitor,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { EyeTrackingLoader } from './EyeTrackingLoader';
import { createRealisticOperator } from './realisticOperator';
import {
  createDeviceWaveloBadgeTexture,
  createDynamicMonitorDrawer,
  createNotebookPageTexture,
  createOakDeskTexture,
  createSoftContactShadowTexture,
  createWavelotMugTexture,
} from './eyeTrackerTextures';
import {
  createPccrReticleOverlayTexture,
  createSensorWaferTexture,
} from './kinematicsSceneHelpers';
import {
  createDownloadedCameraPod,
  createDownloadedEyeAnatomyRig,
} from './productSceneModels';
import {
  mapGlobalNormalizedToScreenUV,
  TRIPLE_MONITOR_LAYOUT,
} from './mouseCursorController';

export interface ProductBreakdownStage {
  index: string;
  eyebrow: string;
  title: string;
  summary: string;
  specs: { label: string; value: string }[];
  motionNote: string;
}

interface KinematicsExplorerProps {
  subtitle: string;
  title: string;
  lead: string;
  stages: ProductBreakdownStage[];
  language?: 'en' | 'nl';
}

type FinishThemeId = 'orange' | 'wave' | 'ash' | 'obsidian' | 'teal';
type BackdropThemeId = 'dawn' | 'gallery' | 'lab' | 'warm';

const FINISH_COLORS: Record<
  FinishThemeId,
  { hex: number; metalness: number; labelEn: string; labelNl: string; swatch: string }
> = {
  orange: {
    hex: 0xe86f1a,
    metalness: 0.28,
    labelEn: 'Signal Orange',
    labelNl: 'Signaal Oranje',
    swatch: 'bg-[#E86F1A]',
  },
  wave: {
    hex: 0x1d5b8c,
    metalness: 0.68,
    labelEn: 'Wave Blue',
    labelNl: 'Wave Blauw',
    swatch: 'bg-[#1D5B8C]',
  },
  ash: {
    hex: 0xcbd5e1,
    metalness: 0.45,
    labelEn: 'Dawn Ash',
    labelNl: 'Dawn As',
    swatch: 'bg-[#CBD5E1] border border-dawn-400',
  },
  obsidian: {
    hex: 0x1e293b,
    metalness: 0.72,
    labelEn: 'Obsidian',
    labelNl: 'Obsidiaan',
    swatch: 'bg-[#1E293B]',
  },
  teal: {
    hex: 0x0f766e,
    metalness: 0.6,
    labelEn: 'Nordic Teal',
    labelNl: 'Nordisch Groen',
    swatch: 'bg-[#0F766E]',
  },
};

const BACKDROP_THEMES: Record<
  BackdropThemeId,
  { hex: number; dark: boolean; labelEn: string; labelNl: string; swatch: string }
> = {
  dawn: {
    hex: 0xedf1f5,
    dark: false,
    labelEn: 'Dawn Ash',
    labelNl: 'Dawn As',
    swatch: 'bg-[#EDF1F5] border border-dawn-300',
  },
  gallery: {
    hex: 0xf8fafc,
    dark: false,
    labelEn: 'Studio White',
    labelNl: 'Studio Wit',
    swatch: 'bg-white border border-dawn-300',
  },
  lab: {
    hex: 0x0b1623,
    dark: true,
    labelEn: 'Optical Lab',
    labelNl: 'Optisch Lab',
    swatch: 'bg-[#0B1623]',
  },
  warm: {
    hex: 0xe8e2d8,
    dark: false,
    labelEn: 'Warm Clay',
    labelNl: 'Warm Klei',
    swatch: 'bg-[#E8E2D8] border border-dawn-400',
  },
};

// Module-scope reusable math objects (zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _targetFinishColor = new THREE.Color();
const _targetBackdropColor = new THREE.Color();
const _leftPupilWorld = new THREE.Vector3(-0.033, 0.44, 0.48);
const _rightPupilWorld = new THREE.Vector3(0.033, 0.44, 0.48);
const _eyeCenterWorld = new THREE.Vector3(0, 0.44, 0.48);
const _gazeTargetWorld = new THREE.Vector3(0, 0.37, -0.33);
const _localMonitorHit = new THREE.Vector3();
const _localCamTarget = new THREE.Vector3();
const _lensWorld = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3(0.95, 0.92, 1.48);
const _camGoalTarget = new THREE.Vector3(0, 0.44, 0.05);
const _eyeLookLocal = new THREE.Vector3();

/**
 * Product Engineering Interactive 3D Inspection Workbench.
 * Mirrors the Home Page studio workstation (Dawn Ash studio lighting, Scandinavian light-oak
 * desk, seated photorealistic `operator.glb`, and 3 live animated monitors) enhanced with:
 * - Downloaded Poly Haven CC0 industrial optical camera (`security_camera_02.gltf`)
 * - Downloaded BodyParts3D 21-part anatomical eyeball (`eye_anatomy.glb`) for Stage 04 macro view
 * - Stage-choreographed scroll + click camera transitions across all 6 hardware breakdown stages
 */
export const KinematicsExplorer: React.FC<KinematicsExplorerProps> = ({
  subtitle,
  title,
  lead,
  stages,
  language = 'en',
}) => {
  const isNl = language === 'nl';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [activeStage, setActiveStage] = useState(0);
  const [manualZone, setManualZone] = useState<'auto' | 'left' | 'center' | 'right'>('auto');
  const [finish, setFinish] = useState<FinishThemeId>('orange');
  const [backdrop, setBackdrop] = useState<BackdropThemeId>('dawn');
  const [showBeams, setShowBeams] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [orbitOverride, setOrbitOverride] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const [loadProgress, setLoadProgress] = useState(0);
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  const [telemetry, setTelemetry] = useState({
    railMm: 0,
    yawDeg: 0,
    pitchDeg: -14,
    headYawDeg: 0,
    explodePct: 0,
  });

  const sceneStateRef = useRef({
    stage: 0,
    manualZone: 'auto' as 'auto' | 'left' | 'center' | 'right',
    finish: 'orange' as FinishThemeId,
    backdrop: 'dawn' as BackdropThemeId,
    showBeams: true,
    isPaused: false,
    forceCameraFly: true,
    userOrbiting: false,
    onTelemetry: (
      railMm: number,
      yawDeg: number,
      pitchDeg: number,
      headYawDeg: number,
      explodePct: number
    ) => {
      setTelemetry({ railMm, yawDeg, pitchDeg, headYawDeg, explodePct });
    },
    onUserDragStart: () => {
      setOrbitOverride(true);
    },
  });

  useEffect(() => {
    sceneStateRef.current.stage = activeStage;
    sceneStateRef.current.forceCameraFly = true;
    sceneStateRef.current.userOrbiting = false;
    setOrbitOverride(false);
  }, [activeStage]);

  useEffect(() => {
    sceneStateRef.current.manualZone = manualZone;
  }, [manualZone]);

  useEffect(() => {
    sceneStateRef.current.finish = finish;
  }, [finish]);

  useEffect(() => {
    sceneStateRef.current.backdrop = backdrop;
  }, [backdrop]);

  useEffect(() => {
    sceneStateRef.current.showBeams = showBeams;
  }, [showBeams]);

  useEffect(() => {
    sceneStateRef.current.isPaused = isPaused;
  }, [isPaused]);

  // Desktop-only scroll sync so mobile card tapping never fights sticky layout
  useEffect(() => {
    let rafId = 0;

    const evaluateScroll = () => {
      if (window.innerWidth < 1024) return;
      const targetLine = window.innerHeight * 0.44;
      let bestIdx = 0;
      let bestDist = Infinity;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const mid = rect.top + rect.height * 0.45;
        const dist = Math.abs(mid - targetLine);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      const firstRect = cardRefs.current[0]?.getBoundingClientRect();
      const lastRect = cardRefs.current[stages.length - 1]?.getBoundingClientRect();
      if (firstRect && lastRect) {
        if (
          firstRect.top < window.innerHeight * 0.78 &&
          lastRect.bottom > window.innerHeight * 0.15
        ) {
          setActiveStage((prev) => (prev !== bestIdx ? bestIdx : prev));
        }
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(evaluateScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [stages.length]);

  const handleSelectStage = (idx: number, scrollToCard = false) => {
    const clamped = Math.max(0, Math.min(stages.length - 1, idx));
    setActiveStage(clamped);
    sceneStateRef.current.stage = clamped;
    sceneStateRef.current.forceCameraFly = true;
    sceneStateRef.current.userOrbiting = false;
    setOrbitOverride(false);

    if (scrollToCard && window.innerWidth >= 1024) {
      const card = cardRefs.current[clamped];
      if (card) {
        const top =
          card.getBoundingClientRect().top +
          window.scrollY -
          Math.max(110, window.innerHeight * 0.24);
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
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

    const w = Math.max(container.clientWidth, 280);
    const h = Math.max(container.clientHeight, 260);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BACKDROP_THEMES.dawn.hex);
    scene.fog = new THREE.FogExp2(BACKDROP_THEMES.dawn.hex, 0.085);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.04, 30);
    camera.position.set(1.06, 0.92, 1.54);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04
    ).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Home-Page-Grade 3-Point Warm/Cool Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf3f7fb, 0xc3cdd8, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ee, 1.5);
    keyLight.position.set(2.8, 4.2, 3.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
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

    const rimLight = new THREE.DirectionalLight(0x9bc4e8, 0.72);
    rimLight.position.set(-2.8, 2.2, -2.4);
    scene.add(rimLight);

    const faceFillLight = new THREE.DirectionalLight(0xf6f9fc, 0.92);
    faceFillLight.position.set(1.1, 1.65, -2.6);
    scene.add(faceFillLight);

    // Procedural Textures matching Home Page + Macro Diagnostics
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shadowTex = createSoftContactShadowTexture();
    const oakTex = createOakDeskTexture();
    oakTex.anisotropy = maxAniso;
    const mugTex = createWavelotMugTexture();
    mugTex.anisotropy = maxAniso;
    const notebookTex = createNotebookPageTexture();
    notebookTex.anisotropy = maxAniso;
    const waveloBadgeTex = createDeviceWaveloBadgeTexture();
    waveloBadgeTex.anisotropy = maxAniso;
    const waferTex = createSensorWaferTexture();
    waferTex.anisotropy = maxAniso;
    const pccrTex = createPccrReticleOverlayTexture();
    pccrTex.anisotropy = maxAniso;

    const leftMonitorDrawer = createDynamicMonitorDrawer('NODE L-01');
    leftMonitorDrawer.texture.anisotropy = maxAniso;
    const centerMonitorDrawer = createDynamicMonitorDrawer('NODE C-02');
    centerMonitorDrawer.texture.anisotropy = maxAniso;
    const rightMonitorDrawer = createDynamicMonitorDrawer('NODE R-03');
    rightMonitorDrawer.texture.anisotropy = maxAniso;

    // Shared PBR Materials
    const waveAccentMat = new THREE.MeshStandardMaterial({
      color: FINISH_COLORS.orange.hex,
      roughness: 0.36,
      metalness: FINISH_COLORS.orange.metalness,
    });
    const brushedAlumMat = new THREE.MeshStandardMaterial({
      color: 0xd5dde6,
      roughness: 0.28,
      metalness: 0.84,
    });
    const darkAnodizedMat = new THREE.MeshStandardMaterial({
      color: 0x16212d,
      roughness: 0.42,
      metalness: 0.62,
    });
    const matteObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x1e2833,
      roughness: 0.72,
      metalness: 0.14,
    });
    const steelRollerMat = new THREE.MeshStandardMaterial({
      color: 0xe6ecf2,
      roughness: 0.18,
      metalness: 0.94,
    });
    const deskOakMat = new THREE.MeshStandardMaterial({
      map: oakTex,
      color: 0xffffff,
      roughness: 0.62,
      metalness: 0.04,
    });
    const dawnCeramicMat = new THREE.MeshStandardMaterial({
      color: 0xf5f7fa,
      roughness: 0.58,
      metalness: 0.06,
    });

    // =========================================================================
    // 1. STUDIO FLOOR & SCANDINAVIAN OAK DESK WORKSTATION (Desk top at y = 0)
    // =========================================================================
    const workspaceGroup = new THREE.Group();
    scene.add(workspaceGroup);

    const floorShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.46,
    });
    const floorShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 4.4),
      floorShadowMat
    );
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -0.74, 0.18);
    workspaceGroup.add(floorShadow);

    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.96, 0.045, 1.18),
      deskOakMat
    );
    deskTop.position.set(0, -0.0225, 0.06);
    deskTop.receiveShadow = !isSoftwareGl;
    deskTop.castShadow = !isSoftwareGl;
    workspaceGroup.add(deskTop);

    const legGeo = new THREE.BoxGeometry(0.05, 0.7, 0.05);
    (
      [
        [-1.36, -0.46],
        [1.36, -0.46],
        [-1.36, 0.56],
        [1.36, 0.56],
      ] as [number, number][]
    ).forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, dawnCeramicMat);
      leg.position.set(lx, -0.39, lz);
      leg.castShadow = !isSoftwareGl;
      workspaceGroup.add(leg);
    });

    // Desk Mat, Mechanical Keyboard, Optical Mouse, WAVELO Mug, Lab Notebook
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

    const keyboardGroup = new THREE.Group();
    keyboardGroup.position.set(-0.09, 0.003, 0.43);
    workspaceGroup.add(keyboardGroup);

    const kbChassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.015, 0.14),
      darkAnodizedMat
    );
    kbChassis.position.set(0, 0.008, 0);
    kbChassis.rotation.x = 0.05;
    kbChassis.castShadow = !isSoftwareGl;
    keyboardGroup.add(kbChassis);

    const kbPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.365, 0.003, 0.126),
      brushedAlumMat
    );
    kbPlate.position.set(0, 0.015, 0);
    kbPlate.rotation.x = 0.05;
    keyboardGroup.add(kbPlate);

    const keycapGeo = new THREE.BoxGeometry(0.0195, 0.007, 0.0195);
    const keycaps = new THREE.InstancedMesh(keycapGeo, dawnCeramicMat, 56);
    let keyIdx = 0;
    for (let row = 0; row < 5; row++) {
      const zOff = -0.046 + row * 0.023;
      const yOff = 0.021 - row * 0.0012;
      const cols = row === 4 ? 10 : 13;
      for (let col = 0; col < cols; col++) {
        if ((row === 0 && col === 0) || (row === 4 && col >= 3 && col <= 6)) continue;
        if (keyIdx >= 56) break;
        const xOff = -0.162 + col * 0.0265 + (row === 1 ? 0.004 : 0);
        _dummy.position.set(xOff, yOff, zOff);
        _dummy.rotation.set(0.05, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        keycaps.setMatrixAt(keyIdx++, _dummy.matrix);
      }
    }
    keycaps.count = keyIdx;
    keycaps.instanceMatrix.needsUpdate = true;
    keycaps.computeBoundingSphere();
    keyboardGroup.add(keycaps);

    const escKey = new THREE.Mesh(keycapGeo, waveAccentMat);
    escKey.position.set(-0.162, 0.021, -0.046);
    escKey.rotation.x = 0.05;
    keyboardGroup.add(escKey);

    const spacebar = new THREE.Mesh(
      new THREE.BoxGeometry(0.118, 0.007, 0.02),
      dawnCeramicMat
    );
    spacebar.position.set(-0.014, 0.016, 0.046);
    spacebar.rotation.x = 0.05;
    keyboardGroup.add(spacebar);

    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.28, 0.003, 0.43);
    workspaceGroup.add(mouseGroup);
    const mouseShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.033, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
      darkAnodizedMat
    );
    mouseShell.scale.set(0.9, 0.78, 1.62);
    mouseShell.position.set(0, 0.006, 0.002);
    mouseShell.castShadow = !isSoftwareGl;
    mouseGroup.add(mouseShell);

    const mugGroup = new THREE.Group();
    mugGroup.position.set(-0.56, 0, 0.41);
    mugGroup.rotation.y = 0.42;
    workspaceGroup.add(mugGroup);
    const mugSleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.04, 0.092, 36),
      new THREE.MeshPhysicalMaterial({
        map: mugTex,
        roughness: 0.16,
        metalness: 0.02,
        clearcoat: 0.85,
      })
    );
    mugSleeve.position.set(0, 0.046, 0);
    mugSleeve.castShadow = !isSoftwareGl;
    mugGroup.add(mugSleeve);

    const notebookGroup = new THREE.Group();
    notebookGroup.position.set(0.56, 0, 0.44);
    notebookGroup.rotation.y = -0.22;
    workspaceGroup.add(notebookGroup);
    const nbCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.014, 0.27),
      waveAccentMat
    );
    nbCover.position.set(0, 0.007, 0);
    nbCover.castShadow = !isSoftwareGl;
    notebookGroup.add(nbCover);
    const nbTopPage = new THREE.Mesh(
      new THREE.PlaneGeometry(0.188, 0.256),
      new THREE.MeshStandardMaterial({ map: notebookTex, roughness: 0.84 })
    );
    nbTopPage.rotation.x = -Math.PI / 2;
    nbTopPage.position.set(0.002, 0.015, 0);
    notebookGroup.add(nbTopPage);

    // =========================================================================
    // 2. TRIPLE-MONITOR ARRAY WITH LIVE ANIMATED WAVELO DIAGNOSTIC DISPLAYS
    // =========================================================================
    const monitorsGroup = new THREE.Group();
    workspaceGroup.add(monitorsGroup);

    const MONITOR_W = TRIPLE_MONITOR_LAYOUT.screenWidth;
    const MONITOR_H = TRIPLE_MONITOR_LAYOUT.screenHeight;
    const MONITOR_CENTER_Y = TRIPLE_MONITOR_LAYOUT.screenCenterY;

    const createMonitor = (
      x: number,
      z: number,
      rotY: number,
      screenTex: THREE.Texture
    ) => {
      const mGroup = new THREE.Group();
      mGroup.position.set(x, 0, z);
      mGroup.rotation.y = rotY;

      const baseFoot = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.012, 0.18),
        darkAnodizedMat
      );
      baseFoot.position.set(0, 0.006, 0);
      mGroup.add(baseFoot);

      const neck = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, 0.32, 0.03),
        brushedAlumMat
      );
      neck.position.set(0, 0.165, -0.045);
      mGroup.add(neck);

      const chassis = new THREE.Mesh(
        new THREE.BoxGeometry(MONITOR_W + 0.036, MONITOR_H + 0.036, 0.024),
        matteObsidianMat
      );
      chassis.position.set(0, MONITOR_CENTER_Y, 0);
      chassis.castShadow = !isSoftwareGl;
      mGroup.add(chassis);

      const screenMat = new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 0.36,
        roughness: 0.24,
        metalness: 0.04,
      });
      const screenPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(MONITOR_W, MONITOR_H),
        screenMat
      );
      screenPlane.position.set(0, MONITOR_CENTER_Y, 0.014);
      mGroup.add(screenPlane);

      return { group: mGroup, screenMat };
    };

    const leftMonitorObj = createMonitor(-0.92, -0.22, 0.28, leftMonitorDrawer.texture);
    const centerMonitorObj = createMonitor(0.0, -0.35, 0.0, centerMonitorDrawer.texture);
    const rightMonitorObj = createMonitor(0.92, -0.22, -0.28, rightMonitorDrawer.texture);
    monitorsGroup.add(
      leftMonitorObj.group,
      centerMonitorObj.group,
      rightMonitorObj.group
    );

    // Synchronized Gaze Reticle Locked to Active Monitor Surface
    const reticleGroup = new THREE.Group();
    scene.add(reticleGroup);

    const reticleOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.026, 0.031, 36),
      new THREE.MeshBasicMaterial({
        color: 0x6ec4ff,
        transparent: true,
        opacity: 0.94,
        depthWrite: false,
      })
    );
    const reticleInner = new THREE.Mesh(
      new THREE.CircleGeometry(0.0055, 20),
      new THREE.MeshBasicMaterial({ color: 0xf97316, depthWrite: false })
    );
    const crossH = new THREE.Mesh(
      new THREE.PlaneGeometry(0.082, 0.002),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85, depthWrite: false })
    );
    const crossV = new THREE.Mesh(
      new THREE.PlaneGeometry(0.002, 0.082),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.85, depthWrite: false })
    );
    reticleGroup.add(reticleOuter, reticleInner, crossH, crossV);

    // =========================================================================
    // 3. T-SLOT ALUMINUM EXTRUSION GANTRY & CARRIAGE WITH DOWNLOADED CAMERA POD
    // =========================================================================
    const gantryGroup = new THREE.Group();
    workspaceGroup.add(gantryGroup);

    const railBeam = new THREE.Mesh(
      new THREE.BoxGeometry(2.86, 0.052, 0.056),
      brushedAlumMat
    );
    railBeam.position.set(0, 0.68, -0.2);
    railBeam.castShadow = !isSoftwareGl;
    gantryGroup.add(railBeam);

    const beltStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.76, 0.008, 0.012),
      matteObsidianMat
    );
    beltStrip.position.set(0, 0.68, -0.232);
    gantryGroup.add(beltStrip);

    [-1.4, 1.4].forEach((ux) => {
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.054, 0.72, 0.054),
        brushedAlumMat
      );
      post.position.set(ux, 0.36, -0.2);
      post.castShadow = !isSoftwareGl;
      gantryGroup.add(post);

      const footClamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.022, 0.13),
        darkAnodizedMat
      );
      footClamp.position.set(ux, 0.011, -0.2);
      gantryGroup.add(footClamp);
    });

    const carriageGroup = new THREE.Group();
    carriageGroup.position.set(0, 0.68, -0.2);
    gantryGroup.add(carriageGroup);

    const saddlePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.184, 0.072, 0.096),
      waveAccentMat
    );
    saddlePlate.position.set(0, 0.018, 0.01);
    saddlePlate.castShadow = !isSoftwareGl;
    carriageGroup.add(saddlePlate);

    const badgeMat = new THREE.MeshStandardMaterial({
      map: waveloBadgeTex,
      roughness: 0.28,
      metalness: 0.18,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const saddleFrontBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.118, 0.0295),
      badgeMat
    );
    saddleFrontBadge.position.set(0, 0.018, 0.06);
    carriageGroup.add(saddleFrontBadge);

    const rollerGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.02, 22);
    rollerGeo.rotateX(Math.PI / 2);
    const rollers: THREE.Mesh[] = [];
    (
      [
        [-0.068, 0.032, 0.036],
        [0.068, 0.032, 0.036],
        [-0.068, -0.028, 0.036],
        [0.068, -0.028, 0.036],
      ] as [number, number, number][]
    ).forEach(([rx, ry, rz]) => {
      const rMesh = new THREE.Mesh(rollerGeo, steelRollerMat);
      rMesh.position.set(rx, ry, rz);
      carriageGroup.add(rMesh);
      rollers.push(rMesh);
    });

    // Articulated drag chain
    const dragLinkCount = 18;
    const dragChain = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.028, 0.018, 0.022),
      matteObsidianMat,
      dragLinkCount
    );
    dragChain.frustumCulled = false;
    gantryGroup.add(dragChain);

    // Gimbal Protractor Calibration Rings (illuminated in Stage 02)
    const yawProtractorMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const yawProtractor = new THREE.Mesh(
      new THREE.RingGeometry(0.105, 0.115, 40, 1, -Math.PI * 0.25, Math.PI * 0.5),
      yawProtractorMat
    );
    yawProtractor.rotation.x = Math.PI / 2;
    yawProtractor.rotation.z = -Math.PI / 2;
    yawProtractor.position.y = 0.068;
    carriageGroup.add(yawProtractor);

    // DOF-2 Gimbal Yaw Turret + U-Yoke + Downloaded Poly Haven Industrial Camera Pod
    const gimbalYawGroup = new THREE.Group();
    gimbalYawGroup.position.set(0, 0.056, 0.018);
    carriageGroup.add(gimbalYawGroup);

    const yawCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.038, 0.02, 24),
      darkAnodizedMat
    );
    yawCollar.position.set(0, 0.01, 0);
    gimbalYawGroup.add(yawCollar);

    const yokeBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.118, 0.014, 0.038),
      brushedAlumMat
    );
    yokeBase.position.set(0, 0.025, 0);
    gimbalYawGroup.add(yokeBase);

    [-0.053, 0.053].forEach((yx) => {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.086, 0.034),
        waveAccentMat
      );
      arm.position.set(yx, 0.066, 0);
      gimbalYawGroup.add(arm);
    });

    const cameraPitchGroup = new THREE.Group();
    cameraPitchGroup.position.set(0, 0.092, 0);
    gimbalYawGroup.add(cameraPitchGroup);

    // Track cumulative loading progress across Operator GLB, Camera GLTF, and Eye GLB
    const loadShares = { operator: 0, camera: 0, eye: 0 };
    const reportProgress = () => {
      if (disposed) return;
      const pct = Math.round(
        loadShares.operator * 0.45 + loadShares.camera * 0.25 + loadShares.eye * 0.3
      );
      setLoadProgress(pct);
      if (
        loadShares.operator >= 100 &&
        loadShares.camera >= 100 &&
        loadShares.eye >= 100
      ) {
        window.setTimeout(() => {
          if (!disposed) setAssetsLoaded(true);
        }, 160);
      }
    };

    const cameraPodRig = createDownloadedCameraPod(
      isSoftwareGl,
      waveloBadgeTex,
      waferTex,
      (pct) => {
        loadShares.camera = pct;
        reportProgress();
      },
      () => {
        loadShares.camera = 100;
        reportProgress();
      }
    );
    cameraPitchGroup.add(cameraPodRig.group);

    // =========================================================================
    // 4. REALISTIC SEATED OPERATOR (`operator.glb`) + MACRO `eye_anatomy.glb`
    // =========================================================================
    const operator = createRealisticOperator(
      isSoftwareGl,
      (pct) => {
        loadShares.operator = pct;
        reportProgress();
      },
      () => {
        loadShares.operator = 100;
        reportProgress();
      }
    );
    scene.add(operator.root);

    // Macro Anatomical Eye Inspection Callout Rig (loaded from `/models/eye_anatomy.glb`)
    const macroEyeRig = createDownloadedEyeAnatomyRig(
      isSoftwareGl,
      pccrTex,
      (pct) => {
        loadShares.eye = pct;
        reportProgress();
      },
      () => {
        loadShares.eye = 100;
        reportProgress();
      }
    );
    // Floating optical dissection mount beside the seated operator for Stage 04 Macro
    macroEyeRig.group.position.set(0.24, 0.43, 0.38);
    scene.add(macroEyeRig.group);

    // Dual Synchronized Optical Tracking Beams
    const lockBeamGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0.82, -0.11),
      new THREE.Vector3(0.033, 0.44, 0.48),
    ]);
    const lockBeam = new THREE.Line(
      lockBeamGeo,
      new THREE.LineBasicMaterial({
        color: 0xe86f1a,
        transparent: true,
        opacity: 0.72,
      })
    );
    scene.add(lockBeam);

    const leftSightGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-0.033, 0.44, 0.48),
      new THREE.Vector3(0, 0.37, -0.34),
    ]);
    const leftSightBeam = new THREE.Line(
      leftSightGeo,
      new THREE.LineBasicMaterial({
        color: 0x5bb0f0,
        transparent: true,
        opacity: 0.62,
      })
    );
    scene.add(leftSightBeam);

    const rightSightGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.033, 0.44, 0.48),
      new THREE.Vector3(0, 0.37, -0.34),
    ]);
    const rightSightBeam = new THREE.Line(
      rightSightGeo,
      new THREE.LineBasicMaterial({
        color: 0x5bb0f0,
        transparent: true,
        opacity: 0.62,
      })
    );
    scene.add(rightSightBeam);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_camGoalTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.minDistance = 0.22;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.16;
    controls.maxPolarAngle = Math.PI * 0.49;

    const onDragStart = () => {
      sceneStateRef.current.forceCameraFly = false;
      sceneStateRef.current.userOrbiting = true;
      sceneStateRef.current.onUserDragStart();
    };
    controls.addEventListener('start', onDragStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const cw = Math.max(container.clientWidth, 280);
      const ch = Math.max(container.clientHeight, 260);
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let elapsed = 0;
    let disposed = false;
    let frameId = 0;
    let gazeU = 0;
    let gazeV = 0.08;
    let carriageX = 0;
    let smoothCamExplode = 0;
    let smoothEyeExplode = 0;
    let smoothEyeVisible = 0;
    let smoothProtractorOp = 0;
    let lastMonitorDraw = -1;
    let monitorTurn = 0;
    let lastHudSync = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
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
      const delta = Math.min(clock.getDelta(), 0.08);
      const s = sceneStateRef.current;

      if (!s.isPaused) {
        elapsed += delta;
      }

      // Live Hardware Finish Color Transition
      const fDef = FINISH_COLORS[s.finish];
      _targetFinishColor.setHex(fDef.hex);
      waveAccentMat.color.lerp(_targetFinishColor, 1 - Math.exp(-8 * delta));
      waveAccentMat.metalness = THREE.MathUtils.damp(
        waveAccentMat.metalness,
        fDef.metalness,
        8,
        delta
      );
      cameraPodRig.setAccentColor(waveAccentMat.color);

      // Studio Backdrop Transition
      const bDef = BACKDROP_THEMES[s.backdrop];
      _targetBackdropColor.setHex(bDef.hex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBackdropColor, 1 - Math.exp(-7 * delta));
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetBackdropColor, 1 - Math.exp(-7 * delta));
      }
      hemiLight.intensity = THREE.MathUtils.damp(
        hemiLight.intensity,
        bDef.dark ? 0.65 : 0.92,
        6,
        delta
      );
      floorShadowMat.opacity = THREE.MathUtils.damp(
        floorShadowMat.opacity,
        bDef.dark ? 0.22 : 0.46,
        6,
        delta
      );

      // Determine Stage Targets (Stages 01..06)
      const stage = s.stage;
      let goalGazeU = 0;
      let goalGazeV = 0.08;
      let goalCamExplode = 0;
      let goalEyeVisible = 0;
      let goalEyeExplode = 0;
      let goalProtractor = 0;

      if (stage === 0) {
        // Stage 01: Full Studio Overview — Operator gazes across screens while camera tracks seamlessly
        goalGazeU = Math.sin(elapsed * 0.68) * 0.85;
        goalGazeV = Math.sin(elapsed * 1.15) * 0.22;
      } else if (stage === 1) {
        // Stage 02: Overhead Linear Rail & Dual-Axis Gimbal Protractors
        goalGazeU = Math.sin(elapsed * 0.92) * 0.92;
        goalGazeV = 0.05;
        goalProtractor = 0.88;
      } else if (stage === 2) {
        // Stage 03: Exploded Downloaded Poly Haven Camera + 5 Optical NIR Layers
        goalGazeU = Math.sin(elapsed * 0.4) * 0.12;
        goalGazeV = 0.08;
        goalCamExplode = 1;
      } else if (stage === 3) {
        // Stage 04: Macro Downloaded Anatomical Eye Dissection + PCCR Scan Overlay
        goalGazeU = Math.sin(elapsed * 0.55) * 0.22;
        goalGazeV = 0.08 + Math.cos(elapsed * 0.85) * 0.14;
        goalEyeVisible = 1;
        goalEyeExplode = 1;
      } else if (stage === 4) {
        // Stage 05: Profile Head Turn, Eye Socket Rotation & Gaze Sightline Vectors
        goalGazeU = Math.sin(elapsed * 0.85) * 0.92;
        goalGazeV = Math.cos(elapsed * 1.2) * 0.26;
      } else {
        // Stage 06: Over-the-Shoulder Monitor Span & Active Coordinate Picker
        if (s.manualZone === 'left') {
          goalGazeU = -0.78;
          goalGazeV = 0.08;
        } else if (s.manualZone === 'center') {
          goalGazeU = 0;
          goalGazeV = 0.08;
        } else if (s.manualZone === 'right') {
          goalGazeU = 0.78;
          goalGazeV = 0.08;
        } else {
          goalGazeU = Math.sin(elapsed * 0.72) * 0.9;
          goalGazeV = Math.sin(elapsed * 1.25) * 0.24;
        }
      }

      if (!s.isPaused) {
        gazeU = THREE.MathUtils.damp(gazeU, goalGazeU, 6.4, delta);
        gazeV = THREE.MathUtils.damp(gazeV, goalGazeV, 6.4, delta);
      }

      smoothCamExplode = THREE.MathUtils.damp(smoothCamExplode, goalCamExplode, 6.0, delta);
      smoothEyeVisible = THREE.MathUtils.damp(smoothEyeVisible, goalEyeVisible, 6.5, delta);
      smoothEyeExplode = THREE.MathUtils.damp(smoothEyeExplode, goalEyeExplode, 5.5, delta);
      smoothProtractorOp = THREE.MathUtils.damp(smoothProtractorOp, goalProtractor, 7.0, delta);

      yawProtractorMat.opacity = smoothProtractorOp;
      cameraPodRig.setExplode(smoothCamExplode);
      macroEyeRig.setStageState(smoothEyeVisible, smoothEyeExplode, elapsed);

      // Map (gazeU, gazeV) onto the exact Active Monitor & World Hit Coordinates
      const {
        screen: activeScreen,
        u: screenU,
        v: screenV,
      } = mapGlobalNormalizedToScreenUV(
        gazeU,
        gazeV,
        { uMin: 0.08, uMax: 0.92, vMin: 0.1, vMax: 0.9 },
        0.4
      );

      const targetMon =
        activeScreen === 'left'
          ? leftMonitorObj.group
          : activeScreen === 'center'
            ? centerMonitorObj.group
            : rightMonitorObj.group;

      _localMonitorHit.set(
        (screenU - 0.5) * MONITOR_W,
        MONITOR_CENTER_Y + (screenV - 0.5) * MONITOR_H,
        0.017
      );
      _gazeTargetWorld.copy(_localMonitorHit);
      targetMon.localToWorld(_gazeTargetWorld);

      reticleGroup.position.copy(_gazeTargetWorld);
      reticleGroup.quaternion.copy(targetMon.quaternion);

      leftMonitorObj.screenMat.emissiveIntensity = activeScreen === 'left' ? 0.44 : 0.28;
      centerMonitorObj.screenMat.emissiveIntensity = activeScreen === 'center' ? 0.44 : 0.28;
      rightMonitorObj.screenMat.emissiveIntensity = activeScreen === 'right' ? 0.44 : 0.28;

      // Staggered lightweight 640x360 live monitor redraws
      const monInterval = isSoftwareGl ? 0.14 : 0.04;
      if (!s.isPaused && clock.elapsedTime - lastMonitorDraw >= monInterval) {
        lastMonitorDraw = clock.elapsedTime;
        if (monitorTurn === 0) {
          leftMonitorDrawer.draw(elapsed, 'code', gazeU, gazeV);
        } else if (monitorTurn === 1) {
          centerMonitorDrawer.draw(elapsed, 'eye_scan', gazeU, gazeV);
        } else {
          rightMonitorDrawer.draw(elapsed, 'math', gazeU, gazeV);
        }
        monitorTurn = (monitorTurn + 1) % 3;
      }

      // Seated Operator GLB stays anchored while Head + LeftEye/RightEye rotate + blink
      operator.updateGazeAndBlink(_gazeTargetWorld, elapsed, delta);
      operator.getEyeWorldPositions(
        _leftPupilWorld,
        _rightPupilWorld,
        _eyeCenterWorld
      );

      // Keep macro anatomy callout rotated cleanly toward active monitor gaze
      if (macroEyeRig.group.visible) {
        _eyeLookLocal.copy(_gazeTargetWorld);
        macroEyeRig.group.lookAt(_eyeLookLocal);
      }

      // Linear Carriage Translation synced to Gaze X
      const targetCarriageX =
        stage === 2 ? 0 : THREE.MathUtils.clamp(_gazeTargetWorld.x, -1.08, 1.08);
      carriageX = THREE.MathUtils.damp(carriageX, targetCarriageX, 5.8, delta);
      carriageGroup.position.x = carriageX;

      const rollerAngle = -carriageX / 0.017;
      for (let i = 0; i < rollers.length; i++) {
        rollers[i].rotation.z = rollerAngle;
      }

      // Articulated cable drag chain flex
      const anchorX = -1.28;
      const span = carriageX - anchorX;
      for (let i = 0; i < dragLinkCount; i++) {
        const t = i / (dragLinkCount - 1);
        let lx = 0;
        let ly = 0;
        let rotZ = 0;
        if (t < 0.45) {
          const u = t / 0.45;
          lx = THREE.MathUtils.lerp(anchorX, carriageX - 0.11, u);
          ly = 0.71;
        } else if (t < 0.65) {
          const u = (t - 0.45) / 0.2;
          const a = -Math.PI * 0.5 + u * Math.PI;
          lx = carriageX - 0.11 - Math.cos(a) * 0.044;
          ly = 0.738 + Math.sin(a) * 0.028;
          rotZ = a + Math.PI * 0.5;
        } else {
          const u = (t - 0.65) / 0.35;
          lx = THREE.MathUtils.lerp(carriageX - 0.11, carriageX - 0.02, u);
          ly = 0.766 - Math.abs(span) * 0.002;
        }
        _dummy.position.set(lx, ly, -0.228);
        _dummy.rotation.set(0, 0, rotZ);
        _dummy.updateMatrix();
        dragChain.setMatrixAt(i, _dummy.matrix);
      }
      dragChain.instanceMatrix.needsUpdate = true;

      // DOF-2 Gimbal Yaw + Pitch locked onto real GLB eye center
      carriageGroup.updateMatrixWorld(true);
      _localCamTarget.copy(_eyeCenterWorld);
      carriageGroup.worldToLocal(_localCamTarget);

      const dx = _localCamTarget.x - gimbalYawGroup.position.x;
      const dy =
        _localCamTarget.y -
        (gimbalYawGroup.position.y + cameraPitchGroup.position.y);
      const dz = _localCamTarget.z - gimbalYawGroup.position.z;

      const targetYaw = stage === 2 ? 0.18 : Math.atan2(dx, dz);
      const horizDist = Math.max(Math.hypot(dx, dz), 0.001);
      const targetPitch = stage === 2 ? 0.04 : -Math.atan2(dy, horizDist);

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

      // Optical Lock Beam & Dual Gaze Sightlines
      const beamsOn = s.showBeams && smoothCamExplode < 0.35;
      lockBeam.visible = beamsOn;
      leftSightBeam.visible = beamsOn;
      rightSightBeam.visible = beamsOn;

      if (beamsOn) {
        cameraPodRig.lensTipAnchor.getWorldPosition(_lensWorld);
        const lp = lockBeamGeo.attributes.position as THREE.BufferAttribute;
        lp.setXYZ(0, _lensWorld.x, _lensWorld.y, _lensWorld.z);
        lp.setXYZ(1, _rightPupilWorld.x, _rightPupilWorld.y, _rightPupilWorld.z);
        lp.needsUpdate = true;

        const ls = leftSightGeo.attributes.position as THREE.BufferAttribute;
        ls.setXYZ(0, _leftPupilWorld.x, _leftPupilWorld.y, _leftPupilWorld.z);
        ls.setXYZ(1, _gazeTargetWorld.x, _gazeTargetWorld.y, _gazeTargetWorld.z);
        ls.needsUpdate = true;

        const rs = rightSightGeo.attributes.position as THREE.BufferAttribute;
        rs.setXYZ(0, _rightPupilWorld.x, _rightPupilWorld.y, _rightPupilWorld.z);
        rs.setXYZ(1, _gazeTargetWorld.x, _gazeTargetWorld.y, _gazeTargetWorld.z);
        rs.needsUpdate = true;
      }

      // Stage-Driven Smooth Camera Choreography (yields immediately to user Orbit drag)
      if (!s.userOrbiting && s.forceCameraFly) {
        if (stage === 0) {
          // Stage 01: Panoramic 3/4 workstation overview matching HomePage framing
          _camGoalPos.set(0.95 - _gazeTargetWorld.x * 0.14, 0.92, 1.54);
          _camGoalTarget.set(_gazeTargetWorld.x * 0.2, 0.42, -0.04);
        } else if (stage === 1) {
          // Stage 02: Dynamic rail & gimbal saddle chase
          _camGoalPos.set(carriageX + 0.48, 0.96, 0.42);
          _camGoalTarget.set(carriageX, 0.74, -0.18);
        } else if (stage === 2) {
          // Stage 03: Exploded Camera Pod Macro Side-3/4 Inspection
          _camGoalPos.set(0.36, 0.91, 0.34);
          _camGoalTarget.set(0.0, 0.81, -0.06);
        } else if (stage === 3) {
          // Stage 04: Dramatic Macro Inspection of Downloaded 21-part `eye_anatomy.glb` beside Operator
          _camGoalPos.set(0.56, 0.56, 0.68);
          _camGoalTarget.set(0.18, 0.44, 0.38);
        } else if (stage === 4) {
          // Stage 05: Side-3/4 Head Yaw & Eyeball Alignment Profile
          _camGoalPos.set(0.92, 0.64, 0.66);
          _camGoalTarget.set(0.0, 0.44, 0.26);
        } else {
          // Stage 06: Over-the-Shoulder Rear Screen Span & Coordinate Grid
          _camGoalPos.set(0.24 - _gazeTargetWorld.x * 0.15, 0.84, 1.46);
          _camGoalTarget.set(_gazeTargetWorld.x * 0.45, 0.38, -0.26);
        }

        const k = 1 - Math.exp(-4.8 * delta);
        camera.position.lerp(_camGoalPos, k);
        controls.target.lerp(_camGoalTarget, k);
      }

      controls.update();

      // Throttled external HUD telemetry update (~8fps)
      if (elapsed - lastHudSync > 0.12 || clock.elapsedTime - lastHudSync > 0.25) {
        lastHudSync = elapsed;
        s.onTelemetry(
          Math.round(carriageX * 500),
          Math.round(THREE.MathUtils.radToDeg(gimbalYawGroup.rotation.y) * 10) / 10,
          Math.round(THREE.MathUtils.radToDeg(cameraPitchGroup.rotation.x) * 10) / 10,
          Math.round(-gazeU * 24 * 10) / 10,
          Math.round(Math.max(smoothCamExplode, smoothEyeExplode) * 100)
        );
      }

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
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onDragStart);
      controls.dispose();
      operator.dispose();
      cameraPodRig.dispose();
      macroEyeRig.dispose();
      [
        shadowTex,
        oakTex,
        mugTex,
        notebookTex,
        waveloBadgeTex,
        waferTex,
        pccrTex,
      ].forEach((t) => t.dispose());
      leftMonitorDrawer.dispose();
      centerMonitorDrawer.dispose();
      rightMonitorDrawer.dispose();
      envTexture.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
          else m.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const currentStage = stages[activeStage] ?? stages[0];

  return (
    <section className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium text-wave-700">{subtitle}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-dawn-900 headline-balance">
            {title}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-dawn-600">
            {lead}
          </p>
        </div>
      </div>

      {/* Main Responsive Split: Left Sticky 3D Studio Viewport (Home-Page Fidelity) + Right Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Sticky 3D Studio Workbench (Desktop) / Top Focal Bench (Mobile) */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 min-w-0">
          <div className="rounded-2xl border border-dawn-300 bg-white overflow-hidden shadow-xs select-none">
            {/* Unobstructed 3D WebGL Canvas (Matches HomePage Light Dawn Ash Studio Rig) */}
            <div className="relative w-full h-[300px] sm:h-[430px] lg:h-[540px] bg-dawn-200 overflow-hidden">
              <div
                ref={mountRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
              />

              {!assetsLoaded && !webglUnavailable && (
                <EyeTrackingLoader
                  variant="viewport"
                  progress={loadProgress}
                  title={isNl ? '3D-modellen laden' : 'Loading 3D hardware rig'}
                  subtitle={
                    isNl
                      ? 'Operator, camera-optiek en anatomisch oogmodel'
                      : 'Preparing operator, camera optics & eye anatomy GLB'
                  }
                />
              )}

              {webglUnavailable && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-dawn-200 text-dawn-800">
                  <p className="font-display text-base font-semibold">
                    {isNl
                      ? 'WebGL 3D-weergave niet beschikbaar'
                      : 'WebGL 3D viewport unavailable'}
                  </p>
                  <p className="text-xs text-dawn-600 mt-1 max-w-sm">
                    {isNl
                      ? 'Gebruik de stapsgewijze kaarten voor alle mechanische en optische specificaties.'
                      : 'Explore each breakdown stage card for full mechanical and ocular parameters.'}
                  </p>
                </div>
              )}
            </div>

            {/* Mobile External Telemetry Strip & Stage Stepper (< lg only — keeps canvas 100% clean) */}
            <div className="lg:hidden border-t border-dawn-200 bg-dawn-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={activeStage === 0}
                onClick={() => handleSelectStage(activeStage - 1, false)}
                aria-label="Previous stage"
                className="min-h-[40px] px-3 rounded-lg border border-dawn-300 bg-white text-xs font-medium text-dawn-800 disabled:opacity-40 inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isNl ? 'Vorige' : 'Prev'}</span>
              </button>

              <div className="text-center text-[11px] text-dawn-700 tabular-nums">
                <span className="font-semibold text-wave-800">
                  {currentStage?.index} / 0{stages.length}
                </span>
                <span className="mx-1.5 text-dawn-300">·</span>
                <span>
                  {telemetry.railMm > 0 ? `+${telemetry.railMm}` : telemetry.railMm}mm
                </span>
              </div>

              <button
                type="button"
                disabled={activeStage === stages.length - 1}
                onClick={() => handleSelectStage(activeStage + 1, false)}
                aria-label="Next stage"
                className="min-h-[40px] px-3 rounded-lg border border-dawn-300 bg-white text-xs font-medium text-dawn-800 disabled:opacity-40 inline-flex items-center gap-1"
              >
                <span>{isNl ? 'Volgende' : 'Next'}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Collapsible Studio Customize Drawer (External below viewport) */}
            {controlsOpen && (
              <div className="border-t border-dawn-200 bg-dawn-50 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Hardware Finish Swatches */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-medium text-dawn-600">
                      {isNl ? 'Afwerking' : 'Hardware Finish'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(FINISH_COLORS) as FinishThemeId[]).map((fid) => {
                        const def = FINISH_COLORS[fid];
                        const active = finish === fid;
                        return (
                          <button
                            key={fid}
                            type="button"
                            onClick={() => setFinish(fid)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                              active
                                ? 'bg-white border-wave-700 text-wave-800 shadow-2xs'
                                : 'bg-white/70 border-dawn-300 text-dawn-700'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`w-2.5 h-2.5 rounded-sm ${def.swatch}`}
                            />
                            <span>{isNl ? def.labelNl : def.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Studio Backdrop Switcher */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-medium text-dawn-600">
                      {isNl ? 'Achtergrond' : 'Studio Backdrop'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(BACKDROP_THEMES) as BackdropThemeId[]).map((bid) => {
                        const def = BACKDROP_THEMES[bid];
                        const active = backdrop === bid;
                        return (
                          <button
                            key={bid}
                            type="button"
                            onClick={() => setBackdrop(bid)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium transition-colors ${
                              active
                                ? 'bg-white border-wave-700 text-wave-800 shadow-2xs'
                                : 'bg-white/70 border-dawn-300 text-dawn-700'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`w-2.5 h-2.5 rounded-full ${def.swatch}`}
                            />
                            <span>{isNl ? def.labelNl : def.labelEn}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Sightlines Toggle & Telemetry summary */}
                <div className="pt-3 border-t border-dawn-200 flex flex-wrap items-center justify-between gap-2 text-xs text-dawn-600 tabular-nums">
                  <button
                    type="button"
                    onClick={() => setShowBeams((b) => !b)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium ${
                      showBeams
                        ? 'bg-wave-50 border-wave-200 text-wave-800'
                        : 'bg-white border-dawn-300 text-dawn-700'
                    }`}
                  >
                    {showBeams ? (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isNl ? 'Optische Stralen' : 'Optical Rays'}</span>
                  </button>

                  <span className="inline-flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-wave-700" aria-hidden="true" />
                    <span>
                      Head {telemetry.headYawDeg > 0 ? `+${telemetry.headYawDeg}` : telemetry.headYawDeg}° · Explode {telemetry.explodePct}%
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Progressive Breakdown Stage Details (Cards 01–06) */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-5 lg:pb-12 min-w-0">
          {stages.map((st, idx) => {
            const active = idx === activeStage;
            return (
              <div
                key={st.index}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                role="button"
                tabIndex={0}
                onClick={() => handleSelectStage(idx, true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectStage(idx, true);
                  }
                }}
                aria-expanded={active}
                className={`w-full text-left rounded-xl border p-4 sm:p-6 cursor-pointer transition-[border-color,background-color,box-shadow,opacity] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wave-700 ${
                  active
                    ? 'bg-white border-wave-700 shadow-[0_18px_42px_-18px_rgba(29,91,140,0.28)] opacity-100'
                    : 'bg-dawn-50 border-dawn-300 opacity-82 hover:opacity-100 hover:border-wave-600/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-wave-700">
                  <span className="tabular-nums font-semibold shrink-0">{st.index}</span>
                  <span className="truncate text-dawn-600">{st.eyebrow}</span>
                </div>

                <h3 className="mt-1.5 sm:mt-2 font-display text-base sm:text-xl font-semibold text-dawn-900 leading-snug">
                  {st.title}
                </h3>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    active
                      ? 'grid-rows-[1fr] opacity-100 mt-3'
                      : 'grid-rows-[0fr] opacity-0 mt-0'
                  }`}
                >
                  <div className="overflow-hidden space-y-3.5 sm:space-y-4">
                    <p className="text-sm leading-relaxed text-dawn-700">
                      {st.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-dawn-200">
                      {st.specs.map((sp) => (
                        <div
                          key={sp.label}
                          className="rounded-lg bg-dawn-100 border border-dawn-200 px-2.5 py-2 min-w-0"
                        >
                          <span className="block text-[10px] text-dawn-600 truncate">
                            {sp.label}
                          </span>
                          <span className="block text-xs font-semibold text-dawn-900 mt-0.5 tabular-nums truncate">
                            {sp.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg bg-wave-50 border border-wave-200 px-3.5 py-2.5 text-xs text-wave-900 leading-relaxed">
                      {st.motionNote}
                    </div>

                    {/* Interactive Monitor Zone Picker inside Final Multi-Screen Stage */}
                    {idx === stages.length - 1 && (
                      <div
                        className="pt-1 flex flex-wrap items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-dawn-600 mr-1">
                          <Monitor className="w-3.5 h-3.5 text-wave-700" aria-hidden="true" />
                          <span>{isNl ? 'Doelzone:' : 'Monitor Zone:'}</span>
                        </span>
                        {(['auto', 'left', 'center', 'right'] as const).map((z) => (
                          <button
                            key={z}
                            type="button"
                            onClick={() => setManualZone(z)}
                            className={`min-h-[34px] px-2.5 py-1 rounded-md border text-[11px] font-medium capitalize transition-colors ${
                              manualZone === z
                                ? 'bg-wave-700 border-wave-700 text-white'
                                : 'bg-white border-dawn-300 text-dawn-700 hover:border-wave-700'
                            }`}
                          >
                            {isNl
                              ? z === 'auto'
                                ? 'Auto Sweep'
                                : z === 'left'
                                  ? 'Links'
                                  : z === 'center'
                                    ? 'Midden'
                                    : 'Rechts'
                              : z}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
