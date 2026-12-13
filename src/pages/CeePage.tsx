import React from 'react';
import { ExternalLink, Layers, Activity, GitBranch, Camera } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { galleryData } from '../data/gallery';
import { CeeSpectrometerScene } from '../components/three/CeeSpectrometerScene';
import { Mwdc3DModel } from '../components/three/Mwdc3DModel';
import { LazyMount } from '../components/LazyMount';

export const CeePage: React.FC = () => {
  const { lang, t } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {t('CEE 低温高密核物质外靶实验 & MWDC', 'CEE Spectrometer & Multi-Wire Drift Chamber')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            {t(
              'CEE 是建于兰州重离子研究装置冷却储存环（HIRFL-CSR）的大型外靶谱仪，旨在探索高重子密度区核物质相结构与状态方程（EOS）。清华大学 ENPG 课题组核心承担前向多丝漂移室（MWDC）研制、全尺寸样机束流测试（EPJC 2026 / NST 2025）、266 nm 激光 R-T 标定与径迹准直工作。',
              'CEE at HIRFL-CSR is a flagship spectrometer probing high-baryon-density nuclear matter and EOS. ENPG leads forward Multi-Wire Drift Chamber (MWDC) R&D, full-size prototype beam tests (EPJC 2026), UV laser R-T calibration, and track-based alignment.'
            )}
          </p>
        </div>

        <a
          href="https://gitee.com/CEESM/CeeRoot"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-mono font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition self-start lg:self-auto shrink-0"
        >
          <GitBranch className="h-4 w-4" />
          <span>Gitee: CEESM / CeeRoot</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* 1. CEE Full Spectrometer 3D Animation */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CEE 全谱仪 3D 几何与磁场偏转径迹模拟', 'CEE Full Spectrometer 3D & Lorentz-Bending Simulation')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '依据 CEESM/CeeRoot 官方几何坐标构建：T0 起始时间探测器、0.5 T 超导二极磁铁（内置双箱 TPC 与 iTOF）、逐级张开的前向 MWDC1–3（z = 80 / 115 / 195 cm）、eTOF MRPC 墙及偏转零度量能器 ZDC。',
            'Built directly from CEESM/CeeRoot geometry coordinates: T0, 0.5 T superconducting dipole magnet with dual-box TPC & iTOF, expanding forward MWDC1–3, eTOF MRPC wall, and deflected ZDC.'
          )}
        </p>
        <LazyMount minHeight="560px">
          <CeeSpectrometerScene />
        </LazyMount>
      </section>

      {/* 2. MWDC 3D Interactive Schematic */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CEE-MWDC 多丝漂移室 3D 分层示意图', 'CEE-MWDC 3D Layered Schematic')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '展示单台 MWDC 探测器的核心内部构造：Mylar 气密窗、X(0°)/U(+30°)/V(-30°) 三组立体阳极丝面、中央避束死区通道以及周边前端读出电子学（FEE）。可自由旋转、合拢或爆炸展开查看各层细节。',
            'Interactive 3D breakdown of a CEE-MWDC station: Mylar gas window, X(0°)/U(+30°)/V(-30°) stereo sense-wire planes, signature central beam-avoidance zone, and perimeter FEE readout boards.'
          )}
        </p>
        <LazyMount minHeight="540px">
          <Mwdc3DModel />
        </LazyMount>
      </section>

      {/* 3. CEE-MWDC Calibration & Alignment Figures */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CEE-MWDC 激光测试与径迹准直图集', 'CEE-MWDC Laser Calibration & Alignment Gallery')}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {galleryData
            .filter((g) => g.category === 'CEE')
            .map((g) => (
              <figure key={g.id} className="rounded-2xl glass-panel overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden">
                  <img src={g.src} alt={g.titleEn} loading="lazy" decoding="async" className="h-full w-full object-cover" />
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
