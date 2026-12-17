import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export interface DownloadedCameraPodRig {
  group: THREE.Group;
  lensTipAnchor: THREE.Object3D;
  setExplode: (factor: number) => void;
  setAccentColor: (color: THREE.Color) => void;
  dispose: () => void;
}

export interface DownloadedEyeAnatomyRig {
  group: THREE.Group;
  setStageState: (visibleAmount: number, explodeAmount: number, elapsed: number) => void;
  dispose: () => void;
}

function disposeTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry?.dispose();
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i] as THREE.MeshStandardMaterial | undefined;
        if (!mat) continue;
        mat.map?.dispose();
        mat.normalMap?.dispose();
        mat.roughnessMap?.dispose();
        mat.metalnessMap?.dispose();
        mat.emissiveMap?.dispose();
        mat.aoMap?.dispose();
        mat.dispose();
      }
    }
  });
}

/**
 * Loads the real Poly Haven CC0 industrial optical camera (`security_camera_02.gltf` + 1k PBR textures)
 * and pairs it with WAVELO's 5 explodable NIR 850nm optical sub-layers (CMOS wafer, glass doublet,
 * 12-emitter IR illuminator ring, lens shroud, and sapphire front dome).
 */
export function createDownloadedCameraPod(
  isSoftwareGl: boolean,
  badgeTex: THREE.Texture,
  waferTex: THREE.Texture,
  onProgress?: (pct: number) => void,
  onLoaded?: () => void
): DownloadedCameraPodRig {
  const group = new THREE.Group();
  let disposed = false;

  const darkAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x16212d,
    roughness: 0.4,
    metalness: 0.68,
  });
  const brushedAlumMat = new THREE.MeshStandardMaterial({
    color: 0xd5dde6,
    roughness: 0.25,
    metalness: 0.85,
  });
  const accentTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe86f1a,
    roughness: 0.36,
    metalness: 0.42,
  });
  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x1e2833,
    roughness: 0.65,
    metalness: 0.2,
  });
  const opticalGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfe0fa,
    roughness: 0.04,
    metalness: 0.12,
    transparent: true,
    opacity: 0.42,
    ior: 1.54,
    clearcoat: 1.0,
    depthWrite: false,
  });

  // 1. Rear Pod Housing & Downloaded Poly Haven GLTF Camera Shell
  const podShellGroup = new THREE.Group();
  group.add(podShellGroup);

  // Clean procedural chassis silhouette shown immediately while GLTF streams in
  const fallbackChassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.088, 0.072, 0.112),
    darkAnodizedMat
  );
  fallbackChassis.castShadow = !isSoftwareGl;
  podShellGroup.add(fallbackChassis);

  // Rear Accent Cap & WAVELO Nameplates
  const rearCap = new THREE.Mesh(
    new THREE.BoxGeometry(0.082, 0.066, 0.014),
    accentTrimMat
  );
  rearCap.position.set(0, 0, -0.062);
  podShellGroup.add(rearCap);

  const badgeMat = new THREE.MeshStandardMaterial({
    map: badgeTex,
    roughness: 0.28,
    metalness: 0.18,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const topBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.072, 0.018), badgeMat);
  topBadge.position.set(0, 0.042, -0.005);
  topBadge.rotation.x = -Math.PI / 2;
  podShellGroup.add(topBadge);

  const rearBadge = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.017), badgeMat);
  rearBadge.position.set(0, 0, -0.071);
  rearBadge.rotation.y = Math.PI;
  podShellGroup.add(rearBadge);

  // Side accent strips
  [-0.046, 0.046].forEach((sx) => {
    const railStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.005, 0.016, 0.086),
      accentTrimMat
    );
    railStrip.position.set(sx, 0.004, -0.004);
    podShellGroup.add(railStrip);
  });

  // 2. Explodable Layer 1: Top Shroud Cowling (slides +Y on explode)
  const topCowling = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.012, 0.114),
    brushedAlumMat
  );
  topCowling.position.set(0, 0.041, -0.004);
  group.add(topCowling);

  // 3. Explodable Layer 2: Global-Shutter Sony-style CMOS Sensor PCB (+Z)
  const sensorLayer = new THREE.Group();
  sensorLayer.position.set(0, 0, 0.045);
  group.add(sensorLayer);

  const pcbPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.058, 0.048, 0.008),
    darkAnodizedMat
  );
  sensorLayer.add(pcbPlate);

  const sensorDie = new THREE.Mesh(
    new THREE.PlaneGeometry(0.036, 0.036),
    new THREE.MeshStandardMaterial({
      map: waferTex,
      roughness: 0.18,
      metalness: 0.72,
    })
  );
  sensorDie.position.z = 0.005;
  sensorLayer.add(sensorDie);

  // 4. Explodable Layer 3: Precision Glass Optical Doublet (+Z)
  const doubletLayer = new THREE.Group();
  doubletLayer.position.set(0, 0, 0.062);
  group.add(doubletLayer);

  const doubletGlass = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, -0.007),
        new THREE.Vector2(0.02, -0.004),
        new THREE.Vector2(0.022, 0),
        new THREE.Vector2(0.02, 0.004),
        new THREE.Vector2(0, 0.007),
      ],
      28
    ),
    opticalGlassMat
  );
  doubletGlass.rotation.x = Math.PI / 2;
  doubletLayer.add(doubletGlass);

  const doubletBezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.023, 0.0032, 10, 28),
    brushedAlumMat
  );
  doubletLayer.add(doubletBezel);

  // 5. Explodable Layer 4: 12-Emitter 850nm NIR Illuminator Ring (+Z)
  const irRingLayer = new THREE.Group();
  irRingLayer.position.set(0, 0, 0.072);
  group.add(irRingLayer);

  const irBezel = new THREE.Mesh(
    new THREE.TorusGeometry(0.029, 0.0042, 12, 32),
    darkAnodizedMat
  );
  irRingLayer.add(irBezel);

  const irLedGeo = new THREE.CylinderGeometry(0.0024, 0.0024, 0.004, 10);
  irLedGeo.rotateX(Math.PI / 2);
  const irLedMat = new THREE.MeshStandardMaterial({
    color: 0xaad4f5,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const irLeds = new THREE.InstancedMesh(irLedGeo, irLedMat, 12);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.029, Math.sin(a) * 0.029, 0.002);
    dummy.updateMatrix();
    irLeds.setMatrixAt(i, dummy.matrix);
  }
  irLeds.computeBoundingSphere();
  irRingLayer.add(irLeds);

  // 6. Explodable Layer 5: Telephoto Shroud & Front Sapphire Dome (+Z)
  const shroudMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.034, 0.032, 28, 1, true),
    matteBlackMat
  );
  shroudMesh.rotation.x = Math.PI / 2;
  shroudMesh.position.set(0, 0, 0.082);
  group.add(shroudMesh);

  const sapphireDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.025, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44),
    opticalGlassMat
  );
  sapphireDome.rotation.x = Math.PI / 2;
  sapphireDome.position.set(0, 0, 0.09);
  sapphireDome.renderOrder = 3;
  group.add(sapphireDome);

  const lensTipAnchor = new THREE.Object3D();
  lensTipAnchor.position.set(0, 0, 0.02);
  sapphireDome.add(lensTipAnchor);

  // Stream real Poly Haven `security_camera_02.gltf` and attach cleanly inside podShellGroup
  let loadedGltfRoot: THREE.Object3D | null = null;
  const loader = new GLTFLoader();
  loader.load(
    '/models/camera_pod/security_camera_02.gltf',
    (gltf) => {
      if (disposed) {
        disposeTree(gltf.scene);
        return;
      }
      loadedGltfRoot = gltf.scene;
      // Extract only the camera head node (skip wall mount) and normalize scale/center
      const headNode = loadedGltfRoot.getObjectByName('security_camera_02');
      const mountNode = loadedGltfRoot.getObjectByName('security_camera_02_mount');
      if (mountNode) mountNode.visible = false;

      const target = headNode || loadedGltfRoot;
      target.traverse((obj) => {
        const m = obj as THREE.Mesh;
        if (m.isMesh) {
          m.castShadow = !isSoftwareGl;
          m.receiveShadow = !isSoftwareGl;
        }
      });

      // Verified bounds of `security_camera_02`: X[-0.07,0.07], Y[-0.014,0.136], Z[-0.103,0.241]
      // Lens front glass sits at Y=+0.086, Z=+0.180 pointing toward +Z.
      loadedGltfRoot.scale.setScalar(0.56);
      loadedGltfRoot.position.set(0, -0.048, -0.036);
      podShellGroup.add(loadedGltfRoot);

      // Hide fallback box now that real high-detail textured mesh is present
      fallbackChassis.visible = false;
      topBadge.position.set(0, 0.032, 0.0);
      rearBadge.position.set(0, -0.004, -0.088);
      rearCap.position.set(0, -0.004, -0.08);
      onProgress?.(100);
      onLoaded?.();
    },
    (xhr) => {
      if (xhr.lengthComputable && xhr.total > 0) {
        onProgress?.(Math.min(95, Math.round((xhr.loaded / xhr.total) * 95)));
      }
    },
    () => {
      // Fallback box remains visible cleanly if GLTF blocked
      onProgress?.(100);
      onLoaded?.();
    }
  );

  const setExplode = (factor: number) => {
    const f = THREE.MathUtils.clamp(factor, 0, 1);
    podShellGroup.position.z = -f * 0.035;
    topCowling.position.y = 0.041 + f * 0.052;
    sensorLayer.position.z = 0.045 + f * 0.045;
    doubletLayer.position.z = 0.062 + f * 0.11;
    irRingLayer.position.z = 0.072 + f * 0.175;
    shroudMesh.position.z = 0.082 + f * 0.235;
    sapphireDome.position.z = 0.09 + f * 0.29;
  };

  const setAccentColor = (color: THREE.Color) => {
    accentTrimMat.color.copy(color);
  };

  const dispose = () => {
    disposed = true;
    if (loadedGltfRoot) {
      disposeTree(loadedGltfRoot);
      loadedGltfRoot = null;
    }
    disposeTree(group);
  };

  return { group, lensTipAnchor, setExplode, setAccentColor, dispose };
}

/**
 * Loads the 21-part DBCLS BodyParts3D Anatomical Eye (`eye_anatomy.glb`) for Stage 04
 * macro inspection, enabling crisp real-time separation of Cornea, Anterior Chamber,
 * Iris, Crystalline Lens, Sclera, Choroid, Retina, and Optic Nerve + PCCR vectors.
 */
export function createDownloadedEyeAnatomyRig(
  isSoftwareGl: boolean,
  pccrTex: THREE.Texture,
  onProgress?: (pct: number) => void,
  onLoaded?: () => void
): DownloadedEyeAnatomyRig {
  const group = new THREE.Group();
  let disposed = false;

  const anatomyAnchor = new THREE.Group();
  group.add(anatomyAnchor);

  const spectralRingsGroup = new THREE.Group();
  group.add(spectralRingsGroup);

  const spectralRingMats: THREE.MeshBasicMaterial[] = [];
  const spectralColors = [0x38bdf8, 0xf97316, 0x818cf8];
  const spectralRings: THREE.Mesh[] = [];
  spectralColors.forEach((col, i) => {
    const mat = new THREE.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity: 0,
    });
    spectralRingMats.push(mat);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.056 + i * 0.012, 0.0018, 10, 42),
      mat
    );
    ring.position.z = 0.045 + i * 0.015;
    spectralRingsGroup.add(ring);
    spectralRings.push(ring);
  });

  // Live PCCR Vector Calibration Crosshair Overlay (Red Pupil, Green CR Glint, Blue Vector)
  const pccrMat = new THREE.MeshBasicMaterial({
    map: pccrTex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const pccrPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.098), pccrMat);
  pccrPlane.position.z = 0.088;
  group.add(pccrPlane);

  // Subtle holographic reticle halo pedestal framing the anatomical cutout
  const frameRingMat = new THREE.MeshBasicMaterial({
    color: 0x2b71a8,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const frameRing = new THREE.Mesh(
    new THREE.RingGeometry(0.095, 0.099, 48),
    frameRingMat
  );
  frameRing.rotation.x = Math.PI / 2;
  frameRing.position.y = -0.082;
  group.add(frameRing);

  interface LayerPart {
    obj: THREE.Object3D;
    baseZ: number;
    explodeOffsetZ: number;
    explodeOffsetX: number;
  }
  const layerParts: LayerPart[] = [];
  let loadedRoot: THREE.Object3D | null = null;

  const explodeOffsets: Record<string, [number, number]> = {
    cornea: [0.0, 2.2],
    'anterior-chamber': [0.0, 1.55],
    iris: [0.0, 1.0],
    lens: [0.0, 0.45],
    'suspensory-ligament': [0.0, 0.25],
    sclera: [-0.35, -0.15],
    'vitreous-body': [0.35, -0.3],
    choroid: [0.0, -0.75],
    retina: [0.0, -1.25],
    'optic-nerve': [0.0, -1.75],
    'upper-tarsal-plate': [0.0, 1.85],
    'lower-tarsal-plate': [0.0, 1.85],
  };

  const loader = new GLTFLoader();
  loader.load(
    '/models/eye_anatomy.glb',
    (gltf) => {
      if (disposed) {
        disposeTree(gltf.scene);
        return;
      }
      loadedRoot = gltf.scene;

      // Recenter using exact sclera globe bounds (-0.465, -0.279, +1.411)
      const pivotShift = new THREE.Group();
      pivotShift.add(loadedRoot);
      loadedRoot.position.set(0.465, 0.279, -1.411);
      // Scale ~3.6cm anatomy cube cleanly to 0.088 m macro inspection size
      pivotShift.scale.setScalar(0.036);
      anatomyAnchor.add(pivotShift);

      const corneaMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.04,
        metalness: 0.0,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 0.42,
        ior: 1.38,
        clearcoat: 1.0,
        depthWrite: false,
      });

      const aqueousMat = new THREE.MeshPhysicalMaterial({
        color: 0xbae6fd,
        roughness: 0.08,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });

      loadedRoot.traverse((obj) => {
        const m = obj as THREE.Mesh;
        const name = obj.name || '';
        if (m.isMesh) {
          m.castShadow = !isSoftwareGl;
          m.receiveShadow = !isSoftwareGl;

          if (name === 'cornea') {
            m.material = corneaMat;
            m.renderOrder = 4;
          } else if (name === 'anterior-chamber' || name === 'vitreous-body') {
            m.material = aqueousMat;
            m.renderOrder = 3;
          } else if (name === 'iris') {
            m.material = new THREE.MeshStandardMaterial({
              color: 0x9c6224,
              roughness: 0.35,
              metalness: 0.08,
            });
          } else if (name === 'sclera') {
            m.material = new THREE.MeshStandardMaterial({
              color: 0xf4f0ea,
              roughness: 0.24,
              metalness: 0.02,
            });
          }
        }

        if (name && (explodeOffsets[name] || m.isMesh)) {
          const [ox, oz] = explodeOffsets[name] ?? [0, -0.55];
          layerParts.push({
            obj,
            baseZ: obj.position.z,
            explodeOffsetZ: oz,
            explodeOffsetX: ox,
          });
        }
      });

      onProgress?.(100);
      onLoaded?.();
    },
    (xhr) => {
      if (xhr.lengthComputable && xhr.total > 0) {
        onProgress?.(Math.min(95, Math.round((xhr.loaded / xhr.total) * 95)));
      }
    },
    () => {
      onProgress?.(100);
      onLoaded?.();
    }
  );

  const setStageState = (
    visibleAmount: number,
    explodeAmount: number,
    elapsed: number
  ) => {
    const v = THREE.MathUtils.clamp(visibleAmount, 0, 1);
    const ex = THREE.MathUtils.clamp(explodeAmount, 0, 1);

    group.visible = v > 0.02;
    if (!group.visible) return;

    const s = THREE.MathUtils.lerp(0.001, 1.0, v);
    group.scale.setScalar(s);

    for (let i = 0; i < layerParts.length; i++) {
      const lp = layerParts[i];
      lp.obj.position.z = lp.baseZ + lp.explodeOffsetZ * ex;
      lp.obj.position.x = lp.explodeOffsetX * ex;
    }

    pccrPlane.position.z = 0.068 + ex * 0.088;
    pccrMat.opacity = v * (0.35 + ex * 0.65);
    frameRingMat.opacity = v * 0.55;

    for (let i = 0; i < spectralRings.length; i++) {
      spectralRingMats[i].opacity = v * (0.35 + ex * (0.58 - i * 0.12));
      spectralRings[i].position.z = 0.042 + ex * (0.04 + i * 0.032);
      spectralRings[i].rotation.z = elapsed * (i % 2 === 0 ? 0.52 : -0.44);
    }
  };

  const dispose = () => {
    disposed = true;
    if (loadedRoot) {
      disposeTree(loadedRoot);
      loadedRoot = null;
    }
    disposeTree(group);
  };

  return { group, setStageState, dispose };
}
