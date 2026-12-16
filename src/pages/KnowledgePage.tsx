import React from 'react';
import { useApp } from '../context/AppContext';
import { KnowledgeGraphView } from '../components/KnowledgeGraphView';
import { knowledgeEdges, knowledgeNodes } from '../data/knowledgeGraph';

export const KnowledgePage: React.FC = () => {
  const { t } = useApp();

  const paperCount = knowledgeNodes.filter((n) => n.layer === 4).length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-2 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t('核物理第一性原理知识图谱', 'First-Principles Nuclear Physics Knowledge Graph')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {t(
              '借鉴大模型底层注意力网络与激活传播机制，将核物理知识组织为自下而上（L0 元概念 → L4 前沿论文）的动态神经语义网络。点击节点可触发多跳脉冲回溯与「播放推理流」，或直接在顶部输入物理问题触发注意力热力检索。',
              'Inspired by LLM attention and spreading activation, this network organizes nuclear physics bottom-up from L0 primitives to L4 ENPG papers. Click any node to trace weighted pulses, play step-by-step reasoning, or probe the graph with a physics question.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
          <div>
            <span className="text-base font-bold text-slate-900 dark:text-white mr-1">
              {knowledgeNodes.length}
            </span>
            {t('知识节点', 'Nodes')}
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <span className="text-base font-bold text-slate-900 dark:text-white mr-1">
              {knowledgeEdges.length}
            </span>
            {t('推演连线', 'Edges')}
          </div>
          <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
          <div>
            <span className="text-base font-bold text-[#660874] dark:text-purple-300 mr-1">
              {paperCount}
            </span>
            {t('前沿论文', 'Papers')}
          </div>
        </div>
      </div>

      <KnowledgeGraphView />
    </div>
  );
};
