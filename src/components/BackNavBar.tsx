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
    // If browser has history within this session, go back; otherwise go to logical parent
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate(parentPath);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl glass-panel px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-2.5 py-1 font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 hover:text-cyan-600 dark:hover:text-cyan-300 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('返回上一级', 'Back')}</span>
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-2.5 py-1 font-medium text-slate-700 dark:text-slate-200 hover:border-[#660874]/50 hover:text-[#660874] dark:hover:text-cyan-300 transition"
          >
            <Home className="h-3.5 w-3.5" />
            <span>{t('回到首页', 'Home')}</span>
          </Link>
        </div>

        {/* Breadcrumb */}
        <nav className="hidden sm:flex items-center gap-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-cyan-500 transition">
            {t('首页', 'Home')}
          </Link>
          {parentMeta && (
            <>
              <ChevronRight className="h-3 w-3 opacity-60" />
              <Link to={parentPath} className="hover:text-cyan-500 transition">
                {lang === 'zh' ? parentMeta.zh : parentMeta.en}
              </Link>
            </>
          )}
          {meta && (
            <>
              <ChevronRight className="h-3 w-3 opacity-60" />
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
