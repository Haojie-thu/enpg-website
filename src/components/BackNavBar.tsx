import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ROUTE_LABELS: Record<string, { zh: string; en: string; parent?: string }> = {
  '/cshine': { zh: 'CSHINE / CSHINE+', en: 'CSHINE / CSHINE+' },
  '/cshine/cshineroot': { zh: 'CSHINEROOT 软件教程', en: 'CSHINEROOT Tutorial', parent: '/cshine' },
  '/cee': { zh: 'CEE & MWDC', en: 'CEE & MWDC' },
  '/neutrino': { zh: '大气与海洋中微子', en: 'Atmospheric & Deep-Sea Neutrino' },
  '/collaborations': { zh: '国际合作（SAMURAI & STAR）', en: 'SAMURAI & STAR' },
  '/people': { zh: '团队成员与招聘', en: 'People & Openings' },
  '/publications': { zh: '发表论文', en: 'Publications' },
  '/gallery': { zh: '照片墙', en: 'Gallery' },
  '/knowledge': { zh: '核物理知识库', en: 'Knowledge Base' },
};

export const BackNavBar: React.FC = () => {
  const { lang, t } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  if (location.pathname === '/') return null;

  const meta = ROUTE_LABELS[location.pathname];
  const parentPath = meta?.parent || '/';
  const parentMeta = parentPath !== '/' ? ROUTE_LABELS[parentPath] : null;

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate(parentPath);
    }
  };

  return (
    <div className="sticky top-[62px] z-40 pointer-events-none mx-auto max-w-7xl px-4 pt-3 sm:px-6 lg:px-8">
      <div className="inline-flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] px-3 py-2 shadow-sm pointer-events-auto">
        <div className="flex items-center gap-2">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('返回上一级', 'Back')}</span>
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg bg-[#660874] hover:bg-[#52065d] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white px-3.5 py-1.5 text-sm font-medium text-white transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>{t('回到首页', 'Home')}</span>
          </Link>
        </div>

        {/* Breadcrumb */}
        <nav className="hidden md:flex items-center gap-1.5 pl-2 border-l border-slate-200 dark:border-slate-700/80 font-mono text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-cyan-500 transition">
            {t('首页', 'Home')}
          </Link>
          {parentMeta && (
            <>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <Link to={parentPath} className="hover:text-cyan-500 transition">
                {lang === 'zh' ? parentMeta.zh : parentMeta.en}
              </Link>
            </>
          )}
          {meta && (
            <>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {lang === 'zh' ? meta.zh : meta.en}
              </span>
            </>
          )}
        </nav>
      </div>
    </div>
  );
};
