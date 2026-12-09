import React from 'react';
import { Globe2, FileText, Sparkles, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { publicationsData } from '../data/publications';

export const CollaborationsPage: React.FC = () => {
  const { t } = useApp();
  const samuraiPubs = publicationsData.filter((p) => p.category === 'SAMURAI');
  const starPubs = publicationsData.filter((p) => p.category === 'STAR');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono text-cyan-700 dark:text-cyan-300">
          <Globe2 className="h-3.5 w-3.5" />
          <span>International Large-Scale Facility Collaborations</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t('国际合作实验：RIKEN SAMURAI & RHIC STAR', 'International Collaborations: RIKEN SAMURAI & RHIC STAR')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
          {t(
            '除国内 HIRFL-RIBLL1（CSHINE）与 HIRFL-CSR（CEE）之外，ENPG 课题组与日本理化学研究所（RIKEN RIBF）SAMURAI 谱仪团队及美国布鲁克海文国家实验室（BNL）RHIC-STAR 国际合作组保持长期深度合作。',
            'Alongside our domestic CSHINE and CEE programs, ENPG actively collaborates with the RIKEN RIBF SAMURAI group in Japan and the RHIC-STAR Collaboration at BNL in the United States.'
          )}
        </p>
      </div>

      {/* Overview Schematic */}
      <div className="rounded-3xl glass-panel overflow-hidden shadow-md">
        <img
          src="./gallery/gallery-collab.svg"
          alt="RIKEN SAMURAI & RHIC-STAR Collaborations Schematic"
          className="w-full h-auto object-cover"
        />
      </div>

      {/* SAMURAI SECTION */}
      <section id="samurai" className="rounded-3xl glass-panel p-6 sm:p-8 space-y-6 border-l-4 border-l-rose-500">
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-rose-500">
            RIKEN Nishina Center · RIBF · Japan
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('日本理化所 SAMURAI 超导谱仪国际合作', 'RIKEN SAMURAI Superconducting Spectrometer')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              '依托日本理化学研究所放射性同位素束流工厂（RIBF）的 SAMURAI 大接收度超导二极磁铁与 SπRIT 时间投影室，开展丰中子放射性束流重离子碰撞（如 132Sn+124Sn）实验与理论合作：包括利用 π 谱比约束核物质对称能（PRL 2021）、核子有效质量约束（PLB 2024）、双 π HBT 关联提取中子皮分布（PLB 2025）及氘核重取向效应模拟（RDTM 2026）。',
              'Collaborating at RIKEN RIBF with the SAMURAI large-acceptance superconducting dipole and SπRIT TPC on neutron-rich radioactive-beam collisions, probing symmetry energy via spectral pion ratios (PRL 2021), nucleon effective masses (PLB 2024), neutron skin via two-pion HBT (PLB 2025), and deuteron isovector reorientation (RDTM 2026).'
            )}
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-rose-500" />
            <span>{t('SAMURAI 合作代表成果', 'Selected SAMURAI Publications')}</span>
          </div>
          {samuraiPubs.map((p) => (
            <div key={p.id} className="rounded-xl bg-slate-100/70 dark:bg-slate-900/70 p-4 border border-slate-200/70 dark:border-slate-800">
              <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">{p.title}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.authors}</div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-rose-600 dark:text-rose-400">
                <span>{p.journal}</span>
                {p.doi && (
                  <a
                    href={`https://doi.org/${p.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] hover:bg-rose-500/20 transition"
                  >
                    <span>DOI: {p.doi}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STAR SECTION */}
      <section id="star" className="rounded-3xl glass-panel p-6 sm:p-8 space-y-6 border-l-4 border-l-amber-500">
        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-amber-500">
            Brookhaven National Laboratory · RHIC · USA
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('美国 RHIC-STAR 相对论重离子对撞实验合作', 'BNL RHIC-STAR Collaboration')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              '作为美国相对论重离子对撞机（RHIC）STAR 国际合作组正式成员，课题组长期参与相对论重离子碰撞反物质强相互作用（Nature 2015）、全局超子极化（Nature 2017）、化学冻结源成像与奇异粒子-轻核关联测量，并于 2026 年在 PRL 合作发表首次观测到 d-Λ 关联的重要突破。',
              'As a member of the RHIC-STAR Collaboration at BNL, ENPG contributes to antimatter strong interaction measurements (Nature 2015), global Λ hyperon polarization (Nature 2017), freeze-out source imaging, and the First Observation of Deuteron-Λ Correlations at RHIC (PRL 2026).'
            )}
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>{t('STAR 合作代表成果', 'Selected STAR Publications')}</span>
          </div>
          {starPubs.map((p) => (
            <div key={p.id} className="rounded-xl bg-slate-100/70 dark:bg-slate-900/70 p-4 border border-slate-200/70 dark:border-slate-800">
              <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">{p.title}</div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.authors}</div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-amber-600 dark:text-amber-400">
                <span>{p.journal}</span>
                {p.doi && (
                  <a
                    href={`https://doi.org/${p.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] hover:bg-amber-500/20 transition"
                  >
                    <span>DOI: {p.doi}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
