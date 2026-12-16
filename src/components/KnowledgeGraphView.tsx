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

// Compute natural topological depth from roots (unbounded depth, NOT capped at 4)
function computeNaturalDepths(): Map<string, number> {
  const depthMap = new Map<string, number>();
  const getDepth = (id: string, visiting = new Set<string>()): number => {
    if (depthMap.has(id)) return depthMap.get(id)!;
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const parents = IN_EDGES.get(id) || [];
    let d = 0;
    for (const e of parents) {
      d = Math.max(d, getDepth(e.source, visiting) + 1);
    }
    depthMap.set(id, d);
    return d;
  };
  for (const n of knowledgeNodes) {
    getDepth(n.id);
  }
  return depthMap;
}

const DEPTH_MAP = computeNaturalDepths();

interface NodePos {
  x: number;
  y: number;
  r: number;
}

// Pure organic Bottom-to-Top Tree Layout via Dagre (unbounded natural depth, no rigid grid)
function computeTreeLayout(): {
  positions: Map<string, NodePos>;
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
} {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'BT',
    ranker: 'tight-tree',
    nodesep: 82,
    ranksep: 112,
    edgesep: 28,
    marginx: 80,
    marginy: 80,
  });

  for (const n of knowledgeNodes) {
    g.setNode(n.id, { width: 148, height: 48 });
  }
  for (const e of knowledgeEdges) {
    g.setEdge(e.source, e.target, { weight: Math.round((e.weight ?? 0.85) * 10) });
  }
  dagre.layout(g);

  const positions = new Map<string, NodePos>();
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const n of knowledgeNodes) {
    const pos = g.node(n.id);
    if (!pos) continue;
    const deg = DEGREE_MAP.get(n.id) || 1;
    const r = Math.min(18, Math.max(8.5, 7.5 + Math.sqrt(deg) * 2.7));
    positions.set(n.id, { x: pos.x, y: pos.y, r });
    if (pos.x < minX) minX = pos.x;
    if (pos.x > maxX) maxX = pos.x;
    if (pos.y < minY) minY = pos.y;
    if (pos.y > maxY) maxY = pos.y;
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

const LAYOUT = computeTreeLayout();

// Weighted multi-hop spreading activation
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

// LLM-style semantic probe activation
function computeProbeActivation(query: string, seedIds?: string[]): Map<string, number> {
  const scores = new Map<string, number>();
  const q = query.trim().toLowerCase();

  if (seedIds && seedIds.length > 0) {
    seedIds.forEach((id, i) => {
      scores.set(id, Math.max(0.75, 1.0 - i * 0.06));
    });
  } else if (q.length > 0) {
    const rawTokens = q
      .split(/[\s,，。？?、/·\-+]+/)
      .filter((t) => t.length > 0);

    for (const n of knowledgeNodes) {
      const hay = `${n.titleZh} ${n.titleEn} ${n.shortZh} ${n.shortEn} ${n.summaryZh} ${n.summaryEn}`.toLowerCase();
      let hit = 0;
      if (hay.includes(q)) hit += 1.0;
      for (const tk of rawTokens) {
        if (tk.length >= 2 && hay.includes(tk)) {
          hit += 0.45;
        } else if (tk.length >= 3) {
          for (let i = 0; i < tk.length - 1; i++) {
            const bi = tk.slice(i, i + 2);
            if (hay.includes(bi)) hit += 0.18;
          }
        }
      }
      if (hit > 0) scores.set(n.id, Math.min(1.0, hit));
    }
  }

  for (let hop = 0; hop < 2; hop++) {
    const snapshot = Array.from(scores.entries());
    for (const [id, sc] of snapshot) {
      if (sc < 0.35) continue;
      for (const e of IN_EDGES.get(id) || []) {
        const next = sc * (e.weight ?? 0.85) * 0.65;
        if (next > (scores.get(e.source) || 0) && next > 0.22) {
          scores.set(e.source, next);
        }
      }
      for (const e of OUT_EDGES.get(id) || []) {
        const next = sc * (e.weight ?? 0.85) * 0.6;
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniMapRef = useRef<HTMLCanvasElement>(null);

  const [selectedId, setSelectedId] = useState<string | null>('paper-prl-2025-nn');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mode, setMode] = useState<TraversalMode>('ancestors');
  const [trackFilter, setTrackFilter] = useState<'all' | KnowledgeTrack>('all');
  const [probeQuery, setProbeQuery] = useState('');
  const [activeProbeIds, setActiveProbeIds] = useState<string[] | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Calm step-by-step reasoning playback along natural tree depth
  const [isPlayingTrace, setIsPlayingTrace] = useState(false);
  const [traceMaxDepth, setTraceMaxDepth] = useState<number | null>(null);

  const camRef = useRef<CameraState>({ x: 0, y: 400, zoom: 0.65 });
  const targetCamRef = useRef<CameraState>({ x: 0, y: 400, zoom: 0.65 });
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartRef = useRef({ mx: 0, my: 0, cx: 0, cy: 0 });
  const hoveredRef = useRef<string | null>(null);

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
        if (n.track === trackFilter) m.set(n.id, 0.92);
      }
      return m;
    }
    return new Map<string, number>();
  }, [activeProbeIds, mode, probeQuery, selectedId, trackFilter]);

  const hasActiveFocus = activationMap.size > 0;

  const flyToNodes = useCallback((ids: string[], maxZoom = 1.2) => {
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
    const zoom = Math.min(maxZoom, Math.max(0.22, Math.min(rect.width / spanX, rect.height / spanY)));

    targetCamRef.current = {
      x: (minX + maxX) / 2,
      y: (minY + maxY) / 2,
      zoom,
    };
  }, []);

  const selectAndFocus = useCallback(
    (nodeId: string, overrideMode?: TraversalMode) => {
      setIsPlayingTrace(false);
      setTraceMaxDepth(null);
      setActiveProbeIds(null);
      setSelectedId(nodeId);
      setSearchOpen(false);
      const activeMode = overrideMode ?? mode;
      const act = computeNodeActivation(nodeId, activeMode);
      const ids = Array.from(act.keys());

      if (ids.length <= 8) {
        flyToNodes(ids, 1.15);
      } else {
        const oneHop = [
          nodeId,
          ...(IN_EDGES.get(nodeId) || []).map((e) => e.source),
          ...(OUT_EDGES.get(nodeId) || []).map((e) => e.target),
        ];
        flyToNodes(oneHop, 1.18);
      }
    },
    [flyToNodes, mode]
  );

  // Initial mount focus on default paper + its immediate parents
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

  // Calm step-by-step reasoning playback along natural tree depth (root -> target)
  useEffect(() => {
    if (!isPlayingTrace || !selectedId) return;
    const act = computeNodeActivation(selectedId, 'ancestors');
    const depths = Array.from(
      new Set(Array.from(act.keys()).map((id) => DEPTH_MAP.get(id) ?? 0))
    ).sort((a, b) => a - b);

    if (depths.length === 0) {
      setIsPlayingTrace(false);
      return;
    }

    let stepIdx = 0;
    const applyStep = (d: number) => {
      setTraceMaxDepth(d);
      const stepNodes = Array.from(act.keys()).filter((id) => {
        const nd = DEPTH_MAP.get(id) ?? 0;
        return nd <= d && nd >= Math.max(0, d - 1);
      });
      if (stepNodes.length > 0) {
        flyToNodes(stepNodes, 1.1);
      }
    };

    applyStep(depths[0]);

    const interval = window.setInterval(() => {
      stepIdx += 1;
      if (stepIdx >= depths.length) {
        window.clearInterval(interval);
        setIsPlayingTrace(false);
        setTraceMaxDepth(null);
        flyToNodes(Array.from(act.keys()), 0.85);
        return;
      }
      applyStep(depths[stepIdx]);
    }, 1150);

    return () => window.clearInterval(interval);
  }, [flyToNodes, isPlayingTrace, selectedId]);

  const handleToggleTracePlayback = () => {
    if (!selectedId) return;
    if (isPlayingTrace) {
      setIsPlayingTrace(false);
      setTraceMaxDepth(null);
    } else {
      setMode('ancestors');
      setActiveProbeIds(null);
      setIsPlayingTrace(true);
    }
  };

  const handleRunProbePreset = (preset: (typeof KNOWLEDGE_PROBES)[number]) => {
    setIsPlayingTrace(false);
    setTraceMaxDepth(null);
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
    flyToNodes(topIds, 1.02);
  };

  const handleTrackFilter = (tr: 'all' | KnowledgeTrack) => {
    setIsPlayingTrace(false);
    setTraceMaxDepth(null);
    setActiveProbeIds(null);
    setProbeQuery('');
    setTrackFilter(tr);
    setSelectedId(null);
    if (tr === 'all') {
      flyToNodes(knowledgeNodes.map((n) => n.id), 0.65);
    } else {
      const ids = knowledgeNodes.filter((n) => n.track === tr).map((n) => n.id);
      flyToNodes(ids, 0.98);
    }
  };

  const handleFitAll = () => {
    setIsPlayingTrace(false);
    setTraceMaxDepth(null);
    setActiveProbeIds(null);
    setSelectedId(null);
    setTrackFilter('all');
    flyToNodes(knowledgeNodes.map((n) => n.id), 0.65);
  };

  const handleFitChain = () => {
    if (activationMap.size === 0) {
      handleFitAll();
      return;
    }
    flyToNodes(Array.from(activationMap.keys()), 1.02);
  };

  const handleZoomBy = (factor: number) => {
    targetCamRef.current = {
      ...targetCamRef.current,
      zoom: Math.min(2.0, Math.max(0.2, targetCamRef.current.zoom * factor)),
    };
  };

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

  const stateRef = useRef({
    selectedId,
    activationMap,
    hasActiveFocus,
    lang,
    traceMaxDepth,
  });
  stateRef.current = {
    selectedId,
    activationMap,
    hasActiveFocus,
    lang,
    traceMaxDepth,
  };

  // =========================================================================
  // Calm, Refined Organic Tree Canvas + Interactive Radar MiniMap
  // (No flashing dots, no grid lines, no layer labels on canvas)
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
        traceMaxDepth: maxD,
      } = stateRef.current;
      const curHover = hoveredRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Clean, calm deep-slate scientific canvas (no grid, no busy starfield)
      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        60,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.88
      );
      bgGrad.addColorStop(0, '#0f1629');
      bgGrad.addColorStop(1, '#080c17');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Transform to world space
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.x, -cam.y);

      const isVisibleInTrace = (id: string) => {
        if (maxD === null) return true;
        return (DEPTH_MAP.get(id) ?? 0) <= maxD;
      };

      // 2. Organic Tree Branches (smooth cubic bezier curves, calm & non-flickering)
      for (const e of knowledgeEdges) {
        const p1 = LAYOUT.positions.get(e.source);
        const p2 = LAYOUT.positions.get(e.target);
        if (!p1 || !p2) continue;

        const wgt = e.weight ?? 0.85;
        const sAct = actMap.get(e.source) || 0;
        const tAct = actMap.get(e.target) || 0;
        const traceOk = isVisibleInTrace(e.source) && isVisibleInTrace(e.target);
        const edgeAct = traceOk ? Math.min(sAct, tAct) : 0;
        const isDirectTouch =
          (curSel !== null && (e.source === curSel || e.target === curSel)) ||
          (curHover !== null && (e.source === curHover || e.target === curHover));

        // Organic tree-branch bezier curve (exits vertically upward from parent, enters vertically from below)
        const dy = p2.y - p1.y;
        const cx1 = p1.x;
        const cy1 = p1.y + dy * 0.48;
        const cx2 = p2.x;
        const cy2 = p2.y - dy * 0.48;

        const targetNode = NODE_MAP.get(e.target);
        const branchColor = targetNode ? CATEGORY_META[targetNode.category].color : '#94a3b8';

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.bezierCurveTo(cx1, cy1, cx2, cy2, p2.x, p2.y);

        if (hasFocus) {
          if (edgeAct > 0) {
            ctx.strokeStyle = isDirectTouch ? '#e879f9' : branchColor;
            ctx.globalAlpha = isDirectTouch ? 0.9 : Math.min(0.78, 0.32 + edgeAct * 0.45);
            ctx.lineWidth =
              (isDirectTouch ? 2.2 : 1.0 + wgt * 0.9) /
              Math.max(0.65, Math.min(1.2, cam.zoom));
          } else {
            ctx.strokeStyle = '#334155';
            ctx.globalAlpha = 0.12;
            ctx.lineWidth = 0.8 / Math.max(0.65, Math.min(1.2, cam.zoom));
          }
        } else {
          ctx.strokeStyle = isDirectTouch ? branchColor : '#475569';
          ctx.globalAlpha = isDirectTouch ? 0.82 : 0.28;
          ctx.lineWidth = (isDirectTouch ? 1.9 : 1.0) / Math.max(0.65, Math.min(1.2, cam.zoom));
        }
        ctx.stroke();

        // Subtle static directional arrowhead near target node for active/hovered branches
        if ((hasFocus && edgeAct > 0) || isDirectTouch) {
          const tEnd = 0.88;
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
          const arrowLen = 6 / Math.max(0.7, Math.min(1.2, cam.zoom));

          ctx.fillStyle = isDirectTouch ? '#e879f9' : branchColor;
          ctx.globalAlpha = isDirectTouch ? 0.9 : 0.65;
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

        // Physical semantic relation tag on direct touched edges when zoomed in
        if (isDirectTouch && cam.zoom >= 0.7 && (e.relationZh || e.relationEn)) {
          const mx = 0.125 * p1.x + 0.375 * cx1 + 0.375 * cx2 + 0.125 * p2.x;
          const my = 0.125 * p1.y + 0.375 * cy1 + 0.375 * cy2 + 0.125 * p2.y;
          const relText = `${curLang === 'zh' ? e.relationZh : e.relationEn} · ${wgt.toFixed(2)}`;
          ctx.globalAlpha = 0.95;
          ctx.font = '500 10px ui-sans-serif, system-ui, -apple-system, sans-serif';
          const tw = ctx.measureText(relText).width;
          ctx.fillStyle = 'rgba(8, 12, 23, 0.9)';
          ctx.strokeStyle = 'rgba(217, 70, 239, 0.42)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect(mx - tw / 2 - 6, my - 9, tw + 12, 18, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#f5d0fe';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(relText, mx, my);
        }
      }

      ctx.globalAlpha = 1;

      // 3. Refined Knowledge Nodes (calm, crisp, zero strobing)
      for (const n of knowledgeNodes) {
        const pos = LAYOUT.positions.get(n.id);
        if (!pos) continue;

        const rawAct = actMap.get(n.id) || 0;
        const traceVisible = isVisibleInTrace(n.id);
        const act = traceVisible ? rawAct : 0;
        const isSel = n.id === curSel;
        const isHov = n.id === curHover;
        const isDimmed = hasFocus && act <= 0 && !isHov;
        const cat = CATEGORY_META[n.category];
        const r = pos.r;

        // Soft, restrained aura only for selected or hovered node
        if (isSel || isHov) {
          const auraR = r * 2.3;
          const gGrad = ctx.createRadialGradient(pos.x, pos.y, r * 0.4, pos.x, pos.y, auraR);
          gGrad.addColorStop(0, `${cat.color}44`);
          gGrad.addColorStop(1, 'rgba(8, 12, 23, 0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = gGrad;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, auraR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Clean outer hairline ring for selected / frontier paper nodes
        if ((isSel || isHov || n.category === 'paper') && !isDimmed) {
          ctx.strokeStyle = isSel ? '#f8fafc' : cat.soft;
          ctx.globalAlpha = isSel ? 0.85 : 0.4;
          ctx.lineWidth = isSel ? 1.4 : 0.9;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r + (isSel ? 5 : 3.5), 0, Math.PI * 2);
          ctx.stroke();
        }

        // Solid refined sphere core
        ctx.globalAlpha = isDimmed ? 0.16 : 1;
        const sphereGrad = ctx.createRadialGradient(
          pos.x - r * 0.3,
          pos.y - r * 0.3,
          r * 0.12,
          pos.x,
          pos.y,
          r
        );
        sphereGrad.addColorStop(0, '#f8fafc');
        sphereGrad.addColorStop(0.38, cat.soft);
        sphereGrad.addColorStop(1, cat.color);
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Crisp node label
        const showLabel = isSel || isHov || !isDimmed || cam.zoom >= 0.78;
        if (showLabel) {
          const title = curLang === 'zh' ? n.titleZh : n.titleEn;
          const displayTitle = title.length > 18 ? title.slice(0, 17) + '…' : title;
          ctx.globalAlpha = isDimmed ? 0.2 : isSel || isHov ? 1 : 0.9;
          ctx.font = `${isSel || isHov ? '600' : '500'} 11.5px ui-sans-serif, system-ui, -apple-system, sans-serif`;
          const tw = ctx.measureText(displayTitle).width;

          ctx.fillStyle = isSel ? 'rgba(102, 8, 116, 0.9)' : 'rgba(8, 12, 23, 0.78)';
          ctx.beginPath();
          ctx.roundRect(pos.x - tw / 2 - 6, pos.y + r + 5, tw + 12, 19, 4);
          ctx.fill();

          if (isSel) {
            ctx.strokeStyle = 'rgba(217, 70, 239, 0.75)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          ctx.fillStyle = isSel || isHov ? '#ffffff' : '#e2e8f0';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(displayTitle, pos.x, pos.y + r + 14.5);
        }
      }

      ctx.restore();
      ctx.restore();

      // 4. Interactive Radar MiniMap (Bottom-Left)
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
          mctx.fillStyle = 'rgba(8, 12, 23, 0.92)';
          mctx.fillRect(0, 0, mw, mh);

          const { minX, maxX, minY, maxY } = LAYOUT.bounds;
          const worldW = maxX - minX;
          const worldH = maxY - minY;
          const scale = Math.min((mw - 16) / worldW, (mh - 16) / worldH);
          const ox = (mw - worldW * scale) / 2 - minX * scale;
          const oy = (mh - worldH * scale) / 2 - minY * scale;

          for (const e of knowledgeEdges) {
            const p1 = LAYOUT.positions.get(e.source);
            const p2 = LAYOUT.positions.get(e.target);
            if (!p1 || !p2) continue;
            const active = hasFocus && (actMap.get(e.source) || 0) > 0 && (actMap.get(e.target) || 0) > 0;
            mctx.strokeStyle = active ? 'rgba(217, 70, 239, 0.65)' : 'rgba(100, 116, 139, 0.2)';
            mctx.lineWidth = active ? 1 : 0.5;
            mctx.beginPath();
            mctx.moveTo(p1.x * scale + ox, p1.y * scale + oy);
            mctx.lineTo(p2.x * scale + ox, p2.y * scale + oy);
            mctx.stroke();
          }

          for (const n of knowledgeNodes) {
            const p = LAYOUT.positions.get(n.id);
            if (!p) continue;
            const act = actMap.get(n.id) || 0;
            const isSel = n.id === curSel;
            mctx.fillStyle = isSel
              ? '#ffffff'
              : !hasFocus || act > 0
              ? CATEGORY_META[n.category].color
              : 'rgba(71, 85, 105, 0.45)';
            mctx.beginPath();
            mctx.arc(p.x * scale + ox, p.y * scale + oy, isSel ? 3 : 1.8, 0, Math.PI * 2);
            mctx.fill();
          }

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
  const tracePath = useMemo(() => {
    if (!selectedId) return [];
    const act = computeNodeActivation(selectedId, 'ancestors');
    return Array.from(act.entries())
      .filter(([id]) => id !== selectedId)
      .map(([id, score]) => ({
        node: NODE_MAP.get(id)!,
        score,
        depth: DEPTH_MAP.get(id) ?? 0,
      }))
      .filter((x) => Boolean(x.node))
      .sort((a, b) => a.depth - b.depth || b.score - a.score);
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
                placeholder={t('输入物理问题或概念激活知识树...', 'Probe physics question or concept...')}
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
                          className="shrink-0 text-[10px] font-medium"
                          style={{ color: CATEGORY_META[n.category].color }}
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
                        <span>{t('示例物理探针', 'Example Physics Probes')}</span>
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

        {/* Row 2: Flow Direction + Trace Playback + Category Color Key */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
              <GitBranch className="h-3.5 w-3.5" />
              {t('探索方向', 'Flow')}:
            </span>
            {(
              [
                { id: 'ancestors', zh: '向下溯源至根基', en: 'Trace to Roots', icon: ArrowDown },
                { id: 'neighbors', zh: '直接关联', en: 'Direct Links', icon: Focus },
                { id: 'descendants', zh: '向上推演至前沿', en: 'Grow to Frontier', icon: ArrowUp },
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
              <span>{isPlayingTrace ? t('停止推演', 'Stop') : t('播放推演路径', 'Play Path')}</span>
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

          {/* Semantic Category Legend (no layer numbers) */}
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400">
            {LEGEND_CATEGORIES.map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: CATEGORY_META[cat].color }}
                />
                <span>{lang === 'zh' ? CATEGORY_META[cat].zh : CATEGORY_META[cat].en}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Organic Tree Canvas + Right Inspector */}
      <div className="flex flex-col lg:flex-row h-[74vh] min-h-[600px] max-h-[880px]">
        <div className="relative flex-1 min-h-[400px] bg-[#080c17] overflow-hidden select-none">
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

          {/* Bottom-Right Subtle Navigation Hint */}
          <div className="pointer-events-none absolute right-3 bottom-3 px-2.5 py-1 rounded bg-slate-950/85 border border-slate-800 text-[11px] font-mono text-slate-400">
            {t('滚轮缩放 · 拖拽漫游 · 点击节点聚焦知识树枝', 'Scroll zoom · Drag pan · Click node to focus branch')}
          </div>
        </div>

        {/* Right: Concept & Trace-Back Inspector Drawer */}
        <aside className="w-full lg:w-[395px] xl:w-[425px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-y-auto">
          {selectedNode ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Header */}
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-xs font-mono font-semibold"
                    style={{ color: CATEGORY_META[selectedNode.category].color }}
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

              {/* Direct Prerequisites & Derivatives */}
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>
                      {t('直接前置概念（向下回溯）', 'Direct Prerequisites')} ({directInEdges.length})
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
                      {t('直接延伸的后续概念', 'Direct Derivatives')} ({directOutEdges.length})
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
                      {t('当前为树冠前沿论文节点。', 'Crown ENPG publication node.')}
                    </p>
                  )}
                </div>
              </div>

              {/* Full Trace-Back Reasoning Chain */}
              {tracePath.length > 0 && (
                <div className="p-5 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t(
                      `第一性原理溯源路径（从根基到当前，共 ${tracePath.length} 项）`,
                      `First-Principles Trace-Back (${tracePath.length} nodes)`
                    )}
                  </div>
                  <ol className="space-y-1">
                    {tracePath.map(({ node, score, depth }) => {
                      const activeInPlay =
                        traceMaxDepth !== null && depth === traceMaxDepth;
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
                                className="inline-block w-2 h-2 rounded-full"
                                style={{ backgroundColor: CATEGORY_META[node.category].color }}
                              />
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
                    {t('语义激活相关节点（Top-8）', 'Activated Concepts (Top-8)')}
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
                    {t('自下而上的核物理知识树', 'Bottom-Up Nuclear Physics Tree')}
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {t(
                      '知识树从波函数、薛定谔方程、角动量与基本相互作用等量子力学根基自然分叉生长，经散射理论、原子核结构、核反应与探测物理，延伸至树冠处的 ENPG 前沿论文。点击任意节点即可聚焦并回溯其前置逻辑。',
                      'The tree grows naturally from quantum roots (wave functions, Schrödinger equation, angular momentum) through scattering, nuclear structure, reactions, and detectors up to ENPG papers.'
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
