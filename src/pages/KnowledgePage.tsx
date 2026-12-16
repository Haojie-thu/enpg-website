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
              '摒弃线性教材罗列，从费米子、强相互作用与散射理论等元概念自下而上逐层推演，直抵课题组对称能、关联函数、短程关联与探测器前沿论文。点击任意节点即可放大聚焦，反向溯源至最底层物理公理，每个节点均附带考证文献与 DOI 来源。',
              'Built bottom-up from first principles (fermions, strong interaction, scattering theory) up to ENPG frontier publications on symmetry energy, femtoscopy, SRC, and detector physics. Click any node to zoom in, trace prerequisites back to L0 primitives, and verify via primary DOIs and citations.'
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
