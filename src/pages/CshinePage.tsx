import React from 'react';
import { Link } from 'react-router-dom';
import { Atom, CalendarClock, CheckCircle2, Clock, Sparkles, Layers, Camera, Terminal, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cshineTimeline } from '../data/timeline';
import { galleryData } from '../data/gallery';
import { CshineDynamicScene } from '../components/three/CshineDynamicScene';
import { CshineExplodedView } from '../components/three/CshineExplodedView';

export const CshinePage: React.FC = () => {
  const { lang, t } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono text-cyan-700 dark:text-cyan-300">
          <Atom className="h-3.5 w-3.5" />
          <span>HIRFL-RIBLL1 · Compact Spectrometer for Heavy Ion Experiments</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t('CSHINE / CSHINE+ 重离子核反应谱仪', 'CSHINE / CSHINE+ Heavy-Ion Spectrometer')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {t(
            'CSHINE（Compact Spectrometer for Heavy Ion Experiments）是清华大学实验核物理课题组自主研制的费米能区多探测器谱仪，致力于通过轻粒子关联函数、快中子阵列与高能韧致辐射 γ 射线探测核物质同位旋对称能与核子短程关联（SRC）。',
            'CSHINE is a home-built Fermi-energy multi-detector spectrometer developed by ENPG at Tsinghua University, probing nuclear symmetry energy, femtoscopy, and short-range correlations (SRC) via neutrons, light charged particles, and bremsstrahlung gamma-rays.'
          )}
        </p>
      </div>

      {/* 0. CSHINEROOT SOFTWARE & INSTALLATION SUB-MODULE */}
      <section>
        <Link
          to="/cshine/cshineroot"
          className="group block rounded-2xl glass-panel p-6 border border-cyan-500/30 hover:border-cyan-400/70 transition-all shadow-lg shadow-cyan-500/5 hover:shadow-cyan-500/15"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                <Terminal className="h-3.5 w-3.5" />
                <span>CSHINEROOT · FairRoot + Geant4 + VME Unpacker</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                {t('CSHINEROOT 软件框架与安装测试教程', 'CSHINEROOT Framework: Installation & Quickstart Guide')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                {t(
                  '基于 FairRoot 构建的 CSHINE/CSHINE+ 统一模拟与解包框架：集成 CSHINE+ 全阵列 Geant4 模拟、参数化数字化、ImQMD+GEMINI 发生器、2024 VME 二进制解包及 VSCode 可视化测试接口。',
                  'Unified FairRoot-based simulation & unpacking framework for CSHINE/CSHINE+: full Geant4 detector modeling, parameterized digitization, ImQMD+GEMINI generator, 2024 VME binary unpacker, and VSCode visualization tools.'
                )}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start md:self-center shrink-0 rounded-xl bg-cyan-600 hover:bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors">
              <span>{t('进入安装教程', 'Open Tutorial')}</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </Link>
      </section>

      {/* 1. DETECTOR TIMELINE */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-cyan-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CSHINE 探测器发展与升级时间规划', 'CSHINE Development & Upgrade Timeline')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {cshineTimeline.map((item) => (
            <div
              key={item.phase}
              className={`rounded-2xl glass-panel p-5 flex flex-col justify-between border-t-4 ${
                item.status === 'active'
                  ? 'border-t-cyan-500 shadow-lg shadow-cyan-500/10'
                  : item.status === 'completed'
                  ? 'border-t-emerald-500'
                  : 'border-t-indigo-500'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                    {item.phase}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300">
                    {item.status === 'completed' && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                    {item.status === 'active' && <Sparkles className="h-3 w-3 text-cyan-500 animate-pulse" />}
                    {item.status === 'upcoming' && <Clock className="h-3 w-3 text-indigo-400" />}
                    {item.date}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {lang === 'zh' ? item.titleZh : item.titleEn}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lang === 'zh' ? item.descZh : item.descEn}
                </p>
              </div>

              <ul className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5">
                {(lang === 'zh' ? item.milestonesZh : item.milestonesEn).map((ms) => (
                  <li key={ms} className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 shrink-0" />
                    <span>{ms}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 2. DYNAMIC 3D PARTICLE COLLISION SIMULATION */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-cyan-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CSHINE+ 动态粒子打靶 3D 模拟', 'CSHINE+ Dynamic 3D Heavy-Ion Collision Simulation')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '实时模拟重离子束流轰击靶核后，快中子、轻带电粒子、前角碎片与高能韧致辐射 γ 光子飞向各子探测器并触发响应的动态演化过程（支持鼠标拖拽旋转与滚轮缩放）。',
            'Interactive real-time simulation of heavy-ion collisions with flying neutrons, light charged particles, forward fragments, and bremsstrahlung gamma-rays triggering each CSHINE+ subsystem.'
          )}
        </p>
        <CshineDynamicScene />
      </section>

      {/* 3. STATIC 3D EXPLODED VIEW INSPECTOR */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-indigo-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CSHINE+ 子探测器 3D 爆炸分解视图', 'CSHINE+ Interactive 3D Exploded-View Inspector')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '将鼠标移动至下方 3D 模型上即可平滑展开爆炸分解视图，悬停或点击各个子探测器，右侧浮窗将实时展示其基本信息、探测功能与物理目标。',
            'Move your mouse over the 3D spectrometer below to smoothly trigger an exploded view. Hover or click any subsystem to inspect its specs, detection principle, and physics goals.'
          )}
        </p>
        <CshineExplodedView />
      </section>

      {/* 4. CSHINE FIELD & SUBSYSTEM GALLERY */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-cyan-500" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CSHINE 实验现场与升级子系统图集', 'CSHINE Experimental & Subsystem Gallery')}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {galleryData
            .filter((g) => g.category === 'CSHINE')
            .map((g) => (
              <figure key={g.id} className="rounded-2xl glass-panel overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  <img src={g.src} alt={g.titleEn} className="h-full w-full object-cover" />
                </div>
                <figcaption className="p-4 space-y-1">
                  <div className="font-bold text-sm text-slate-900 dark:text-white">
                    {lang === 'zh' ? g.titleZh : g.titleEn}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'zh' ? g.captionZh : g.captionEn}
                  </p>
                </figcaption>
              </figure>
            ))}
        </div>
      </section>
    </div>
  );
};
