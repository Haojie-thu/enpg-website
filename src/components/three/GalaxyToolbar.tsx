import React from 'react';
import { Maximize2, Orbit, Pause, Play, RotateCcw, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { researchDomainStars } from '../../data/members';
import { SelectionTarget } from './galaxyConfig';

interface GalaxyToolbarProps {
  activeTarget: SelectionTarget | null;
  selectedGalaxy: boolean;
  orbitPaused: boolean;
  showAlumni: boolean;
  onHover: (target: SelectionTarget | null) => void;
  onToggleLock: (target: SelectionTarget) => void;
  onToggleOrbitPaused: () => void;
  onToggleShowAlumni: () => void;
  onReset: () => void;
  onEnterFullscreen: () => void;
}

export const GalaxyToolbar: React.FC<GalaxyToolbarProps> = ({
  activeTarget,
  selectedGalaxy,
  orbitPaused,
  showAlumni,
  onHover,
  onToggleLock,
  onToggleOrbitPaused,
  onToggleShowAlumni,
  onReset,
  onEnterFullscreen,
}) => {
  const { lang, t } = useApp();

  return (
    <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
        <Orbit className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        <span>
          {t(
            '3D 科幻星系（拖拽旋转 · 滚轮缩放 · 悬停星体自动减速并点亮分工连线）',
            '3D Sci-Fi Galaxy (Drag to rotate · Scroll to zoom · Hover to highlight links)'
          )}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onMouseEnter={() => onHover({ type: 'galaxy' })}
          onMouseLeave={() => onHover(null)}
          onClick={() => onToggleLock({ type: 'galaxy' })}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors border ${
            selectedGalaxy
              ? 'bg-[#660874] text-white border-[#660874]'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-amber-300 shrink-0" />
          <span>{t('肖志刚教授', 'Prof. Zhigang Xiao')}</span>
        </button>

        {researchDomainStars.map((s) => {
          const isSelected = activeTarget?.type === 'star' && activeTarget.id === s.id;
          return (
            <button
              key={s.id}
              onMouseEnter={() => onHover({ type: 'star', id: s.id })}
              onMouseLeave={() => onHover(null)}
              onClick={() => onToggleLock({ type: 'star', id: s.id })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors border ${
                isSelected
                  ? 'bg-[#660874] text-white border-[#660874]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
              <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
            </button>
          );
        })}

        <button
          onClick={onToggleOrbitPaused}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
        >
          {orbitPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{orbitPaused ? t('继续公转', 'Resume') : t('暂停公转', 'Pause')}</span>
        </button>

        <button
          onClick={onToggleShowAlumni}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
            showAlumni
              ? 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              : 'border-slate-200 dark:border-slate-800 text-slate-400'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          <span>{t('校友', 'Alumni')}</span>
        </button>

        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{t('重置', 'Reset')}</span>
        </button>

        <button
          onClick={onEnterFullscreen}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
          title={t('全屏沉浸观星（配深空原声）', 'Immersive Fullscreen with Ambient Space Soundtrack')}
        >
          <Maximize2 className="h-3.5 w-3.5" />
          <span>{t('全屏', 'Fullscreen')}</span>
        </button>
      </div>
    </div>
  );
};
