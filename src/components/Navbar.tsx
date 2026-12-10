import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, Languages, Atom } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EnpgLogo } from './EnpgLogo';

export const Navbar: React.FC = () => {
  const { lang, toggleLang, theme, toggleTheme, t } = useApp();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const navItems = [
    { path: '/', zh: '首页', en: 'Home' },
    { path: '/cshine', zh: 'CSHINE', en: 'CSHINE' },
    { path: '/cee', zh: 'CEE', en: 'CEE' },
    { path: '/neutrino', zh: '海洋中微子', en: 'Neutrino' },
    { path: '/collaborations', zh: '国际合作', en: 'SAMURAI & STAR' },
    { path: '/people', zh: '团队成员', en: 'People' },
    { path: '/publications', zh: '发表论文', en: 'Publications' },
    { path: '/gallery', zh: '照片墙', en: 'Gallery' },
    { path: '/knowledge', zh: '知识库', en: 'Knowledge' },
  ];

  const isActive = (p: string) =>
    p === '/' ? location.pathname === '/' : location.pathname.startsWith(p);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 dark:border-cyan-500/15 bg-white/80 dark:bg-[#050a14]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
          <EnpgLogo className="h-9 w-auto group-hover:scale-105" />
          <div className="hidden sm:block leading-tight">
            <div className="text-sm font-bold tracking-wide text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>ENPG</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#660874]/10 dark:bg-cyan-500/10 text-[#660874] dark:text-cyan-300 border border-[#660874]/25 dark:border-cyan-500/20">
                THU-PHY
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('清华大学实验核物理课题组', 'Experimental Nuclear Physics Group')}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                isActive(item.path)
                  ? 'bg-[#660874]/10 dark:bg-cyan-500/12 text-[#660874] dark:text-cyan-300 border border-[#660874]/25 dark:border-cyan-500/25 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-[#660874] dark:hover:text-white hover:bg-purple-50/70 dark:hover:bg-slate-800/60'
              }`}
            >
              {lang === 'zh' ? item.zh : item.en}
            </Link>
          ))}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleLang}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 text-xs font-mono font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition"
            title={t('切换语言', 'Switch Language')}
          >
            <Languages className="h-3.5 w-3.5 text-cyan-500" />
            <span>{lang === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 p-2 text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition"
            title={t('切换浅色/深色主题', 'Toggle Light/Dark Theme')}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <button
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {open && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#050a14]/95 px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                isActive(item.path)
                  ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Atom className="h-4 w-4 opacity-60" />
              {lang === 'zh' ? item.zh : item.en}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
};
