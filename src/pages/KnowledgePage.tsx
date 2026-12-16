import React from 'react';
import { useApp } from '../context/AppContext';
import { KnowledgeGraphView } from '../components/KnowledgeGraphView';
import { knowledgeEdges, knowledgeNodes } from '../data/knowledgeGraph';

export const KnowledgePage: React.FC = () => {
  const { t } = useApp();

  const paperCount = knowledgeNodes.filter((n) => n.category === 'paper').length;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-2 max-w-3xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t('核物理第一性原理知识树', 'First-Principles Nuclear Physics Knowledge Tree')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {t(
              '借鉴大模型语义关联与注意力权重机制，从波函数、薛定谔方程、散射理论与原子核结构等教材根基自下而上自然生长，直抵课题组对称能、关联函数、短程关联与探测器前沿论文。点击节点平滑放大聚焦，每个节点均附带核心方程与文献考证来源。',
              'Inspired by LLM semantic attention, this knowledge tree grows bottom-up from textbook quantum mechanics, scattering, and nuclear structure up to ENPG frontier publications. Click any node to focus, trace prerequisites, and verify via primary citations and DOIs.'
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
            {t('推演枝干', 'Edges')}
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
