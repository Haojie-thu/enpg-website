import React, { useState } from 'react';
import {
  Activity,
  Camera,
  Compass,
  ExternalLink,
  FileText,
  GitBranch,
  Layers,
  Sliders,
  ZoomIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { galleryData } from '../data/gallery';
import { publicationsData } from '../data/publications';
import { CeePhaseDiagram } from '../components/CeePhaseDiagram';
import { MwdcDriftDemo } from '../components/MwdcDriftDemo';
import { CeeSpectrometerScene } from '../components/three/CeeSpectrometerScene';
import { Mwdc3DModel } from '../components/three/Mwdc3DModel';
import { LazyMount } from '../components/LazyMount';
import { ImageZoomModal, ZoomableImageItem } from '../components/ImageZoomModal';

export const CeePage: React.FC = () => {
  const { lang, t } = useApp();
  const [zoomIdx, setZoomIdx] = useState<number | null>(null);

  const ceeGallery = galleryData.filter((g) => g.category === 'CEE');
  const zoomItems: ZoomableImageItem[] = ceeGallery.map((g) => ({
    id: g.id,
    src: g.src,
    titleZh: g.titleZh,
    titleEn: g.titleEn,
    captionZh: g.captionZh,
    captionEn: g.captionEn,
    meta: g.date ? `CEE · ${g.date}` : 'CEE',
  }));

  const ceePubs = publicationsData
    .filter((p) => p.category === 'CEE')
    .sort((a, b) => b.year - a.year);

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
              'CEE 是建于兰州重离子研究装置冷却储存环（HIRFL-CSR）的大型外靶谱仪，旨在探索高重子密度区核物质相结构与状态方程（EOS）。清华大学 ENPG 课题组承担前向多丝漂移室（MWDC）研制、全尺寸样机束流测试（EPJC 2026 / NST 2025）、266 nm 激光 R-T 标定与径迹准直工作。',
              'CEE at HIRFL-CSR is an external-target spectrometer probing high-baryon-density nuclear matter and EOS. ENPG contributes to forward Multi-Wire Drift Chamber (MWDC) R&D, full-size prototype beam tests (EPJC 2026), UV laser R-T calibration, and track-based alignment.'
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

      {/* 1. QCD Phase Diagram & Global Facility Positioning */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CEE 在核物质相图中的物理定位', 'CEE Positioning on the Nuclear Matter Phase Diagram')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {t(
            '对比全球主要重离子实验装置覆盖的温度与重子密度区段：CEE 衔接费米能区（CSHINE）与相对论高能区（RHIC-STAR / CBM），专注 1–2.5 倍饱和密度的低温高密核物质研究。',
            'Comparing temperature and baryon-density coverage across major heavy-ion facilities: CEE bridges the Fermi-energy regime (CSHINE) and high-energy facilities (RHIC-STAR / CBM), targeting 1–2.5 ρ₀.'
          )}
        </p>
        <CeePhaseDiagram />
      </section>

      {/* 2. CEE Full Spectrometer 3D Animation */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CEE 全谱仪 3D 几何与磁场偏转径迹模拟', 'CEE Full Spectrometer 3D & Lorentz-Bending Simulation')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '依据 CEESM/CeeRoot 几何坐标构建：T0 起始时间探测器、0.5 T 超导二极磁铁（内置双箱 TPC 与 iTOF）、逐级张开的前向 MWDC1–3（z = 80 / 115 / 195 cm）、eTOF MRPC 墙及偏转零度量能器 ZDC。',
            'Built from CEESM/CeeRoot geometry coordinates: T0, 0.5 T superconducting dipole magnet with dual-box TPC & iTOF, expanding forward MWDC1–3, eTOF MRPC wall, and deflected ZDC.'
          )}
        </p>
        <LazyMount minHeight="560px">
          <CeeSpectrometerScene />
        </LazyMount>
      </section>

      {/* 3. MWDC 3D Interactive Schematic */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CEE-MWDC 多丝漂移室 3D 分层示意图', 'CEE-MWDC 3D Layered Schematic')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '展示单台 MWDC 探测器的内部构造：Mylar 气密窗、X(0°)/U(+30°)/V(-30°) 三组立体阳极丝面、中央避束死区通道以及周边前端读出电子学（FEE）。可自由旋转、合拢或爆炸展开查看各层细节。',
            'Interactive 3D breakdown of a CEE-MWDC station: Mylar gas window, X(0°)/U(+30°)/V(-30°) stereo sense-wire planes, central beam-avoidance zone, and perimeter FEE readout boards.'
          )}
        </p>
        <LazyMount minHeight="540px">
          <Mwdc3DModel />
        </LazyMount>
      </section>

      {/* 4. Interactive MWDC Drift x-t Relation & Track Fitting Demo */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('MWDC 单丝漂移 x-t 关系与径迹重建原理演示', 'MWDC Drift x-t Relation & Track Reconstruction Demo')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
          {t(
            '拖动入射角与截距，直观观察带电粒子穿过 6 层半单元交错阳极丝面时形成的漂移等时圆（Isochrone Circles）与直线径迹拟合过程，理解 MWDC 消除左右歧义与实现亚毫米空间分辨的原理。',
            'Adjust incidence angle and offset to observe drift isochrone circles across 6 half-cell staggered anode layers and linear track fitting for sub-mm spatial resolution.'
          )}
        </p>
        <MwdcDriftDemo />
      </section>

      {/* 5. CEE-MWDC Calibration & Alignment Figures (Zoomable) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('CEE-MWDC 激光测试与径迹准直图集', 'CEE-MWDC Laser Calibration & Alignment Gallery')}
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">
            {t('点击图片可滚轮缩放与拖拽查看细节', 'Click any image to zoom & pan')}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {ceeGallery.map((g, idx) => (
            <figure
              key={g.id}
              onClick={() => setZoomIdx(idx)}
              className="group cursor-pointer rounded-2xl glass-panel overflow-hidden hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <img
                  src={g.src}
                  alt={g.titleEn}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <div className="absolute right-2.5 bottom-2.5 p-1.5 rounded-md bg-slate-950/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="h-4 w-4" />
                </div>
              </div>
              <figcaption className="p-4 space-y-1">
                <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-[#660874] dark:group-hover:text-purple-300 transition-colors">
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

      {/* 6. CEE Publications */}
      {ceePubs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <span>{t('CEE 与 MWDC 相关论文', 'CEE & MWDC Publications')}</span>
          </h2>
          <div className="rounded-2xl glass-panel divide-y divide-slate-200 dark:divide-slate-800">
            {ceePubs.map((pub) => (
              <div key={pub.id} className="p-4 sm:p-5">
                <div className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">
                  {pub.title}
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pub.authors}</div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                  <span>{pub.journal}</span>
                  {pub.doi && (
                    <a
                      href={`https://doi.org/${pub.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#660874] dark:text-purple-300 hover:underline"
                    >
                      <span>DOI: {pub.doi}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ImageZoomModal
        items={zoomItems}
        index={zoomIdx}
        onClose={() => setZoomIdx(null)}
        onChangeIndex={setZoomIdx}
      />
    </div>
  );
};
