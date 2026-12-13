import * as THREE from 'three';

/**
 * Creates a helper that attaches cached EdgesGeometry outlines to meshes,
 * avoiding redundant EdgesGeometry allocations when geometries are shared
 * across repeated detector modules (e.g. 60 neutron blocks, 12 SSDTs, etc.).
 */
export function createEdgedMeshHelper(defaultEdgeMat: THREE.LineBasicMaterial) {
  const edgeCache = new Map<THREE.BufferGeometry, THREE.EdgesGeometry>();

  const getEdges = (geo: THREE.BufferGeometry) => {
    let edges = edgeCache.get(geo);
    if (!edges) {
      edges = new THREE.EdgesGeometry(geo);
      edgeCache.set(geo, edges);
    }
    return edges;
  };

  const addWithEdges = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    eMat: THREE.LineBasicMaterial = defaultEdgeMat
  ) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.add(new THREE.LineSegments(getEdges(geo), eMat));
    parent.add(mesh);
    return mesh;
  };

  const disposeEdges = () => {
    edgeCache.forEach((edges) => edges.dispose());
    edgeCache.clear();
  };

  return { addWithEdges, disposeEdges };
}

const TEXTURE_KEYS = [
  'map',
  'bumpMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'alphaMap',
  'aoMap',
] as const;

/**
 * Recursively disposes all unique geometries, materials, and textures
 * under a Three.js Object3D / Scene to prevent WebGL memory leaks on unmount.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const anyObj = obj as THREE.Mesh & THREE.Line & THREE.Points;
    if (anyObj.geometry) {
      geometries.add(anyObj.geometry);
    }
    if (anyObj.material) {
      const mats = Array.isArray(anyObj.material) ? anyObj.material : [anyObj.material];
      for (const m of mats) {
        materials.add(m);
        const rec = m as unknown as Record<string, unknown>;
        for (const key of TEXTURE_KEYS) {
          const tex = rec[key];
          if (tex && tex instanceof THREE.Texture) {
            textures.add(tex);
          }
        }
      }
    }
  });

  geometries.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
}

/**
 * Observes viewport intersection, tab visibility, and container resize
 * for a Three.js canvas mount. Calls `onVisibleChange(false)` whenever the
 * element is offscreen or the browser tab is hidden.
 */
export function observeSceneViewport(
  mount: HTMLElement,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  onVisibleChange: (visible: boolean) => void,
  rootMargin = '140px'
): () => void {
  let inViewport = true;

  const emitVisibility = () => {
    onVisibleChange(inViewport && !document.hidden);
  };

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      inViewport = entries[0]?.isIntersecting ?? true;
      emitVisibility();
    },
    { rootMargin }
  );
  intersectionObserver.observe(mount);

  const onVisibilityChange = () => emitVisibility();
  document.addEventListener('visibilitychange', onVisibilityChange);

  const syncSize = () => {
    const w = mount.clientWidth;
    const h = mount.clientHeight;
    if (w <= 0 || h <= 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(mount);
  }
  window.addEventListener('resize', syncSize);

  return () => {
    intersectionObserver.disconnect();
    resizeObserver?.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('resize', syncSize);
  };
}
