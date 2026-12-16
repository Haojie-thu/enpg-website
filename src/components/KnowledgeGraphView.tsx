import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  Focus,
  GitBranch,
  Layers,
  Maximize,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FullscreenButton } from './FullscreenButton';
import {
  CATEGORY_META,
  KNOWLEDGE_PROBES,
  KnowledgeCategory,
  knowledgeEdges,
  KnowledgeEdgeData,
  KnowledgeNodeData,
  knowledgeNodes,
  KnowledgeTrack,
  TRACK_META,
} from '../data/knowledgeGraph';

type TraversalMode = 'ancestors' | 'neighbors' | 'descendants';

const NODE_MAP = new Map<string, KnowledgeNodeData>(
  knowledgeNodes.map((n) => [n.id, n])
);

const IN_EDGES = new Map<string, KnowledgeEdgeData[]>();
const OUT_EDGES = new Map<string, KnowledgeEdgeData[]>();
const DEGREE_MAP = new Map<string, number>();

for (const n of knowledgeNodes) {
  IN_EDGES.set(n.id, []);
  OUT_EDGES.set(n.id, []);
  DEGREE_MAP.set(n.id, 0);
}
for (const e of knowledgeEdges) {
  if (IN_EDGES.has(e.target) && OUT_EDGES.has(e.source)) {
    IN_EDGES.get(e.target)!.push(e);
    OUT_EDGES.get(e.source)!.push(e);
    DEGREE_MAP.set(e.source, (DEGREE_MAP.get(e.source) || 0) + 1);
    DEGREE_MAP.set(e.target, (DEGREE_MAP.get(e.target) || 0) + 1);
  }
}

// Natural topological depth from roots (unbounded)
function computeNaturalDepths(): Map<string, number> {
  const depthMap = new Map<string, number>();
  const getDepth = (id: string, visiting = new Set<string>()): number => {
    if (depthMap.has(id)) return depthMap.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    let d = 0;
    for (const e of IN_EDGES.get(id) || []) {
      d = Math.max(d, getDepth(e.source, visiting) + 1);
    }
    depthMap.set(id, d);
    return d;
  };
  for (const n of knowledgeNodes) getDepth(n.id);
  return depthMap;
}

const DEPTH_MAP = computeNaturalDepths();
const MAX_DEPTH = Math.max(1, ...Array.from(DEPTH_MAP.values()));

// Deterministic hash for natural organic jitter
function seededUnit(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

// Track sector angles in 3D Knowledge Forest (XZ plane)
const TRACK_SECTOR: Record<KnowledgeTrack, { angle: number; spread: number; baseR: number }> = {
  fundamental: { angle: 0, spread: Math.PI * 2, baseR: 4.5 },
  symmetry: { angle: 0.35, spread: 1.05, baseR: 13 },
  femtoscopy: { angle: 1.85, spread: 1.35, baseR: 15 },
  src: { angle: 3.35, spread: 0.72, baseR: 13.5 },
  detector: { angle: 4.55, spread: 0.95, baseR: 14 },
  neutrino: { angle: 5.55, spread: 0.65, baseR: 14.5 },
};

interface ForestNode3D {
  id: string;
  pos: THREE.Vector3;
  radius: number;
}

// Compute organic 3D Knowledge Forest coordinates (roots at bottom center -> canopies branching upward)
function compute3DForestLayout(): Map<string, ForestNode3D> {
  const map = new Map<string, ForestNode3D>();

  // Group by track for clean angular ordering within each tree
  const byTrack = new Map<KnowledgeTrack, KnowledgeNodeData[]>();
  for (const n of knowledgeNodes) {
    if (!byTrack.has(n.track)) byTrack.set(n.track, []);
    byTrack.get(n.track)!.push(n);
  }

  for (const [track, nodes] of byTrack.entries()) {
    const sector = TRACK_SECTOR[track];
    nodes.sort((a, b) => (DEPTH_MAP.get(a.id) ?? 0) - (DEPTH_MAP.get(b.id) ?? 0));

    nodes.forEach((n, idx) => {
      const depth = DEPTH_MAP.get(n.id) ?? 0;
      const tNorm = depth / MAX_DEPTH; // 0 (root) -> 1 (crown)
      const deg = DEGREE_MAP.get(n.id) || 1;
      const isPaper = n.category === 'paper';

      // Vertical elevation: roots at y ≈ -16, crown papers at y ≈ +22
      const jitterY = (seededUnit(n.id + 'y') - 0.5) * 2.2;
      const y = isPaper
        ? 19.5 + seededUnit(n.id + 'py') * 4.5
        : -16 + tNorm * 34 + jitterY;

      let x = 0;
      let z = 0;
      if (track === 'fundamental') {
        const theta = (idx / Math.max(1, nodes.length)) * Math.PI * 2 + 0.4;
        const rad = 4.2 + tNorm * 10.5 + (seededUnit(n.id + 'r') - 0.5) * 2.5;
        x = Math.cos(theta) * rad;
        z = Math.sin(theta) * rad;
      } else {
        const frac = nodes.length > 1 ? idx / (nodes.length - 1) - 0.5 : 0;
        const theta =
          sector.angle +
          frac * sector.spread +
          (seededUnit(n.id + 'a') - 0.5) * 0.18;
        // Trees widen naturally as they rise from trunk to canopy
        const canopyFlare = 0.65 + tNorm * 1.15;
        const rad =
          sector.baseR * canopyFlare +
          (isPaper ? 4.2 : 0) +
          (seededUnit(n.id + 'r') - 0.5) * 3.2;
        x = Math.cos(theta) * rad;
        z = Math.sin(theta) * rad;
      }

      const radius = isPaper
        ? 1.18
        : Math.min(1.22, Math.max(0.62, 0.54 + Math.sqrt(deg) * 0.19));

      map.set(n.id, {
        id: n.id,
        pos: new THREE.Vector3(x, y, z),
        radius,
      });
    });
  }

  // Gentle 3D repulsion relaxation so no two nodes ever crowd or overlap
  const all = Array.from(map.values());
  const minDist = 6.2;
  for (let iter = 0; iter < 42; iter++) {
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i];
        const b = all[j];
        const dx = b.pos.x - a.pos.x;
        const dy = (b.pos.y - a.pos.y) * 1.15;
        const dz = b.pos.z - a.pos.z;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
        if (dist < minDist) {
          const push = ((minDist - dist) / dist) * 0.32;
          a.pos.x -= dx * push;
          a.pos.z -= dz * push;
          b.pos.x += dx * push;
          b.pos.z += dz * push;
        }
      }
    }
  }

  return map;
}

const FOREST_3D = compute3DForestLayout();

// Weighted multi-hop activation
function computeNodeActivation(
  startId: string,
  mode: TraversalMode
): Map<string, number> {
  const scores = new Map<string, number>();
  scores.set(startId, 1.0);

  if (mode === 'neighbors') {
    for (const e of IN_EDGES.get(startId) || []) {
      scores.set(e.source, Math.max(scores.get(e.source) || 0, (e.weight ?? 0.85) * 0.92));
    }
    for (const e of OUT_EDGES.get(startId) || []) {
      scores.set(e.target, Math.max(scores.get(e.target) || 0, (e.weight ?? 0.85) * 0.92));
    }
    return scores;
  }

  const queue: Array<{ id: string; score: number }> = [{ id: startId, score: 1.0 }];
  while (queue.length > 0) {
    const { id, score } = queue.shift()!;
    const edges = mode === 'ancestors' ? IN_EDGES.get(id) || [] : OUT_EDGES.get(id) || [];
    for (const e of edges) {
      const nextId = mode === 'ancestors' ? e.source : e.target;
      const decayed = score * (e.weight ?? 0.85) * 0.9;
      if (decayed > (scores.get(nextId) || 0) && decayed > 0.12) {
        scores.set(nextId, decayed);
        queue.push({ id: nextId, score: decayed });
      }
    }
  }
  return scores;
}

function computeProbeActivation(query: string, seedIds?: string[]): Map<string, number> {
  const scores = new Map<string, number>();
  const q = query.trim().toLowerCase();

  if (seedIds && seedIds.length > 0) {
    seedIds.forEach((id, i) => scores.set(id, Math.max(0.75, 1.0 - i * 0.06)));
  } else if (q.length > 0) {
    const tokens = q.split(/[\s,，。？?、/·\-+]+/).filter((t) => t.length > 0);
    for (const n of knowledgeNodes) {
      const hay = `${n.titleZh} ${n.titleEn} ${n.shortZh} ${n.shortEn} ${n.summaryZh} ${n.summaryEn}`.toLowerCase();
      let hit = 0;
      if (hay.includes(q)) hit += 1.0;
      for (const tk of tokens) {
        if (tk.length >= 2 && hay.includes(tk)) hit += 0.45;
        else if (tk.length >= 3) {
          for (let i = 0; i < tk.length - 1; i++) {
            if (hay.includes(tk.slice(i, i + 2))) hit += 0.18;
          }
        }
      }
      if (hit > 0) scores.set(n.id, Math.min(1.0, hit));
    }
  }

  for (let hop = 0; hop < 2; hop++) {
    const snap = Array.from(scores.entries());
    for (const [id, sc] of snap) {
      if (sc < 0.35) continue;
      for (const e of IN_EDGES.get(id) || []) {
        const nx = sc * (e.weight ?? 0.85) * 0.65;
        if (nx > (scores.get(e.source) || 0) && nx > 0.22) scores.set(e.source, nx);
      }
      for (const e of OUT_EDGES.get(id) || []) {
        const nx = sc * (e.weight ?? 0.85) * 0.6;
        if (nx > (scores.get(e.target) || 0) && nx > 0.22) scores.set(e.target, nx);
      }
    }
  }
  return scores;
}

const FormulaBlock: React.FC<{ latex: string }> = ({ latex }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        displayMode: true,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      className="overflow-x-auto py-2 px-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-slate-100 text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface ScreenLabel {
  id: string;
  x: number;
  y: number;
  text: string;
  sub?: string;
  isSelected: boolean;
  isPaper: boolean;
  isDirect: boolean;
  color: string;
}

const TRACK_FILTERS: Array<'all' | KnowledgeTrack> = [
  'all',
  'fundamental',
  'symmetry',
  'femtoscopy',
  'src',
  'detector',
  'neutrino',
];

const LEGEND_CATEGORIES: KnowledgeCategory[] = [
  'quantum',
  'scattering',
  'structure',
  'reaction',
  'femtoscopy',
  'detector',
  'facility',
  'paper',
];

export const KnowledgeGraphView: React.FC = () => {
  const { lang, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const radarRef = useRef<HTMLCanvasElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>('paper-prl-2025-nn');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mode, setMode] = useState<TraversalMode>('ancestors');
  const [trackFilter, setTrackFilter] = useState<'all' | KnowledgeTrack>('all');
  const [highlightPapersOnly, setHighlightPapersOnly] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [probeQuery, setProbeQuery] = useState('');
  const [activeProbeIds, setActiveProbeIds] = useState<string[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [labels, setLabels] = useState<ScreenLabel[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Track native browser fullscreen state for true full-bleed presentation
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser fullscreen restriction
    }
  };

  // Three.js scene refs
  const threeRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    nodeMeshes: Map<string, THREE.Mesh>;
    nodeRings: Map<string, THREE.Mesh>;
    edgeLines: Array<{ edge: KnowledgeEdgeData; line: THREE.Line; curve: THREE.CubicBezierCurve3 }>;
    activeBranchGroup: THREE.Group;
    envelopeGroup: THREE.Group;
    flyTargetPos: THREE.Vector3 | null;
    flyTargetLook: THREE.Vector3 | null;
  } | null>(null);

  // Active domain map (nodeId -> score)
  const activationMap = useMemo<Map<string, number>>(() => {
    if (highlightPapersOnly) {
      const m = new Map<string, number>();
      for (const n of knowledgeNodes) {
        if (n.category === 'paper') {
          m.set(n.id, 1.0);
          for (const e of IN_EDGES.get(n.id) || []) {
            m.set(e.source, Math.max(m.get(e.source) || 0, 0.72));
          }
        }
      }
      return m;
    }
    if (activeProbeIds && activeProbeIds.length > 0) {
      return computeProbeActivation(probeQuery, activeProbeIds);
    }
    if (probeQuery.trim().length >= 2 && !selectedId) {
      return computeProbeActivation(probeQuery);
    }
    if (selectedId) {
      return computeNodeActivation(selectedId, mode);
    }
    if (trackFilter !== 'all') {
      const m = new Map<string, number>();
      for (const n of knowledgeNodes) {
        if (n.track === trackFilter) m.set(n.id, 0.92);
      }
      return m;
    }
    return new Map<string, number>();
  }, [activeProbeIds, highlightPapersOnly, mode, probeQuery, selectedId, trackFilter]);

  const hasActiveFocus = activationMap.size > 0;

  // Smoothly fly 3D camera to frame a set of node IDs
  const flyCameraToIds = useCallback((ids: string[], distanceMultiplier = 1.65) => {
    const ctx = threeRef.current;
    if (!ctx || ids.length === 0) return;

    const box = new THREE.Box3();
    for (const id of ids) {
      const fn = FOREST_3D.get(id);
      if (fn) box.expandByPoint(fn.pos);
    }
    if (box.isEmpty()) return;

    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const radius = Math.max(9, size.length() * 0.5);

    // Keep camera slightly elevated and angled outward from forest center for clear depth
    const radial = new THREE.Vector3(center.x, 0, center.z);
    if (radial.lengthSq() < 4) radial.set(1, 0, 1);
    radial.normalize();
    // Side offset for organic 3/4 view
    const side = new THREE.Vector3(-radial.z, 0, radial.x).multiplyScalar(0.35);
    const viewDir = radial.add(side).normalize();

    const dist = Math.min(72, Math.max(20, radius * distanceMultiplier));
    const camPos = new THREE.Vector3(
      center.x + viewDir.x * dist,
      center.y + Math.min(18, radius * 0.42 + 5),
      center.z + viewDir.z * dist
    );

    ctx.flyTargetLook = center;
    ctx.flyTargetPos = camPos;
  }, []);

  const selectAndFocus = useCallback(
    (nodeId: string, overrideMode?: TraversalMode) => {
      setHighlightPapersOnly(false);
      setActiveProbeIds(null);
      setSelectedId(nodeId);
      setSearchOpen(false);
      const actMode = overrideMode ?? mode;
      const act = computeNodeActivation(nodeId, actMode);
      flyCameraToIds(Array.from(act.keys()), 1.55);
    },
    [flyCameraToIds, mode]
  );

  const handleHighlightEnpgPapers = () => {
    setSelectedId(null);
    setActiveProbeIds(null);
    setProbeQuery('');
    setTrackFilter('all');
    setHighlightPapersOnly(true);
    const paperIds = knowledgeNodes.filter((n) => n.category === 'paper').map((n) => n.id);
    flyCameraToIds(paperIds, 1.45);
  };

  const handleFitAll = () => {
    setSelectedId(null);
    setHighlightPapersOnly(false);
    setActiveProbeIds(null);
    setTrackFilter('all');
    const ctx = threeRef.current;
    if (ctx) {
      ctx.flyTargetLook = new THREE.Vector3(0, 3, 0);
      ctx.flyTargetPos = new THREE.Vector3(44, 24, 52);
    }
  };

  const handleTrackFilter = (tr: 'all' | KnowledgeTrack) => {
    setHighlightPapersOnly(false);
    setActiveProbeIds(null);
    setProbeQuery('');
    setSelectedId(null);
    setTrackFilter(tr);
    if (tr === 'all') {
      handleFitAll();
    } else {
      const ids = knowledgeNodes.filter((n) => n.track === tr).map((n) => n.id);
      flyCameraToIds(ids, 1.6);
    }
  };

  const handleRunProbePreset = (preset: (typeof KNOWLEDGE_PROBES)[number]) => {
    setHighlightPapersOnly(false);
    setSelectedId(preset.seedIds[0]);
    setMode('ancestors');
    setProbeQuery(lang === 'zh' ? preset.queryZh : preset.queryEn);
    setActiveProbeIds(preset.seedIds);
    setSearchOpen(false);
    const act = computeProbeActivation(preset.queryZh, preset.seedIds);
    flyCameraToIds(Array.from(act.keys()), 1.5);
  };

  // Ref for animation loop state
  const liveStateRef = useRef({
    selectedId,
    hoveredId,
    activationMap,
    hasActiveFocus,
    lang,
    highlightPapersOnly,
    showEnvelope,
  });
  liveStateRef.current = {
    selectedId,
    hoveredId,
    activationMap,
    hasActiveFocus,
    lang,
    highlightPapersOnly,
    showEnvelope,
  };

  // =========================================================================
  // Initialize Three.js 3D Knowledge Forest Scene
  // =========================================================================
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#070b15');
    scene.fog = new THREE.FogExp2('#070b15', 0.0062);

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(46, w / h, 0.5, 300);
    camera.position.set(38, 22, 46);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 12;
    controls.maxDistance = 115;
    controls.maxPolarAngle = Math.PI * 0.85;
    controls.target.set(0, 3, 0);

    // Stop camera auto-fly if user manually drags/zooms
    const cancelFly = () => {
      if (threeRef.current) {
        threeRef.current.flyTargetPos = null;
        threeRef.current.flyTargetLook = null;
      }
    };
    controls.addEventListener('start', cancelFly);

    // Soft studio lighting
    scene.add(new THREE.AmbientLight('#cbd5e1', 0.72));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.05);
    keyLight.position.set(35, 55, 30);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight('#a855f7', 0.45);
    fillLight.position.set(-40, 15, -30);
    scene.add(fillLight);

    // Minimalist Forest Ground Reference Rings (calm, no busy grid)
    const groundY = -19.5;
    for (const rad of [12, 24, 36]) {
      const ringGeo = new THREE.RingGeometry(rad - 0.06, rad + 0.06, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: '#334155',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: rad === 24 ? 0.25 : 0.16,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = groundY;
      scene.add(ring);
    }

    // Build 3D Knowledge Nodes (Spheres for concepts, Highlighted Octahedron Jewels for ENPG Papers)
    const sphereGeo = new THREE.SphereGeometry(1, 24, 24);
    const paperGeo = new THREE.OctahedronGeometry(1.22, 0);
    const ringGeo = new THREE.TorusGeometry(1.65, 0.045, 10, 48);

    const nodeMeshes = new Map<string, THREE.Mesh>();
    const nodeRings = new Map<string, THREE.Mesh>();

    for (const n of knowledgeNodes) {
      const fn = FOREST_3D.get(n.id);
      if (!fn) continue;
      const isPaper = n.category === 'paper';
      const baseColor = isPaper ? '#f59e0b' : CATEGORY_META[n.category].color;

      const mat = new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: isPaper ? '#a855f7' : baseColor,
        emissiveIntensity: isPaper ? 0.55 : 0.22,
        roughness: isPaper ? 0.22 : 0.38,
        metalness: isPaper ? 0.45 : 0.15,
        transparent: true,
        opacity: 1,
      });

      const mesh = new THREE.Mesh(isPaper ? paperGeo : sphereGeo, mat);
      mesh.position.copy(fn.pos);
      if (!isPaper) mesh.scale.setScalar(fn.radius);
      mesh.userData = { nodeId: n.id };
      scene.add(mesh);
      nodeMeshes.set(n.id, mesh);

      // ENPG Paper nodes get a permanent refined highlight halo ring
      if (isPaper) {
        const rMat = new THREE.MeshBasicMaterial({
          color: '#e879f9',
          transparent: true,
          opacity: 0.72,
        });
        const halo = new THREE.Mesh(ringGeo, rMat);
        halo.position.copy(fn.pos);
        halo.rotation.x = Math.PI * 0.38;
        scene.add(halo);
        nodeRings.set(n.id, halo);
      }
    }

    // Build 3D Organic Tree Branches (CubicBezierCurve3, calm & non-strobing)
    const edgeLines: Array<{
      edge: KnowledgeEdgeData;
      line: THREE.Line;
      curve: THREE.CubicBezierCurve3;
    }> = [];
    for (const e of knowledgeEdges) {
      const p1 = FOREST_3D.get(e.source)?.pos;
      const p2 = FOREST_3D.get(e.target)?.pos;
      if (!p1 || !p2) continue;

      const dy = p2.y - p1.y;
      const c1 = new THREE.Vector3(p1.x, p1.y + dy * 0.46, p1.z);
      const c2 = new THREE.Vector3(p2.x, p2.y - dy * 0.46, p2.z);
      const curve = new THREE.CubicBezierCurve3(p1, c1, c2, p2);
      const pts = curve.getPoints(20);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);

      const targetNode = NODE_MAP.get(e.target);
      const col = targetNode ? CATEGORY_META[targetNode.category].color : '#64748b';
      const mat = new THREE.LineBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.22,
      });
      const line = new THREE.Line(geo, mat);
      scene.add(line);
      edgeLines.push({ edge: e, line, curve });
    }

    // Thick 3D Tube Branches Group for active mother-network paths (clearly visible in WebGL)
    const activeBranchGroup = new THREE.Group();
    scene.add(activeBranchGroup);

    // Dynamic 3D Domain Envelope Group (rebuilt whenever domain selection changes)
    const envelopeGroup = new THREE.Group();
    scene.add(envelopeGroup);

    threeRef.current = {
      scene,
      camera,
      renderer,
      controls,
      nodeMeshes,
      nodeRings,
      edgeLines,
      activeBranchGroup,
      envelopeGroup,
      flyTargetPos: null,
      flyTargetLook: null,
    };

    // Raycaster for crisp hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const getHitNodeId = (clientX: number, clientY: number): string | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(Array.from(nodeMeshes.values()), false);
      if (hits.length > 0) {
        return (hits[0].object.userData?.nodeId as string) || null;
      }
      return null;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
      setSearchOpen(false);
    };

    const onPointerMove = (ev: PointerEvent) => {
      const hit = getHitNodeId(ev.clientX, ev.clientY);
      setHoveredId(hit);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dx = ev.clientX - pointerDownPos.x;
      const dy = ev.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy < 25) {
        const hit = getHitNodeId(ev.clientX, ev.clientY);
        if (hit) {
          selectAndFocus(hit);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 600;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    // 60fps calm render loop + screen-projected crisp HTML labels + XZ radar
    let rafId = 0;
    let lastLabelSync = 0;
    const tmpV = new THREE.Vector3();

    const animate = (now: number) => {
      const ctx = threeRef.current;
      if (!ctx) return;

      // Smooth camera fly-to
      if (ctx.flyTargetPos && ctx.flyTargetLook) {
        camera.position.lerp(ctx.flyTargetPos, 0.085);
        controls.target.lerp(ctx.flyTargetLook, 0.095);
        if (
          camera.position.distanceTo(ctx.flyTargetPos) < 0.25 &&
          controls.target.distanceTo(ctx.flyTargetLook) < 0.15
        ) {
          ctx.flyTargetPos = null;
          ctx.flyTargetLook = null;
        }
      }

      controls.update();

      // Subtle slow rotation of ENPG paper diamond crystals only (calm & dignified)
      for (const [id, mesh] of nodeMeshes.entries()) {
        if (NODE_MAP.get(id)?.category === 'paper') {
          mesh.rotation.y = now * 0.00035;
        }
      }

      renderer.render(scene, camera);

      // Update crisp projected HTML labels (~20fps is buttery smooth and low overhead)
      if (now - lastLabelSync > 48) {
        lastLabelSync = now;
        const st = liveStateRef.current;
        const rect = renderer.domElement.getBoundingClientRect();
        const directSet = new Set<string>();
        if (st.selectedId) {
          directSet.add(st.selectedId);
          for (const e of IN_EDGES.get(st.selectedId) || []) directSet.add(e.source);
          for (const e of OUT_EDGES.get(st.selectedId) || []) directSet.add(e.target);
        }

        const nextLabels: ScreenLabel[] = [];
        const occupied: Array<{ x: number; y: number }> = [];

        // Prioritize: Selected -> Hovered -> ENPG Papers -> Direct Neighbors -> High Activation
        const ordered = [...knowledgeNodes].sort((a, b) => {
          const score = (n: KnowledgeNodeData) =>
            (n.id === st.selectedId ? 100 : 0) +
            (n.id === st.hoveredId ? 90 : 0) +
            (n.category === 'paper' ? 60 : 0) +
            (directSet.has(n.id) ? 40 : 0) +
            (st.activationMap.get(n.id) || 0) * 20;
          return score(b) - score(a);
        });

        for (const n of ordered) {
          const isSel = n.id === st.selectedId;
          const isHov = n.id === st.hoveredId;
          const isPaper = n.category === 'paper';
          const isDirect = directSet.has(n.id);
          const act = st.activationMap.get(n.id) || 0;

          const shouldShow =
            isSel ||
            isHov ||
            isDirect ||
            (isPaper && (!st.hasActiveFocus || act > 0 || st.highlightPapersOnly)) ||
            act >= 0.72;

          if (!shouldShow) continue;

          const fn = FOREST_3D.get(n.id);
          if (!fn) continue;
          tmpV.copy(fn.pos);
          tmpV.y += fn.radius + 0.9;
          tmpV.project(camera);
          if (tmpV.z > 1) continue; // behind camera

          const sx = (tmpV.x * 0.5 + 0.5) * rect.width;
          const sy = (-tmpV.y * 0.5 + 0.5) * rect.height;
          if (sx < 18 || sx > rect.width - 18 || sy < 18 || sy > rect.height - 18) continue;

          // Simple collision avoidance so labels never stack unreadably
          if (!isSel && !isHov) {
            const overlaps = occupied.some(
              (o) => Math.abs(o.x - sx) < 92 && Math.abs(o.y - sy) < 22
            );
            if (overlaps) continue;
          }
          occupied.push({ x: sx, y: sy });

          const rawTitle = st.lang === 'zh' ? n.titleZh : n.titleEn;
          const shortTitle =
            isPaper && !isSel && !isHov
              ? rawTitle.split('·')[0].trim()
              : rawTitle.length > 16
              ? rawTitle.slice(0, 15) + '…'
              : rawTitle;

          nextLabels.push({
            id: n.id,
            x: sx,
            y: sy,
            text: shortTitle,
            sub: isPaper && (isSel || isHov) ? n.paperMeta?.journal : undefined,
            isSelected: isSel,
            isPaper,
            isDirect,
            color: isPaper ? '#f59e0b' : CATEGORY_META[n.category].color,
          });
        }
        setLabels(nextLabels);

        // Draw XZ Forest Top-Down Radar MiniMap
        const radar = radarRef.current;
        if (radar) {
          const rctx = radar.getContext('2d');
          if (rctx) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rw = 168;
            const rh = 168;
            if (radar.width !== rw * dpr || radar.height !== rh * dpr) {
              radar.width = rw * dpr;
              radar.height = rh * dpr;
            }
            rctx.save();
            rctx.scale(dpr, dpr);
            rctx.fillStyle = 'rgba(7, 11, 21, 0.92)';
            rctx.fillRect(0, 0, rw, rh);

            const cx = rw / 2;
            const cy = rh / 2;
            const scale = 1.95;

            // Concentric radar rings
            rctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
            rctx.lineWidth = 0.8;
            for (const rr of [24, 48, 72]) {
              rctx.beginPath();
              rctx.arc(cx, cy, rr, 0, Math.PI * 2);
              rctx.stroke();
            }

            // Active domain envelope 2D footprint on radar
            if (st.hasActiveFocus && st.activationMap.size >= 2) {
              let sxSum = 0;
              let szSum = 0;
              let cnt = 0;
              let maxR = 8;
              for (const id of st.activationMap.keys()) {
                const p = FOREST_3D.get(id)?.pos;
                if (!p) continue;
                sxSum += p.x;
                szSum += p.z;
                cnt++;
              }
              if (cnt > 0) {
                const mx = sxSum / cnt;
                const mz = szSum / cnt;
                for (const id of st.activationMap.keys()) {
                  const p = FOREST_3D.get(id)?.pos;
                  if (!p) continue;
                  const d = Math.hypot(p.x - mx, p.z - mz);
                  if (d > maxR) maxR = d;
                }
                rctx.fillStyle = 'rgba(192, 132, 252, 0.14)';
                rctx.strokeStyle = 'rgba(216, 180, 254, 0.55)';
                rctx.lineWidth = 1;
                rctx.beginPath();
                rctx.arc(cx + mx * scale, cy + mz * scale, Math.min(68, (maxR + 3) * scale), 0, Math.PI * 2);
                rctx.fill();
                rctx.stroke();
              }
            }

            // Nodes on radar
            for (const n of knowledgeNodes) {
              const p = FOREST_3D.get(n.id)?.pos;
              if (!p) continue;
              const isSel = n.id === st.selectedId;
              const isPaper = n.category === 'paper';
              const active = !st.hasActiveFocus || (st.activationMap.get(n.id) || 0) > 0;
              rctx.fillStyle = isSel
                ? '#ffffff'
                : isPaper
                ? '#fbbf24'
                : active
                ? CATEGORY_META[n.category].color
                : 'rgba(71, 85, 105, 0.4)';
              rctx.beginPath();
              rctx.arc(cx + p.x * scale, cy + p.z * scale, isSel ? 3.2 : isPaper ? 2.6 : 1.9, 0, Math.PI * 2);
              rctx.fill();
            }

            // Camera position indicator
            const camRx = Math.max(8, Math.min(rw - 8, cx + camera.position.x * scale * 0.7));
            const camRy = Math.max(8, Math.min(rh - 8, cy + camera.position.z * scale * 0.7));
            rctx.strokeStyle = 'rgba(248, 250, 252, 0.65)';
            rctx.beginPath();
            rctx.moveTo(camRx, camRy);
            rctx.lineTo(cx + controls.target.x * scale, cy + controls.target.z * scale);
            rctx.stroke();
            rctx.fillStyle = '#f8fafc';
            rctx.beginPath();
            rctx.arc(camRx, camRy, 2.5, 0, Math.PI * 2);
            rctx.fill();

            rctx.restore();
          }
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    // Initial smooth fly-in to default ENPG frontier paper domain
    const initTimer = window.setTimeout(() => {
      const act = computeNodeActivation('paper-prl-2025-nn', 'ancestors');
      flyCameraToIds(Array.from(act.keys()), 1.55);
    }, 100);

    return () => {
      window.clearTimeout(initTimer);
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      controls.removeEventListener('start', cancelFly);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      threeRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // =========================================================================
  // Sync Visual Highlighting & Rebuild Dynamic 3D Domain Envelope Hull
  // =========================================================================
  useEffect(() => {
    const ctx = threeRef.current;
    if (!ctx) return;
    const { nodeMeshes, nodeRings, edgeLines, activeBranchGroup, envelopeGroup } = ctx;

    // 1. Update node & ring opacities / emissive intensities
    for (const n of knowledgeNodes) {
      const mesh = nodeMeshes.get(n.id);
      if (!mesh) continue;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      const isSel = n.id === selectedId;
      const isHov = n.id === hoveredId;
      const isPaper = n.category === 'paper';
      const act = activationMap.get(n.id) || 0;
      const active = !hasActiveFocus || act > 0 || isHov;

      mat.opacity = active ? 1.0 : isPaper ? 0.45 : 0.16;
      mat.emissiveIntensity = isSel
        ? 0.95
        : isHov
        ? 0.72
        : isPaper
        ? active
          ? 0.65
          : 0.25
        : active
        ? 0.34
        : 0.05;

      const ring = nodeRings.get(n.id);
      if (ring) {
        const rMat = ring.material as THREE.MeshBasicMaterial;
        rMat.opacity = isSel ? 0.95 : active ? 0.72 : 0.22;
      }
    }

    // 2. Rebuild thick 3D glowing TubeGeometry branches for active mother-network paths
    while (activeBranchGroup.children.length > 0) {
      const child = activeBranchGroup.children.pop()!;
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }

    // Update thin background lines & build thick 3D tubes for active paths (node -> mother -> grandmother -> root)
    for (const { edge, line, curve } of edgeLines) {
      const mat = line.material as THREE.LineBasicMaterial;
      const sAct = activationMap.get(edge.source) || 0;
      const tAct = activationMap.get(edge.target) || 0;
      const edgeActive = sAct > 0 && tAct > 0;
      const isDirect =
        (selectedId !== null && (edge.source === selectedId || edge.target === selectedId)) ||
        (hoveredId !== null && (edge.source === hoveredId || edge.target === hoveredId));

      if (hasActiveFocus) {
        if (edgeActive) {
          mat.opacity = 0.0; // Replaced by crisp 3D TubeGeometry branch
          const targetCat = NODE_MAP.get(edge.target)?.category ?? 'quantum';
          const branchColor = isDirect
            ? '#f0abfc'
            : targetCat === 'paper'
            ? '#fbbf24'
            : CATEGORY_META[targetCat].color;
          const tubeRadius = isDirect ? 0.145 : 0.092;
          const tubeGeo = new THREE.TubeGeometry(curve, 22, tubeRadius, 7, false);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: branchColor,
            emissive: branchColor,
            emissiveIntensity: isDirect ? 0.65 : 0.38,
            roughness: 0.35,
            transparent: true,
            opacity: isDirect ? 0.95 : 0.78,
          });
          activeBranchGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
        } else {
          mat.color.set('#334155');
          mat.opacity = 0.08;
        }
      } else {
        mat.color.set(
          isDirect ? '#f0abfc' : CATEGORY_META[NODE_MAP.get(edge.target)!.category].color
        );
        mat.opacity = isDirect ? 0.88 : 0.28;
      }
    }

    // 3. Rebuild 3D Convex Hull Domain Envelope around selected node + parent concepts
    while (envelopeGroup.children.length > 0) {
      const child = envelopeGroup.children.pop()!;
      if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
        else child.material.dispose();
      }
    }

    if (showEnvelope && hasActiveFocus && !highlightPapersOnly && activationMap.size >= 1) {
      const pts: THREE.Vector3[] = [];
      const pad = 2.85;
      for (const id of activationMap.keys()) {
        const fn = FOREST_3D.get(id);
        if (!fn) continue;
        const p = fn.pos;
        // Expand each concept node with 6 cardinal padding points so the convex hull smoothly wraps all nodes
        pts.push(
          new THREE.Vector3(p.x + pad, p.y, p.z),
          new THREE.Vector3(p.x - pad, p.y, p.z),
          new THREE.Vector3(p.x, p.y + pad, p.z),
          new THREE.Vector3(p.x, p.y - pad, p.z),
          new THREE.Vector3(p.x, p.y, p.z + pad),
          new THREE.Vector3(p.x, p.y, p.z - pad)
        );
      }

      if (pts.length >= 6) {
        try {
          const hullGeo = new ConvexGeometry(pts);
          const selNode = selectedId ? NODE_MAP.get(selectedId) : null;
          const envColor = selNode
            ? selNode.category === 'paper'
              ? '#c084fc'
              : CATEGORY_META[selNode.category].color
            : '#a78bfa';

          // Translucent frosted glass domain shell
          const hullMat = new THREE.MeshPhongMaterial({
            color: envColor,
            emissive: envColor,
            emissiveIntensity: 0.14,
            transparent: true,
            opacity: 0.11,
            side: THREE.DoubleSide,
            depthWrite: false,
            shininess: 35,
          });
          const hullMesh = new THREE.Mesh(hullGeo, hullMat);
          envelopeGroup.add(hullMesh);

          // Crisp geometric boundary wireframe for clear domain delineation
          const edgesGeo = new THREE.EdgesGeometry(hullGeo, 16);
          const edgesMat = new THREE.LineBasicMaterial({
            color: envColor,
            transparent: true,
            opacity: 0.36,
          });
          const hullEdges = new THREE.LineSegments(edgesGeo, edgesMat);
          envelopeGroup.add(hullEdges);
        } catch {
          // Safe fallback if degenerate hull
        }
      }
    }
  }, [activationMap, hasActiveFocus, highlightPapersOnly, hoveredId, selectedId, showEnvelope]);

  // Search dropdown matches
  const searchResults = useMemo(() => {
    const q = probeQuery.trim().toLowerCase();
    if (!q) return [];
    return knowledgeNodes
      .filter(
        (n) =>
          n.titleZh.toLowerCase().includes(q) ||
          n.titleEn.toLowerCase().includes(q) ||
          n.shortZh.toLowerCase().includes(q) ||
          n.shortEn.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [probeQuery]);

  // Inspector data
  const selectedNode = selectedId ? NODE_MAP.get(selectedId) ?? null : null;
  const directInEdges = useMemo(
    () => (selectedId ? IN_EDGES.get(selectedId) || [] : []),
    [selectedId]
  );
  const directOutEdges = useMemo(
    () => (selectedId ? OUT_EDGES.get(selectedId) || [] : []),
    [selectedId]
  );
  const domainNodes = useMemo(() => {
    if (!selectedId) return [];
    return Array.from(activationMap.entries())
      .filter(([id]) => id !== selectedId)
      .map(([id, score]) => ({
        node: NODE_MAP.get(id)!,
        score,
        depth: DEPTH_MAP.get(id) ?? 0,
      }))
      .filter((x) => Boolean(x.node))
      .sort((a, b) => a.depth - b.depth || b.score - a.score);
  }, [activationMap, selectedId]);

  const enpgPapers = useMemo(
    () => knowledgeNodes.filter((n) => n.category === 'paper'),
    []
  );

  // Export selected node + full mother-network (ancestors + edges) as an AI-ready learning-path prompt .txt
  const handleExportMotherNetworkTxt = useCallback(() => {
    if (!selectedNode) return;

    const motherAct = computeNodeActivation(selectedNode.id, 'ancestors');
    const motherIds = new Set(motherAct.keys());
    const orderedNodes = Array.from(motherIds)
      .map((id) => ({
        node: NODE_MAP.get(id)!,
        depth: DEPTH_MAP.get(id) ?? 0,
        weight: motherAct.get(id) ?? 1,
      }))
      .filter((x) => Boolean(x.node))
      .sort((a, b) => a.depth - b.depth || b.weight - a.weight);

    const subEdges = knowledgeEdges.filter(
      (e) => motherIds.has(e.source) && motherIds.has(e.target)
    );

    const lines: string[] = [];
    lines.push('====================================================================');
    lines.push('给 AI 助手的提示词（可直接全文复制或上传给 ChatGPT / Claude / Gemini / DeepSeek）');
    lines.push('====================================================================');
    lines.push(
      `你是一位资深的实验核物理与量子力学导师。我希望系统掌握目标知识点「${selectedNode.titleZh}（${selectedNode.titleEn}）」。`
    );
    lines.push(
      '下方附带了清华大学实验核物理组（ENPG）第一性原理知识森林中，与该目标直接及间接相关的完整“母知识网络”（从底层量子力学与核物理根基，逐级推演至目标前沿知识点/论文的 DAG 依赖结构）。'
    );
    lines.push('请你基于这份母知识网络，为我规划一份量身定制的自学路线：');
    lines.push('1. 用通俗直觉概括从最底层根基一路走到该目标知识点的核心物理主线；');
    lines.push('2. 按由浅入深的阶段（建议 3–5 个阶段），说明每个阶段必须掌握的关键概念、核心公式与物理图像；');
    lines.push('3. 指出推导链路中最容易混淆或卡壳的难点（避坑指南）；');
    lines.push('4. 结合下方列出的经典教材章节与论文 DOI，给出具体的阅读先后顺序与自测思考题。');
    lines.push('');
    lines.push('====================================================================');
    lines.push('一、目标知识点详情');
    lines.push('====================================================================');
    lines.push(`名称：${selectedNode.titleZh} / ${selectedNode.titleEn}`);
    lines.push(`分类：${CATEGORY_META[selectedNode.category].zh} · ${TRACK_META[selectedNode.track].zh}`);
    lines.push(`物理概述：${selectedNode.summaryZh}`);
    if (selectedNode.formula) {
      lines.push(`核心方程（LaTeX）：${selectedNode.formula}`);
    }
    if (selectedNode.paperMeta) {
      lines.push(
        `发表文献：${selectedNode.paperMeta.journal}${
          selectedNode.paperMeta.doi ? ` | DOI: https://doi.org/${selectedNode.paperMeta.doi}` : ''
        }`
      );
    }
    lines.push('');
    lines.push('====================================================================');
    lines.push(`二、完整母知识网络节点清单（共 ${orderedNodes.length} 个节点，按基础 → 前沿排序）`);
    lines.push('====================================================================');
    orderedNodes.forEach(({ node, depth, weight }, idx) => {
      const tag = node.id === selectedNode.id ? '【目标节点】' : `[前置深度 ${depth} | 关联度 ${weight.toFixed(2)}]`;
      lines.push(`${idx + 1}. ${node.titleZh}（${node.titleEn}） ${tag}`);
      lines.push(`   - 摘要：${node.summaryZh}`);
      if (node.formula) {
        lines.push(`   - 方程：${node.formula}`);
      }
      if (node.references.length > 0) {
        const refs = node.references
          .map((r) => (r.url && r.url.startsWith('http') ? `${r.labelZh} (${r.url})` : r.labelZh))
          .join('；');
        lines.push(`   - 参考来源：${refs}`);
      }
      lines.push('');
    });

    lines.push('====================================================================');
    lines.push(`三、知识点之间的推演依赖边（共 ${subEdges.length} 条，前置母节点 --> 衍生子节点）`);
    lines.push('====================================================================');
    subEdges.forEach((e) => {
      const s = NODE_MAP.get(e.source);
      const tg = NODE_MAP.get(e.target);
      if (!s || !tg) return;
      const rel = e.relationZh ? ` [${e.relationZh} | 权重 ${(e.weight ?? 0.85).toFixed(2)}]` : '';
      lines.push(`- ${s.titleZh} --> ${tg.titleZh}${rel}`);
    });
    lines.push('');
    lines.push('--- 来源：清华大学实验核物理组 ENPG 3D 知识森林 (https://haojie-thu.github.io/enpg-website/#/knowledge) ---');

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = selectedNode.titleZh
      .replace(/[\\/:*?"<>|\s·]+/g, '_')
      .replace(/^_+|_+$/g, '');
    a.href = url;
    a.download = `ENPG_学习路径_${safeName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [selectedNode]);

  return (
    <div
      ref={containerRef}
      className={`flex flex-col bg-white dark:bg-slate-950 overflow-hidden ${
        isFullscreen
          ? 'h-screen w-screen rounded-none border-0'
          : 'border border-slate-200 dark:border-slate-800 rounded-xl'
      }`}
    >
      {/* Top Toolbar (auto-hidden in immersive fullscreen for maximum presentation space) */}
      {!isFullscreen && (
        <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {TRACK_FILTERS.map((tr) => {
              const active =
                trackFilter === tr && selectedId === null && !highlightPapersOnly && !activeProbeIds;
              return (
                <button
                  key={tr}
                  onClick={() => handleTrackFilter(tr)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                    active
                      ? 'bg-[#660874] text-white'
                      : 'text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {tr === 'all'
                    ? t('整片森林', 'All Forest')
                    : lang === 'zh'
                    ? TRACK_META[tr].zh
                    : TRACK_META[tr].en}
                </button>
              );
            })}

            <button
              onClick={handleHighlightEnpgPapers}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                highlightPapersOnly
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-amber-500/50 text-amber-700 dark:text-amber-300 hover:bg-amber-500/10'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>{t('高亮 ENPG 成果', 'ENPG Publications')}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-60 sm:w-76">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={probeQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  const v = e.target.value;
                  setProbeQuery(v);
                  setActiveProbeIds(null);
                  setHighlightPapersOnly(false);
                  setSearchOpen(true);
                  if (v.trim().length >= 2) setSelectedId(null);
                }}
                placeholder={t('定位知识点或输入物理探针...', 'Search or probe physics concept...')}
                className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 pl-8 pr-7 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:border-[#660874] dark:focus:border-purple-400 focus:outline-none"
              />
              {probeQuery && (
                <button
                  onClick={() => {
                    setProbeQuery('');
                    setActiveProbeIds(null);
                    setSearchOpen(false);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchOpen && (
                <div className="absolute right-0 left-0 top-full mt-1 z-30 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                  {searchResults.length > 0 ? (
                    searchResults.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          setProbeQuery('');
                          selectAndFocus(n.id);
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {lang === 'zh' ? n.titleZh : n.titleEn}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {lang === 'zh' ? n.shortZh : n.shortEn}
                          </div>
                        </div>
                        <span
                          className="shrink-0 text-[10px] font-medium"
                          style={{
                            color:
                              n.category === 'paper'
                                ? '#d97706'
                                : CATEGORY_META[n.category].color,
                          }}
                        >
                          {lang === 'zh'
                            ? CATEGORY_META[n.category].zh
                            : CATEGORY_META[n.category].en}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="p-2.5 space-y-1.5">
                      <div className="px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        <span>{t('示例物理领域探针', 'Example Domain Probes')}</span>
                      </div>
                      {KNOWLEDGE_PROBES.map((pr) => (
                        <button
                          key={pr.id}
                          onClick={() => handleRunProbePreset(pr)}
                          className="w-full px-2 py-1.5 rounded text-left text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          {lang === 'zh' ? pr.queryZh : pr.queryEn}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <FullscreenButton targetRef={containerRef} />
          </div>
        </div>

        {/* Row 2: Domain Mode + 3D Envelope Toggle + Category Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
              <GitBranch className="h-3.5 w-3.5" />
              {t('包络领域', 'Domain')}:
            </span>
            {(
              [
                { id: 'ancestors', zh: '含母知识点', en: 'With Roots', icon: ArrowDown },
                { id: 'neighbors', zh: '直接邻域', en: '1-Hop', icon: Focus },
                { id: 'descendants', zh: '衍生前沿', en: 'Derivatives', icon: ArrowUp },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setMode(m.id);
                    if (selectedId) selectAndFocus(selectedId, m.id);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{lang === 'zh' ? m.zh : m.en}</span>
                </button>
              );
            })}

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

            <button
              onClick={() => setShowEnvelope((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition ${
                showEnvelope
                  ? 'border border-[#660874]/60 text-[#660874] dark:text-purple-300 bg-[#660874]/8'
                  : 'text-slate-500 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{t('3D 包络面', '3D Envelope')}</span>
            </button>

            <button
              onClick={() => {
                if (activationMap.size > 0) flyCameraToIds(Array.from(activationMap.keys()), 1.5);
              }}
              disabled={!hasActiveFocus}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 disabled:opacity-40 transition"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('对焦领域', 'Focus Domain')}</span>
            </button>

            <button
              onClick={handleFitAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 transition"
            >
              <Maximize className="h-3.5 w-3.5" />
              <span>{t('森林全景', 'Forest View')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            {LEGEND_CATEGORIES.map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                <span
                  className={`inline-block w-2 h-2 ${cat === 'paper' ? 'rotate-45' : 'rounded-full'}`}
                  style={{
                    backgroundColor: cat === 'paper' ? '#f59e0b' : CATEGORY_META[cat].color,
                  }}
                />
                <span>{lang === 'zh' ? CATEGORY_META[cat].zh : CATEGORY_META[cat].en}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      )}

      {/* Main Split Workspace: 3D Knowledge Forest + Right Inspector */}
      <div
        className={`flex flex-col lg:flex-row ${
          isFullscreen ? 'flex-1 min-h-0 h-full' : 'h-[75vh] min-h-[600px] max-h-[880px]'
        }`}
      >
        <div className="relative flex-1 min-h-[420px] bg-[#070b15] overflow-hidden select-none">
          <div ref={mountRef} className="w-full h-full" />

          {/* Top-Right Floating Fullscreen Presentation Button */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            {isFullscreen && (
              <button
                onClick={handleFitAll}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-950/88 border border-slate-700/80 text-xs font-medium text-slate-200 hover:border-purple-400 transition"
              >
                <Maximize className="h-3.5 w-3.5" />
                <span>{t('森林全景', 'Forest View')}</span>
              </button>
            )}
            <button
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-950/88 border border-slate-700/80 text-xs font-medium text-slate-100 hover:border-purple-400 transition"
              title={isFullscreen ? t('退出全屏演示', 'Exit Fullscreen') : t('进入全屏演示', 'Fullscreen Presentation')}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5 text-purple-300" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5 text-purple-300" />
              )}
              <span>{isFullscreen ? t('退出全屏', 'Exit Fullscreen') : t('全屏演示', 'Fullscreen')}</span>
            </button>
          </div>

          {/* Crisp 2D Projected HTML Labels */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {labels.map((lb) => (
              <button
                key={lb.id}
                onClick={() => selectAndFocus(lb.id)}
                style={{
                  left: lb.x,
                  top: lb.y,
                  transform: 'translate(-50%, -100%)',
                }}
                className={`pointer-events-auto absolute px-2 py-0.5 rounded text-[11px] leading-tight whitespace-nowrap transition-colors ${
                  lb.isSelected
                    ? 'bg-[#660874] text-white font-semibold border border-purple-300/80 z-20'
                    : lb.isPaper
                    ? 'bg-amber-500/18 text-amber-200 font-semibold border border-amber-400/55 hover:bg-amber-500/30 z-10'
                    : lb.isDirect
                    ? 'bg-slate-950/88 text-slate-100 font-medium border border-slate-600/80 hover:border-purple-400 z-10'
                    : 'bg-slate-950/75 text-slate-300 border border-slate-800/80 hover:text-white'
                }`}
              >
                {lb.text}
              </button>
            ))}
          </div>

          {/* Bottom-Left 2D Forest Top-Down Radar */}
          <div className="absolute bottom-3 left-3 rounded-md overflow-hidden border border-slate-700/80">
            <canvas ref={radarRef} style={{ width: 168, height: 168 }} className="block" />
            <div className="pointer-events-none absolute top-1.5 left-2 text-[9px] font-mono text-slate-400 uppercase">
              {t('森林俯视雷达', 'Forest Radar')}
            </div>
          </div>

          {/* Bottom-Right Subtle Controls Guide */}
          <div className="pointer-events-none absolute right-3 bottom-3 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-400">
            {t(
              '左键旋转 360° · 滚轮缩放 · 点击节点生成 3D 领域包络面',
              'Drag to orbit 360° · Scroll zoom · Click node to build 3D domain envelope'
            )}
          </div>
        </div>

        {/* Right: Concept, 3D Domain Envelope Contents & DOI Inspector */}
        <aside className="w-full lg:w-[395px] xl:w-[425px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-y-auto">
          {selectedNode ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Header */}
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{
                      color:
                        selectedNode.category === 'paper'
                          ? '#d97706'
                          : CATEGORY_META[selectedNode.category].color,
                    }}
                  >
                    {lang === 'zh'
                      ? CATEGORY_META[selectedNode.category].zh
                      : CATEGORY_META[selectedNode.category].en}
                    {' · '}
                    {lang === 'zh'
                      ? TRACK_META[selectedNode.track].zh
                      : TRACK_META[selectedNode.track].en}
                  </span>
                  <button
                    onClick={() => setSelectedId(null)}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
                    title={t('取消选中', 'Clear selection')}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h2 className="text-lg font-bold leading-snug text-slate-900 dark:text-white">
                  {lang === 'zh' ? selectedNode.titleZh : selectedNode.titleEn}
                </h2>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {lang === 'zh' ? selectedNode.titleEn : selectedNode.titleZh}
                </div>

                {selectedNode.paperMeta && (
                  <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-[#660874] dark:text-purple-300">
                    <span>{selectedNode.paperMeta.journal}</span>
                    {selectedNode.paperMeta.doi && (
                      <a
                        href={`https://doi.org/${selectedNode.paperMeta.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 underline hover:opacity-80"
                      >
                        <span>DOI: {selectedNode.paperMeta.doi}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {/* Export Mother Network + AI Learning Prompt (.txt) */}
                <div className="pt-2">
                  <button
                    onClick={handleExportMotherNetworkTxt}
                    className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-md bg-[#660874] hover:bg-[#52065d] text-white text-xs font-medium transition"
                  >
                    <Download className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {t(
                        '下载母知识网络与 AI 学习路线提示词 (.txt)',
                        'Download Mother Network & AI Study Prompt (.txt)'
                      )}
                    </span>
                  </button>
                </div>
              </div>

              {/* Physical Intuition & Formula */}
              <div className="p-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('物理直觉与核心方程', 'Physical Intuition & Formula')}
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {lang === 'zh' ? selectedNode.summaryZh : selectedNode.summaryEn}
                </p>
                {selectedNode.formula && <FormulaBlock latex={selectedNode.formula} />}
              </div>

              {/* Direct Mother Concepts & Derivatives */}
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>
                      {t('直接母知识点（前置支撑）', 'Direct Mother Concepts')} ({directInEdges.length})
                    </span>
                  </div>
                  {directInEdges.length > 0 ? (
                    <div className="space-y-1.5">
                      {directInEdges.map((e) => {
                        const p = NODE_MAP.get(e.source);
                        if (!p) return null;
                        return (
                          <button
                            key={`${e.source}-${e.target}`}
                            onClick={() => selectAndFocus(p.id)}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-left transition flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {lang === 'zh' ? p.titleZh : p.titleEn}
                              </div>
                              {(e.relationZh || e.relationEn) && (
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {lang === 'zh' ? e.relationZh : e.relationEn}
                                </div>
                              )}
                            </div>
                            <span className="shrink-0 text-[10px] font-mono font-semibold text-[#660874] dark:text-purple-300">
                              w={(e.weight ?? 0.85).toFixed(2)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('已抵达知识森林最底层的量子/物理根基。', 'Reached foundational root of the forest.')}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>
                      {t('向上生长的衍生概念/成果', 'Upward Derivatives')} ({directOutEdges.length})
                    </span>
                  </div>
                  {directOutEdges.length > 0 ? (
                    <div className="space-y-1.5">
                      {directOutEdges.map((e) => {
                        const c = NODE_MAP.get(e.target);
                        if (!c) return null;
                        return (
                          <button
                            key={`${e.source}-${e.target}`}
                            onClick={() => selectAndFocus(c.id)}
                            className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-left transition flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {lang === 'zh' ? c.titleZh : c.titleEn}
                              </div>
                              {(e.relationZh || e.relationEn) && (
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {lang === 'zh' ? e.relationZh : e.relationEn}
                                </div>
                              )}
                            </div>
                            <span className="shrink-0 text-[10px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                              w={(e.weight ?? 0.85).toFixed(2)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('当前为森林树冠层的 ENPG 代表论文。', 'Crown ENPG publication in the forest.')}
                    </p>
                  )}
                </div>
              </div>

              {/* Envelope Domain Members List */}
              {domainNodes.length > 0 && (
                <div className="p-5 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t(
                      `当前 3D 包络领域内主要知识点（${domainNodes.length} 项）`,
                      `Concepts Inside 3D Envelope (${domainNodes.length})`
                    )}
                  </div>
                  <ol className="space-y-1">
                    {domainNodes.map(({ node, score }) => (
                      <li key={node.id}>
                        <button
                          onClick={() => selectAndFocus(node.id)}
                          className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                        >
                          <span className="text-xs text-slate-700 dark:text-slate-300 truncate">
                            {lang === 'zh' ? node.titleZh : node.titleEn}
                          </span>
                          <span className="shrink-0 flex items-center gap-2 text-[10px] font-mono">
                            <span className="text-slate-400">{score.toFixed(2)}</span>
                            <span
                              className={`inline-block w-2 h-2 ${
                                node.category === 'paper' ? 'rotate-45' : 'rounded-full'
                              }`}
                              style={{
                                backgroundColor:
                                  node.category === 'paper'
                                    ? '#f59e0b'
                                    : CATEGORY_META[node.category].color,
                              }}
                            />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Verification References & DOI Links */}
              <div className="p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{t('考证与引用来源', 'References & Sources')}</span>
                </div>
                <ul className="space-y-1.5">
                  {selectedNode.references.map((ref, idx) => {
                    const label = lang === 'zh' ? ref.labelZh : ref.labelEn;
                    const isExternal = ref.url?.startsWith('http');
                    return (
                      <li key={idx} className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {ref.url ? (
                          <a
                            href={ref.url}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            className="inline-flex items-start gap-1.5 text-[#660874] dark:text-purple-300 hover:underline"
                          >
                            <span>{label}</span>
                            <ExternalLink className="h-3 w-3 mt-0.5 shrink-0" />
                          </a>
                        ) : (
                          <span>{label}</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : (
            <div className="p-5 space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                  <Award className="h-3.5 w-3.5" />
                  <span>{t('ENPG 课题组代表性成果（森林树冠）', 'ENPG Frontier Publications (Crown)')}</span>
                </div>
                <div className="space-y-1.5">
                  {enpgPapers.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => selectAndFocus(p.id)}
                      className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-800 hover:border-amber-500 text-left transition"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {lang === 'zh' ? p.titleZh : p.titleEn}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {p.paperMeta?.journal}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t('一键触发物理领域探针', 'One-Click Physics Probes')}
                </div>
                <div className="space-y-1.5">
                  {KNOWLEDGE_PROBES.map((pr) => (
                    <button
                      key={pr.id}
                      onClick={() => handleRunProbePreset(pr)}
                      className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-left text-xs text-slate-700 dark:text-slate-200 transition"
                    >
                      {lang === 'zh' ? pr.queryZh : pr.queryEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
