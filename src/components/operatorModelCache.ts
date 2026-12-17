import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

interface CachedOperatorAsset {
  scene: THREE.Group;
  meshCount: number;
}

const MODEL_URL = '/models/operator.glb';

let cachedAsset: CachedOperatorAsset | null = null;
let inFlightPromise: Promise<CachedOperatorAsset> | null = null;
const progressListeners = new Set<(percent: number) => void>();
const sharedCacheObjects = new WeakSet<object>();

function markSharedSubtreeResources(root: THREE.Object3D): number {
  let meshes = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      meshes += 1;
      if (mesh.geometry) {
        sharedCacheObjects.add(mesh.geometry);
      }
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i] as THREE.MeshStandardMaterial | undefined;
        if (!mat) continue;
        sharedCacheObjects.add(mat);
        if (mat.map) sharedCacheObjects.add(mat.map);
        if (mat.normalMap) sharedCacheObjects.add(mat.normalMap);
        if (mat.roughnessMap) sharedCacheObjects.add(mat.roughnessMap);
        if (mat.metalnessMap) sharedCacheObjects.add(mat.metalnessMap);
        if (mat.emissiveMap) sharedCacheObjects.add(mat.emissiveMap);
        if (mat.aoMap) sharedCacheObjects.add(mat.aoMap);
      }
    }
  });
  return meshes;
}

/**
 * Returns true when a geometry, material, or texture belongs to the shared
 * `/models/operator.glb` cache and must NOT be disposed on individual component unmount.
 */
export function isSharedOperatorAssetResource(resource: object | null | undefined): boolean {
  return Boolean(resource && sharedCacheObjects.has(resource));
}

/**
 * Clones the cached skeletal rig (`SkeletonUtils.clone`), giving each caller independent
 * `Bone` transforms and `morphTargetInfluences` arrays while sharing heavy GPU buffers
 * (`BufferGeometry`, `Material`, textures) with zero duplicate network fetches or GLB parsing.
 */
export function loadCachedOperatorModel(
  onProgress?: (percent: number) => void
): Promise<THREE.Group> {
  if (cachedAsset) {
    onProgress?.(100);
    return Promise.resolve(cloneOperatorScene(cachedAsset.scene));
  }

  if (onProgress) {
    progressListeners.add(onProgress);
  }

  if (!inFlightPromise) {
    const loader = new GLTFLoader();
    inFlightPromise = new Promise<CachedOperatorAsset>((resolve, reject) => {
      loader.load(
        MODEL_URL,
        (gltf: GLTF) => {
          const meshCount = markSharedSubtreeResources(gltf.scene);
          cachedAsset = { scene: gltf.scene, meshCount };
          for (const listener of progressListeners) {
            listener(100);
          }
          progressListeners.clear();
          resolve(cachedAsset);
        },
        (xhr) => {
          if (xhr.lengthComputable && xhr.total > 0) {
            const pct = Math.min(95, Math.round((xhr.loaded / xhr.total) * 95));
            for (const listener of progressListeners) {
              listener(pct);
            }
          }
        },
        (err) => {
          inFlightPromise = null;
          progressListeners.clear();
          reject(err);
        }
      );
    });
  }

  return inFlightPromise.then((asset) => {
    if (onProgress) {
      progressListeners.delete(onProgress);
      onProgress(100);
    }
    return cloneOperatorScene(asset.scene);
  });
}

function cloneOperatorScene(source: THREE.Group): THREE.Group {
  const cloned = SkeletonUtils.clone(source) as THREE.Group;
  // Re-tag any shared geometries/materials/textures referenced by the clone and ensure
  // per-mesh morph target influence arrays are cloned cleanly so rigs never cross-talk.
  cloned.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      if (mesh.geometry) sharedCacheObjects.add(mesh.geometry);
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (let i = 0; i < mats.length; i++) {
        const mat = mats[i] as THREE.MeshStandardMaterial | undefined;
        if (!mat) continue;
        sharedCacheObjects.add(mat);
      }
      if (mesh.morphTargetInfluences) {
        mesh.morphTargetInfluences = mesh.morphTargetInfluences.slice();
      }
    }
  });
  return cloned;
}

export function getOperatorModelCacheStats(): {
  cached: boolean;
  meshCount: number;
} {
  return {
    cached: cachedAsset !== null,
    meshCount: cachedAsset?.meshCount ?? 0,
  };
}
