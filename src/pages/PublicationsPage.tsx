import React, { useMemo, useState } from 'react';
import { ExternalLink, FileText, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { publicationsData, PubCategory } from '../data/publications';
import { advisorData } from '../data/advisor';

export const PublicationsPage: React.FC = () => {
  const { t } = useApp();
  const [category, setCategory] = useState<'ALL' | PubCategory>('ALL');
  const [query, setQuery] = useState('');

  const categories: ('ALL' | PubCategory)[] = [
    'ALL',
    'CSHINE',
    'CEE',
    'Neutrino',
    'SAMURAI',
    'STAR',
    'Theory',
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publicationsData.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        p.journal.toLowerCase().includes(q) ||
        String(p.year).includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
            ENPG · PUBLICATIONS
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            {t('课题组代表性发表论文', 'Selected Publications')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            {t(
              '同步自肖志刚教授清华大学主页（最新更新至 2026 年），覆盖 PRL、PRC、PLB、PRR、EPJC、NIMA 与 NST 等核心期刊。',
              'Synchronized from Prof. Zhigang Xiao’s Tsinghua faculty page (updated through 2026), spanning PRL, PRC, PLB, PRR, EPJC, NIMA & NST.'
            )}
          </p>
        </div>

        <a
          href={advisorData.thuPageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-xs font-mono font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition self-start md:self-auto"
        >
          <span>{t('查看完整 79+ 篇目录', 'Full 79+ List on Tsinghua')}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-2xl glass-panel p-4 flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-lg px-3 py-1.5 text-xs font-mono font-medium transition ${
                category === c
                  ? 'bg-cyan-600 text-white shadow'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {c === 'ALL' ? t('全部', 'All') : c}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('搜索标题、作者、期刊或年份...', 'Search title, author, journal...')}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 pl-9 pr-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:border-cyan-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Publication List */}
      <div className="space-y-3.5">
        {filtered.map((pub) => (
          <article
            key={pub.id}
            className="rounded-2xl glass-panel p-5 hover:border-cyan-500/40 transition"
          >
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-xs text-slate-400">#{pub.id}</span>
              <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-500/20">
                {pub.category}
              </span>
              {pub.badge && (
                <span className="inline-flex items-center gap-1 rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                  {pub.highlight && <Sparkles className="h-3 w-3" />}
                  {pub.badge}
                </span>
              )}
              <span className="ml-auto font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                {pub.year}
              </span>
            </div>

            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {pub.title}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {pub.authors}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-cyan-700 dark:text-cyan-400">
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span>{pub.journal}</span>
              </div>
              {pub.doi && (
                <a
                  href={`https://doi.org/${pub.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
                >
                  <span>DOI: {pub.doi}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-2xl glass-panel p-12 text-center text-slate-500">
            {t('未找到匹配的论文条目', 'No matching publications found.')}
          </div>
        )}
      </div>
    </div>
  );
};
