import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Clock, Camera, Terminal, ArrowRight, Activity, Layers, ZoomIn, FileText, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cshineTimeline } from '../data/timeline';
import { galleryData } from '../data/gallery';
import { publicationsData } from '../data/publications';
import { CshineInteractiveScene } from '../components/three/CshineInteractiveScene';
import { Ssd3DModel } from '../components/three/Ssd3DModel';
import { LazyMount } from '../components/LazyMount';
import { ImageZoomModal, ZoomableImageItem } from '../components/ImageZoomModal';

export const CshinePage: React.FC = () => {
  const { lang, t } = useApp();
  const [zoomIdx, setZoomIdx] = useState<number | null>(null);

  const cshineGallery = galleryData.filter((g) => g.category === 'CSHINE');
  const cshinePubs = publicationsData
    .filter((p) => p.category === 'CSHINE')
    .sort((a, b) => b.year - a.year);
  const zoomItems: ZoomableImageItem[] = cshineGallery.map((g) => ({
    id: g.id,
    src: g.src,
    titleZh: g.titleZh,
    titleEn: g.titleEn,
    captionZh: g.captionZh,
    captionEn: g.captionEn,
    meta: g.date ? `CSHINE · ${g.date}` : 'CSHINE',
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('CSHINE / CSHINE+ 重离子核反应谱仪', 'CSHINE / CSHINE+ Heavy-Ion Spectrometer')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {t(
            'CSHINE（Compact Spectrometer for Heavy Ion Experiments）是清华大学实验核物理课题组自主研制的费米能区多探测器谱仪，依托 HIRFL-RIBLL1 装置，致力于通过轻粒子关联函数、快中子阵列与高能韧致辐射 γ 射线探测核物质同位旋对称能与核子短程关联（SRC）。',
            'CSHINE is a home-built Fermi-energy multi-detector spectrometer developed by ENPG at Tsinghua University for HIRFL-RIBLL1, probing nuclear symmetry energy, femtoscopy, and short-range correlations (SRC) via neutrons, light charged particles, and bremsstrahlung gamma-rays.'
          )}
        </p>
      </div>

      {/* 0. CSHINEROOT SOFTWARE & INSTALLATION SUB-MODULE */}
      <section>
        <Link
          to="/cshine/cshineroot"
          className="group block rounded-2xl glass-panel p-6 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <Terminal className="h-3.5 w-3.5" />
                <span>CSHINEROOT · FairRoot + Geant4 + VME Unpacker</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-[#660874] dark:group-hover:text-purple-300 transition-colors">
                {t('CSHINEROOT 软件框架与安装测试教程', 'CSHINEROOT Framework: Installation & Quickstart Guide')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
                {t(
                  '基于 FairRoot 构建的 CSHINE/CSHINE+ 统一模拟与解包框架：集成 CSHINE+ 全阵列 Geant4 模拟、参数化数字化、ImQMD+GEMINI 发生器、2024 VME 二进制解包及 VSCode 可视化测试接口。',
                  'Unified FairRoot-based simulation & unpacking framework for CSHINE/CSHINE+: full Geant4 detector modeling, parameterized digitization, ImQMD+GEMINI generator, 2024 VME binary unpacker, and VSCode visualization tools.'
                )}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start md:self-center shrink-0 rounded-xl bg-[#660874] hover:bg-[#52065e] px-4 py-2.5 text-sm font-semibold text-white transition-colors">
              <span>{t('查看安装教程', 'Open Tutorial')}</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </div>
        </Link>
      </section>

      {/* 1. DETECTOR TIMELINE */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CSHINE 探测器发展与升级时间规划', 'CSHINE Development & Upgrade Timeline')}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {cshineTimeline.map((item) => (
            <div
              key={item.phase}
              className="rounded-2xl glass-panel p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                  <span className="font-mono text-xs font-semibold text-[#660874] dark:text-purple-300">
                    {item.phase}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {item.status === 'completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {item.status === 'active' && <Activity className="h-3.5 w-3.5 text-[#660874] dark:text-purple-300" />}
                    {item.status === 'upcoming' && <Clock className="h-3.5 w-3.5" />}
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

              <ul className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                {(lang === 'zh' ? item.milestonesZh : item.milestonesEn).map((ms) => (
                  <li key={ms} className="text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                    <span>{ms}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* 2. UNIFIED 3D INTERACTIVE SPECTROMETER (COLLISION SIM + EXPLODED INSPECTOR) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('CSHINE+ 交互式 3D 谱仪（动态打靶模拟 & 爆炸分解视图）', 'CSHINE+ Interactive 3D Spectrometer (Collision Sim & Exploded View)')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '一体化 3D 谱仪视图：可在“动态打靶模拟”与“爆炸分解视图”间一键切换，实时观察快中子、轻带电粒子、前角碎片与高能 γ 光子响应，悬停或点击任意子探测器即可在右侧查看参数与物理目标。',
            'Unified 3D spectrometer canvas: switch seamlessly between live heavy-ion collision simulation and CAD exploded-view inspection. Hover or click any subsystem to inspect specs and physics goals.'
          )}
        </p>
        <LazyMount minHeight="560px">
          <CshineInteractiveScene />
        </LazyMount>
      </section>

      {/* 3. SINGLE SSD TELESCOPE (SSDT) 3D LAYERED SCHEMATIC */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-slate-500 dark:text-slate-400" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('单个硅条望远镜（SSDT）3D 分层示意图', 'Single SSD Telescope (SSDT) 3D Layered Schematic')}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {t(
            '依据 CSHINE 2024 硅条望远镜机械图纸构建的单套 SSDT 精细内部结构：精密铝合金屏蔽外壳、L1 单面硅条（16 条）、L2 双面正交硅条（16×16 像素）、L3 3×3 CsI(Tl) 闪烁晶体阵列、后端 3×3 光电二极管（PD）读出板及可选配前置梯形屏栅电离室。支持自由旋转、合拢或爆炸展开查看各层细节。',
            'Detailed 3D breakdown of a single CSHINE 2024 SSDT unit: anodized aluminum shielding housing, L1 16-strip SSSD, L2 16×16 orthogonal DSSD, L3 3×3 CsI(Tl) crystal hodoscope, rear 3×3 photodiode readout PCB, and optional front trapezoidal ionization chamber.'
          )}
        </p>
        <LazyMount minHeight="500px">
          <Ssd3DModel />
        </LazyMount>
      </section>

      {/* 4. CSHINE FIELD & SUBSYSTEM GALLERY (Zoomable) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('CSHINE 实验现场与升级子系统图集', 'CSHINE Experimental & Subsystem Gallery')}
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 hidden sm:inline">
            {t('点击图片可滚轮缩放与拖拽查看细节', 'Click any image to zoom & pan')}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {cshineGallery.map((g, idx) => (
            <figure
              key={g.id}
              onClick={() => setZoomIdx(idx)}
              className="group cursor-pointer rounded-2xl glass-panel overflow-hidden hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <img src={g.src} alt={g.titleEn} loading="lazy" decoding="async" className="h-full w-full object-cover" />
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

      {/* 5. CSHINE Publications */}
      {cshinePubs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <span>{t('CSHINE 相关发表论文', 'CSHINE Publications')}</span>
          </h2>
          <div className="rounded-2xl glass-panel divide-y divide-slate-200 dark:divide-slate-800">
            {cshinePubs.map((pub) => (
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
