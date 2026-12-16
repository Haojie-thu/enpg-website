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
            {t('核物理第一性原理 3D 知识森林', '3D First-Principles Nuclear Physics Forest')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {t(
              '以 3D 森林形态从量子力学与基本相互作用根基自下而上自然生长，树冠顶端以菱晶星标重点高亮 ENPG 课题组发表成果。点击任意知识点，系统自动将其与母知识点关联并绘制 3D 半透明领域包络面，清晰呈现该领域的完整知识脉络与 DOI 考证来源。',
              'A 3D knowledge forest growing bottom-up from textbook quantum foundations to highlighted ENPG crown publications. Click any concept to connect it with its mother concepts inside a live 3D translucent domain envelope with KaTeX formulas and verified DOIs.'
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
