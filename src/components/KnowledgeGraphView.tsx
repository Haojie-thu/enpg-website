import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dagre from '@dagrejs/dagre';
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
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FullscreenButton } from './FullscreenButton';
import {
  CATEGORY_META,
  KNOWLEDGE_PROBES,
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
const MAX_NON_PAPER_DEPTH = Math.max(
  1,
  ...knowledgeNodes
    .filter((n) => n.category !== 'paper')
    .map((n) => DEPTH_MAP.get(n.id) ?? 0)
);

// Unified 3-tier scientific palette: Cool Silver-Blue (roots) -> Sky Cyan (trunk) -> Soft Lavender (upper branches);
// Warm Champagne Gold (#f59e0b) + Tsinghua Orchid (#c084fc) exclusively reserved for ENPG Crown Papers.
function getTreeNodePalette(n: KnowledgeNodeData): { color: string; soft: string } {
  if (n.category === 'paper') {
    return { color: '#f59e0b', soft: '#fef3c7' };
  }
  const d = DEPTH_MAP.get(n.id) ?? 0;
  const t = Math.min(1, d / MAX_NON_PAPER_DEPTH);
  if (t < 0.34) {
    return { color: '#60a5fa', soft: '#bfdbfe' }; // Root steel-blue
  }
  if (t < 0.7) {
    return { color: '#38bdf8', soft: '#bae6fd' }; // Mid-trunk sky cyan
  }
  return { color: '#a78bfa', soft: '#ddd6fe' }; // Upper-branch lavender
}

interface NodePos {
  x: number;
  y: number;
  r: number;
}

// Radial Fan Canopy Layout: Compact narrow roots at bottom center -> graceful widening branches ->
// majestic 2-arc golden crown canopy of all 28 ENPG papers along the top.
function compute2DTreeLayout(): {
  positions: Map<string, NodePos>;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
} {
  // Use Dagre strictly to obtain crossing-minimized horizontal ordering per depth
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'BT', ranker: 'tight-tree', nodesep: 40, ranksep: 60 });
  for (const n of knowledgeNodes) g.setNode(n.id, { width: 80, height: 30 });
  for (const e of knowledgeEdges) {
    g.setEdge(e.source, e.target, { weight: Math.round((e.weight ?? 0.85) * 10) });
  }
  dagre.layout(g);

  const positions = new Map<string, NodePos>();
  const originY = 720; // Virtual root center below the tree
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

// Group visible non-paper concept nodes by natural topological depth
  const byDepth = new Map<number, KnowledgeNodeData[]>();
  for (const n of knowledgeNodes) {
    if (n.category === 'paper' || n.hiddenByDefault) continue;
    const d = DEPTH_MAP.get(n.id) ?? 0;
    if (!byDepth.has(d)) byDepth.set(d, []);
    byDepth.get(d)!.push(n);
  }

  // Place non-paper nodes on expanding concentric arcs: narrow at roots (±24°), wide at upper branches (±64°)
  const sortedDepths = Array.from(byDepth.keys()).sort((a, b) => a - b);
  let maxBranchRadius = 240;

  for (const d of sortedDepths) {
    const list = byDepth.get(d)!;
    list.sort((a, b) => (g.node(a.id)?.x ?? 0) - (g.node(b.id)?.x ?? 0));
    const t = d / MAX_NON_PAPER_DEPTH; // 0 (root) -> 1 (uppermost non-paper)
    const radius = 215 + t * 560;
    if (radius > maxBranchRadius) maxBranchRadius = radius;

    // Fan half-angle widens smoothly from compact bottom (±0.42 rad ≈ 24°) to wide upper canopy (±1.12 rad ≈ 64°)
    const maxAngle = 0.42 + t * 0.7;
    const count = list.length;

    list.forEach((n, idx) => {
      const frac = count === 1 ? 0 : idx / (count - 1) - 0.5;
      const angle = frac * 2 * maxAngle; // 0 = straight up (-Y)
      const deg = DEGREE_MAP.get(n.id) || 1;
      const r = Math.min(14.5, Math.max(7.2, 6.8 + Math.sqrt(deg) * 2.0));
      // Subtle radius stagger on dense rings so neighbor labels never touch
      const rOffset = count > 6 ? (idx % 2 === 0 ? -16 : 16) : 0;
      const rr = radius + rOffset;
      const x = Math.sin(angle) * rr;
      const y = originY - Math.cos(angle) * rr;
      positions.set(n.id, { x, y, r });
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });
  }

  // Place ALL 28 ENPG papers along a wide, majestic 2-arc Golden Top Crown
  const papers = knowledgeNodes
    .filter((n) => n.category === 'paper')
    .sort((a, b) => (g.node(a.id)?.x ?? 0) - (g.node(b.id)?.x ?? 0));

  const crownMaxAngle = 1.26; // ±72° wide blossoming crown
  const innerCrownR = maxBranchRadius + 125;
  const outerCrownR = maxBranchRadius + 215;

  papers.forEach((p, idx) => {
    const frac = papers.length > 1 ? idx / (papers.length - 1) - 0.5 : 0;
    const angle = frac * 2 * crownMaxAngle;
    const rr = idx % 2 === 0 ? innerCrownR : outerCrownR;
    const x = Math.sin(angle) * rr;
    const y = originY - Math.cos(angle) * rr;
    positions.set(p.id, { x, y, r: 11.5 });
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  });

  // Anchor hiddenByDefault nodes right beneath their primary child so they emerge organically on click
  for (const n of knowledgeNodes) {
    if (!n.hiddenByDefault) continue;
    const out = OUT_EDGES.get(n.id) || [];
    let anchorPos: NodePos | undefined;
    for (const e of out) {
      if (positions.has(e.target)) {
        anchorPos = positions.get(e.target);
        break;
      }
    }
    if (anchorPos) {
      positions.set(n.id, { x: anchorPos.x, y: anchorPos.y + 42, r: 8.2 });
    } else {
      positions.set(n.id, { x: 0, y: originY - 160, r: 8.2 });
    }
  }

  return {
    positions,
    bounds: {
      minX: minX - 180,
      maxX: maxX + 180,
      minY: minY - 120,
      maxY: maxY + 120,
    },
  };
}

const LAYOUT = compute2DTreeLayout();

// Compute dynamic spring-clustered target positions:
// 1. When "Highlight ENPG Crown Papers" is active -> gather all 28 ENPG papers neatly into a compact 4x7 showcase gallery!
// 2. When a single node is selected -> pull its mother/grandmother network neatly beside it in a compact fan!
// 3. When exited -> every node springs gracefully back to the narrow-root, wide-crown fan tree.
function computeTargetPositions(
  selectedId: string | null,
  activationMap: Map<string, number>,
  mode: TraversalMode,
  highlightPapersOnly: boolean
): Map<string, NodePos> {
  const result = new Map<string, NodePos>();
  for (const [id, p] of LAYOUT.positions.entries()) {
    result.set(id, { ...p });
  }

  // Case 1: Gather all 28 ENPG Crown Papers into a crisp, centered 4x7 top showcase cluster
  if (highlightPapersOnly) {
    const papers = knowledgeNodes
      .filter((n) => n.category === 'paper')
      .sort((a, b) => (LAYOUT.positions.get(a.id)?.x ?? 0) - (LAYOUT.positions.get(b.id)?.x ?? 0));

    const cols = 7;
    const stepX = 162;
    const stepY = 74;
    const rows = Math.ceil(papers.length / cols);
    const totalW = (cols - 1) * stepX;
    const topY = LAYOUT.bounds.minY + 115;

    papers.forEach((p, idx) => {
      const rIdx = Math.floor(idx / cols);
      const cIdx = idx % cols;
      const base = LAYOUT.positions.get(p.id)!;
      const rowCols = rIdx === rows - 1 ? papers.length - rIdx * cols : cols;
      const rowW = (rowCols - 1) * stepX;
      result.set(p.id, {
        x: -rowW / 2 + cIdx * stepX,
        y: topY + rIdx * stepY,
        r: base.r,
      });
    });

    // Gently lower non-paper background nodes slightly so the clustered ENPG showcase has clean air
    for (const [id, p] of result.entries()) {
      const node = NODE_MAP.get(id);
      if (node && node.category !== 'paper' && p.y < topY + rows * stepY + 60) {
        p.y += 90;
      }
    }
    void totalW;
    return result;
  }

  // Case 2: Node selected -> pull mother/child network neatly beside it
  if (!selectedId || activationMap.size <= 1) {
    return result;
  }

  const anchor = LAYOUT.positions.get(selectedId);
  if (!anchor) return result;

  const hopMap = new Map<string, number>([[selectedId, 0]]);
  const queue: string[] = [selectedId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curHop = hopMap.get(cur)!;

    if (mode !== 'descendants') {
      for (const e of IN_EDGES.get(cur) || []) {
        if (activationMap.has(e.source) && !hopMap.has(e.source)) {
          hopMap.set(e.source, curHop + 1);
          queue.push(e.source);
        }
      }
    }
    if (mode !== 'ancestors') {
      for (const e of OUT_EDGES.get(cur) || []) {
        if (activationMap.has(e.target) && !hopMap.has(e.target)) {
          hopMap.set(e.target, curHop - 1);
          queue.push(e.target);
        }
      }
    }
  }

  const byHop = new Map<number, string[]>();
  for (const [id, hop] of hopMap.entries()) {
    if (id === selectedId) continue;
    if (!byHop.has(hop)) byHop.set(hop, []);
    byHop.get(hop)!.push(id);
  }

  const rowStepY = 82;
  const colStepX = 132;

  for (const [hop, ids] of byHop.entries()) {
    ids.sort((a, b) => (LAYOUT.positions.get(a)?.x ?? 0) - (LAYOUT.positions.get(b)?.x ?? 0));
    const count = ids.length;
    const stepX = count > 6 ? 112 : colStepX;
    const totalW = (count - 1) * stepX;

    ids.forEach((id, idx) => {
      const base = LAYOUT.positions.get(id)!;
      const offsetX = -totalW / 2 + idx * stepX;
      const archY = Math.abs(offsetX) * 0.045 * (hop > 0 ? 1 : -1);
      const staggerY = count > 4 ? (idx % 2 === 0 ? -9 : 9) : 0;
      result.set(id, {
        x: anchor.x + offsetX,
        y: anchor.y + hop * rowStepY + archY + staggerY,
        r: base.r,
      });
    });
  }

  // Gently nudge unrelated background nodes outward from the focus cluster
  let minFx = anchor.x;
  let maxFx = anchor.x;
  let minFy = anchor.y;
  let maxFy = anchor.y;
  for (const id of hopMap.keys()) {
    const p = result.get(id)!;
    if (p.x < minFx) minFx = p.x;
    if (p.x > maxFx) maxFx = p.x;
    if (p.y < minFy) minFy = p.y;
    if (p.y > maxFy) maxFy = p.y;
  }
  const fcx = (minFx + maxFx) / 2;
  const fcy = (minFy + maxFy) / 2;
  const clearRx = (maxFx - minFx) / 2 + 125;
  const clearRy = (maxFy - minFy) / 2 + 105;

  for (const [id, p] of result.entries()) {
    if (hopMap.has(id)) continue;
    const dx = p.x - fcx;
    const dy = p.y - fcy;
    const norm = Math.hypot(dx / clearRx, dy / clearRy);
    if (norm < 1.0 && norm > 0.001) {
      const push = (1.06 - norm) * 0.85;
      p.x += (dx / norm) * clearRx * push * 0.35;
      p.y += (dy / norm) * clearRy * push * 0.35;
    }
  }

  return result;
}

// 2D Convex Hull (Monotone Chain) for drawing a smooth Domain Envelope around active nodes
function computeConvexHull2D(pts: Array<{ x: number; y: number }>): Array<{ x: number; y: number }> {
  if (pts.length <= 2) return pts;
  const sorted = [...pts].sort((a, b) => (a.x !== b.x ? a.x - b.x : a.y - b.y));
  const cross = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

  const lower: Array<{ x: number; y: number }> = [];
  for (const p of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) {
      lower.pop();
    }
    lower.push(p);
  }
  const upper: Array<{ x: number; y: number }> = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) {
      upper.pop();
    }
    upper.push(p);
  }
  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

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

interface CameraState {
  x: number;
  y: number;
  zoom: number;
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

export const KnowledgeGraphView: React.FC = () => {
  const { lang, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniMapRef = useRef<HTMLCanvasElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>('paper-prl-2025-nn');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);
  const [mode, setMode] = useState<TraversalMode>('ancestors');
  const [trackFilter, setTrackFilter] = useState<'all' | KnowledgeTrack>('all');
  const [highlightPapersOnly, setHighlightPapersOnly] = useState(false);
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [probeQuery, setProbeQuery] = useState('');
  const [activeProbeIds, setActiveProbeIds] = useState<string[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Ignore browser fullscreen restriction
    }
  };

  // Camera refs for smooth 60fps pan & zoom
  const camRef = useRef<CameraState>({ x: 0, y: 400, zoom: 0.58 });
  const targetCamRef = useRef<CameraState>({ x: 0, y: 400, zoom: 0.58 });
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartRef = useRef({ mx: 0, my: 0, cx: 0, cy: 0 });
  const hoveredRef = useRef<string | null>(null);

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

  // Live spring-interpolated node positions for smooth gather-on-focus & restore-on-exit
  const curPosRef = useRef<Map<string, NodePos>>(
    new Map(Array.from(LAYOUT.positions.entries()).map(([id, p]) => [id, { ...p }]))
  );
  const targetPosRef = useRef<Map<string, NodePos>>(
    new Map(Array.from(LAYOUT.positions.entries()).map(([id, p]) => [id, { ...p }]))
  );

  // Recompute spring target positions whenever selection/domain/highlightPapersOnly changes
  const targetPositions = useMemo(
    () => computeTargetPositions(selectedId, activationMap, mode, highlightPapersOnly),
    [activationMap, highlightPapersOnly, mode, selectedId]
  );
  targetPosRef.current = targetPositions;

  const flyToNodes = useCallback(
    (ids: string[], maxZoom = 1.15, posSource?: Map<string, NodePos>) => {
      const canvas = canvasRef.current;
      if (!canvas || ids.length === 0) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const map = posSource ?? targetPosRef.current;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const id of ids) {
        const p = map.get(id);
        if (!p) continue;
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      if (!Number.isFinite(minX)) return;

      const padX = 210;
      const padY = 160;
      const spanX = Math.max(240, maxX - minX + padX);
      const spanY = Math.max(200, maxY - minY + padY);
      const zoom = Math.min(maxZoom, Math.max(0.24, Math.min(rect.width / spanX, rect.height / spanY)));

      targetCamRef.current = {
        x: (minX + maxX) / 2,
        y: (minY + maxY) / 2,
        zoom,
      };
    },
    []
  );

  const selectAndFocus = useCallback(
    (nodeId: string, overrideMode?: TraversalMode) => {
      setHighlightPapersOnly(false);
      setActiveProbeIds(null);
      setSelectedId(nodeId);
      setSearchOpen(false);
      const actMode = overrideMode ?? mode;
      const act = computeNodeActivation(nodeId, actMode);
      const nextTargets = computeTargetPositions(nodeId, act, actMode, false);
      targetPosRef.current = nextTargets;
      flyToNodes(Array.from(act.keys()), 1.08, nextTargets);
    },
    [flyToNodes, mode]
  );

  // Initial mount: show the complete majestic Fan Canopy Tree (excluding hidden latent nodes)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSelectedId(null);
      const visibleIds = knowledgeNodes.filter((n) => !n.hiddenByDefault).map((n) => n.id);
      flyToNodes(visibleIds, 0.72, LAYOUT.positions);
    }, 80);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleHighlightEnpgPapers = () => {
    const next = !highlightPapersOnly;
    setSelectedId(null);
    setActiveProbeIds(null);
    setProbeQuery('');
    setTrackFilter('all');
    setHighlightPapersOnly(next);
    if (next) {
      const paperIds = knowledgeNodes.filter((n) => n.category === 'paper').map((n) => n.id);
      const nextTargets = computeTargetPositions(null, new Map(), mode, true);
      targetPosRef.current = nextTargets;
      flyToNodes(paperIds, 1.05, nextTargets);
    } else {
      const visibleIds = knowledgeNodes.filter((n) => !n.hiddenByDefault).map((n) => n.id);
      flyToNodes(visibleIds, 0.72, LAYOUT.positions);
    }
  };

  const handleFitAll = () => {
    setSelectedId(null);
    setHighlightPapersOnly(false);
    setActiveProbeIds(null);
    setTrackFilter('all');
    const visibleIds = knowledgeNodes.filter((n) => !n.hiddenByDefault).map((n) => n.id);
    flyToNodes(visibleIds, 0.72, LAYOUT.positions);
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
      flyToNodes(ids, 0.98, LAYOUT.positions);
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
    const nextTargets = computeTargetPositions(preset.seedIds[0], act, 'ancestors', false);
    targetPosRef.current = nextTargets;
    flyToNodes(Array.from(act.keys()), 1.0, nextTargets);
  };

  const handleZoomBy = (factor: number) => {
    targetCamRef.current = {
      ...targetCamRef.current,
      zoom: Math.min(2.1, Math.max(0.2, targetCamRef.current.zoom * factor)),
    };
  };

  const stateRef = useRef({
    selectedId,
    activationMap,
    hasActiveFocus,
    lang,
    highlightPapersOnly,
    showEnvelope,
  });
  stateRef.current = {
    selectedId,
    activationMap,
    hasActiveFocus,
    lang,
    highlightPapersOnly,
    showEnvelope,
  };

  // =========================================================================
  // 2D Organic Tree Canvas + Soft 2D Domain Envelope + Clear Branches + MiniMap
  // =========================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const cam = camRef.current;
      const tgt = targetCamRef.current;
      const lerp = isDraggingRef.current ? 0.55 : 0.12;
      cam.x += (tgt.x - cam.x) * lerp;
      cam.y += (tgt.y - cam.y) * lerp;
      cam.zoom += (tgt.zoom - cam.zoom) * lerp;

      const {
        selectedId: curSel,
        activationMap: actMap,
        hasActiveFocus: hasFocus,
        lang: curLang,
        highlightPapersOnly: papersOnly,
        showEnvelope: envVisible,
      } = stateRef.current;
      const curHover = hoveredRef.current;

      // Smooth spring interpolation for every node's live position
      const curPositions = curPosRef.current;
      const tgtPositions = targetPosRef.current;
      for (const [id, cp] of curPositions.entries()) {
        const tp = tgtPositions.get(id);
        if (!tp) continue;
        cp.x += (tp.x - cp.x) * 0.11;
        cp.y += (tp.y - cp.y) * 0.11;
      }

      // Compute dynamic 2D convex hull envelope from live spring-interpolated positions
      let hull: Array<{ x: number; y: number }> = [];
      if (envVisible && hasFocus && !papersOnly && actMap.size >= 2) {
        const pts: Array<{ x: number; y: number }> = [];
        const pad = 46;
        for (const id of actMap.keys()) {
          const p = curPositions.get(id);
          if (!p) continue;
          for (let k = 0; k < 8; k++) {
            const ang = (k / 8) * Math.PI * 2;
            pts.push({ x: p.x + Math.cos(ang) * pad, y: p.y + Math.sin(ang) * pad });
          }
        }
        hull = computeConvexHull2D(pts);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. GitHub Dark Dimmed aesthetic backdrop (refined, quiet, high-contrast)
      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.45,
        60,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.9
      );
      bgGrad.addColorStop(0, '#131b2b');
      bgGrad.addColorStop(1, '#0d1117');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      // 2. Soft 2D Domain Envelope (dynamically breathes & hugs clustered mother nodes)
      if (hull.length >= 3) {
        const selNode = curSel ? NODE_MAP.get(curSel) : null;
        const envColor = selNode
          ? selNode.category === 'paper'
            ? '#c084fc'
            : CATEGORY_META[selNode.category].color
          : '#a78bfa';

        ctx.save();
        ctx.beginPath();
        const firstMidX = (hull[hull.length - 1].x + hull[0].x) / 2;
        const firstMidY = (hull[hull.length - 1].y + hull[0].y) / 2;
        ctx.moveTo(firstMidX, firstMidY);
        for (let i = 0; i < hull.length; i++) {
          const cur = hull[i];
          const next = hull[(i + 1) % hull.length];
          const midX = (cur.x + next.x) / 2;
          const midY = (cur.y + next.y) / 2;
          ctx.quadraticCurveTo(cur.x, cur.y, midX, midY);
        }
        ctx.closePath();

        ctx.fillStyle = `${envColor}12`;
        ctx.fill();
        ctx.strokeStyle = `${envColor}58`;
        ctx.lineWidth = 1.4 / Math.max(0.55, Math.min(1.2, cam.zoom));
        ctx.setLineDash([6 / cam.zoom, 5 / cam.zoom]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Helper: latent hidden nodes appear ONLY when activated or selected
      const isNodeShown = (id: string) => {
        const nd = NODE_MAP.get(id);
        if (!nd) return false;
        if (!nd.hiddenByDefault) return true;
        return id === curSel || (actMap.get(id) || 0) > 0;
      };

      // 3. Tree Branches using live spring positions
      const drawEdge = (e: KnowledgeEdgeData, activePass: boolean) => {
        if (!isNodeShown(e.source) || !isNodeShown(e.target)) return;
        const p1 = curPositions.get(e.source);
        const p2 = curPositions.get(e.target);
        if (!p1 || !p2) return;

        const wgt = e.weight ?? 0.85;
        const sAct = actMap.get(e.source) || 0;
        const tAct = actMap.get(e.target) || 0;
        const edgeActive = sAct > 0 && tAct > 0;
        const isDirect =
          (curSel !== null && (e.source === curSel || e.target === curSel)) ||
          (curHover !== null && (e.source === curHover || e.target === curHover));

        const isHighlightedEdge = hasFocus ? edgeActive : isDirect;
        if (activePass !== isHighlightedEdge) return;

        const dy = p2.y - p1.y;
        const cx1 = p1.x;
        const cy1 = p1.y + dy * 0.48;
        const cx2 = p2.x;
        const cy2 = p2.y - dy * 0.48;

        const targetNode = NODE_MAP.get(e.target);
        const sourceDeg = DEGREE_MAP.get(e.source) || 1;
        const sourceDepth = DEPTH_MAP.get(e.source) ?? 0;
        const branchPalette = targetNode ? getTreeNodePalette(targetNode) : { color: '#64748b', soft: '#94a3b8' };
        const branchColor = branchPalette.color;

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, p2.x, p2.y);

        // Tapered organic branch width: thicker near root trunks, delicate hairlines toward outer tips
        const taperFactor = Math.max(0.7, 1.65 - (sourceDepth / MAX_NON_PAPER_DEPTH) * 0.85) * (sourceDeg >= 6 ? 1.2 : 1.0);
        const zoomNorm = Math.max(0.58, Math.min(1.15, cam.zoom));
        if (activePass) {
          ctx.strokeStyle = isDirect ? '#e879f9' : branchColor;
          ctx.globalAlpha = isDirect ? 0.96 : 0.82;
          ctx.lineWidth = (isDirect ? 2.6 : 1.7 + wgt * 0.35) / zoomNorm;
        } else {
          ctx.strokeStyle = hasFocus ? '#334155' : '#475569';
          ctx.globalAlpha = hasFocus ? 0.08 : Math.min(0.38, 0.16 + taperFactor * 0.12);
          ctx.lineWidth = (hasFocus ? 0.75 : taperFactor) / zoomNorm;
        }
        ctx.stroke();

        // Crisp directional arrowhead on active mother/grandmother branches
        if (activePass) {
          const tEnd = 0.87;
          const inv = 1 - tEnd;
          const ax =
            inv * inv * inv * p1.x +
            3 * inv * inv * tEnd * cx1 +
            3 * inv * tEnd * tEnd * cx2 +
            tEnd * tEnd * tEnd * p2.x;
          const ay =
            inv * inv * inv * p1.y +
            3 * inv * inv * tEnd * cy1 +
            3 * inv * tEnd * tEnd * cy2 +
            tEnd * tEnd * tEnd * p2.y;
          const tx =
            3 * inv * inv * (cx1 - p1.x) +
            6 * inv * tEnd * (cx2 - cx1) +
            3 * tEnd * tEnd * (p2.x - cx2);
          const ty =
            3 * inv * inv * (cy1 - p1.y) +
            6 * inv * tEnd * (cy2 - cy1) +
            3 * tEnd * tEnd * (p2.y - cy2);
          const angle = Math.atan2(ty, tx);
          const arrowLen = (isDirect ? 7.5 : 6.0) / zoomNorm;

          ctx.fillStyle = isDirect ? '#f0abfc' : branchColor;
          ctx.globalAlpha = isDirect ? 0.96 : 0.82;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(
            ax - arrowLen * Math.cos(angle - Math.PI / 6),
            ay - arrowLen * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            ax - arrowLen * Math.cos(angle + Math.PI / 6),
            ay - arrowLen * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();
        }

        // Physical semantic relation pill on direct branches when zoomed in
        if (isDirect && cam.zoom >= 0.7 && (e.relationZh || e.relationEn)) {
          const mx = 0.125 * p1.x + 0.375 * cx1 + 0.375 * cx2 + 0.125 * p2.x;
          const my = 0.125 * p1.y + 0.375 * cy1 + 0.375 * cy2 + 0.125 * p2.y;
          const relText = `${curLang === 'zh' ? e.relationZh : e.relationEn} · ${wgt.toFixed(2)}`;
          ctx.globalAlpha = 0.96;
          ctx.font = '500 10px ui-sans-serif, system-ui, -apple-system, sans-serif';
          const tw = ctx.measureText(relText).width;
          ctx.fillStyle = 'rgba(8, 12, 23, 0.92)';
          ctx.strokeStyle = 'rgba(240, 171, 252, 0.5)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.roundRect(mx - tw / 2 - 6, my - 9, tw + 12, 18, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#f5d0fe';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(relText, mx, my);
        }
      };

      for (const e of knowledgeEdges) drawEdge(e, false);
      for (const e of knowledgeEdges) drawEdge(e, true);
      ctx.globalAlpha = 1;

      // 4. Knowledge Nodes (Unified 3-tier scientific palette + Champagne Gold ENPG Crown + LOD Typography)
      for (const n of knowledgeNodes) {
        if (!isNodeShown(n.id)) continue;
        const pos = curPositions.get(n.id);
        if (!pos) continue;

        const isSel = n.id === curSel;
        const isHov = n.id === curHover;
        const isPaper = n.category === 'paper';
        const isLatent = Boolean(n.hiddenByDefault);
        const act = actMap.get(n.id) || 0;
        const isDimmed = hasFocus && act <= 0 && !isHov;
        const { color, soft } = isLatent
          ? { color: '#2dd4bf', soft: '#99f6e4' }
          : getTreeNodePalette(n);
        const deg = DEGREE_MAP.get(n.id) || 1;
        const r = pos.r;

        // Soft aura for selected, hovered, or active ENPG crown papers
        if (isSel || isHov || (isPaper && !isDimmed)) {
          const auraR = r * (isSel ? 2.4 : isPaper ? 2.0 : 1.9);
          const gGrad = ctx.createRadialGradient(pos.x, pos.y, r * 0.3, pos.x, pos.y, auraR);
          gGrad.addColorStop(0, `${color}42`);
          gGrad.addColorStop(1, 'rgba(13, 17, 23, 0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = gGrad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, auraR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = isDimmed ? (isPaper ? 0.3 : 0.14) : 1;

        if (isPaper) {
          // Crown ENPG Paper: Golden Diamond + Tsinghua Orchid Ring
          ctx.strokeStyle = isSel ? '#ffffff' : '#c084fc';
          ctx.lineWidth = isSel ? 1.8 : 1.05;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + 4.5, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y - r);
          ctx.lineTo(pos.x + r, pos.y);
          ctx.lineTo(pos.x, pos.y + r);
          ctx.lineTo(pos.x - r, pos.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#fef3c7';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        } else {
          if (isSel || isHov || isLatent) {
            ctx.save();
            ctx.strokeStyle = isSel ? '#f8fafc' : isLatent ? '#5eead4' : soft;
            ctx.lineWidth = isSel ? 1.5 : 1.05;
            if (isLatent && !isSel) ctx.setLineDash([3, 2.5]);
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, r + 4.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          const sphereGrad = ctx.createRadialGradient(
            pos.x - r * 0.3,
            pos.y - r * 0.3,
            r * 0.1,
            pos.x,
            pos.y,
            r
          );
          sphereGrad.addColorStop(0, '#f8fafc');
          sphereGrad.addColorStop(0.38, soft);
          sphereGrad.addColorStop(1, color);
          ctx.fillStyle = sphereGrad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // LOD Progressive Typography:
        // Panoramic view -> ultra-clean frameless star-map text on hubs & ENPG papers (breathes cleanly)
        // Focused / Zoomed view -> crisp pill badge for clustered active domain nodes
        const isHub = deg >= 5;
        const showLabel =
          isSel ||
          isHov ||
          (hasFocus && !isDimmed) ||
          (isPaper && (!hasFocus || papersOnly)) ||
          (!hasFocus && (isHub || cam.zoom >= 0.82));

        if (showLabel) {
          const fullTitle = curLang === 'zh' ? n.titleZh : n.titleEn;
          const crownShort =
            isPaper && (n.crownTagZh || n.crownTagEn)
              ? curLang === 'zh'
                ? n.crownTagZh!
                : n.crownTagEn!
              : fullTitle;

          // In 4x7 ENPG Crown Gallery mode, render clean 2-line badge (Physics Topic + Journal Year)
          if (papersOnly && isPaper) {
            const parts = crownShort.split('·').map((s) => s.trim());
            const topicLine = parts[0] || fullTitle;
            const journalLine = parts[1] || String(n.paperMeta?.year ?? '');
            ctx.globalAlpha = 0.98;
            ctx.font = '600 11px ui-sans-serif, system-ui, -apple-system, sans-serif';
            const tw1 = ctx.measureText(topicLine).width;
            ctx.font = '500 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
            const tw2 = ctx.measureText(journalLine).width;
            const boxW = Math.max(tw1, tw2) + 14;
            const boxY = pos.y + r + 5;

            ctx.fillStyle = isHov ? 'rgba(146, 64, 14, 0.96)' : 'rgba(23, 28, 42, 0.92)';
            ctx.strokeStyle = isHov ? 'rgba(253, 224, 71, 0.95)' : 'rgba(245, 158, 11, 0.55)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(pos.x - boxW / 2, boxY, boxW, 32, 5);
            ctx.fill();
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = '600 11px ui-sans-serif, system-ui, -apple-system, sans-serif';
            ctx.fillStyle = '#fef3c7';
            ctx.fillText(topicLine, pos.x, boxY + 11);
            ctx.font = '500 9.5px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillStyle = '#fbbf24';
            ctx.fillText(journalLine, pos.x, boxY + 23.5);
          } else {
            const displayText = isPaper
              ? crownShort
              : fullTitle.length > 17
              ? fullTitle.slice(0, 16) + '…'
              : fullTitle;

            const usePill = isSel || isHov || (hasFocus && !isDimmed);
            ctx.globalAlpha = isDimmed ? 0.2 : 0.96;
            ctx.font = `${isSel || isHov || isPaper ? '600' : '500'} ${
              usePill ? 11.5 : 10.5
            }px ui-sans-serif, system-ui, -apple-system, sans-serif`;

            const labelY = isPaper ? pos.y - r - 16 : pos.y + r + 14;

            if (usePill) {
              const tw = ctx.measureText(displayText).width;
              ctx.fillStyle = isSel
                ? 'rgba(102, 8, 116, 0.94)'
                : isLatent
                ? 'rgba(15, 58, 62, 0.9)'
                : isPaper
                ? 'rgba(120, 53, 15, 0.88)'
                : 'rgba(13, 17, 23, 0.86)';
              ctx.beginPath();
              ctx.roundRect(pos.x - tw / 2 - 6, labelY - 9.5, tw + 12, 19, 4);
              ctx.fill();

              if (isSel || isPaper || isLatent) {
                ctx.strokeStyle = isSel
                  ? 'rgba(240, 171, 252, 0.9)'
                  : isLatent
                  ? 'rgba(45, 212, 191, 0.7)'
                  : 'rgba(251, 191, 36, 0.6)';
                ctx.lineWidth = 0.9;
                ctx.stroke();
              }

              ctx.fillStyle = isSel || isHov ? '#ffffff' : isPaper ? '#fef3c7' : isLatent ? '#ccfbf1' : '#e2e8f0';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(displayText, pos.x, labelY);
            } else {
              // Frameless star-map text with subtle dark halo stroke for effortless legibility
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.lineWidth = 3;
              ctx.strokeStyle = 'rgba(13, 17, 23, 0.88)';
              ctx.strokeText(displayText, pos.x, labelY);
              ctx.fillStyle = isPaper ? '#fde68a' : '#cbd5e1';
              ctx.fillText(displayText, pos.x, labelY);
            }
          }
        }
      }

      ctx.restore();
      ctx.restore();

      // 5. Interactive MiniMap (Bottom-Left)
      const mm = miniMapRef.current;
      if (mm) {
        const mctx = mm.getContext('2d');
        if (mctx) {
          const mw = 196;
          const mh = 126;
          if (mm.width !== mw * dpr || mm.height !== mh * dpr) {
            mm.width = mw * dpr;
            mm.height = mh * dpr;
          }
          mctx.save();
          mctx.scale(dpr, dpr);
          mctx.fillStyle = 'rgba(8, 12, 23, 0.92)';
          mctx.fillRect(0, 0, mw, mh);

          const { minX, maxX, minY, maxY } = LAYOUT.bounds;
          const worldW = maxX - minX;
          const worldH = maxY - minY;
          const scale = Math.min((mw - 16) / worldW, (mh - 16) / worldH);
          const ox = (mw - worldW * scale) / 2 - minX * scale;
          const oy = (mh - worldH * scale) / 2 - minY * scale;

          // Envelope footprint on minimap
          if (hull.length >= 3) {
            mctx.fillStyle = 'rgba(192, 132, 252, 0.16)';
            mctx.strokeStyle = 'rgba(216, 180, 254, 0.55)';
            mctx.lineWidth = 0.8;
            mctx.beginPath();
            hull.forEach((pt, idx) => {
              const x = pt.x * scale + ox;
              const y = pt.y * scale + oy;
              if (idx === 0) mctx.moveTo(x, y);
              else mctx.lineTo(x, y);
            });
            mctx.closePath();
            mctx.fill();
            mctx.stroke();
          }

          for (const e of knowledgeEdges) {
            if (!isNodeShown(e.source) || !isNodeShown(e.target)) continue;
            const p1 = curPositions.get(e.source);
            const p2 = curPositions.get(e.target);
            if (!p1 || !p2) continue;
            const active = hasFocus && (actMap.get(e.source) || 0) > 0 && (actMap.get(e.target) || 0) > 0;
            mctx.strokeStyle = active ? 'rgba(240, 171, 252, 0.78)' : 'rgba(100, 116, 139, 0.2)';
            mctx.lineWidth = active ? 1.1 : 0.5;
            mctx.beginPath();
            mctx.moveTo(p1.x * scale + ox, p1.y * scale + oy);
            mctx.lineTo(p2.x * scale + ox, p2.y * scale + oy);
            mctx.stroke();
          }

          for (const n of knowledgeNodes) {
            if (!isNodeShown(n.id)) continue;
            const p = curPositions.get(n.id);
            if (!p) continue;
            const isSel = n.id === curSel;
            const isPaper = n.category === 'paper';
            const act = actMap.get(n.id) || 0;
            mctx.fillStyle = isSel
              ? '#ffffff'
              : isPaper
              ? '#fbbf24'
              : !hasFocus || act > 0
              ? CATEGORY_META[n.category].color
              : 'rgba(71, 85, 105, 0.45)';
            mctx.beginPath();
            mctx.arc(p.x * scale + ox, p.y * scale + oy, isSel ? 3.2 : isPaper ? 2.4 : 1.7, 0, Math.PI * 2);
            mctx.fill();
          }

          const halfW = w / (2 * cam.zoom);
          const halfH = h / (2 * cam.zoom);
          const vx = (cam.x - halfW) * scale + ox;
          const vy = (cam.y - halfH) * scale + oy;
          const vw = halfW * 2 * scale;
          const vh = halfH * 2 * scale;
          mctx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
          mctx.fillStyle = 'rgba(248, 250, 252, 0.08)';
          mctx.lineWidth = 1;
          mctx.fillRect(vx, vy, vw, vh);
          mctx.strokeRect(vx, vy, vw, vh);

          mctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer handlers
  const screenToWorld = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const cam = camRef.current;
    return {
      wx: (sx - rect.width / 2) / cam.zoom + cam.x,
      wy: (sy - rect.height / 2) / cam.zoom + cam.y,
    };
  };

  const hitTestNode = (wx: number, wy: number): string | null => {
    const cam = camRef.current;
    const extra = 10 / Math.max(0.45, cam.zoom);
    const curPositions = curPosRef.current;
    const { selectedId: curSel, activationMap: actMap } = stateRef.current;
    for (let i = knowledgeNodes.length - 1; i >= 0; i--) {
      const n = knowledgeNodes[i];
      if (n.hiddenByDefault && n.id !== curSel && (actMap.get(n.id) || 0) <= 0) continue;
      const p = curPositions.get(n.id);
      if (!p) continue;
      const dx = wx - p.x;
      const dy = wy - p.y;
      if (dx * dx + dy * dy <= (p.r + extra) * (p.r + extra)) {
        return n.id;
      }
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    setSearchOpen(false);
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartRef.current = {
      mx: e.clientX,
      my: e.clientY,
      cx: targetCamRef.current.x,
      cy: targetCamRef.current.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (isDraggingRef.current) {
      const dx = e.clientX - dragStartRef.current.mx;
      const dy = e.clientY - dragStartRef.current.my;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMovedRef.current = true;
      const z = camRef.current.zoom;
      targetCamRef.current = {
        ...targetCamRef.current,
        x: dragStartRef.current.cx - dx / z,
        y: dragStartRef.current.cy - dy / z,
      };
      return;
    }
    const { wx, wy } = screenToWorld(e.clientX, e.clientY);
    const hit = hitTestNode(wx, wy);
    if (hit !== hoveredRef.current) {
      hoveredRef.current = hit;
      setHoveredId(hit);
    }
    if (hit) {
      const rect = e.currentTarget.getBoundingClientRect();
      setHoverPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    } else if (hoverPos !== null) {
      setHoverPos(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    if (!dragMovedRef.current) {
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      const hit = hitTestNode(wx, wy);
      if (hit) {
        selectAndFocus(hit);
      } else if (selectedId !== null || highlightPapersOnly) {
        // Clicking empty canvas smoothly releases focus & springs all nodes back to the fan canopy tree
        setSelectedId(null);
        setHighlightPapersOnly(false);
        setActiveProbeIds(null);
        flyToNodes(knowledgeNodes.map((n) => n.id), 0.72, LAYOUT.positions);
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const cur = targetCamRef.current;
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      const nextZoom = Math.min(2.1, Math.max(0.2, cur.zoom * factor));
      const worldX = (sx - rect.width / 2) / cur.zoom + cur.x;
      const worldY = (sy - rect.height / 2) / cur.zoom + cur.y;
      targetCamRef.current = {
        zoom: nextZoom,
        x: worldX - (sx - rect.width / 2) / nextZoom,
        y: worldY - (sy - rect.height / 2) / nextZoom,
      };
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, []);

  const jumpFromMiniMap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mm = miniMapRef.current;
    if (!mm) return;
    const rect = mm.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const mw = rect.width;
    const mh = rect.height;
    const { minX, maxX, minY, maxY } = LAYOUT.bounds;
    const worldW = maxX - minX;
    const worldH = maxY - minY;
    const scale = Math.min((mw - 16) / worldW, (mh - 16) / worldH);
    const ox = (mw - worldW * scale) / 2 - minX * scale;
    const oy = (mh - worldH * scale) / 2 - minY * scale;

    targetCamRef.current = {
      ...targetCamRef.current,
      x: (mx - ox) / scale,
      y: (my - oy) / scale,
    };
  };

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

  // Export selected node + full mother-network as AI learning-path prompt .txt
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
      '下方附带了清华大学实验核物理组（ENPG）第一性原理知识树中，与该目标直接及间接相关的完整“母知识网络”（从底层量子力学与核物理根基，逐级推演至目标前沿知识点/论文的 DAG 依赖结构）。'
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
    if (selectedNode.formula) lines.push(`核心方程（LaTeX）：${selectedNode.formula}`);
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
      if (node.formula) lines.push(`   - 方程：${node.formula}`);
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
    lines.push('--- 来源：清华大学实验核物理组 ENPG 核物理知识森林 (https://haojie-thu.github.io/enpg-website/#/knowledge) ---');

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
      {/* Top Toolbar (auto-hidden in immersive fullscreen) */}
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
                      ? t('全部知识', 'All')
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
                <span>{t('高亮 ENPG 顶层成果', 'ENPG Crown Papers')}</span>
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

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-900">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
                <GitBranch className="h-3.5 w-3.5" />
                {t('关联范围', 'Scope')}:
              </span>
              {(
                [
                  { id: 'ancestors', zh: '母知识网络', en: 'Mother Network', icon: ArrowDown },
                  { id: 'neighbors', zh: '直接关联', en: '1-Hop', icon: Focus },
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
                <span>{t('领域包络面', 'Domain Envelope')}</span>
              </button>

              <button
                onClick={() => {
                  if (activationMap.size > 0) flyToNodes(Array.from(activationMap.keys()), 1.0);
                }}
                disabled={!hasActiveFocus}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 disabled:opacity-40 transition"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>{t('聚焦领域', 'Focus Domain')}</span>
              </button>

              <button
                onClick={handleFitAll}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 transition"
              >
                <Maximize className="h-3.5 w-3.5" />
                <span>{t('全景', 'Fit All')}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-[#60a5fa]" />
                <span>{t('量子与核根基', 'Quantum Roots')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-[#38bdf8]" />
                <span>{t('核心理论与探测', 'Theory & Detectors')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rounded-full bg-[#a78bfa]" />
                <span>{t('实验装置与方法', 'Methods & Facilities')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block w-2 h-2 rotate-45 bg-[#f59e0b]" />
                <span className="font-medium text-amber-600 dark:text-amber-400">
                  {t('ENPG 顶层成果', 'ENPG Crown Papers')}
                </span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Split Workspace: 2D Organic Knowledge Tree + Right Inspector */}
      <div
        className={`flex flex-col lg:flex-row ${
          isFullscreen ? 'flex-1 min-h-0 h-full' : 'h-[75vh] min-h-[600px] max-h-[880px]'
        }`}
      >
        <div className="relative flex-1 min-h-[420px] bg-[#080c17] overflow-hidden select-none">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              hoveredRef.current = null;
              setHoveredId(null);
              setHoverPos(null);
            }}
            className={`w-full h-full block touch-none ${
              hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
            }`}
          />

          {/* Clean Hover Preview Card for instant paper/concept understanding */}
          {hoveredId && hoverPos && (() => {
            const hn = NODE_MAP.get(hoveredId);
            if (!hn) return null;
            const isPaper = hn.category === 'paper';
            return (
              <div
                style={{
                  left: Math.min(hoverPos.x + 16, (canvasRef.current?.clientWidth || 700) - 295),
                  top: Math.max(12, hoverPos.y - 16),
                }}
                className="pointer-events-none absolute z-30 w-[280px] rounded-lg border border-slate-700/90 bg-slate-950/95 px-3.5 py-2.5 text-left"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span
                    className={`text-[10px] font-mono font-semibold ${
                      isPaper
                        ? 'text-amber-400'
                        : hn.hiddenByDefault
                        ? 'text-teal-300'
                        : 'text-sky-300'
                    }`}
                  >
                    {hn.hiddenByDefault
                      ? t('拓展前置知识', 'Latent Prerequisite')
                      : isPaper
                      ? hn.paperMeta?.journal || 'ENPG Paper'
                      : lang === 'zh'
                      ? CATEGORY_META[hn.category].zh
                      : CATEGORY_META[hn.category].en}
                  </span>
                </div>
                <div className="text-xs font-semibold text-white leading-snug">
                  {lang === 'zh' ? hn.titleZh : hn.titleEn}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300 line-clamp-3">
                  {lang === 'zh' ? hn.shortZh : hn.shortEn}
                </p>
              </div>
            );
          })()}

          {/* Top-Left Zoom Micro Controls */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            <button
              onClick={() => handleZoomBy(1.25)}
              className="p-1.5 rounded bg-slate-900/90 border border-slate-700/80 text-slate-200 hover:border-purple-400 transition"
              title={t('放大', 'Zoom In')}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => handleZoomBy(0.8)}
              className="p-1.5 rounded bg-slate-900/90 border border-slate-700/80 text-slate-200 hover:border-purple-400 transition"
              title={t('缩小', 'Zoom Out')}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Top-Right Floating Fullscreen Presentation Controls */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            {isFullscreen && (
              <button
                onClick={handleFitAll}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-950/88 border border-slate-700/80 text-xs font-medium text-slate-200 hover:border-purple-400 transition"
              >
                <Maximize className="h-3.5 w-3.5" />
                <span>{t('全景', 'Fit All')}</span>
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

          {/* Bottom-Left Interactive MiniMap */}
          <div className="absolute bottom-3 left-3 rounded-md overflow-hidden border border-slate-700/80">
            <canvas
              ref={miniMapRef}
              style={{ width: 196, height: 126 }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                jumpFromMiniMap(e);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) jumpFromMiniMap(e);
              }}
              className="block cursor-crosshair"
              title={t('拖动或点击小地图快速导航', 'Click or drag MiniMap to navigate')}
            />
          </div>

          {/* Bottom-Right Subtle Navigation Hint */}
          <div className="pointer-events-none absolute right-3 bottom-3 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-400">
            {t(
              '滚轮缩放 · 拖拽漫游 · 点击节点展示母知识树枝与领域包络面',
              'Scroll zoom · Drag pan · Click node for mother branches & envelope'
            )}
          </div>
        </div>

        {/* Right: Concept, AI Export & DOI Inspector */}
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
                    onClick={() => {
                      setSelectedId(null);
                      setActiveProbeIds(null);
                      flyToNodes(knowledgeNodes.map((n) => n.id), 0.72, LAYOUT.positions);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
                    title={t('退出当前知识点并恢复全景', 'Release focus & restore tree')}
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

                {/* Export Mother Network + AI Study Prompt (.txt) */}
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
                      {t('已抵达最底层基础物理根基概念。', 'Reached foundational root concept.')}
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
                      {t('当前为顶层 ENPG 代表论文。', 'Top-crown ENPG publication.')}
                    </p>
                  )}
                </div>
              </div>

              {/* Domain Envelope Members List */}
              {domainNodes.length > 0 && (
                <div className="p-5 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t(
                      `当前包络领域内主要知识点（${domainNodes.length} 项）`,
                      `Concepts Inside Domain Envelope (${domainNodes.length})`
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
                  <span>{t('ENPG 课题组代表性成果（顶层冠层）', 'ENPG Frontier Publications (Top Crown)')}</span>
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
