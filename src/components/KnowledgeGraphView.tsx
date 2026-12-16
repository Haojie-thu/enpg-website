import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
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
  Layers,
  Maximize,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FullscreenButton } from './FullscreenButton';
import {
  knowledgeEdges,
  KnowledgeLayer,
  KnowledgeNodeData,
  knowledgeNodes,
  KnowledgeTrack,
  LAYER_META,
  TRACK_META,
} from '../data/knowledgeGraph';

type TraversalMode = 'ancestors' | 'neighbors' | 'descendants';

interface CustomFlowNodeData extends Record<string, unknown> {
  item: KnowledgeNodeData;
  lang: 'zh' | 'en';
  isSelected: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
}

const NODE_WIDTH = 224;
const NODE_HEIGHT = 82;

const NODE_MAP = new Map<string, KnowledgeNodeData>(
  knowledgeNodes.map((n) => [n.id, n])
);

// Build adjacency lists once at module scope
const PARENTS_MAP = new Map<string, string[]>();
const CHILDREN_MAP = new Map<string, string[]>();
for (const n of knowledgeNodes) {
  PARENTS_MAP.set(n.id, []);
  CHILDREN_MAP.set(n.id, []);
}
for (const e of knowledgeEdges) {
  if (PARENTS_MAP.has(e.target) && CHILDREN_MAP.has(e.source)) {
    PARENTS_MAP.get(e.target)!.push(e.source);
    CHILDREN_MAP.get(e.source)!.push(e.target);
  }
}

function collectBFS(startId: string, adj: Map<string, string[]>): Set<string> {
  const visited = new Set<string>([startId]);
  const queue: string[] = [startId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const nexts = adj.get(cur) || [];
    for (const nx of nexts) {
      if (!visited.has(nx)) {
        visited.add(nx);
        queue.push(nx);
      }
    }
  }
  return visited;
}

function computeDagreLayout(): Map<string, { x: number; y: number }> {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  // Bottom-to-Top: L0 primitives at the bottom, L4 ENPG papers at the top
  g.setGraph({
    rankdir: 'BT',
    ranker: 'network-simplex',
    nodesep: 38,
    ranksep: 88,
    marginx: 40,
    marginy: 40,
  });

  for (const n of knowledgeNodes) {
    g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const e of knowledgeEdges) {
    g.setEdge(e.source, e.target);
  }

  dagre.layout(g);

  const posMap = new Map<string, { x: number; y: number }>();
  for (const n of knowledgeNodes) {
    const pos = g.node(n.id);
    if (pos) {
      posMap.set(n.id, {
        x: pos.x - NODE_WIDTH / 2,
        y: pos.y - NODE_HEIGHT / 2,
      });
    }
  }
  return posMap;
}

const LAYOUT_POSITIONS = computeDagreLayout();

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
      className="overflow-x-auto py-2 px-3 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-md text-slate-900 dark:text-slate-100 text-sm"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

const KnowledgeConceptNode: React.FC<NodeProps<Node<CustomFlowNodeData>>> = ({ data }) => {
  const { item, lang, isSelected, isHighlighted, isDimmed } = data;
  const layerInfo = LAYER_META[item.layer];
  const title = lang === 'zh' ? item.titleZh : item.titleEn;
  const shortText = lang === 'zh' ? item.shortZh : item.shortEn;

  return (
    <div
      style={{
        width: NODE_WIDTH,
        minHeight: NODE_HEIGHT,
        borderLeftWidth: 3,
        borderLeftColor: isSelected ? '#660874' : layerInfo.accent,
        opacity: isDimmed ? 0.18 : 1,
      }}
      className={`rounded-md bg-white dark:bg-slate-950 px-3 py-2 text-left transition-opacity duration-200 select-none ${
        isSelected
          ? 'border-2 border-[#660874] dark:border-purple-400'
          : isHighlighted
          ? 'border border-slate-400 dark:border-slate-600'
          : 'border border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Top handle: outgoing to higher-level concepts (BT flow) */}
      <Handle
        type="source"
        position={Position.Top}
        className="!w-1.5 !h-1.5 !bg-slate-400 dark:!bg-slate-600 !border-0"
      />
      {/* Bottom handle: incoming from lower-level prerequisites (BT flow) */}
      <Handle
        type="target"
        position={Position.Bottom}
        className="!w-1.5 !h-1.5 !bg-slate-400 dark:!bg-slate-600 !border-0"
      />

      <div className="flex items-center justify-between gap-1.5 mb-1">
        <span
          className="text-[10px] font-mono font-semibold uppercase tracking-wide"
          style={{ color: layerInfo.accent }}
        >
          L{item.layer} · {lang === 'zh' ? TRACK_META[item.track].zh : TRACK_META[item.track].en}
        </span>
        {item.paperMeta && (
          <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
            {item.paperMeta.year}
          </span>
        )}
      </div>

      <div className="text-[13px] font-semibold leading-snug text-slate-900 dark:text-slate-100 line-clamp-2">
        {title}
      </div>

      <div className="mt-1 text-[11px] leading-tight text-slate-500 dark:text-slate-400 truncate">
        {shortText}
      </div>
    </div>
  );
};

const NODE_TYPES = { concept: KnowledgeConceptNode };

const TRACK_FILTERS: Array<'all' | KnowledgeTrack> = [
  'all',
  'symmetry',
  'femtoscopy',
  'src',
  'detector',
  'neutrino',
];

const KnowledgeGraphInner: React.FC = () => {
  const { lang, theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const reactFlow = useReactFlow();

  // Pre-select a representative ENPG frontier paper so users immediately see trace-back from frontier -> primitives
  const [selectedId, setSelectedId] = useState<string | null>('paper-prl-2025-nn');
  const [mode, setMode] = useState<TraversalMode>('ancestors');
  const [trackFilter, setTrackFilter] = useState<'all' | KnowledgeTrack>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  // Compute highlighted node IDs based on selection, traversal mode, and track filter
  const highlightedIds = useMemo<Set<string>>(() => {
    if (selectedId) {
      if (mode === 'ancestors') {
        return collectBFS(selectedId, PARENTS_MAP);
      }
      if (mode === 'descendants') {
        return collectBFS(selectedId, CHILDREN_MAP);
      }
      // neighbors
      const set = new Set<string>([selectedId]);
      for (const p of PARENTS_MAP.get(selectedId) || []) set.add(p);
      for (const c of CHILDREN_MAP.get(selectedId) || []) set.add(c);
      return set;
    }

    if (trackFilter !== 'all') {
      const set = new Set<string>();
      for (const n of knowledgeNodes) {
        if (n.track === trackFilter) {
          set.add(n.id);
        }
      }
      return set;
    }

    return new Set<string>(knowledgeNodes.map((n) => n.id));
  }, [selectedId, mode, trackFilter]);

  const hasActiveFocus = selectedId !== null || trackFilter !== 'all';

  // Smooth zoom to a set of node IDs
  const focusNodes = useCallback(
    (ids: string[], maxZoom = 1.12) => {
      if (ids.length === 0) return;
      requestAnimationFrame(() => {
        reactFlow.fitView({
          nodes: ids.map((id) => ({ id })),
          padding: 0.32,
          duration: 480,
          maxZoom,
        });
      });
    },
    [reactFlow]
  );

  // Select a node and smoothly zoom into its immediate neighborhood (or full chain if compact)
  const selectAndFocus = useCallback(
    (nodeId: string, overrideMode?: TraversalMode) => {
      setSelectedId(nodeId);
      setSearchOpen(false);
      const activeMode = overrideMode ?? mode;

      let focusSet: string[];
      if (activeMode === 'neighbors') {
        focusSet = [
          nodeId,
          ...(PARENTS_MAP.get(nodeId) || []),
          ...(CHILDREN_MAP.get(nodeId) || []),
        ];
      } else {
        const chain = Array.from(
          collectBFS(nodeId, activeMode === 'ancestors' ? PARENTS_MAP : CHILDREN_MAP)
        );
        // If chain is compact (<= 9 nodes), fit the entire chain; otherwise zoom cleanly onto node + 1-hop context
        if (chain.length <= 9) {
          focusSet = chain;
        } else {
          const oneHop = new Set<string>([nodeId]);
          for (const p of PARENTS_MAP.get(nodeId) || []) oneHop.add(p);
          for (const c of CHILDREN_MAP.get(nodeId) || []) oneHop.add(c);
          focusSet = Array.from(oneHop);
        }
      }

      focusNodes(focusSet, 1.15);
    },
    [focusNodes, mode]
  );

  // Initial mount focus on default node
  const didInitRef = useRef(false);
  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    const timer = window.setTimeout(() => {
      if (selectedId) {
        const chain = Array.from(collectBFS(selectedId, PARENTS_MAP));
        if (chain.length <= 10) {
          focusNodes(chain, 1.05);
        } else {
          focusNodes(
            [selectedId, ...(PARENTS_MAP.get(selectedId) || [])],
            1.08
          );
        }
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focusNodes, selectedId]);

  const handleModeChange = (nextMode: TraversalMode) => {
    setMode(nextMode);
    if (selectedId) {
      selectAndFocus(selectedId, nextMode);
    }
  };

  const handleTrackFilter = (track: 'all' | KnowledgeTrack) => {
    setTrackFilter(track);
    setSelectedId(null);
    if (track === 'all') {
      requestAnimationFrame(() => {
        reactFlow.fitView({ padding: 0.14, duration: 480 });
      });
    } else {
      const ids = knowledgeNodes.filter((n) => n.track === track).map((n) => n.id);
      focusNodes(ids, 1.05);
    }
  };

  const handleFitAll = () => {
    setSelectedId(null);
    setTrackFilter('all');
    requestAnimationFrame(() => {
      reactFlow.fitView({ padding: 0.12, duration: 480 });
    });
  };

  const handleFitChain = () => {
    if (!selectedId) {
      handleFitAll();
      return;
    }
    focusNodes(Array.from(highlightedIds), 1.1);
  };

  // Build React Flow nodes
  const flowNodes = useMemo<Node<CustomFlowNodeData>[]>(() => {
    return knowledgeNodes.map((item) => {
      const pos = LAYOUT_POSITIONS.get(item.id) || { x: 0, y: 0 };
      const isSelected = selectedId === item.id;
      const isHighlighted = highlightedIds.has(item.id);
      const isDimmed = hasActiveFocus && !isHighlighted;
      return {
        id: item.id,
        type: 'concept',
        position: pos,
        data: {
          item,
          lang,
          isSelected,
          isHighlighted,
          isDimmed,
        },
        draggable: false,
      };
    });
  }, [hasActiveFocus, highlightedIds, lang, selectedId]);

  // Build React Flow edges
  const flowEdges = useMemo<Edge[]>(() => {
    const isDark = theme === 'dark';
    return knowledgeEdges.map((e, idx) => {
      const edgeActive =
        highlightedIds.has(e.source) && highlightedIds.has(e.target);
      const isDirectTouch =
        selectedId !== null && (e.source === selectedId || e.target === selectedId);

      const strokeColor = !hasActiveFocus
        ? isDark
          ? '#475569'
          : '#94a3b8'
        : isDirectTouch
        ? '#660874'
        : edgeActive
        ? isDark
          ? '#a855f7'
          : '#7e22ce'
        : isDark
        ? '#1e293b'
        : '#e2e8f0';

      return {
        id: `e-${idx}-${e.source}-${e.target}`,
        source: e.source,
        target: e.target,
        type: 'smoothstep',
        animated: false,
        style: {
          stroke: strokeColor,
          strokeWidth: isDirectTouch ? 2.2 : edgeActive ? 1.6 : 1,
          opacity: hasActiveFocus ? (edgeActive ? 0.92 : 0.16) : 0.55,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 14,
          height: 14,
          color: strokeColor,
        },
      };
    });
  }, [hasActiveFocus, highlightedIds, selectedId, theme]);

  // Search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return knowledgeNodes
      .filter(
        (n) =>
          n.titleZh.toLowerCase().includes(q) ||
          n.titleEn.toLowerCase().includes(q) ||
          n.shortZh.toLowerCase().includes(q) ||
          n.shortEn.toLowerCase().includes(q) ||
          n.summaryZh.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery]);

  // Inspector data for selected node
  const selectedNode = selectedId ? NODE_MAP.get(selectedId) ?? null : null;
  const directParents = useMemo(() => {
    if (!selectedId) return [];
    return (PARENTS_MAP.get(selectedId) || [])
      .map((id) => NODE_MAP.get(id))
      .filter((n): n is KnowledgeNodeData => Boolean(n));
  }, [selectedId]);

  const directChildren = useMemo(() => {
    if (!selectedId) return [];
    return (CHILDREN_MAP.get(selectedId) || [])
      .map((id) => NODE_MAP.get(id))
      .filter((n): n is KnowledgeNodeData => Boolean(n));
  }, [selectedId]);

  // Ordered trace-back reading path from L0 primitives up to selected node
  const tracePath = useMemo(() => {
    if (!selectedId) return [];
    const ancestors = Array.from(collectBFS(selectedId, PARENTS_MAP))
      .filter((id) => id !== selectedId)
      .map((id) => NODE_MAP.get(id))
      .filter((n): n is KnowledgeNodeData => Boolean(n));
    return ancestors.sort((a, b) => a.layer - b.layer);
  }, [selectedId]);

  const miniMapNodeColor = useCallback(
    (node: Node<CustomFlowNodeData>) => {
      const item = node.data?.item;
      if (!item) return '#94a3b8';
      if (node.id === selectedId) return '#660874';
      if (!hasActiveFocus || highlightedIds.has(node.id)) {
        return LAYER_META[item.layer].accent;
      }
      return theme === 'dark' ? '#1e293b' : '#cbd5e1';
    },
    [hasActiveFocus, highlightedIds, selectedId, theme]
  );

  return (
    <div
      ref={containerRef}
      className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-950 overflow-hidden"
    >
      {/* Top Toolbar */}
      <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-col gap-3">
        {/* Row 1: Track Filters + Search + View Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {TRACK_FILTERS.map((tr) => {
              const active = trackFilter === tr && selectedId === null;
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
            {/* Search Input */}
            <div className="relative w-52 sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={t('定位知识点或论文...', 'Jump to concept or paper...')}
                className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 pl-8 pr-7 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:border-[#660874] dark:focus:border-purple-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSearchOpen(false);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchOpen && searchResults.length > 0 && (
                <div className="absolute right-0 left-0 top-full mt-1 z-30 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
                  {searchResults.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => {
                        setSearchQuery('');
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
                  ))}
                </div>
              )}
            </div>

            <FullscreenButton targetRef={containerRef} />
          </div>
        </div>

        {/* Row 2: Traversal Mode + Quick Zoom + Layer Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
              <GitBranch className="h-3.5 w-3.5" />
              {t('探索模式', 'Mode')}:
            </span>
            {(
              [
                {
                  id: 'ancestors',
                  zh: '反向溯源至元概念',
                  en: 'Trace Back to Primitives',
                  icon: ArrowDown,
                },
                {
                  id: 'neighbors',
                  zh: '直接关联',
                  en: 'Direct Links',
                  icon: Focus,
                },
                {
                  id: 'descendants',
                  zh: '正向推演至前沿',
                  en: 'Explore to Frontier',
                  icon: ArrowUp,
                },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => handleModeChange(m.id)}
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
              onClick={handleFitChain}
              disabled={!selectedId}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 disabled:opacity-40 transition"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{t('聚焦整条链路', 'Fit Chain')}</span>
            </button>

            <button
              onClick={handleFitAll}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 transition"
            >
              <Maximize className="h-3.5 w-3.5" />
              <span>{t('全景总览', 'Fit All')}</span>
            </button>
          </div>

          {/* 5-Layer Color Key (Bottom L0 -> Top L4) */}
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1 font-medium">
              <Layers className="h-3.5 w-3.5" />
              {t('自下而上:', 'Bottom→Top:')}
            </span>
            {([0, 1, 2, 3, 4] as KnowledgeLayer[]).map((lv) => (
              <span key={lv} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block w-2 h-2 rounded-sm"
                  style={{ backgroundColor: LAYER_META[lv].accent }}
                />
                <span>{lang === 'zh' ? LAYER_META[lv].zh : LAYER_META[lv].en}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Workspace: Interactive Canvas + Right Inspector Drawer */}
      <div className="flex flex-col lg:flex-row h-[72vh] min-h-[580px] max-h-[860px]">
        {/* Left/Center: React Flow Interactive Graph */}
        <div className="relative flex-1 min-h-[380px] bg-slate-50/70 dark:bg-slate-950">
          <ReactFlow
            nodes={flowNodes}
            edges={flowEdges}
            nodeTypes={NODE_TYPES}
            onNodeClick={(_, node) => selectAndFocus(node.id)}
            onPaneClick={() => setSearchOpen(false)}
            minZoom={0.22}
            maxZoom={1.75}
            proOptions={{ hideAttribution: true }}
            nodesDraggable={false}
            nodesConnectable={false}
            elementsSelectable={true}
            fitViewOptions={{ padding: 0.14 }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color={theme === 'dark' ? '#1e293b' : '#cbd5e1'}
            />
            <Controls
              position="top-left"
              showInteractive={false}
              className="!border !border-slate-200 dark:!border-slate-800 !bg-white dark:!bg-slate-900 !shadow-none"
            />
            {/* Interactive MiniMap as Global Navigator */}
            <MiniMap
              position="bottom-left"
              pannable
              zoomable
              nodeColor={miniMapNodeColor}
              maskColor={
                theme === 'dark'
                  ? 'rgba(15, 23, 42, 0.72)'
                  : 'rgba(241, 245, 249, 0.72)'
              }
              style={{
                width: 196,
                height: 132,
                border: theme === 'dark' ? '1px solid #1e293b' : '1px solid #cbd5e1',
                borderRadius: 6,
                backgroundColor: theme === 'dark' ? '#020617' : '#ffffff',
              }}
            />
          </ReactFlow>

          {/* Subtle Bottom-Right Direction Hint */}
          <div className="pointer-events-none absolute right-3 bottom-3 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {t('L0 元概念（底） → L4 前沿论文（顶） · 点击节点放大聚焦', 'L0 Primitives (Bottom) → L4 Frontier (Top) · Click node to focus')}
          </div>
        </div>

        {/* Right: Concept & Trace-Back Inspector Drawer */}
        <aside className="w-full lg:w-[390px] xl:w-[420px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-y-auto">
          {selectedNode ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {/* Header */}
              <div className="p-5 space-y-2.5">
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

              {/* Physical Intuition & Core Formula */}
              <div className="p-5 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {t('物理直觉与核心内容', 'Physical Intuition')}
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {lang === 'zh' ? selectedNode.summaryZh : selectedNode.summaryEn}
                </p>

                {selectedNode.formula && (
                  <div className="pt-1">
                    <FormulaBlock latex={selectedNode.formula} />
                  </div>
                )}
              </div>

              {/* Direct Prerequisites (Downward) & Direct Derivatives (Upward) */}
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                    <ArrowDown className="h-3.5 w-3.5" />
                    <span>
                      {t('直接前置概念（向下回溯）', 'Direct Prerequisites')} ({directParents.length})
                    </span>
                  </div>
                  {directParents.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {directParents.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => selectAndFocus(p.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-xs text-slate-700 dark:text-slate-200 transition text-left"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: LAYER_META[p.layer].accent }}
                          />
                          <span>{lang === 'zh' ? p.titleZh : p.titleEn}</span>
                        </button>
                      ))}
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
                      {t('直接支撑的前沿/衍生（向上延伸）', 'Direct Derivatives')} ({directChildren.length})
                    </span>
                  </div>
                  {directChildren.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {directChildren.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => selectAndFocus(c.id)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-xs text-slate-700 dark:text-slate-200 transition text-left"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: LAYER_META[c.layer].accent }}
                          />
                          <span>{lang === 'zh' ? c.titleZh : c.titleEn}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('当前为最顶层课题组前沿发表节点。', 'Top-layer ENPG frontier publication node.')}
                    </p>
                  )}
                </div>
              </div>

              {/* Full Trace-Back Learning Order (L0 -> Current) */}
              {tracePath.length > 0 && (
                <div className="p-5 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t(
                      `完整回溯知识链（从 L0 到当前，共 ${tracePath.length} 项前置）`,
                      `Full Trace-Back Chain (${tracePath.length} prerequisites)`
                    )}
                  </div>
                  <ol className="space-y-1.5">
                    {tracePath.map((node) => (
                      <li key={node.id}>
                        <button
                          onClick={() => selectAndFocus(node.id)}
                          className="w-full flex items-center justify-between gap-2 px-2 py-1 rounded hover:bg-slate-50 dark:hover:bg-slate-900 text-left transition"
                        >
                          <span className="text-xs text-slate-700 dark:text-slate-300 truncate">
                            {lang === 'zh' ? node.titleZh : node.titleEn}
                          </span>
                          <span
                            className="shrink-0 text-[10px] font-mono font-semibold"
                            style={{ color: LAYER_META[node.layer].accent }}
                          >
                            L{node.layer}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Verification References & Source Links */}
              <div className="p-5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{t('考证与引用来源', 'References & Sources')}</span>
                </div>
                <ul className="space-y-2">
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
            <div className="p-6 space-y-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {t('如何探索 ENPG 知识图谱', 'How to Navigate the Graph')}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {t(
                  '图谱按物理第一性原理自下而上构建：最底层（L0）为费米子、强相互作用、散射与电磁相互作用等元概念，向上逐层推演至核物质状态方程、关联函数与探测器原理，最终抵达最顶层（L4）课题组发表的前沿论文。',
                  'The graph builds bottom-up from first principles: L0 primitives (fermions, strong/EM interactions) evolve through nuclear EOS, femtoscopy, and detector physics up to L4 ENPG publications.'
                )}
              </p>
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <p>
                  {t(
                    '1. 点击画布中任意节点，视图将自动平滑放大至该节点及其关联关系。',
                    '1. Click any node to smoothly zoom in and inspect its connections.'
                  )}
                </p>
                <p>
                  {t(
                    '2. 切换「反向溯源 / 直接关联 / 正向推演」，快速定位前沿工作依赖哪些基础知识。',
                    '2. Switch between Trace Back, Direct Links, and Explore Forward.'
                  )}
                </p>
                <p>
                  {t(
                    '3. 使用左下角小地图拖拽或缩放，随时把握自己在全局知识网络中的位置。',
                    '3. Use the bottom-left MiniMap to pan and orient yourself globally.'
                  )}
                </p>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  {t('快速切入代表性前沿工作', 'Quick Entry to Frontier Works')}
                </div>
                <div className="flex flex-col gap-1.5">
                  {[
                    'paper-prl-2025-nn',
                    'paper-prc-2026-pipi',
                    'paper-prr-2025-src',
                    'paper-prl-2021-spirit',
                    'paper-epjc-2026-mwdc',
                  ].map((id) => {
                    const n = NODE_MAP.get(id);
                    if (!n) return null;
                    return (
                      <button
                        key={id}
                        onClick={() => selectAndFocus(id)}
                        className="w-full px-3 py-2 rounded border border-slate-200 dark:border-slate-800 hover:border-[#660874] dark:hover:border-purple-400 text-left text-xs font-medium text-slate-800 dark:text-slate-200 transition"
                      >
                        {lang === 'zh' ? n.titleZh : n.titleEn}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export const KnowledgeGraphView: React.FC = () => {
  return (
    <ReactFlowProvider>
      <KnowledgeGraphInner />
    </ReactFlowProvider>
  );
};
