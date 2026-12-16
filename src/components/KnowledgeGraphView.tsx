import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dagre from '@dagrejs/dagre';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Compass,
  ExternalLink,
  Focus,
  GitBranch,
  Maximize,
  Pause,
  Play,
  Search,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FullscreenButton } from './FullscreenButton';
import {
  KNOWLEDGE_PROBES,
  knowledgeEdges,
  KnowledgeEdgeData,
  KnowledgeLayer,
  KnowledgeNodeData,
  knowledgeNodes,
  KnowledgeTrack,
  LAYER_META,
  TRACK_META,
} from '../data/knowledgeGraph';

type TraversalMode = 'ancestors' | 'neighbors' | 'descendants';

// High-luminance neon-academic palette tailored for the deep-space neural canvas
const LAYER_GLOW: Record<KnowledgeLayer, { core: string; glow: string; soft: string }> = {
  0: { core: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)', soft: '#7dd3fc' }, // L0 Primitives: Cyan-Blue
  1: { core: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.45)', soft: '#5eead4' }, // L1 Core Theory: Teal
  2: { core: '#a78bfa', glow: 'rgba(167, 139, 250, 0.48)', soft: '#c4b5fd' }, // L2 Methods: Violet
  3: { core: '#fbbf24', glow: 'rgba(251, 191, 36, 0.48)', soft: '#fde68a' }, // L3 Detectors: Amber
  4: { core: '#e879f9', glow: 'rgba(232, 121, 249, 0.55)', soft: '#f5d0fe' }, // L4 ENPG Papers: Tsinghua Orchid Neon
};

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

interface NodePos {
  x: number;
  y: number;
  r: number;
}

// Compute organic Bottom-to-Top 5-level neural coordinates via Dagre BT + clean layer bands
function computeNeuralLayout(): {
  positions: Map<string, NodePos>;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
  layerY: Record<KnowledgeLayer, number>;
} {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'BT',
    ranker: 'network-simplex',
    nodesep: 96,
    ranksep: 145,
    marginx: 80,
    marginy: 80,
  });

  for (const n of knowledgeNodes) {
    g.setNode(n.id, { width: 120, height: 60 });
  }
  for (const e of knowledgeEdges) {
    g.setEdge(e.source, e.target);
  }
  dagre.layout(g);

  // Align each layer onto a clean horizontal energy band (L4 top -> L0 bottom)
  // while preserving Dagre's crossing-minimized horizontal X order
  const layerY: Record<KnowledgeLayer, number> = {
    4: 0,
    3: 205,
    2: 410,
    1: 615,
    0: 820,
  };

  // Group by layer and spread nicely without overlap
  const byLayer: Record<KnowledgeLayer, KnowledgeNodeData[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
    4: [],
  };
  for (const n of knowledgeNodes) {
    byLayer[n.layer].push(n);
  }

  const positions = new Map<string, NodePos>();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  const layers: KnowledgeLayer[] = [0, 1, 2, 3, 4];
  for (const lv of layers) {
    const list = byLayer[lv];
    list.sort((a, b) => (g.node(a.id)?.x ?? 0) - (g.node(b.id)?.x ?? 0));
    const count = list.length;
    const spacing = count > 10 ? 185 : count > 7 ? 205 : 235;
    const totalW = (count - 1) * spacing;
    list.forEach((n, idx) => {
      const deg = DEGREE_MAP.get(n.id) || 1;
      const r = Math.min(22, Math.max(10.5, 9.5 + Math.sqrt(deg) * 3.1));
      const x = -totalW / 2 + idx * spacing;
      // Subtle organic stagger so horizontal edges never collide with neighbor labels
      const staggerY = ((idx % 2 === 0 ? -1 : 1) * 16) + (lv === 4 ? (idx % 3 - 1) * 10 : 0);
      const y = layerY[lv] + staggerY;
      positions.set(n.id, { x, y, r });
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    });
  }

  return {
    positions,
    bounds: {
      minX: minX - 180,
      maxX: maxX + 180,
      minY: minY - 120,
      maxY: maxY + 120,
    },
    layerY,
  };
}

const LAYOUT = computeNeuralLayout();

// LLM-style Spreading Activation from a single node (weighted multi-hop decay)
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
      const decayed = score * (e.weight ?? 0.85) * 0.88;
      if (decayed > (scores.get(nextId) || 0) && decayed > 0.14) {
        scores.set(nextId, decayed);
        queue.push({ id: nextId, score: decayed });
      }
    }
  }
  return scores;
}

// LLM-style Semantic Probe Activation: matches query tokens + spreads 2 hops across the graph
function computeProbeActivation(query: string, seedIds?: string[]): Map<string, number> {
  const scores = new Map<string, number>();
  const q = query.trim().toLowerCase();

  if (seedIds && seedIds.length > 0) {
    seedIds.forEach((id, i) => {
      scores.set(id, Math.max(0.75, 1.0 - i * 0.06));
    });
  } else if (q.length > 0) {
    // Tokenize both Latin words and CJK bigrams/chunks
    const rawTokens = q
      .split(/[\s,，。？?、/·\-+]+/)
      .filter((t) => t.length > 0);

    for (const n of knowledgeNodes) {
      const hay = `${n.titleZh} ${n.titleEn} ${n.shortZh} ${n.shortEn} ${n.summaryZh} ${n.summaryEn}`.toLowerCase();
      let hit = 0;
      if (hay.includes(q)) {
        hit += 1.0;
      }
      for (const tk of rawTokens) {
        if (tk.length >= 2 && hay.includes(tk)) {
          hit += 0.45;
        } else if (tk.length >= 3) {
          // CJK sliding 2-gram fallback
          for (let i = 0; i < tk.length - 1; i++) {
            const bi = tk.slice(i, i + 2);
            if (hay.includes(bi)) hit += 0.18;
          }
        }
      }
      if (hit > 0) {
        scores.set(n.id, Math.min(1.0, hit));
      }
    }
  }

  // Spread activation 2 hops along weighted physics edges
  for (let hop = 0; hop < 2; hop++) {
    const snapshot = Array.from(scores.entries());
    for (const [id, sc] of snapshot) {
      if (sc < 0.35) continue;
      for (const e of IN_EDGES.get(id) || []) {
        const next = sc * (e.weight ?? 0.85) * 0.62;
        if (next > (scores.get(e.source) || 0) && next > 0.22) {
          scores.set(e.source, next);
        }
      }
      for (const e of OUT_EDGES.get(id) || []) {
        const next = sc * (e.weight ?? 0.85) * 0.58;
        if (next > (scores.get(e.target) || 0) && next > 0.22) {
          scores.set(e.target, next);
        }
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
  x: number; // world center X
  y: number; // world center Y
  zoom: number;
}

const TRACK_FILTERS: Array<'all' | KnowledgeTrack> = [
  'all',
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
  const [mode, setMode] = useState<TraversalMode>('ancestors');
  const [trackFilter, setTrackFilter] = useState<'all' | KnowledgeTrack>('all');
  const [probeQuery, setProbeQuery] = useState('');
  const [activeProbeIds, setActiveProbeIds] = useState<string[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Reasoning Trace Playback state (step-by-step L0 -> L4 activation)
  const [isPlayingTrace, setIsPlayingTrace] = useState(false);
  const [traceMaxLayer, setTraceMaxLayer] = useState<KnowledgeLayer | null>(null);

  // Camera refs for smooth 60fps interpolation without React re-renders
  const camRef = useRef<CameraState>({ x: 0, y: 380, zoom: 0.65 });
  const targetCamRef = useRef<CameraState>({ x: 0, y: 380, zoom: 0.65 });
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartRef = useRef({ mx: 0, my: 0, cx: 0, cy: 0 });
  const hoveredRef = useRef<string | null>(null);

  // Compute LLM-style activation map: nodeId -> score in [0, 1]
  const activationMap = useMemo<Map<string, number>>(() => {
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
        if (n.track === trackFilter) m.set(n.id, 0.95);
      }
      return m;
    }
    return new Map<string, number>();
  }, [activeProbeIds, mode, probeQuery, selectedId, trackFilter]);

  const hasActiveFocus = activationMap.size > 0;

  // Camera helper: smoothly fly to fit a set of node IDs
  const flyToNodes = useCallback((ids: string[], maxZoom = 1.25) => {
    const canvas = canvasRef.current;
    if (!canvas || ids.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const id of ids) {
      const p = LAYOUT.positions.get(id);
      if (!p) continue;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    if (!Number.isFinite(minX)) return;

    const padX = 240;
    const padY = 170;
    const spanX = Math.max(260, maxX - minX + padX);
    const spanY = Math.max(220, maxY - minY + padY);
    const zoom = Math.min(maxZoom, Math.max(0.28, Math.min(rect.width / spanX, rect.height / spanY)));

    targetCamRef.current = {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      zoom,
    };
  }, []);

  const selectAndFocus = useCallback(
    (nodeId: string, overrideMode?: TraversalMode) => {
      setIsPlayingTrace(false);
      setTraceMaxLayer(null);
      setActiveProbeIds(null);
      setSelectedId(nodeId);
      setSearchOpen(false);
      const activeMode = overrideMode ?? mode;
      const act = computeNodeActivation(nodeId, activeMode);
      const ids = Array.from(act.keys());

      if (ids.length <= 9) {
        flyToNodes(ids, 1.18);
      } else {
        // Focus node + 1-hop context so user sees crisp relations immediately
        const oneHop = [
          nodeId,
          ...(IN_EDGES.get(nodeId) || []).map((e) => e.source),
          ...(OUT_EDGES.get(nodeId) || []).map((e) => e.target),
        ];
        flyToNodes(oneHop, 1.22);
      }
    },
    [flyToNodes, mode]
  );

  // Initial mount fly-to default node
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (selectedId) {
        const oneHop = [
          selectedId,
          ...(IN_EDGES.get(selectedId) || []).map((e) => e.source),
        ];
        flyToNodes(oneHop, 1.05);
      }
    }, 80);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reasoning Trace Playback timer (animates L0 -> L1 -> L2 -> L3 -> L4 smoothly)
  useEffect(() => {
    if (!isPlayingTrace || !selectedId) return;
    const targetNode = NODE_MAP.get(selectedId);
    if (!targetNode) return;
    const targetLayer = targetNode.layer;

    // Gather all ancestor nodes grouped by layer
    const act = computeNodeActivation(selectedId, 'ancestors');
    let currentLayer: number = 0;
    setTraceMaxLayer(0);

    const stepFocus = (lv: number) => {
      const layerIds = Array.from(act.keys()).filter((id) => {
        const n = NODE_MAP.get(id);
        return n && n.layer <= lv && n.layer >= Math.max(0, lv - 1);
      });
      if (layerIds.length > 0) {
        flyToNodes(layerIds, 1.15);
      }
    };
    stepFocus(0);

    const interval = window.setInterval(() => {
      currentLayer += 1;
      if (currentLayer > targetLayer) {
        window.clearInterval(interval);
        setIsPlayingTrace(false);
        setTraceMaxLayer(null);
        flyToNodes(Array.from(act.keys()), 0.92);
        return;
      }
      setTraceMaxLayer(currentLayer as KnowledgeLayer);
      stepFocus(currentLayer);
    }, 1250);

    return () => window.clearInterval(interval);
  }, [flyToNodes, isPlayingTrace, selectedId]);

  const handleToggleTracePlayback = () => {
    if (!selectedId) return;
    if (isPlayingTrace) {
      setIsPlayingTrace(false);
      setTraceMaxLayer(null);
    } else {
      setMode('ancestors');
      setActiveProbeIds(null);
      setIsPlayingTrace(true);
    }
  };

  const handleRunProbePreset = (preset: (typeof KNOWLEDGE_PROBES)[number]) => {
    setIsPlayingTrace(false);
    setTraceMaxLayer(null);
    setSelectedId(preset.seedIds[0]);
    setMode('ancestors');
    setProbeQuery(lang === 'zh' ? preset.queryZh : preset.queryEn);
    setActiveProbeIds(preset.seedIds);
    setSearchOpen(false);
    const act = computeProbeActivation(preset.queryZh, preset.seedIds);
    const topIds = Array.from(act.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([id]) => id);
    flyToNodes(topIds, 1.05);
  };

  const handleTrackFilter = (tr: 'all' | KnowledgeTrack) => {
    setIsPlayingTrace(false);
    setTraceMaxLayer(null);
    setActiveProbeIds(null);
    setProbeQuery('');
    setTrackFilter(tr);
    setSelectedId(null);
    if (tr === 'all') {
      flyToNodes(knowledgeNodes.map((n) => n.id), 0.72);
    } else {
      const ids = knowledgeNodes.filter((n) => n.track === tr).map((n) => n.id);
      flyToNodes(ids, 1.02);
    }
  };

  const handleFitAll = () => {
    setIsPlayingTrace(false);
    setTraceMaxLayer(null);
    setActiveProbeIds(null);
    setSelectedId(null);
    setTrackFilter('all');
    flyToNodes(knowledgeNodes.map((n) => n.id), 0.72);
  };

  const handleFitChain = () => {
    if (activationMap.size === 0) {
      handleFitAll();
      return;
    }
    flyToNodes(Array.from(activationMap.keys()), 1.05);
  };

  const handleZoomBy = (factor: number) => {
    targetCamRef.current = {
      ...targetCamRef.current,
      zoom: Math.min(2.0, Math.max(0.24, targetCamRef.current.zoom * factor)),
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
      .slice(0, 7);
  }, [probeQuery]);

  // Keep latest render state in ref for 60fps animation loop
  const stateRef = useRef({
    selectedId,
    activationMap,
    hasActiveFocus,
    lang,
    mode,
    traceMaxLayer,
  });
  stateRef.current = {
    selectedId,
    activationMap,
    hasActiveFocus,
    lang,
    mode,
    traceMaxLayer,
  };

  // =========================================================================
  // 60fps Deep-Space Neural Canvas + Radar MiniMap Animation Loop
  // =========================================================================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    // Pre-generate subtle background starfield / neural dust
    const dust = Array.from({ length: 85 }, (_, i) => ({
      x: ((i * 7919) % 2800) - 1400,
      y: ((i * 3571) % 1400) - 250,
      r: 0.7 + (i % 3) * 0.45,
      phase: i * 0.7,
    }));

    const render = (now: number) => {
      const tSec = now * 0.001;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      // Smooth camera interpolation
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
        mode: curMode,
        traceMaxLayer: maxLv,
      } = stateRef.current;
      const curHover = hoveredRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Deep-space scientific canvas background
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
      bgGrad.addColorStop(0, '#0d1326');
      bgGrad.addColorStop(1, '#050812');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Transform to world space
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      // 2. Subtle cosmic dust
      for (const d of dust) {
        const alpha = 0.14 + 0.1 * Math.sin(tSec * 0.8 + d.phase);
        ctx.fillStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r / Math.max(0.5, cam.zoom), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Five horizontal physical layer bands (L0 bottom -> L4 top)
      const layers: KnowledgeLayer[] = [0, 1, 2, 3, 4];
      for (const lv of layers) {
        const y = LAYOUT.layerY[lv];
        const isTraceActiveBand = maxLv !== null && lv === maxLv;
        ctx.strokeStyle = isTraceActiveBand
          ? LAYER_GLOW[lv].glow
          : 'rgba(148, 163, 184, 0.08)';
        ctx.lineWidth = (isTraceActiveBand ? 1.5 : 1) / cam.zoom;
        ctx.setLineDash([6 / cam.zoom, 8 / cam.zoom]);
        ctx.beginPath();
        ctx.moveTo(LAYOUT.bounds.minX, y);
        ctx.lineTo(LAYOUT.bounds.maxX, y);
        ctx.stroke();
        ctx.setLineDash([]);

        // Left-edge layer label in world space
        ctx.font = `600 ${Math.round(12 / Math.max(0.55, Math.min(1.1, cam.zoom)))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.fillStyle = isTraceActiveBand ? LAYER_GLOW[lv].soft : 'rgba(148, 163, 184, 0.45)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(
          curLang === 'zh' ? LAYER_META[lv].zh : LAYER_META[lv].en,
          LAYOUT.bounds.minX + 20,
          y - 8
        );
      }

      // Helper to check if a node passes traceMaxLayer filter during playback
      const isNodeVisibleInTrace = (id: string) => {
        if (maxLv === null) return true;
        const n = NODE_MAP.get(id);
        return n ? n.layer <= maxLv : true;
      };

      // 4. Organic Bezier Synaptic Edges + Directional Activation Pulses
      for (let i = 0; i < knowledgeEdges.length; i++) {
        const e = knowledgeEdges[i];
        const p1 = LAYOUT.positions.get(e.source);
        const p2 = LAYOUT.positions.get(e.target);
        if (!p1 || !p2) continue;

        const wgt = e.weight ?? 0.85;
        const sAct = actMap.get(e.source) || 0;
        const tAct = actMap.get(e.target) || 0;
        const traceOk = isNodeVisibleInTrace(e.source) && isNodeVisibleInTrace(e.target);
        const edgeAct = traceOk ? Math.min(sAct, tAct) : 0;
        const isDirectTouch =
          (curSel !== null && (e.source === curSel || e.target === curSel)) ||
          (curHover !== null && (e.source === curHover || e.target === curHover));

        // Smooth vertical-biased cubic bezier control points
        const dy = p2.y - p1.y;
        const cx1 = p1.x;
        const cy1 = p1.y + dy * 0.42;
        const cx2 = p2.x;
        const cy2 = p2.y - dy * 0.42;

        const targetNode = NODE_MAP.get(e.target);
        const accent = targetNode ? LAYER_GLOW[targetNode.layer].core : '#a78bfa';

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, p2.x, p2.y);

        if (hasFocus) {
          if (edgeAct > 0) {
            ctx.strokeStyle = isDirectTouch ? '#f0abfc' : accent;
            ctx.globalAlpha = Math.min(0.95, 0.35 + edgeAct * 0.6);
            ctx.lineWidth = (isDirectTouch ? 2.6 : 1.1 + wgt * 1.1) / Math.max(0.65, Math.min(1.2, cam.zoom));
          } else {
            ctx.strokeStyle = '#334155';
            ctx.globalAlpha = 0.1;
            ctx.lineWidth = 0.8 / Math.max(0.65, cam.zoom);
          }
        } else {
          ctx.strokeStyle = isDirectTouch ? accent : '#475569';
          ctx.globalAlpha = isDirectTouch ? 0.85 : 0.24;
          ctx.lineWidth = (isDirectTouch ? 2.0 : 1.0) / Math.max(0.65, cam.zoom);
        }
        ctx.stroke();

        // Directional neural pulse particles along active edges (or gentle ambient drift if unfocused)
        const shouldPulse = (hasFocus && edgeAct > 0) || (!hasFocus && i % 3 === 0);
        if (shouldPulse) {
          const pulseCount = isDirectTouch ? 2 : 1;
          const speed = hasFocus ? 0.32 + wgt * 0.35 : 0.14;
          // Reverse pulse direction only when user is in ancestors trace mode & not playing forward trace
          const reverseDir = curMode === 'ancestors' && maxLv === null && hasFocus && !activeProbeIds;

          for (let k = 0; k < pulseCount; k++) {
            let u = (tSec * speed + i * 0.17 + k * 0.5) % 1;
            if (reverseDir) u = 1 - u;

            const inv = 1 - u;
            const px =
              inv * inv * inv * p1.x +
              3 * inv * inv * u * cx1 +
              3 * inv * u * u * cx2 +
              u * u * u * p2.x;
            const py =
              inv * inv * inv * p1.y +
              3 * inv * inv * u * cy1 +
              3 * inv * u * u * cy2 +
              u * u * u * p2.y;

            const pr = (isDirectTouch ? 3.4 : 2.3) / Math.max(0.7, Math.min(1.25, cam.zoom));
            ctx.globalAlpha = hasFocus ? Math.min(1, 0.55 + edgeAct * 0.45) : 0.4;
            ctx.fillStyle = isDirectTouch ? '#ffffff' : accent;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();

            // Halo around pulse
            ctx.globalAlpha = hasFocus ? 0.28 : 0.12;
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(px, py, pr * 2.4, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Render physical semantic relation label + attention weight on direct touched edges when zoomed in
        if (isDirectTouch && cam.zoom >= 0.72 && (e.relationZh || e.relationEn)) {
          const mx = 0.125 * p1.x + 0.375 * cx1 + 0.375 * cx2 + 0.125 * p2.x;
          const my = 0.125 * p1.y + 0.375 * cy1 + 0.375 * cy2 + 0.125 * p2.y;
          const relText = `${curLang === 'zh' ? e.relationZh : e.relationEn} · ${wgt.toFixed(2)}`;
          ctx.globalAlpha = 0.94;
          ctx.font = `500 10px ui-sans-serif, system-ui, -apple-system, sans-serif`;
          const tw = ctx.measureText(relText).width;
          ctx.fillStyle = 'rgba(6, 9, 20, 0.86)';
          ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
          ctx.lineWidth = 0.8;
          const bx = mx - tw / 2 - 6;
          const by = my - 9;
          ctx.beginPath();
          ctx.roundRect(bx, by, tw + 12, 18, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#f5d0fe';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(relText, mx, my);
        }
      }

      ctx.globalAlpha = 1;

      // 5. Glowing Neural Concept Nodes
      for (const n of knowledgeNodes) {
        const pos = LAYOUT.positions.get(n.id);
        if (!pos) continue;

        const rawAct = actMap.get(n.id) || 0;
        const traceVisible = isNodeVisibleInTrace(n.id);
        const act = traceVisible ? rawAct : 0;
        const isSel = n.id === curSel;
        const isHov = n.id === curHover;
        const isDimmed = hasFocus && act <= 0 && !isHov;
        const palette = LAYER_GLOW[n.layer];

        const baseR = pos.r;
        const pulseScale = isSel ? 1 + 0.06 * Math.sin(tSec * 3.2) : 1;
        const r = baseR * pulseScale;

        // Ambient radial glow (driven by attention score)
        if (!isDimmed) {
          const glowR = r * (isSel ? 3.2 : isHov ? 2.6 : 2.1);
          const gGrad = ctx.createRadialGradient(pos.x, pos.y, r * 0.2, pos.x, pos.y, glowR);
          gGrad.addColorStop(0, palette.glow);
          gGrad.addColorStop(1, 'rgba(6, 9, 20, 0)');
          ctx.globalAlpha = isSel ? 0.9 : hasFocus ? 0.35 + act * 0.55 : 0.48;
          ctx.fillStyle = gGrad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, glowR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Precision orbital ring for selected / hovered / L4 frontier paper nodes
        if ((isSel || isHov || n.layer === 4) && !isDimmed) {
          ctx.save();
          ctx.translate(pos.x, pos.y);
          ctx.rotate(tSec * (isSel ? 0.65 : 0.25));
          ctx.strokeStyle = isSel ? '#ffffff' : palette.soft;
          ctx.globalAlpha = isSel ? 0.85 : 0.42;
          ctx.lineWidth = isSel ? 1.5 : 1;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, r + (isSel ? 7 : 4.5), 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Core sphere with 3D-like specular highlight
        ctx.globalAlpha = isDimmed ? 0.16 : 1;
        const sphereGrad = ctx.createRadialGradient(
          pos.x - r * 0.32,
          pos.y - r * 0.32,
          r * 0.1,
          pos.x,
          pos.y,
          r
        );
        sphereGrad.addColorStop(0, '#ffffff');
        sphereGrad.addColorStop(0.35, palette.soft);
        sphereGrad.addColorStop(1, palette.core);
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Attention score badge for highly activated nodes during focus/probe
        if (hasFocus && act > 0.3 && cam.zoom >= 0.68 && (isSel || isHov || act >= 0.72)) {
          const scoreLabel = act.toFixed(2);
          ctx.globalAlpha = 0.9;
          ctx.font = '600 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillStyle = '#e2e8f0';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(scoreLabel, pos.x, pos.y - r - 5);
        }

        // Node Title Label (always crisp for active/selected/hovered nodes; uncluttered at wide zoom)
        const showLabel = isSel || isHov || !isDimmed || cam.zoom >= 0.82;
        if (showLabel) {
          const title = curLang === 'zh' ? n.titleZh : n.titleEn;
          const displayTitle = title.length > 18 ? title.slice(0, 17) + '…' : title;
          ctx.globalAlpha = isDimmed ? 0.22 : isSel || isHov ? 1 : 0.88;
          ctx.font = `${isSel || isHov ? '700' : '500'} 12px ui-sans-serif, system-ui, -apple-system, sans-serif`;
          const tw = ctx.measureText(displayTitle).width;

          // Subtle dark pill behind label for effortless legibility over edges
          ctx.fillStyle = isSel ? 'rgba(102, 8, 116, 0.85)' : 'rgba(6, 9, 20, 0.76)';
          ctx.beginPath();
          ctx.roundRect(pos.x - tw / 2 - 6, pos.y + r + 5, tw + 12, 20, 4);
          ctx.fill();

          if (isSel) {
            ctx.strokeStyle = 'rgba(232, 121, 249, 0.75)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.fillStyle = isSel || isHov ? '#ffffff' : '#e2e8f0';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(displayTitle, pos.x, pos.y + r + 15);
        }
      }

      ctx.restore(); // exit world space
      ctx.restore(); // exit dpr scale

      // =====================================================================
      // 6. Render Interactive Radar MiniMap (Bottom-Left)
      // =====================================================================
      const mm = miniMapRef.current;
      if (mm) {
        const mctx = mm.getContext('2d');
        if (mctx) {
          const mw = 192;
          const mh = 124;
          if (mm.width !== mw * dpr || mm.height !== mh * dpr) {
            mm.width = mw * dpr;
            mm.height = mh * dpr;
          }
          mctx.save();
          mctx.scale(dpr, dpr);
          mctx.fillStyle = 'rgba(5, 8, 18, 0.92)';
          mctx.fillRect(0, 0, mw, mh);

          const { minX, maxX, minY, maxY } = LAYOUT.bounds;
          const worldW = maxX - minX;
          const worldH = maxY - minY;
          const scale = Math.min((mw - 16) / worldW, (mh - 16) / worldH);
          const ox = (mw - worldW * scale) / 2 - minX * scale;
          const oy = (mh - worldH * scale) / 2 - minY * scale;

          // Edges on minimap
          for (const e of knowledgeEdges) {
            const p1 = LAYOUT.positions.get(e.source);
            const p2 = LAYOUT.positions.get(e.target);
            if (!p1 || !p2) continue;
            const active = hasFocus && (actMap.get(e.source) || 0) > 0 && (actMap.get(e.target) || 0) > 0;
            mctx.strokeStyle = active ? 'rgba(232, 121, 249, 0.65)' : 'rgba(100, 116, 139, 0.2)';
            mctx.lineWidth = active ? 1 : 0.5;
            mctx.beginPath();
            mctx.moveTo(p1.x * scale + ox, p1.y * scale + oy);
            mctx.lineTo(p2.x * scale + ox, p2.y * scale + oy);
            mctx.stroke();
          }

          // Nodes on minimap
          for (const n of knowledgeNodes) {
            const p = LAYOUT.positions.get(n.id);
            if (!p) continue;
            const act = actMap.get(n.id) || 0;
            const isSel = n.id === curSel;
            mctx.fillStyle = isSel
              ? '#ffffff'
              : !hasFocus || act > 0
              ? LAYER_GLOW[n.layer].core
              : 'rgba(71, 85, 105, 0.45)';
            mctx.beginPath();
            mctx.arc(p.x * scale + ox, p.y * scale + oy, isSel ? 3.2 : 2, 0, Math.PI * 2);
            mctx.fill();
          }

          // Current Viewport Rectangle on minimap
          const halfW = w / (2 * cam.zoom);
          const halfH = h / (2 * cam.zoom);
          const vx = (cam.x - halfW) * scale + ox;
          const vy = (cam.y - halfH) * scale + oy;
          const vw = halfW * 2 * scale;
          const vh = halfH * 2 * scale;
          mctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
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
  }, [activeProbeIds]);

  // =========================================================================
  // Pointer Interaction on Main Neural Canvas (Zoom, Pan, Hover, Click)
  // =========================================================================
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
    const extra = 8 / Math.max(0.5, cam.zoom);
    for (let i = knowledgeNodes.length - 1; i >= 0; i--) {
      const n = knowledgeNodes[i];
      const p = LAYOUT.positions.get(n.id);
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
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragMovedRef.current = true;
      }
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
      }
    }
  };

  // Native non-passive wheel listener for smooth pointer-anchored zoom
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
      const nextZoom = Math.min(2.1, Math.max(0.24, cur.zoom * factor));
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

  // MiniMap click/drag jump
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

  // Inspector derived data
  const selectedNode = selectedId ? NODE_MAP.get(selectedId) ?? null : null;
  const directInEdges = useMemo(
    () => (selectedId ? IN_EDGES.get(selectedId) || [] : []),
    [selectedId]
  );
  const directOutEdges = useMemo(
    () => (selectedId ? OUT_EDGES.get(selectedId) || [] : []),
    [selectedId]
  );
  const tracePath = useMemo(() => {
    if (!selectedId) return [];
    const act = computeNodeActivation(selectedId, 'ancestors');
    return Array.from(act.entries())
      .filter(([id]) => id !== selectedId)
      .map(([id, score]) => ({ node: NODE_MAP.get(id)!, score }))
      .filter((x) => Boolean(x.node))
      .sort((a, b) => a.node.layer - b.node.layer || b.score - a.score);
  }, [selectedId]);

  const topActivatedList = useMemo(() => {
    if (!activeProbeIds && (selectedId || activationMap.size === 0)) return [];
    return Array.from(activationMap.entries())
      .map(([id, score]) => ({ node: NODE_MAP.get(id)!, score }))
      .filter((x) => Boolean(x.node))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [activationMap, activeProbeIds, selectedId]);

  return (
    <div
      ref={containerRef}
      className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 overflow-hidden"
    >
      {/* Top Control Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2.5">
        {/* Row 1: LLM Attention Probe Input + Track Filters + Fullscreen */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {TRACK_FILTERS.map((tr) => {
              const active = trackFilter === tr && selectedId === null && !activeProbeIds;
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
                    ? t('全部领域', 'All Tracks')
                    : lang === 'zh'
                    ? TRACK_META[tr].zh
                    : TRACK_META[tr].en}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {/* LLM Semantic Probe / Search */}
            <div className="relative w-64 sm:w-80">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={probeQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  const v = e.target.value;
                  setProbeQuery(v);
                  setActiveProbeIds(null);
                  setSearchOpen(true);
                  if (v.trim().length >= 2) {
                    setSelectedId(null);
                  }
                }}
                placeholder={t('输入物理问题或概念激活网络...', 'Probe physics question or concept...')}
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
                  aria-label="Clear probe"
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
                          className="shrink-0 text-[10px] font-mono font-semibold"
                          style={{ color: LAYER_META[n.layer].accent }}
                        >
                          L{n.layer}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="p-2.5 space-y-1.5">
                      <div className="px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        <span>{t('示例物理探针（点击触发注意力激活）', 'Example Physics Probes')}</span>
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

        {/* Row 2: Traversal Modes + Reasoning Playback + Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
              <GitBranch className="h-3.5 w-3.5" />
              {t('激活方向', 'Flow')}:
            </span>
            {(
              [
                { id: 'ancestors', zh: '反向溯源', en: 'Trace Back', icon: ArrowDown },
                { id: 'neighbors', zh: '直接关联', en: '1-Hop', icon: Focus },
                { id: 'descendants', zh: '正向推演', en: 'Forward', icon: ArrowUp },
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
              onClick={handleToggleTracePlayback}
              disabled={!selectedId}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition disabled:opacity-40 ${
                isPlayingTrace
                  ? 'bg-[#660874] text-white'
                  : 'border border-[#660874]/50 text-[#660874] dark:text-purple-300 dark:border-purple-400/50 hover:bg-[#660874]/10'
              }`}
            >
              {isPlayingTrace ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlayingTrace ? t('停止推演', 'Stop Trace') : t('播放推理流', 'Play Reasoning')}</span>
            </button>

            <button
              onClick={handleFitChain}
              disabled={!hasActiveFocus}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 disabled:opacity-40 transition"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('聚焦链路', 'Fit Chain')}</span>
            </button>

            <button
              onClick={handleFitAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition"
            >
              <Maximize className="h-3.5 w-3.5" />
              <span>{t('全景', 'Fit All')}</span>
            </button>
          </div>

          {/* 5-Layer Neon Legend */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            {([0, 1, 2, 3, 4] as KnowledgeLayer[]).map((lv) => (
              <span key={lv} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: LAYER_GLOW[lv].core }}
                />
                <span>{lang === 'zh' ? LAYER_META[lv].zh : LAYER_META[lv].en}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Deep-Space Neural Canvas + Right Inspector */}
      <div className="flex flex-col lg:flex-row h-[74vh] min-h-[600px] max-h-[880px]">
        {/* Left: 60fps Neural Activation Canvas */}
        <div className="relative flex-1 min-h-[400px] bg-[#050812] overflow-hidden select-none">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              hoveredRef.current = null;
              setHoveredId(null);
            }}
            className={`w-full h-full block touch-none ${
              hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
            }`}
          />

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

          {/* Reasoning Trace Layer Progress Bar (visible during playback) */}
          {traceMaxLayer !== null && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-md bg-slate-950/90 border border-purple-400/50 flex items-center gap-2 text-xs font-mono text-slate-200">
              <span className="text-purple-300">{t('逐层推演中:', 'Reasoning:')}</span>
              {([0, 1, 2, 3, 4] as KnowledgeLayer[]).map((lv) => (
                <span
                  key={lv}
                  className={`px-1.5 py-0.5 rounded text-[10px] ${
                    lv <= traceMaxLayer
                      ? 'bg-purple-500/30 text-white font-semibold'
                      : 'text-slate-500'
                  }`}
                >
                  L{lv}
                </span>
              ))}
            </div>
          )}

          {/* Bottom-Left Interactive Radar MiniMap */}
          <div className="absolute bottom-3 left-3 rounded-md overflow-hidden border border-slate-700/80">
            <canvas
              ref={miniMapRef}
              style={{ width: 192, height: 124 }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                jumpFromMiniMap(e);
              }}
              onPointerMove={(e) => {
                if (e.buttons === 1) jumpFromMiniMap(e);
              }}
              className="block cursor-crosshair"
              title={t('拖动或点击雷达小地图快速导航', 'Click or drag Radar MiniMap to navigate')}
            />
          </div>

          {/* Bottom-Right Subtle Physics Hint */}
          <div className="pointer-events-none absolute right-3 bottom-3 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-400">
            {t('滚轮缩放 · 拖拽漫游 · 点击节点激活注意力回路', 'Scroll zoom · Drag pan · Click node to activate circuit')}
          </div>
        </div>

        {/* Right: Concept, Attention Weights & Trace-Back Inspector */}
        <aside className="w-full lg:w-[395px] xl:w-[425px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-y-auto">
          {selectedNode ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Header */}
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: LAYER_META[selectedNode.layer].accent }}
                  >
                    {lang === 'zh'
                      ? LAYER_META[selectedNode.layer].zh
                      : LAYER_META[selectedNode.layer].en}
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
              </div>

              {/* Physical Intuition & KaTeX Formula */}
              <div className="p-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('物理直觉与核心方程', 'Physical Intuition & Formula')}
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {lang === 'zh' ? selectedNode.summaryZh : selectedNode.summaryEn}
                </p>
                {selectedNode.formula && <FormulaBlock latex={selectedNode.formula} />}
              </div>

              {/* Weighted Semantic Connections (Prerequisites & Derivatives) */}
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>
                      {t('直接前置输入与注意力权重', 'Direct Prerequisites & Weights')} ({directInEdges.length})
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
                      {t('已抵达 L0 最底层元概念公理。', 'Reached L0 fundamental primitive.')}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <ArrowUp className="h-3.5 w-3.5" />
                    <span>
                      {t('直接支撑的前沿衍生', 'Direct Derivatives')} ({directOutEdges.length})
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
                      {t('当前为 L4 课题组前沿论文节点。', 'Top-layer L4 ENPG publication node.')}
                    </p>
                  )}
                </div>
              </div>

              {/* Full Trace-Back Reasoning Chain (L0 -> Current) */}
              {tracePath.length > 0 && (
                <div className="p-5 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t(
                      `第一性原理推理链（L0 → 当前，${tracePath.length} 项）`,
                      `First-Principles Chain (${tracePath.length} steps)`
                    )}
                  </div>
                  <ol className="space-y-1">
                    {tracePath.map(({ node, score }) => {
                      const activeInPlay =
                        traceMaxLayer !== null && node.layer === traceMaxLayer;
                      return (
                        <li key={node.id}>
                          <button
                            onClick={() => selectAndFocus(node.id)}
                            className={`w-full flex items-center justify-between gap-2 px-2 py-1 rounded text-left transition ${
                              activeInPlay
                                ? 'bg-purple-100 dark:bg-purple-950/60'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-900'
                            }`}
                          >
                            <span className="text-xs text-slate-700 dark:text-slate-300 truncate">
                              {lang === 'zh' ? node.titleZh : node.titleEn}
                            </span>
                            <span className="shrink-0 flex items-center gap-2 text-[10px] font-mono">
                              <span className="text-slate-400">{score.toFixed(2)}</span>
                              <span
                                className="font-semibold"
                                style={{ color: LAYER_META[node.layer].accent }}
                              >
                                L{node.layer}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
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
              {topActivatedList.length > 0 ? (
                <div className="space-y-2.5">
                  <div className="text-xs font-semibold text-[#660874] dark:text-purple-300">
                    {t('注意力激活热力结果（Top-8）', 'Attention Activation Results (Top-8)')}
                  </div>
                  <div className="space-y-1.5">
                    {topActivatedList.map(({ node, score }) => (
                      <button
                        key={node.id}
                        onClick={() => selectAndFocus(node.id)}
                        className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-left flex items-center justify-between gap-2 transition"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {lang === 'zh' ? node.titleZh : node.titleEn}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {lang === 'zh' ? node.shortZh : node.shortEn}
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-mono font-semibold text-[#660874] dark:text-purple-300">
                          {score.toFixed(2)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {t('LLM 启发式物理知识网络', 'LLM-Inspired Physics Knowledge Network')}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      '每个知识点均作为神经语义节点，通过带注意力权重的物理推演边相互耦合。点击任意前沿论文节点并按下「播放推理流」，可直观看到物理脉冲如何从 L0 费米子/强作用一路推演至顶层成果。',
                      'Concepts are coupled via weighted physics edges. Click any frontier paper and hit Play Reasoning to watch activation pulses propagate from L0 primitives up to L4 discoveries.'
                    )}
                  </p>
                </div>
              )}

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t('一键触发物理探针', 'One-Click Physics Probes')}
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
