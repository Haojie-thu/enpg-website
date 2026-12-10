import React, { useState } from 'react';
import { BookMarked, BookOpen, Code2, ExternalLink, Presentation, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { knowledgeData, ResourceType } from '../data/knowledge';

export const KnowledgePage: React.FC = () => {
  const { lang, t } = useApp();
  const [filter, setFilter] = useState<'all' | ResourceType>('all');
  const [search, setSearch] = useState('');

  const typeMeta: Record<ResourceType, { zh: string; en: string; icon: React.ElementType; color: string }> = {
    textbook: { zh: '经典教材', en: 'Textbooks', icon: BookOpen, color: 'text-cyan-500' },
    lecture: { zh: '导师课件', en: 'Lectures', icon: BookMarked, color: 'text-purple-500' },
    seminar: { zh: '组会与报告', en: 'Seminars & Reports', icon: Presentation, color: 'text-emerald-500' },
    software: { zh: '模拟与分析工具', en: 'Software & Frameworks', icon: Code2, color: 'text-amber-500' },
  };

  const items = knowledgeData.filter((item) => {
    if (filter !== 'all' && item.type !== filter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.titleZh.toLowerCase().includes(q) ||
      item.titleEn.toLowerCase().includes(q) ||
      item.descZh.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.tags.some((tg) => tg.toLowerCase().includes(q))
    );
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-purple-600 dark:text-purple-400">
          ENPG · KNOWLEDGE BASE
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t('核物理知识库与学习资源', 'Nuclear Physics Knowledge Base')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
          {t(
            '面向组内新生与核物理爱好者，整理经典核物理与辐射探测教材、肖志刚教授课程讲义、组会技术报告及常用模拟软件框架（CeeRoot / Geant4 / UrQMD / ImQMD）。',
            'Curated for incoming students and researchers: classic nuclear physics & detector textbooks, Prof. Xiao’s lecture slides, group seminar reports, and simulation frameworks.'
          )}
        </p>
      </div>

      {/* Category & Search */}
      <div className="rounded-2xl glass-panel p-4 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              filter === 'all'
                ? 'bg-purple-600 text-white shadow'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t('全部资源', 'All Resources')}
          </button>
          {(Object.keys(typeMeta) as ResourceType[]).map((k) => {
            const Icon = typeMeta[k].icon;
            return (
              <button
                key={k}
                onClick={() => setFilter(k)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  filter === k
                    ? 'bg-purple-600 text-white shadow'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{lang === 'zh' ? typeMeta[k].zh : typeMeta[k].en}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('检索教材、课件、标签...', 'Search resources...')}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 pl-9 pr-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:border-purple-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((item) => {
          const meta = typeMeta[item.type];
          const Icon = meta.icon;
          return (
            <div
              key={item.id}
              className="rounded-2xl glass-panel p-6 hover:border-purple-500/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${meta.color}`}>
                    <Icon className="h-4 w-4" />
                    <span>{lang === 'zh' ? meta.zh : meta.en}</span>
                  </span>
                  {item.year && (
                    <span className="text-xs font-mono text-slate-400">{item.year}</span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {lang === 'zh' ? item.titleZh : item.titleEn}
                </h3>
                <div className="mt-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                  {item.author}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {lang === 'zh' ? item.descZh : item.descEn}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map((tg) => (
                    <span
                      key={tg}
                      className="rounded bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-mono text-slate-600 dark:text-slate-300"
                    >
                      {tg}
                    </span>
                  ))}
                </div>
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-cyan-600 dark:text-cyan-400 hover:underline shrink-0"
                  >
                    <span>{t('访问链接', 'Open')}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
