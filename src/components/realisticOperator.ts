import * as THREE from 'three';
import {
  AnyOperatorActivity,
  HumanActivityOrchestrator,
  HumanActivityState,
  HumanOrchestratorFrame,
} from './humanActivityOrchestrator';
import {
  isSharedOperatorAssetResource,
  loadCachedOperatorModel,
} from './operatorModelCache';
import {
  evaluateSpeechVisemes,
  OculusVisemeName,
  SpeechSyncFrame,
} from './speechVisemes';
import { FingerKey, TouchTypingController } from './touchTypingController';

export type OperatorMood = 'neutral' | 'happy' | 'sad' | 'curious';
export type OperatorActivity = AnyOperatorActivity;
export type { HumanActivityState, HumanOrchestratorFrame };

export interface ActiveKeystrokeEvent {
  active: boolean;
  /** 0..55 = keycaps InstancedMesh index, 57 = escape, 58 = spacebar, 59 = enter */
  keyIndex: number;
  pressDepth: number;
  side: 'left' | 'right';
  finger: FingerName;
}

export interface OperatorBehaviorInput {
  mood: OperatorMood;
  isSpeaking: boolean;
  speechIntensity?: number;
  headTiltRoll?: number;
  nodImpulse?: number;
  activity?: OperatorActivity;
  spokenText?: string;
  speechTimeSec?: number;
  mouseOffsetX?: number;
  mouseOffsetZ?: number;
  mouseClicking?: boolean;
  mouseRightClicking?: boolean;
  mouseScrolling?: boolean;
  /** Optional world-space position of the key currently being depressed */
  activeKeyWorldPos?: THREE.Vector3;
  /** Optional sequence to type when typing activity is active */
  typingText?: string;
  /** Optional typing cadence multiplier (1.0 = natural ~65 WPM) */
  typingSpeed?: number;
  /** Unified synchronized speech frame shared across audio, face, and hologram text */
  speechFrame?: SpeechSyncFrame;
}

export interface RealisticOperatorRig {
  root: THREE.Group;
  updateGazeAndBlink: (
    gazeTargetWorld: THREE.Vector3,
    elapsed: number,
    delta: number,
    behavior?: OperatorBehaviorInput
  ) => void;
  getEyeWorldPositions: (
    outLeft: THREE.Vector3,
    outRight: THREE.Vector3,
    outCenter: THREE.Vector3
  ) => void;
  getActiveKeystroke: () => ActiveKeystrokeEvent;
  getActiveWordIndex: () => number;
  getOrchestratorFrame: () => HumanOrchestratorFrame;
  setTypingSequence: (text: string) => void;
  enqueueTypingText: (text: string) => void;
  triggerKey: (key: string) => void;
  isLoaded: () => boolean;
  dispose: () => void;
}

type FingerName = 'Thumb' | 'Index' | 'Middle' | 'Ring' | 'Pinky';
const FINGERS: FingerName[] = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'];
const LEFT_FINGER_KEYS: FingerKey[] = [
  'left:Thumb',
  'left:Index',
  'left:Middle',
  'left:Ring',
  'left:Pinky',
];
const RIGHT_FINGER_KEYS: FingerKey[] = [
  'right:Thumb',
  'right:Index',
  'right:Middle',
  'right:Ring',
  'right:Pinky',
];

const OCULUS_VISEMES: OculusVisemeName[] = [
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

// Reusable scratch math objects (zero per-frame GC allocation)
const _worldX = new THREE.Vector3(1, 0, 0);
const _worldY = new THREE.Vector3(0, 1, 0);
const _worldZ = new THREE.Vector3(0, 0, 1);
const _tmpHeadWorld = new THREE.Vector3();
const _tmpEuler = new THREE.Euler();
const _tmpQuat = new THREE.Quaternion();
const _parentWorldQuat = new THREE.Quaternion();
const _curWorldQuat = new THREE.Quaternion();
const _axisQuat = new THREE.Quaternion();

const _pUpper = new THREE.Vector3();
const _pLower = new THREE.Vector3();
const _pHand = new THREE.Vector3();
const _toTarget = new THREE.Vector3();
const _ikDir = new THREE.Vector3();
const _toPole = new THREE.Vector3();
const _bendDir = new THREE.Vector3();
const _elbowWorld = new THREE.Vector3();
const _upperDir = new THREE.Vector3();
const _lowerDir = new THREE.Vector3();
const _hingeZ = new THREE.Vector3();
const _foreRefZ = new THREE.Vector3();
const _kbPalmLeft = new THREE.Vector3(0.08, -0.995, 0.05).normalize();
const _kbPalmRight = new THREE.Vector3(-0.08, -0.995, 0.05).normalize();
const _mousePalmRight = new THREE.Vector3(-0.08, -0.995, 0.04).normalize();
const _yAxis = new THREE.Vector3();
const _xAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3();
const _basisMat = new THREE.Matrix4();
const _aimWorldQ = new THREE.Quaternion();
const _aimParentQ = new THREE.Quaternion();
const _tmpTipWorld = new THREE.Vector3();
const _tmpDistalWorld = new THREE.Vector3();

const _leftWristTarget = new THREE.Vector3();
const _leftPoleTarget = new THREE.Vector3();
const _leftFingerFwd = new THREE.Vector3();
const _leftPalmNormal = new THREE.Vector3();

const _rightWristTarget = new THREE.Vector3();
const _rightPoleTarget = new THREE.Vector3();
const _rightFingerFwd = new THREE.Vector3();
const _rightPalmNormal = new THREE.Vector3();

const _kbWristLeft = new THREE.Vector3(-0.2, 0.064, 0.578);
const _kbPoleLeft = new THREE.Vector3(-0.36, 0.03, 0.8);
const _kbFwdLeft = new THREE.Vector3(0.14, 0.13, -0.981).normalize();

const _kbWristRight = new THREE.Vector3(0.026, 0.064, 0.572);
const _kbPoleRight = new THREE.Vector3(0.28, 0.03, 0.83);
const _kbFwdRight = new THREE.Vector3(-0.36, 0.13, -0.924).normalize();

const _mouseWristRight = new THREE.Vector3(0.306, 0.063, 0.578);
const _mousePoleRight = new THREE.Vector3(0.41, 0.03, 0.8);
const _mouseFwdRight = new THREE.Vector3(-0.07, 0.17, -0.983).normalize();

const _speakWristLeft = new THREE.Vector3(-0.225, 0.072, 0.592);
const _speakWristRight = new THREE.Vector3(0.16, 0.115, 0.58);
const _speakPoleRight = new THREE.Vector3(0.35, 0.03, 0.81);
const _speakFwdRight = new THREE.Vector3(-0.14, 0.48, -0.86).normalize();
const _speakPalmRight = new THREE.Vector3(-0.35, -0.92, 0.14).normalize();

const _listenWristLeft = new THREE.Vector3(-0.22, 0.068, 0.592);
const _listenWristRight = new THREE.Vector3(0.225, 0.068, 0.588);
const _listenPoleRight = new THREE.Vector3(0.35, 0.03, 0.82);
const _listenFwdRight = new THREE.Vector3(-0.18, 0.18, -0.96).normalize();
const _listenPalmRight = new THREE.Vector3(-0.14, -0.986, 0.08).normalize();

const _idleWristLeft = new THREE.Vector3(-0.215, 0.068, 0.59);
const _idleWristRight = new THREE.Vector3(0.22, 0.068, 0.59);
const _idlePoleRight = new THREE.Vector3(0.34, 0.03, 0.82);
const _idleFwdRight = new THREE.Vector3(-0.14, 0.14, -0.98).normalize();
const _idlePalmRight = new THREE.Vector3(-0.1, -0.992, 0.06).normalize();

const _kbHomeCenterWorld = new THREE.Vector3(-0.09, 0.03, 0.43);
const _desiredEyeTarget = new THREE.Vector3(0, 0.37, -0.35);
const _smoothedEyeTarget = new THREE.Vector3(0, 0.37, -0.35);

const _headWorldQ = new THREE.Quaternion();
const _headInvQ = new THREE.Quaternion();
const _eyeLocalQ = new THREE.Quaternion();
const _eyeLocalEuler = new THREE.Euler(0, 0, 0, 'YXZ');

function rotateBoneAroundWorldAxis(
  bone: THREE.Object3D | undefined,
  worldAxis: THREE.Vector3,
  angleRad: number
) {
  if (!bone) return;
  bone.updateWorldMatrix(true, false);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_parentWorldQuat);
  } else {
    _parentWorldQuat.identity();
  }
  _axisQuat.setFromAxisAngle(worldAxis, angleRad);
  bone.getWorldQuaternion(_curWorldQuat);
  _curWorldQuat.premultiply(_axisQuat);
  bone.quaternion.copy(_parentWorldQuat.invert().multiply(_curWorldQuat));
}

function aimBoneY(
  bone: THREE.Object3D,
  dirWorld: THREE.Vector3,
  refZWorld: THREE.Vector3
) {
  bone.parent?.updateWorldMatrix(true, false);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_aimParentQ);
  } else {
    _aimParentQ.identity();
  }
  _yAxis.copy(dirWorld).normalize();
  _xAxis.crossVectors(_yAxis, refZWorld);
  if (_xAxis.lengthSq() < 1e-6) {
    _xAxis.set(1, 0, 0);
  }
  _xAxis.normalize();
  _zAxis.crossVectors(_xAxis, _yAxis).normalize();
  _basisMat.makeBasis(_xAxis, _yAxis, _zAxis);
  _aimWorldQ.setFromRotationMatrix(_basisMat);
  bone.quaternion.copy(_aimParentQ.invert().multiply(_aimWorldQ));
  bone.updateWorldMatrix(true, false);
}

function getWorkstationSurfaceY(
  x: number,
  z: number,
  mouseOffX: number,
  mouseOffZ: number
): number {
  let topY = Math.abs(x) <= 1.54 && z >= -0.55 && z <= 0.67 ? 0.0 : -1;
  if (x >= -0.4 && x <= 0.52 && z >= 0.26 && z <= 0.6) {
    if (0.003 > topY) topY = 0.003;
  }
  if (x >= -0.284 && x <= 0.104 && z >= 0.356 && z <= 0.504) {
    const dz = z - 0.43;
    const plateTop = 0.0205 - dz * 0.06;
    if (plateTop > topY) topY = plateTop;
    if (x >= -0.266 && x <= 0.089 && z >= 0.372 && z <= 0.489) {
      const keycapTop = 0.0285 - ((dz + 0.046) / 0.023) * 0.0014;
      if (keycapTop > topY) topY = keycapTop;
    }
  }
  const mx = 0.28 + mouseOffX;
  const mz = 0.432 + mouseOffZ;
  const mdx = (x - mx) / 0.0297;
  const mdz = (z - mz) / 0.0535;
  const r2 = mdx * mdx + mdz * mdz;
  if (r2 < 1) {
    const mouseTop = 0.012 + Math.sqrt(1 - r2) * 0.02574;
    if (mouseTop > topY) topY = mouseTop;
  }
  const wz = 0.405 + mouseOffZ;
  if (Math.abs(x - mx) <= 0.003 && Math.abs(z - wz) <= 0.0068) {
    const dzw = z - wz;
    const wheelTop = 0.032 + Math.sqrt(Math.max(0, 0.0065 * 0.0065 - dzw * dzw));
    if (wheelTop > topY) topY = wheelTop;
  }
  return topY;
}

function clampWristOverWorkstation(
  wrist: THREE.Vector3,
  mouseOffX: number,
  mouseOffZ: number,
  minClearance = 0.024
) {
  const surfY = getWorkstationSurfaceY(wrist.x, wrist.z, mouseOffX, mouseOffZ);
  if (surfY > -0.5) {
    const minY = surfY + minClearance;
    if (wrist.y < minY) wrist.y = minY;
  }
}

function solveTwoBoneArmIK(
  upper: THREE.Object3D | undefined,
  lower: THREE.Object3D | undefined,
  hand: THREE.Object3D | undefined,
  targetWristWorld: THREE.Vector3,
  poleWorld: THREE.Vector3,
  palmNormalWorld: THREE.Vector3,
  fingerForwardWorld: THREE.Vector3,
  isLeft: boolean,
  pronationWeight = 0.58
) {
  if (!upper || !lower || !hand) return;
  upper.parent?.updateWorldMatrix(true, false);
  upper.getWorldPosition(_pUpper);
  lower.getWorldPosition(_pLower);
  hand.getWorldPosition(_pHand);

  const L1 = _pUpper.distanceTo(_pLower);
  const L2 = _pLower.distanceTo(_pHand);
  if (L1 < 0.01 || L2 < 0.01) return;

  _toTarget.subVectors(targetWristWorld, _pUpper);
  const d = THREE.MathUtils.clamp(
    _toTarget.length(),
    Math.abs(L1 - L2) + 0.01,
    L1 + L2 - 0.005
  );
  _ikDir.copy(_toTarget).normalize();

  const cosAlpha = THREE.MathUtils.clamp(
    (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d),
    -1,
    1
  );
  const sinAlpha = Math.sqrt(Math.max(0, 1 - cosAlpha * cosAlpha));

  _toPole.subVectors(poleWorld, _pUpper);
  _bendDir.copy(_toPole).addScaledVector(_ikDir, -_toPole.dot(_ikDir));
  if (_bendDir.lengthSq() < 1e-6) {
    _bendDir.set(0, -1, 0);
  }
  _bendDir.normalize();

  _elbowWorld
    .copy(_pUpper)
    .addScaledVector(_ikDir, L1 * cosAlpha)
    .addScaledVector(_bendDir, L1 * sinAlpha);

  _upperDir.subVectors(_elbowWorld, _pUpper).normalize();
  _lowerDir.subVectors(targetWristWorld, _elbowWorld).normalize();

  // Align upper-arm hinge axis with anatomical elbow flexion normal, and smoothly
  // distribute pronation along the forearm toward the palm normal at the wrist.
  _hingeZ.crossVectors(_upperDir, _lowerDir);
  if (!isLeft) _hingeZ.negate();
  if (_hingeZ.lengthSq() < 1e-6) {
    _hingeZ.set(isLeft ? 1 : -1, 0, 0);
  }
  _hingeZ.normalize();
  _foreRefZ.copy(_hingeZ).lerp(palmNormalWorld, pronationWeight).normalize();

  aimBoneY(upper, _upperDir, _hingeZ);
  aimBoneY(lower, _lowerDir, _foreRefZ);
  aimBoneY(hand, fingerForwardWorld, palmNormalWorld);
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      if (mesh.geometry && !isSharedOperatorAssetResource(mesh.geometry)) {
        mesh.geometry.dispose();
      }
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i] as THREE.MeshStandardMaterial | undefined;
        if (!mat || isSharedOperatorAssetResource(mat)) continue;
        if (mat.map && !isSharedOperatorAssetResource(mat.map)) mat.map.dispose();
        if (mat.normalMap && !isSharedOperatorAssetResource(mat.normalMap)) {
          mat.normalMap.dispose();
        }
        if (mat.roughnessMap && !isSharedOperatorAssetResource(mat.roughnessMap)) {
          mat.roughnessMap.dispose();
        }
        if (mat.metalnessMap && !isSharedOperatorAssetResource(mat.metalnessMap)) {
          mat.metalnessMap.dispose();
        }
        if (mat.emissiveMap && !isSharedOperatorAssetResource(mat.emissiveMap)) {
          mat.emissiveMap.dispose();
        }
        if (mat.aoMap && !isSharedOperatorAssetResource(mat.aoMap)) {
          mat.aoMap.dispose();
        }
        mat.dispose();
      }
    }
  });
}

interface FingerBones {
  b1?: THREE.Object3D;
  b2?: THREE.Object3D;
  b3?: THREE.Object3D;
  b4?: THREE.Object3D;
  baseQ1: THREE.Quaternion;
  baseQ2: THREE.Quaternion;
  baseQ3: THREE.Quaternion;
  curMcpCurl: number;
  curPipCurl: number;
  curYaw: number;
}

function createContouredPadGeometry(
  targetWidth: number,
  targetLength: number,
  targetThickness: number,
  cornerRadius: number,
  bevelThickness = 0.006,
  bevelSize = 0.008
): THREE.ExtrudeGeometry {
  const w = Math.max(0.02, targetWidth - bevelSize * 2);
  const h = Math.max(0.02, targetLength - bevelSize * 2);
  const r = Math.min(cornerRadius, w * 0.45, h * 0.45);
  const hw = w * 0.5;
  const hh = h * 0.5;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const innerDepth = Math.max(0.004, targetThickness - bevelThickness * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: innerDepth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Loads the realistic full-body 3D operator (`/models/operator.glb`), seats her
 * cleanly on the ergonomic chair with feet flush on the floor, drives full 2-bone
 * arm IK + independent 10-finger typing & mouse control, and animates head/eyes,
 * natural Duchenne smile, and word-synchronized phoneme/viseme lip-sync.
 */
export function createRealisticOperator(
  isSoftwareGl: boolean,
  onProgress?: (percent: number) => void,
  onLoaded?: () => void
): RealisticOperatorRig {
  const root = new THREE.Group();
  root.position.set(0, 0, 0);

  const chairDisposables: Array<{ dispose: () => void }> = [];

  const chairFabricMat = new THREE.MeshStandardMaterial({
    color: 0x1d2530,
    roughness: 0.72,
    metalness: 0.14,
  });
  const chairMetalMat = new THREE.MeshStandardMaterial({
    color: 0xc8d2dc,
    roughness: 0.28,
    metalness: 0.86,
  });
  chairDisposables.push(chairFabricMat, chairMetalMat);

  // =========================================================================
  // 1. ERGONOMIC STUDIO CHAIR (Grounded at y = -0.74, contoured under pelvis & thighs)
  // =========================================================================
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0, 0, 0.81);
  root.add(chairGroup);

  const seatGeo = createContouredPadGeometry(0.46, 0.41, 0.056, 0.065, 0.007, 0.01);
  seatGeo.rotateX(-Math.PI / 2);
  const seatCushion = new THREE.Mesh(seatGeo, chairFabricMat);
  // Subtle ergonomic waterfall tilt (+0.042 rad) so buttocks & thighs sit flush with zero penetration
  seatCushion.position.set(0, -0.295, -0.02);
  seatCushion.rotation.x = 0.042;
  seatCushion.castShadow = !isSoftwareGl;
  seatCushion.receiveShadow = !isSoftwareGl;
  chairGroup.add(seatCushion);
  chairDisposables.push(seatGeo);

  const cylGeo = new THREE.CylinderGeometry(0.026, 0.03, 0.41, 20);
  const gasCylinder = new THREE.Mesh(cylGeo, chairMetalMat);
  gasCylinder.position.set(0, -0.518, 0.02);
  chairGroup.add(gasCylinder);
  chairDisposables.push(cylGeo);

  const seatMechGeo = new THREE.BoxGeometry(0.085, 0.028, 0.22);
  const seatMechanism = new THREE.Mesh(seatMechGeo, chairMetalMat);
  seatMechanism.position.set(0, -0.321, 0.068);
  chairGroup.add(seatMechanism);
  chairDisposables.push(seatMechGeo);

  const legArmGeo = new THREE.BoxGeometry(0.032, 0.022, 0.26);
  const wheelGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.018, 16);
  chairDisposables.push(legArmGeo, wheelGeo);

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(legArmGeo, chairMetalMat);
    arm.position.set(Math.sin(a) * 0.13, -0.71, 0.02 + Math.cos(a) * 0.13);
    arm.rotation.y = a;
    chairGroup.add(arm);

    const wheel = new THREE.Mesh(wheelGeo, chairFabricMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.25, -0.72, 0.02 + Math.cos(a) * 0.25);
    chairGroup.add(wheel);
  }

  const spineBarGeo = new THREE.BoxGeometry(0.056, 0.36, 0.028);
  const spineBar = new THREE.Mesh(spineBarGeo, chairMetalMat);
  spineBar.position.set(0, -0.145, 0.168);
  spineBar.rotation.x = -0.02;
  chairGroup.add(spineBar);
  chairDisposables.push(spineBarGeo);

  // Mid-back contoured lumbar/thoracic backrest flush against torso & stopping below ponytail
  const backrestGeo = createContouredPadGeometry(0.4, 0.34, 0.044, 0.055, 0.006, 0.008);
  const backrest = new THREE.Mesh(backrestGeo, chairFabricMat);
  backrest.position.set(0, -0.005, 0.1355);
  backrest.rotation.x = -0.02;
  backrest.castShadow = !isSoftwareGl;
  backrest.receiveShadow = !isSoftwareGl;
  chairGroup.add(backrest);
  chairDisposables.push(backrestGeo);

  // Ergonomic lumbar bolster mounted onto backrest front face to cradle lower-back curve
  const lumbarPadGeo = createContouredPadGeometry(0.32, 0.115, 0.016, 0.032, 0.004, 0.006);
  const lumbarPad = new THREE.Mesh(lumbarPadGeo, chairFabricMat);
  lumbarPad.position.set(0, -0.055, -0.018);
  lumbarPad.castShadow = !isSoftwareGl;
  lumbarPad.receiveShadow = !isSoftwareGl;
  backrest.add(lumbarPad);
  chairDisposables.push(lumbarPadGeo);

  const armOutriggerGeo = new THREE.BoxGeometry(0.11, 0.024, 0.032);
  const armStemGeo = new THREE.BoxGeometry(0.024, 0.2, 0.032);
  const armPadGeo = createContouredPadGeometry(0.064, 0.22, 0.022, 0.018, 0.004, 0.005);
  armPadGeo.rotateX(-Math.PI / 2);
  chairDisposables.push(armOutriggerGeo, armStemGeo, armPadGeo);
  [-1, 1].forEach((sideSign) => {
    const ax = sideSign * 0.285;
    const outrigger = new THREE.Mesh(armOutriggerGeo, chairMetalMat);
    outrigger.position.set(sideSign * 0.23, -0.307, -0.01);
    chairGroup.add(outrigger);

    const stem = new THREE.Mesh(armStemGeo, chairMetalMat);
    stem.position.set(ax, -0.21, -0.01);
    chairGroup.add(stem);

    const pad = new THREE.Mesh(armPadGeo, chairFabricMat);
    pad.position.set(ax, -0.11, -0.03);
    pad.castShadow = !isSoftwareGl;
    chairGroup.add(pad);
  });

  // =========================================================================
  // 2. LOADED GLB CHARACTER STATE & ANCHORS
  // =========================================================================
  const modelWrapper = new THREE.Group();
  // Calibrated seated root so buttocks/thighs sit flush on cushion, clear desk underside, & soles rest on rug (y = -0.736)
  modelWrapper.position.set(0, -1.171, 0.84);
  modelWrapper.rotation.y = Math.PI;
  root.add(modelWrapper);

  let disposed = false;
  let loadedModelRoot: THREE.Object3D | null = null;

  let spine1Bone: THREE.Object3D | undefined;
  let spine2Bone: THREE.Object3D | undefined;
  let neckBone: THREE.Object3D | undefined;
  let headBone: THREE.Object3D | undefined;
  let leftEyeBone: THREE.Object3D | undefined;
  let rightEyeBone: THREE.Object3D | undefined;
  let leftShoulderBone: THREE.Object3D | undefined;
  let rightShoulderBone: THREE.Object3D | undefined;
  let leftArmBone: THREE.Object3D | undefined;
  let leftForeArmBone: THREE.Object3D | undefined;
  let leftHandBone: THREE.Object3D | undefined;
  let rightArmBone: THREE.Object3D | undefined;
  let rightForeArmBone: THREE.Object3D | undefined;
  let rightHandBone: THREE.Object3D | undefined;

  const baseSpine1Quat = new THREE.Quaternion();
  const baseSpine2Quat = new THREE.Quaternion();
  const baseNeckQuat = new THREE.Quaternion();
  const baseHeadQuat = new THREE.Quaternion();
  const baseLeftShoulderQuat = new THREE.Quaternion();
  const baseRightShoulderQuat = new THREE.Quaternion();

  const leftFingers = {} as Record<FingerName, FingerBones>;
  const rightFingers = {} as Record<FingerName, FingerBones>;

  const leftPupilAnchor = new THREE.Object3D();
  const rightPupilAnchor = new THREE.Object3D();
  const fallbackLeftEye = new THREE.Vector3(-0.034, 0.441, 0.78);
  const fallbackRightEye = new THREE.Vector3(0.034, 0.441, 0.78);

  const morphMeshes: Array<{
    mesh: THREE.Mesh;
    dict: Record<string, number>;
  }> = [];

  // Smooth expression & viseme state
  let currentHeadYaw = 0;
  let currentHeadPitch = 0;
  let currentHeadRoll = 0;
  let happyWeight = 0;
  let sadWeight = 0;
  let curiousWeight = 0;
  let speechWeight = 0;

  // Smooth animation state blends
  let typingBlend = 1;
  let mouseBlend = 0;
  let readingBlend = 0;
  let gestureBlend = 0;
  let idleBlend = 0;
  let smoothedSpinePitch = 0.015;
  let keyboardGlanceBlend = 0;
  let eyeTargetInitialized = false;
  let leftWristShiftX = 0;
  let leftWristShiftZ = 0;
  let rightWristShiftX = 0;
  let rightWristShiftZ = 0;
  let currentMouseOffsetX = 0;
  let currentMouseOffsetZ = 0;

  // Smooth viseme channels
  const smoothedVisemes: Record<OculusVisemeName, number> = {
    viseme_sil: 1,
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
  let smoothedJawOpen = 0;
  let smoothedMouthFunnel = 0;
  let smoothedMouthPucker = 0;
  let smoothedMouthClose = 0;
  let smoothedMouthStretch = 0;
  let smoothedMouthUpperUp = 0;
  let smoothedMouthLowerDown = 0;
  let smoothedMouthPress = 0;
  let activeWordIdx = -1;

  const typingController = new TouchTypingController();
  const orchestrator = new HumanActivityOrchestrator('TYPING');
  const orchestratorInputScratch = {
    requestedActivity: 'typing' as OperatorActivity,
    isSpeaking: false,
    speechIntensity: 0.85,
    mood: 'neutral' as OperatorMood,
    headTiltRoll: undefined as number | undefined,
    nodImpulse: undefined as number | undefined,
    elapsed: 0,
    delta: 0,
  };
  let lastCustomTypingText: string | undefined;

  const activeKeystroke: ActiveKeystrokeEvent = {
    active: false,
    keyIndex: 29,
    pressDepth: 0,
    side: 'left',
    finger: 'Index',
  };

  loadCachedOperatorModel((pct) => {
    if (!disposed) onProgress?.(pct);
  }).then(
    (avatar) => {
      if (disposed) {
        disposeObjectTree(avatar);
        return;
      }

      loadedModelRoot = avatar;
      modelWrapper.add(avatar);

      const boneMap = new Map<string, THREE.Object3D>();
      avatar.traverse((obj) => {
        if (obj.name) {
          boneMap.set(obj.name, obj);
        }

        // Hide glasses so the realistic eyes & tracking ray stay 100% clear
        if (obj.name === 'Wolf3D_Glasses') {
          obj.visible = false;
        }

        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          const isMainSilhouette =
            obj.name === 'Wolf3D_Head' ||
            obj.name === 'Wolf3D_Outfit_Top' ||
            obj.name === 'Wolf3D_Outfit_Bottom' ||
            obj.name === 'Wolf3D_Hair';
          mesh.castShadow = !isSoftwareGl && isMainSilhouette;
          mesh.receiveShadow = !isSoftwareGl;
          mesh.frustumCulled = false;

          if (
            mesh.morphTargetDictionary &&
            mesh.morphTargetInfluences &&
            (obj.name === 'Wolf3D_Head' ||
              obj.name === 'Wolf3D_Teeth' ||
              obj.name === 'EyeLeft' ||
              obj.name === 'EyeRight')
          ) {
            morphMeshes.push({
              mesh,
              dict: mesh.morphTargetDictionary,
            });
          }
        }
      });

      const spine = boneMap.get('Spine');
      spine1Bone = boneMap.get('Spine1');
      spine2Bone = boneMap.get('Spine2');
      neckBone = boneMap.get('Neck');
      headBone = boneMap.get('Head');
      leftEyeBone = boneMap.get('LeftEye');
      rightEyeBone = boneMap.get('RightEye');
      leftShoulderBone = boneMap.get('LeftShoulder');
      rightShoulderBone = boneMap.get('RightShoulder');
      leftArmBone = boneMap.get('LeftArm');
      leftForeArmBone = boneMap.get('LeftForeArm');
      leftHandBone = boneMap.get('LeftHand');
      rightArmBone = boneMap.get('RightArm');
      rightForeArmBone = boneMap.get('RightForeArm');
      rightHandBone = boneMap.get('RightHand');

      // Ergonomic seated spine alignment matching lumbar backrest contour
      rotateBoneAroundWorldAxis(spine, _worldX, 0.035);
      rotateBoneAroundWorldAxis(spine1Bone, _worldX, 0.025);
      rotateBoneAroundWorldAxis(spine2Bone, _worldX, 0.02);
      rotateBoneAroundWorldAxis(neckBone, _worldX, -0.06);

      // Relax shoulders slightly downward
      rotateBoneAroundWorldAxis(leftShoulderBone, _worldZ, -0.04);
      rotateBoneAroundWorldAxis(rightShoulderBone, _worldZ, 0.04);

      // Thighs angled slightly downward (~2.5 deg) along contoured seat cushion, clearing desk underside
      rotateBoneAroundWorldAxis(
        boneMap.get('LeftUpLeg'),
        _worldX,
        Math.PI * 0.514
      );
      rotateBoneAroundWorldAxis(
        boneMap.get('RightUpLeg'),
        _worldX,
        Math.PI * 0.514
      );
      rotateBoneAroundWorldAxis(boneMap.get('LeftUpLeg'), _worldY, 0.048);
      rotateBoneAroundWorldAxis(boneMap.get('RightUpLeg'), _worldY, -0.048);

      // Shins vertical, soles flush on rug (y = -0.7365)
      rotateBoneAroundWorldAxis(
        boneMap.get('LeftLeg'),
        _worldX,
        -Math.PI * 0.509
      );
      rotateBoneAroundWorldAxis(
        boneMap.get('RightLeg'),
        _worldX,
        -Math.PI * 0.509
      );
      rotateBoneAroundWorldAxis(boneMap.get('LeftFoot'), _worldX, 0.105);
      rotateBoneAroundWorldAxis(boneMap.get('RightFoot'), _worldX, 0.105);
      rotateBoneAroundWorldAxis(boneMap.get('LeftToeBase'), _worldX, -0.088);
      rotateBoneAroundWorldAxis(boneMap.get('RightToeBase'), _worldX, -0.088);

      // Initial IK placement over mechanical keyboard home row
      solveTwoBoneArmIK(
        leftArmBone,
        leftForeArmBone,
        leftHandBone,
        _kbWristLeft,
        _kbPoleLeft,
        _kbPalmLeft,
        _kbFwdLeft,
        true
      );
      solveTwoBoneArmIK(
        rightArmBone,
        rightForeArmBone,
        rightHandBone,
        _kbWristRight,
        _kbPoleRight,
        _kbPalmRight,
        _kbFwdRight,
        false
      );

      // Capture all 10 finger phalange bones & neutral bind rotations
      for (const f of FINGERS) {
        const lb1 = boneMap.get(`LeftHand${f}1`);
        const lb2 = boneMap.get(`LeftHand${f}2`);
        const lb3 = boneMap.get(`LeftHand${f}3`);
        const lb4 = boneMap.get(`LeftHand${f}4`);
        leftFingers[f] = {
          b1: lb1,
          b2: lb2,
          b3: lb3,
          b4: lb4,
          baseQ1: lb1 ? lb1.quaternion.clone() : new THREE.Quaternion(),
          baseQ2: lb2 ? lb2.quaternion.clone() : new THREE.Quaternion(),
          baseQ3: lb3 ? lb3.quaternion.clone() : new THREE.Quaternion(),
          curMcpCurl: f === 'Thumb' ? -0.17 : 0.036,
          curPipCurl: f === 'Thumb' ? -0.17 : 0.044,
          curYaw: 0,
        };

        const rb1 = boneMap.get(`RightHand${f}1`);
        const rb2 = boneMap.get(`RightHand${f}2`);
        const rb3 = boneMap.get(`RightHand${f}3`);
        const rb4 = boneMap.get(`RightHand${f}4`);
        rightFingers[f] = {
          b1: rb1,
          b2: rb2,
          b3: rb3,
          b4: rb4,
          baseQ1: rb1 ? rb1.quaternion.clone() : new THREE.Quaternion(),
          baseQ2: rb2 ? rb2.quaternion.clone() : new THREE.Quaternion(),
          baseQ3: rb3 ? rb3.quaternion.clone() : new THREE.Quaternion(),
          curMcpCurl: f === 'Thumb' ? -0.17 : 0.036,
          curPipCurl: f === 'Thumb' ? -0.17 : 0.044,
          curYaw: 0,
        };
      }

      if (spine1Bone) baseSpine1Quat.copy(spine1Bone.quaternion);
      if (spine2Bone) baseSpine2Quat.copy(spine2Bone.quaternion);
      if (neckBone) baseNeckQuat.copy(neckBone.quaternion);
      if (headBone) baseHeadQuat.copy(headBone.quaternion);
      if (leftShoulderBone) baseLeftShoulderQuat.copy(leftShoulderBone.quaternion);
      if (rightShoulderBone) baseRightShoulderQuat.copy(rightShoulderBone.quaternion);

      if (leftEyeBone) {
        leftPupilAnchor.position.set(0, 0, 0.014);
        leftEyeBone.add(leftPupilAnchor);
      }
      if (rightEyeBone) {
        rightPupilAnchor.position.set(0, 0, 0.014);
        rightEyeBone.add(rightPupilAnchor);
      }

      modelWrapper.updateMatrixWorld(true);
      onProgress?.(100);
      onLoaded?.();
    },
    (err) => {
      console.error('Failed to load /models/operator.glb:', err);
      onProgress?.(100);
      onLoaded?.();
    }
  );

  const applyMorphWeight = (name: string, weight: number) => {
    const clamped = THREE.MathUtils.clamp(weight, 0, 1);
    for (let i = 0; i < morphMeshes.length; i++) {
      const entry = morphMeshes[i];
      const idx = entry.dict[name];
      if (typeof idx === 'number' && entry.mesh.morphTargetInfluences) {
        entry.mesh.morphTargetInfluences[idx] = clamped;
      }
    }
  };

  const applyFingerPose = (
    fb: FingerBones | undefined,
    targetMcpCurl: number,
    targetPipCurl: number,
    targetYaw: number,
    delta: number,
    speed = 32
  ) => {
    if (!fb || !fb.b1) return;
    fb.curMcpCurl = THREE.MathUtils.damp(fb.curMcpCurl, targetMcpCurl, speed, delta);
    fb.curPipCurl = THREE.MathUtils.damp(fb.curPipCurl, targetPipCurl, speed, delta);
    fb.curYaw = THREE.MathUtils.damp(fb.curYaw, targetYaw, speed, delta);

    _tmpEuler.set(fb.curMcpCurl * 0.72, 0, fb.curYaw);
    _tmpQuat.setFromEuler(_tmpEuler);
    fb.b1.quaternion.copy(fb.baseQ1).multiply(_tmpQuat);

    if (fb.b2) {
      _tmpEuler.set(fb.curPipCurl * 0.62, 0, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      fb.b2.quaternion.copy(fb.baseQ2).multiply(_tmpQuat);
    }
    if (fb.b3) {
      _tmpEuler.set(fb.curPipCurl * 0.35, 0, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      fb.b3.quaternion.copy(fb.baseQ3).multiply(_tmpQuat);
    }
  };

  const enforceHandClearance = (
    handBone: THREE.Object3D | undefined,
    fingerSet: Record<FingerName, FingerBones>,
    mouseOffX: number,
    mouseOffZ: number
  ) => {
    if (!handBone) return;
    handBone.updateWorldMatrix(true, true);
    for (let fi = 0; fi < FINGERS.length; fi++) {
      const fName = FINGERS[fi];
      const fb = fingerSet[fName];
      if (!fb || !fb.b1) continue;
      const tipBone = fb.b4 ?? fb.b3;
      const padRadius = fName === 'Thumb' ? 0.0092 : 0.007;
      let deficit = 0;

      if (tipBone) {
        tipBone.getWorldPosition(_tmpTipWorld);
        const surfTip = getWorkstationSurfaceY(
          _tmpTipWorld.x,
          _tmpTipWorld.z,
          mouseOffX,
          mouseOffZ
        );
        if (surfTip > -0.5) {
          deficit = Math.max(deficit, surfTip + padRadius - _tmpTipWorld.y);
        }
      }
      if (fb.b3) {
        fb.b3.getWorldPosition(_tmpDistalWorld);
        const surfDistal = getWorkstationSurfaceY(
          _tmpDistalWorld.x,
          _tmpDistalWorld.z,
          mouseOffX,
          mouseOffZ
        );
        if (surfDistal > -0.5) {
          deficit = Math.max(
            deficit,
            surfDistal + (padRadius + 0.001) - _tmpDistalWorld.y
          );
        }
      }

      if (deficit > 0) {
        const uncurl = Math.min(0.32, deficit * 16.5);
        _tmpEuler.set(-uncurl * 0.72, 0, 0);
        _tmpQuat.setFromEuler(_tmpEuler);
        fb.b1.quaternion.multiply(_tmpQuat);
        if (fb.b2) {
          _tmpEuler.set(-uncurl * 0.62, 0, 0);
          _tmpQuat.setFromEuler(_tmpEuler);
          fb.b2.quaternion.multiply(_tmpQuat);
        }
        fb.b1.updateWorldMatrix(true, true);
      }
    }
  };

  const updateGazeAndBlink = (
    gazeTargetWorld: THREE.Vector3,
    elapsed: number,
    delta: number,
    behavior?: OperatorBehaviorInput
  ) => {
    if (!loadedModelRoot || !headBone) return;

    const mood: OperatorMood = behavior?.mood ?? 'neutral';
    const isSpeaking = behavior?.isSpeaking ?? false;
    const speechIntensity = behavior?.speechIntensity ?? 0.85;
    const activity: OperatorActivity =
      behavior?.activity ?? (isSpeaking ? 'speaking' : 'typing');

    // 1. Unified 8-State Human Activity Orchestrator (coordinates all 9 channels)
    orchestratorInputScratch.requestedActivity = activity;
    orchestratorInputScratch.isSpeaking = isSpeaking;
    orchestratorInputScratch.speechIntensity = speechIntensity;
    orchestratorInputScratch.mood = mood;
    orchestratorInputScratch.headTiltRoll = behavior?.headTiltRoll;
    orchestratorInputScratch.nodImpulse = behavior?.nodImpulse;
    orchestratorInputScratch.elapsed = elapsed;
    orchestratorInputScratch.delta = delta;

    const orch = orchestrator.step(orchestratorInputScratch);

    happyWeight = orch.happyWeight;
    sadWeight = orch.sadWeight;
    curiousWeight = orch.curiousWeight;
    speechWeight = orch.speechGate;

    typingBlend = orch.keyboardLimbWeight;
    mouseBlend = orch.weights.USING_MOUSE;
    readingBlend = orch.weights.LOOKING_AT_MONITOR;
    gestureBlend = orch.speakingLimbWeight;
    const listenBlend = orch.listeningLimbWeight;
    idleBlend = orch.idleLimbWeight;

    const mouseHandBlend = orch.mouseLimbWeight;

    // 2. Coordinated Torso -> Spine -> Neck -> Head -> Eye Posture Kinematics
    headBone.getWorldPosition(_tmpHeadWorld);
    const hdx = gazeTargetWorld.x - _tmpHeadWorld.x;
    const hdy = gazeTargetWorld.y - (_tmpHeadWorld.y + 0.075);
    const hdz = gazeTargetWorld.z - _tmpHeadWorld.z;

    const rawYaw = THREE.MathUtils.clamp(
      Math.atan2(-hdx, -hdz) * 0.52,
      -0.48,
      0.48
    );
    const rawPitch = -Math.atan2(hdy, Math.max(Math.hypot(hdx, hdz), 0.01)) * 0.38;

    const idleHorizonYaw = idleBlend * Math.sin(elapsed * 0.38) * 0.045;
    const desiredHeadYaw = THREE.MathUtils.clamp(
      rawYaw * orch.headYawScale + idleHorizonYaw,
      -0.48,
      0.48
    );

    const emotionPitchOffset =
      sadWeight * 0.036 - happyWeight * 0.016 + orch.headNodOffset;

    const desiredHeadPitch = THREE.MathUtils.clamp(
      rawPitch * (1 - idleBlend * 0.72) +
        orch.headPitchBias +
        emotionPitchOffset,
      -0.26,
      0.24
    );

    const targetRoll = orch.headRollTarget;

    currentHeadYaw = THREE.MathUtils.damp(
      currentHeadYaw,
      desiredHeadYaw,
      5.2,
      delta
    );
    currentHeadPitch = THREE.MathUtils.damp(
      currentHeadPitch,
      desiredHeadPitch,
      4.9,
      delta
    );
    currentHeadRoll = THREE.MathUtils.damp(currentHeadRoll, targetRoll, 4.4, delta);

    smoothedSpinePitch = THREE.MathUtils.damp(
      smoothedSpinePitch,
      orch.spinePitchBias,
      4.2,
      delta
    );

    if (spine1Bone) {
      const swayAmp = 0.011 * orch.spineSwayScale;
      const sway = Math.sin(elapsed * 0.82) * swayAmp;
      _tmpEuler.set(smoothedSpinePitch, sway + currentHeadYaw * 0.06, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      spine1Bone.quaternion.copy(baseSpine1Quat).multiply(_tmpQuat);
    }

    if (spine2Bone) {
      const breath =
        Math.sin(elapsed * 1.45) * 0.011 * orch.torsoBreathScale +
        happyWeight * speechWeight * Math.sin(elapsed * 9.5) * 0.006;
      _tmpEuler.set(breath + sadWeight * 0.015, currentHeadYaw * 0.05, 0);
      _tmpQuat.setFromEuler(_tmpEuler);
      spine2Bone.quaternion.copy(baseSpine2Quat).multiply(_tmpQuat);
    }

    if (neckBone) {
      _tmpEuler.set(
        currentHeadPitch * 0.38,
        currentHeadYaw * 0.38,
        currentHeadRoll * 0.32
      );
      _tmpQuat.setFromEuler(_tmpEuler);
      neckBone.quaternion.copy(baseNeckQuat).multiply(_tmpQuat);
    }

    _tmpEuler.set(
      currentHeadPitch * 0.62,
      currentHeadYaw * 0.62,
      currentHeadRoll * 0.68
    );
    _tmpQuat.setFromEuler(_tmpEuler);
    headBone.quaternion.copy(baseHeadQuat).multiply(_tmpQuat);

    // 3. Genuine 10-Finger Touch-Typing Controller + Mouse + Listening + Speaking Kinematics
    if (
      behavior?.typingText !== undefined &&
      behavior.typingText !== lastCustomTypingText
    ) {
      lastCustomTypingText = behavior.typingText;
      typingController.setSequence(behavior.typingText);
    }
    const typingActive = orch.typingFingerDrive > 0.35;
    const typingFrame = typingController.step(
      delta,
      typingActive,
      elapsed,
      behavior?.typingSpeed ?? 1.0
    );

    activeKeystroke.keyIndex = typingFrame.primaryKeyIndex;
    if (orch.typingFingerDrive > 0.45 && typingFrame.primaryActive) {
      activeKeystroke.active = true;
      activeKeystroke.pressDepth =
        typingFrame.primaryPressDepth * Math.min(1, orch.typingFingerDrive);
      activeKeystroke.side = typingFrame.primarySide;
      activeKeystroke.finger = typingFrame.primaryFinger;
    } else {
      activeKeystroke.active = false;
      activeKeystroke.pressDepth = 0;
    }

    const activeKeyPos = behavior?.activeKeyWorldPos;
    const tgtLeftShiftX =
      typingActive
        ? (activeKeyPos &&
          typingFrame.primarySide === 'left' &&
          typingFrame.primaryPressDepth > 0.05
            ? typingFrame.leftWristOffsetX * 0.6 +
              THREE.MathUtils.clamp(
                (activeKeyPos.x - (_kbWristLeft.x + 0.025)) * 0.35,
                -0.022,
                0.022
              ) *
                0.4
            : typingFrame.leftWristOffsetX) * orch.typingFingerDrive
        : 0;
    const tgtLeftShiftZ =
      typingActive
        ? (activeKeyPos &&
          typingFrame.primarySide === 'left' &&
          typingFrame.primaryPressDepth > 0.05
            ? typingFrame.leftWristOffsetZ * 0.6 +
              THREE.MathUtils.clamp((activeKeyPos.z - 0.43) * 0.4, -0.018, 0.018) *
                0.4
            : typingFrame.leftWristOffsetZ) * orch.typingFingerDrive
        : 0;
    const tgtRightShiftX =
      typingActive
        ? (activeKeyPos &&
          typingFrame.primarySide === 'right' &&
          typingFrame.primaryPressDepth > 0.05
            ? typingFrame.rightWristOffsetX * 0.6 +
              THREE.MathUtils.clamp(
                (activeKeyPos.x - (_kbWristRight.x - 0.055)) * 0.35,
                -0.024,
                0.026
              ) *
                0.4
            : typingFrame.rightWristOffsetX) * orch.typingFingerDrive
        : 0;
    const tgtRightShiftZ =
      typingActive
        ? (activeKeyPos &&
          typingFrame.primarySide === 'right' &&
          typingFrame.primaryPressDepth > 0.05
            ? typingFrame.rightWristOffsetZ * 0.6 +
              THREE.MathUtils.clamp((activeKeyPos.z - 0.43) * 0.4, -0.018, 0.018) *
                0.4
            : typingFrame.rightWristOffsetZ) * orch.typingFingerDrive
        : 0;

    leftWristShiftX = THREE.MathUtils.damp(leftWristShiftX, tgtLeftShiftX, 13, delta);
    leftWristShiftZ = THREE.MathUtils.damp(leftWristShiftZ, tgtLeftShiftZ, 13, delta);
    rightWristShiftX = THREE.MathUtils.damp(rightWristShiftX, tgtRightShiftX, 13, delta);
    rightWristShiftZ = THREE.MathUtils.damp(rightWristShiftZ, tgtRightShiftZ, 13, delta);

    currentMouseOffsetX = THREE.MathUtils.damp(
      currentMouseOffsetX,
      behavior?.mouseOffsetX ?? 0,
      28,
      delta
    );
    currentMouseOffsetZ = THREE.MathUtils.damp(
      currentMouseOffsetZ,
      behavior?.mouseOffsetZ ?? 0,
      28,
      delta
    );

    // Compute blended Left & Right IK wrist targets + clavicle protraction coupling
    const kbW = Math.max(0.0001, typingBlend);
    const mW = mouseHandBlend;
    const gW = gestureBlend;
    const lW = listenBlend;
    const iW = idleBlend;
    const sumW = kbW + mW + gW + lW + iW;

    const breathLift = Math.sin(elapsed * 1.45) * 0.002;
    _leftWristTarget.set(
      (kbW * (_kbWristLeft.x + leftWristShiftX) +
        mW * (_kbWristLeft.x - 0.006) +
        gW * _speakWristLeft.x +
        lW * _listenWristLeft.x +
        iW * _idleWristLeft.x) /
        sumW,
      (kbW * (_kbWristLeft.y + breathLift) +
        mW * (_kbWristLeft.y + 0.001 + breathLift * 0.5) +
        gW * (_speakWristLeft.y + breathLift) +
        lW * (_listenWristLeft.y + breathLift * 0.7) +
        iW * (_idleWristLeft.y + breathLift * 0.5)) /
        sumW,
      (kbW * (_kbWristLeft.z + leftWristShiftZ) +
        mW * (_kbWristLeft.z + 0.004) +
        gW * _speakWristLeft.z +
        lW * _listenWristLeft.z +
        iW * _idleWristLeft.z) /
        sumW
    );
    _leftPoleTarget.copy(_kbPoleLeft);
    _leftFingerFwd.copy(_kbFwdLeft);
    _leftPalmNormal.copy(_kbPalmLeft);
    if (typingBlend > 0.2) {
      _leftPalmNormal.x += leftWristShiftX * 1.1 * typingBlend;
      _leftPalmNormal.normalize();
    }

    // Right wrist blends smoothly across Keyboard, Sculpted Mouse, Speaking Gesture, Attentive Listening, and Idle
    const kbMouseTransitionArc =
      Math.sin(Math.min(typingBlend, mouseHandBlend) * Math.PI) * 0.022;
    const gestureWaveY = Math.sin(elapsed * 3.1) * 0.018;
    const gestureWaveX = Math.cos(elapsed * 2.2) * 0.022;

    _rightWristTarget.set(
      (kbW * (_kbWristRight.x + rightWristShiftX) +
        mW * (_mouseWristRight.x + currentMouseOffsetX) +
        gW * (_speakWristRight.x + gestureWaveX) +
        lW * _listenWristRight.x +
        iW * _idleWristRight.x) /
        sumW,
      (kbW * (_kbWristRight.y + breathLift) +
        mW * (_mouseWristRight.y + breathLift * 0.5) +
        gW * (_speakWristRight.y + gestureWaveY) +
        lW * (_listenWristRight.y + breathLift * 0.7) +
        iW * (_idleWristRight.y + breathLift * 0.5)) /
        sumW +
        kbMouseTransitionArc,
      (kbW * (_kbWristRight.z + rightWristShiftZ) +
        mW * (_mouseWristRight.z + currentMouseOffsetZ) +
        gW * _speakWristRight.z +
        lW * _listenWristRight.z +
        iW * _idleWristRight.z) /
        sumW
    );
    _rightPoleTarget.set(
      (kbW * _kbPoleRight.x +
        mW * _mousePoleRight.x +
        gW * _speakPoleRight.x +
        lW * _listenPoleRight.x +
        iW * _idlePoleRight.x) /
        sumW,
      (kbW * _kbPoleRight.y +
        mW * _mousePoleRight.y +
        gW * _speakPoleRight.y +
        lW * _listenPoleRight.y +
        iW * _idlePoleRight.y) /
        sumW,
      (kbW * _kbPoleRight.z +
        mW * _mousePoleRight.z +
        gW * _speakPoleRight.z +
        lW * _listenPoleRight.z +
        iW * _idlePoleRight.z) /
        sumW
    );
    _rightFingerFwd
      .set(
        (kbW * _kbFwdRight.x +
          mW * _mouseFwdRight.x +
          gW * _speakFwdRight.x +
          lW * _listenFwdRight.x +
          iW * _idleFwdRight.x) /
          sumW,
        (kbW * _kbFwdRight.y +
          mW * _mouseFwdRight.y +
          gW * _speakFwdRight.y +
          lW * _listenFwdRight.y +
          iW * _idleFwdRight.y) /
          sumW,
        (kbW * _kbFwdRight.z +
          mW * _mouseFwdRight.z +
          gW * _speakFwdRight.z +
          lW * _listenFwdRight.z +
          iW * _idleFwdRight.z) /
          sumW
      )
      .normalize();
    _rightPalmNormal
      .set(
        (kbW * (_kbPalmRight.x + rightWristShiftX * 1.1) +
          mW * _mousePalmRight.x +
          gW * _speakPalmRight.x +
          lW * _listenPalmRight.x +
          iW * _idlePalmRight.x) /
          sumW,
        (kbW * _kbPalmRight.y +
          mW * _mousePalmRight.y +
          gW * _speakPalmRight.y +
          lW * _listenPalmRight.y +
          iW * _idlePalmRight.y) /
          sumW,
        (kbW * _kbPalmRight.z +
          mW * _mousePalmRight.z +
          gW * _speakPalmRight.z +
          lW * _listenPalmRight.z +
          iW * _idlePalmRight.z) /
          sumW
      )
      .normalize();

    clampWristOverWorkstation(
      _leftWristTarget,
      currentMouseOffsetX,
      currentMouseOffsetZ,
      0.026
    );
    clampWristOverWorkstation(
      _rightWristTarget,
      currentMouseOffsetX,
      currentMouseOffsetZ,
      0.024
    );

    // Subtle anatomical clavicle/shoulder coupling across speaking, listening, mouse & typing
    if (leftShoulderBone) {
      _tmpEuler.set(
        gestureBlend * 0.025 +
          listenBlend * 0.012 +
          Math.max(0, -leftWristShiftZ) * 0.55,
        0,
        gestureBlend * 0.035 + listenBlend * 0.012 + leftWristShiftX * 0.35
      );
      _tmpQuat.setFromEuler(_tmpEuler);
      leftShoulderBone.quaternion.copy(baseLeftShoulderQuat).multiply(_tmpQuat);
    }
    if (rightShoulderBone) {
      _tmpEuler.set(
        gestureBlend * 0.045 +
          listenBlend * 0.014 +
          mouseHandBlend * 0.025 +
          Math.max(0, -rightWristShiftZ) * 0.55,
        -mouseHandBlend * 0.045,
        -gestureBlend * 0.04 - listenBlend * 0.014 + rightWristShiftX * 0.35
      );
      _tmpQuat.setFromEuler(_tmpEuler);
      rightShoulderBone.quaternion.copy(baseRightShoulderQuat).multiply(_tmpQuat);
    }

    solveTwoBoneArmIK(
      leftArmBone,
      leftForeArmBone,
      leftHandBone,
      _leftWristTarget,
      _leftPoleTarget,
      _leftPalmNormal,
      _leftFingerFwd,
      true
    );
    solveTwoBoneArmIK(
      rightArmBone,
      rightForeArmBone,
      rightHandBone,
      _rightWristTarget,
      _rightPoleTarget,
      _rightPalmNormal,
      _rightFingerFwd,
      false
    );

    // 4. Independent 10-Finger Articulation (zero string allocation per frame)
    const isLeftClicking = Boolean(behavior?.mouseClicking);
    const isRightClicking = Boolean(behavior?.mouseRightClicking);
    const isScrolling = Boolean(behavior?.mouseScrolling);
    const fingerTypingBlend = orch.typingFingerDrive;
    const fingerMouseBlend = orch.mouseFingerDrive;
    const fingerSpeakBlend = orch.speakingFingerDrive;
    const fingerListenBlend = orch.listeningFingerDrive;

    for (let fi = 0; fi < FINGERS.length; fi++) {
      const fName = FINGERS[fi];
      const lType = typingFrame.fingers[LEFT_FINGER_KEYS[fi]];
      const rType = typingFrame.fingers[RIGHT_FINGER_KEYS[fi]];

      // --- Left Hand Finger ---
      let lMcp =
        fName === 'Thumb'
          ? -0.17 + Math.sin(elapsed * 1.45) * 0.008
          : 0.032 + Math.sin(elapsed * 1.45 + fi * 0.4) * 0.008;
      let lPip = lMcp;
      let lYaw = 0;
      if (fingerTypingBlend > 0.08) {
        lMcp = THREE.MathUtils.lerp(lMcp, lType.mcpCurl, fingerTypingBlend);
        lPip = THREE.MathUtils.lerp(lPip, lType.pipCurl, fingerTypingBlend);
        lYaw = lType.yaw * fingerTypingBlend;
      }
      if (fingerMouseBlend > 0.08) {
        const shortcutTap =
          fName === 'Pinky' &&
          mouseBlend > 0.35 &&
          Math.sin(elapsed * 1.7) > 0.88
            ? 0.04
            : 0;
        const wasdHover = fName === 'Thumb' ? -0.17 : 0.04 + shortcutTap;
        lMcp = THREE.MathUtils.lerp(lMcp, wasdHover, fingerMouseBlend);
        lPip = THREE.MathUtils.lerp(lPip, wasdHover, fingerMouseBlend);
      }
      if (fingerListenBlend > 0.08) {
        const listenCurl = fName === 'Thumb' ? -0.16 : 0.025;
        lMcp = THREE.MathUtils.lerp(lMcp, listenCurl, fingerListenBlend * 0.7);
        lPip = THREE.MathUtils.lerp(lPip, listenCurl, fingerListenBlend * 0.7);
      }
      applyFingerPose(leftFingers[fName], lMcp, lPip, lYaw, delta, 34);

      // --- Right Hand Finger ---
      let rMcp =
        fName === 'Thumb'
          ? -0.17 + Math.sin(elapsed * 1.45 + 1.0) * 0.008
          : 0.032 + Math.sin(elapsed * 1.45 + fi * 0.4 + 1.0) * 0.008;
      let rPip = rMcp;
      let rYaw = 0;
      if (fingerTypingBlend > 0.08) {
        rMcp = THREE.MathUtils.lerp(rMcp, rType.mcpCurl, fingerTypingBlend);
        rPip = THREE.MathUtils.lerp(rPip, rType.pipCurl, fingerTypingBlend);
        rYaw = rType.yaw * fingerTypingBlend;
      }
      if (fingerMouseBlend > 0.08) {
        let mousePose = 0.03;
        let mousePip = 0.03;
        let mouseYaw = 0;
        if (fName === 'Thumb') {
          mousePose = -0.15;
          mousePip = -0.15;
          mouseYaw = -0.06;
        } else if (fName === 'Index') {
          mousePose = isLeftClicking ? 0.022 : -0.028;
          mousePip = isLeftClicking ? 0.026 : -0.028;
          mouseYaw = -0.02;
        } else if (fName === 'Middle') {
          mouseYaw = 0.095;
          if (isRightClicking) {
            mousePose = 0.014;
            mousePip = 0.018;
          } else if (isScrolling) {
            mousePose = -0.012 + Math.sin(elapsed * 14) * 0.014;
            mousePip = mousePose;
            mouseYaw = 0.01;
          } else {
            mousePose = -0.036;
            mousePip = -0.036;
          }
        } else if (fName === 'Ring') {
          mousePose = 0.055;
          mousePip = 0.055;
        } else {
          mousePose = 0.09;
          mousePip = 0.09;
        }
        rMcp = THREE.MathUtils.lerp(rMcp, mousePose, fingerMouseBlend);
        rPip = THREE.MathUtils.lerp(rPip, mousePip, fingerMouseBlend);
        rYaw = THREE.MathUtils.lerp(rYaw, mouseYaw, fingerMouseBlend);
      }
      if (fingerSpeakBlend > 0.08) {
        const openGesture =
          (fName === 'Thumb' ? -0.14 : -0.06) +
          Math.sin(elapsed * 3.4 + fi * 0.35) * 0.045;
        rMcp = THREE.MathUtils.lerp(rMcp, openGesture, fingerSpeakBlend);
        rPip = THREE.MathUtils.lerp(rPip, openGesture, fingerSpeakBlend);
      }
      if (fingerListenBlend > 0.08) {
        const listenPose = fName === 'Thumb' ? -0.16 : 0.022;
        rMcp = THREE.MathUtils.lerp(rMcp, listenPose, fingerListenBlend * 0.7);
        rPip = THREE.MathUtils.lerp(rPip, listenPose, fingerListenBlend * 0.7);
      }
      applyFingerPose(rightFingers[fName], rMcp, rPip, rYaw, delta, 34);
    }

    enforceHandClearance(
      leftHandBone,
      leftFingers,
      currentMouseOffsetX,
      currentMouseOffsetZ
    );
    enforceHandClearance(
      rightHandBone,
      rightFingers,
      currentMouseOffsetX,
      currentMouseOffsetZ
    );

    // 5. Smooth Coordinated Eyes onto Gaze Target (keyboard micro-glances, horizon calm, orbital limits ±32° / ±24°)
    keyboardGlanceBlend = THREE.MathUtils.damp(
      keyboardGlanceBlend,
      orch.eyeKeyboardBlend,
      8.5,
      delta
    );
    const keyTarget = activeKeyPos ?? _kbHomeCenterWorld;
    _desiredEyeTarget.lerpVectors(
      gazeTargetWorld,
      keyTarget,
      keyboardGlanceBlend
    );
    if (orch.eyeIdleHorizonBlend > 0.05) {
      _desiredEyeTarget.y = THREE.MathUtils.lerp(
        _desiredEyeTarget.y,
        0.38,
        orch.eyeIdleHorizonBlend
      );
    }
    if (!eyeTargetInitialized) {
      _smoothedEyeTarget.copy(_desiredEyeTarget);
      eyeTargetInitialized = true;
    } else {
      const eyeFollowRate = 16.5;
      const eyeAlpha = 1 - Math.exp(-eyeFollowRate * delta);
      _smoothedEyeTarget.lerp(_desiredEyeTarget, eyeAlpha);
    }

    headBone.updateWorldMatrix(true, false);
    headBone.getWorldQuaternion(_headWorldQ);
    _headInvQ.copy(_headWorldQ).invert();
    const clampEyeToHead = (eye: THREE.Object3D | undefined) => {
      if (!eye) return;
      eye.lookAt(_smoothedEyeTarget);
      eye.getWorldQuaternion(_eyeLocalQ);
      _eyeLocalQ.premultiply(_headInvQ);
      _eyeLocalEuler.setFromQuaternion(_eyeLocalQ, 'YXZ');
      _eyeLocalEuler.y = THREE.MathUtils.clamp(_eyeLocalEuler.y, -0.56, 0.56);
      _eyeLocalEuler.x = THREE.MathUtils.clamp(_eyeLocalEuler.x, -0.42, 0.42);
      _eyeLocalEuler.z = 0;
      eye.quaternion.setFromEuler(_eyeLocalEuler);
    };
    clampEyeToHead(leftEyeBone);
    if (leftEyeBone) leftPupilAnchor.updateWorldMatrix(true, false);
    clampEyeToHead(rightEyeBone);
    if (rightEyeBone) rightPupilAnchor.updateWorldMatrix(true, false);

    // 6. Physiological Blinking + Word-Level Phoneme/Viseme Lip-Sync + Coordinated Facial Expression
    if (morphMeshes.length > 0) {
      const cycle = elapsed % 4.3;
      let blinkAmount = 0;
      if (cycle > 3.92 && cycle < 4.09) {
        blinkAmount = Math.sin(((cycle - 3.92) / 0.17) * Math.PI);
      } else if (
        cycle > 4.14 &&
        cycle < 4.28 &&
        Math.sin(elapsed * 0.5) > 0.35
      ) {
        blinkAmount = Math.sin(((cycle - 4.14) / 0.14) * Math.PI) * 0.85;
      }
      applyMorphWeight('eyeBlinkLeft', blinkAmount);
      applyMorphWeight('eyeBlinkRight', blinkAmount);

      const spokenText = behavior?.spokenText ?? '';
      const speechTimeSec = behavior?.speechTimeSec ?? elapsed;
      const visemeFrame =
        behavior?.speechFrame ??
        evaluateSpeechVisemes(
          spokenText,
          speechTimeSec,
          isSpeaking && speechWeight > 0.05
        );
      activeWordIdx = visemeFrame.activeWordIndex;

      const activeSpeakAlpha = isSpeaking ? speechWeight : 0;

      for (let i = 0; i < OCULUS_VISEMES.length; i++) {
        const vName = OCULUS_VISEMES[i];
        const targetV =
          vName === 'viseme_sil'
            ? THREE.MathUtils.lerp(1, visemeFrame.visemes.viseme_sil, activeSpeakAlpha)
            : visemeFrame.visemes[vName] * activeSpeakAlpha;
        const rate = targetV > smoothedVisemes[vName] ? 24 : 16;
        smoothedVisemes[vName] = THREE.MathUtils.damp(
          smoothedVisemes[vName],
          targetV,
          rate,
          delta
        );
        applyMorphWeight(vName, smoothedVisemes[vName]);
      }

      const targetJaw = visemeFrame.jawOpen * activeSpeakAlpha;
      smoothedJawOpen = THREE.MathUtils.damp(
        smoothedJawOpen,
        targetJaw,
        targetJaw > smoothedJawOpen ? 24 : 16,
        delta
      );
      smoothedMouthFunnel = THREE.MathUtils.damp(
        smoothedMouthFunnel,
        visemeFrame.mouthFunnel * activeSpeakAlpha,
        19,
        delta
      );
      smoothedMouthPucker = THREE.MathUtils.damp(
        smoothedMouthPucker,
        visemeFrame.mouthPucker * activeSpeakAlpha,
        19,
        delta
      );
      smoothedMouthClose = THREE.MathUtils.damp(
        smoothedMouthClose,
        visemeFrame.mouthClose * activeSpeakAlpha,
        22,
        delta
      );
      smoothedMouthStretch = THREE.MathUtils.damp(
        smoothedMouthStretch,
        visemeFrame.mouthStretch * activeSpeakAlpha,
        18,
        delta
      );
      smoothedMouthUpperUp = THREE.MathUtils.damp(
        smoothedMouthUpperUp,
        visemeFrame.mouthUpperUp * activeSpeakAlpha,
        20,
        delta
      );
      smoothedMouthLowerDown = THREE.MathUtils.damp(
        smoothedMouthLowerDown,
        visemeFrame.mouthLowerDown * activeSpeakAlpha,
        20,
        delta
      );
      smoothedMouthPress = THREE.MathUtils.damp(
        smoothedMouthPress,
        visemeFrame.mouthPress * activeSpeakAlpha,
        22,
        delta
      );

      applyMorphWeight('jawOpen', smoothedJawOpen);
      applyMorphWeight('mouthOpen', smoothedJawOpen * 0.22);
      applyMorphWeight('mouthFunnel', smoothedMouthFunnel);
      applyMorphWeight('mouthPucker', smoothedMouthPucker);
      applyMorphWeight('mouthClose', smoothedMouthClose);
      applyMorphWeight('mouthStretchLeft', smoothedMouthStretch);
      applyMorphWeight('mouthStretchRight', smoothedMouthStretch);
      applyMorphWeight('mouthUpperUpLeft', smoothedMouthUpperUp);
      applyMorphWeight('mouthUpperUpRight', smoothedMouthUpperUp);
      applyMorphWeight('mouthLowerDownLeft', smoothedMouthLowerDown);
      applyMorphWeight('mouthLowerDownRight', smoothedMouthLowerDown);

      const jawAttenuation = 1 - Math.min(0.55, smoothedJawOpen * 1.4);
      const baseCalmSmile =
        0.12 * (1 - sadWeight) + curiousWeight * 0.05 + orch.attentiveSmileBoost;
      const happySmile =
        happyWeight * (0.38 + Math.sin(elapsed * 2.1) * 0.03);
      const smileVal = (baseCalmSmile + happySmile) * jawAttenuation;

      applyMorphWeight('mouthSmileLeft', smileVal);
      applyMorphWeight('mouthSmileRight', smileVal);
      applyMorphWeight('mouthSmile', 0);
      applyMorphWeight(
        'mouthDimpleLeft',
        (happyWeight * 0.14 + 0.04 * (1 - sadWeight)) * jawAttenuation
      );
      applyMorphWeight(
        'mouthDimpleRight',
        (happyWeight * 0.14 + 0.04 * (1 - sadWeight)) * jawAttenuation
      );
      applyMorphWeight(
        'cheekSquintLeft',
        happyWeight * 0.34 + 0.06 * (1 - sadWeight) + orch.attentiveSmileBoost * 0.4
      );
      applyMorphWeight(
        'cheekSquintRight',
        happyWeight * 0.34 + 0.06 * (1 - sadWeight) + orch.attentiveSmileBoost * 0.4
      );

      applyMorphWeight('mouthFrownLeft', sadWeight * 0.38 * jawAttenuation);
      applyMorphWeight('mouthFrownRight', sadWeight * 0.38 * jawAttenuation);
      applyMorphWeight('mouthShrugLower', sadWeight * 0.14);
      const sadPress =
        sadWeight * 0.16 * (1 - activeSpeakAlpha * 0.75) * jawAttenuation;
      const combinedPress = Math.max(sadPress, smoothedMouthPress);
      applyMorphWeight('mouthPressLeft', combinedPress);
      applyMorphWeight('mouthPressRight', combinedPress);

      applyMorphWeight(
        'browInnerUp',
        sadWeight * 0.46 + curiousWeight * 0.28 + orch.attentiveBrowLift * 0.6
      );
      applyMorphWeight('browDownLeft', sadWeight * 0.12);
      applyMorphWeight('browDownRight', sadWeight * 0.12);
      applyMorphWeight(
        'browOuterUpLeft',
        happyWeight * 0.14 + curiousWeight * 0.14 + orch.attentiveBrowLift * 0.4
      );
      applyMorphWeight(
        'browOuterUpRight',
        happyWeight * 0.14 + curiousWeight * 0.36 + orch.attentiveBrowLift * 0.4
      );
      applyMorphWeight(
        'eyeSquintLeft',
        happyWeight * 0.28 +
          sadWeight * 0.14 +
          0.05 * (1 - sadWeight) +
          orch.focusSquintBoost
      );
      applyMorphWeight(
        'eyeSquintRight',
        happyWeight * 0.28 +
          sadWeight * 0.14 +
          0.05 * (1 - sadWeight) +
          orch.focusSquintBoost
      );
      applyMorphWeight(
        'eyeWideLeft',
        curiousWeight * 0.16 + orch.attentiveEyeWide
      );
      applyMorphWeight(
        'eyeWideRight',
        curiousWeight * 0.16 + orch.attentiveEyeWide
      );
    }
  };

  const getEyeWorldPositions = (
    outLeft: THREE.Vector3,
    outRight: THREE.Vector3,
    outCenter: THREE.Vector3
  ) => {
    if (loadedModelRoot && leftEyeBone && rightEyeBone) {
      leftPupilAnchor.getWorldPosition(outLeft);
      rightPupilAnchor.getWorldPosition(outRight);
    } else {
      outLeft.copy(fallbackLeftEye);
      outRight.copy(fallbackRightEye);
    }
    outCenter.addVectors(outLeft, outRight).multiplyScalar(0.5);
  };

  const dispose = () => {
    disposed = true;
    if (loadedModelRoot) {
      disposeObjectTree(loadedModelRoot);
      modelWrapper.remove(loadedModelRoot);
      loadedModelRoot = null;
    }
    chairDisposables.forEach((d) => d.dispose());
  };

  return {
    root,
    updateGazeAndBlink,
    getEyeWorldPositions,
    getActiveKeystroke: () => activeKeystroke,
    getActiveWordIndex: () => activeWordIdx,
    getOrchestratorFrame: () => orchestrator.getFrame(),
    setTypingSequence: (text: string) => typingController.setSequence(text),
    enqueueTypingText: (text: string) => typingController.enqueueText(text),
    triggerKey: (key: string) => typingController.triggerKey(key),
    isLoaded: () => loadedModelRoot !== null,
    dispose,
  };
}
