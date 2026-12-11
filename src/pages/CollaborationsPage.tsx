import React from 'react';
import { FileText, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { publicationsData } from '../data/publications';

export const CollaborationsPage: React.FC = () => {
  const { t } = useApp();
  const samuraiPubs = publicationsData.filter((p) => p.category === 'SAMURAI');
  const starPubs = publicationsData.filter((p) => p.category === 'STAR');

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('国际合作实验：RIKEN SAMURAI & RHIC STAR', 'International Collaborations: RIKEN SAMURAI & RHIC STAR')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
          {t(
            '除国内 HIRFL-RIBLL1（CSHINE）与 HIRFL-CSR（CEE）之外，ENPG 课题组与日本理化学研究所（RIKEN RIBF）SAMURAI 谱仪团队及美国布鲁克海文国家实验室（BNL）RHIC-STAR 国际合作组保持长期深度合作。',
            'Alongside our domestic CSHINE and CEE programs, ENPG actively collaborates with the RIKEN RIBF SAMURAI group in Japan and the RHIC-STAR Collaboration at BNL in the United States.'
          )}
        </p>
      </div>

      {/* Overview Schematic */}
      <div className="rounded-2xl glass-panel overflow-hidden">
        <img
          src="./gallery/gallery-collab.svg"
          alt="RIKEN SAMURAI & RHIC-STAR Collaborations Schematic"
          className="w-full h-auto object-cover"
        />
      </div>

      {/* SAMURAI SECTION */}
      <section id="samurai" className="rounded-2xl glass-panel p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('日本理化所 SAMURAI 超导谱仪国际合作', 'RIKEN SAMURAI Superconducting Spectrometer')}
          </h2>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            RIKEN Nishina Center · RIBF · Japan
          </p>
          <p className="pt-1 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              '依托日本理化学研究所放射性同位素束流工厂（RIBF）的 SAMURAI 大接收度超导二极磁铁与 SπRIT 时间投影室，开展丰中子放射性束流重离子碰撞（如 132Sn+124Sn）实验与理论合作：包括利用 π 谱比约束核物质对称能（PRL 2021）、核子有效质量约束（PLB 2024）、双 π HBT 关联提取中子皮分布（PLB 2025）及氘核重取向效应模拟（RDTM 2026）。',
              'Collaborating at RIKEN RIBF with the SAMURAI large-acceptance superconducting dipole and SπRIT TPC on neutron-rich radioactive-beam collisions, probing symmetry energy via spectral pion ratios (PRL 2021), nucleon effective masses (PLB 2024), neutron skin via two-pion HBT (PLB 2025), and deuteron isovector reorientation (RDTM 2026).'
            )}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>{t('SAMURAI 合作代表成果', 'Selected SAMURAI Publications')}</span>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {samuraiPubs.map((p) => (
              <div key={p.id} className="py-3.5 first:pt-1 last:pb-0">
                <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">{p.title}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.authors}</div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                  <span>{p.journal}</span>
                  {p.doi && (
                    <a
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#660874] dark:text-purple-300 hover:underline"
                    >
                      <span>DOI: {p.doi}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STAR SECTION */}
      <section id="star" className="rounded-2xl glass-panel p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('美国 RHIC-STAR 相对论重离子对撞实验合作', 'BNL RHIC-STAR Collaboration')}
          </h2>
          <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
            Brookhaven National Laboratory · RHIC · USA
          </p>
          <p className="pt-1 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t(
              '作为美国相对论重离子对撞机（RHIC）STAR 国际合作组成员，课题组重点参与奇异粒子与轻核的飞米关联实验研究，2026 年在 Physical Review Letters 合作发表 RHIC 首次 d-Λ 关联实验观测工作（PRL 136, 242303）。',
              'As a member of the RHIC-STAR Collaboration at BNL, ENPG focuses on hyperon–light-nucleus femtoscopy, participating in the First Observation of Deuteron-Λ Correlations at RHIC published in Physical Review Letters (PRL 136, 242303, 2026).'
            )}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            <span>{t('STAR 合作代表成果', 'Selected STAR Publications')}</span>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {starPubs.map((p) => (
              <div key={p.id} className="py-3.5 first:pt-1 last:pb-0">
                <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white">{p.title}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.authors}</div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                  <span>{p.journal}</span>
                  {p.doi && (
                    <a
                      href={`https://doi.org/${p.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-[#660874] dark:text-purple-300 hover:underline"
                    >
                      <span>DOI: {p.doi}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
