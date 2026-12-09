import React from 'react';
import { Waves, Compass, FileText, Sparkles, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { publicationsData } from '../data/publications';
import { NeutrinoCherenkovCanvas } from '../components/NeutrinoCherenkovCanvas';

export const NeutrinoPage: React.FC = () => {
  const { t } = useApp();
  const neutrinoPubs = publicationsData.filter((p) => p.category === 'Neutrino');

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3 py-1 text-xs font-mono text-teal-700 dark:text-teal-300">
          <Waves className="h-3.5 w-3.5" />
          <span>Deep-Sea Cherenkov Neutrino Frontier</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t('海洋中微子探测研究', 'Deep-Sea Neutrino Detection')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
          {t(
            '课题组正在探索利用深海天然水体作为巨型切伦科夫介质，开展太阳中微子与深海反中微子源的方向性探测模拟研究。本模块目前处于持续建设与前沿探索阶段，更多探测器方案与实验进展将陆续更新。',
            'ENPG is actively exploring directional detection of solar neutrinos and deep-sea antineutrino sources using deep seawater as a massive Cherenkov medium. More detector concepts and experimental updates will be added as the program expands.'
          )}
        </p>
      </div>

      {/* Interactive Sci-Fi Cherenkov Animation */}
      <NeutrinoCherenkovCanvas />

      {/* Minimalist Concept Card + TRIDENT Official Visual */}
      <div className="rounded-3xl glass-panel overflow-hidden border border-teal-500/20 shadow-lg">
        <div className="w-full bg-slate-950 flex justify-center">
          <img
            src="./gallery/trident-official-2.png"
            alt="海铃计划（TRIDENT）深海中微子望远镜阵列概念图"
            className="w-full max-h-[520px] object-contain"
          />
        </div>
        <div className="p-6 sm:p-8 relative overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 font-mono text-xs uppercase">
              <Compass className="h-4 w-4" />
              <span>{t('方向性探测模拟', 'Directional Sensitivity')}</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {t('深海水体切伦科夫定向观测', 'Deep-Seawater Cherenkov Directivity')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                '依托高透明度深海环境与天然宇宙线屏蔽，通过切伦科夫光锥与反冲电子角分布重建中微子入射方向，探索低能太阳中微子与海洋反中微子源定位能力。',
                'Leveraging natural cosmic-ray shielding and optical clarity in the deep ocean to reconstruct neutrino directions via Cherenkov rings and recoil kinematics.'
              )}
            </p>
          </div>

          <div className="flex flex-col justify-center rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 p-5 border border-slate-200/70 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-600 dark:text-cyan-400">
              <Sparkles className="h-4 w-4" />
              <span>STATUS · FRONTIER R&amp;D</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {t(
                '本专题页暂作简洁展示，后续将补充深海光学模块（DOM）3D 结构与模拟可视化。',
                'This module is currently concise by design; 3D optical module schematics and simulation visualizations will be added in future updates.'
              )}
            </p>
          </div>
        </div>
        </div>
      </div>

      {/* Recent Neutrino Publications */}
      {neutrinoPubs.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="h-5 w-5 text-teal-500" />
            <span>{t('近期相关论文', 'Related Publications')}</span>
          </h2>
          <div className="space-y-3">
            {neutrinoPubs.map((pub) => (
              <div key={pub.id} className="rounded-xl glass-panel p-4">
                <div className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">{pub.title}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{pub.authors}</div>
                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-teal-600 dark:text-teal-400">
                  <span>{pub.journal}</span>
                  {pub.doi && (
                    <a
                      href={`https://doi.org/${pub.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md border border-teal-500/30 bg-teal-500/10 px-2 py-0.5 text-[11px] hover:bg-teal-500/20 transition"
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
    </div>
  );
};
