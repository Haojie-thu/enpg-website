import React from 'react';
import { LazyMount } from '../components/LazyMount';
import { NeutrinoObservatory } from '../components/observatory/NeutrinoObservatory';
import { Compass, FileText, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { publicationsData } from '../data/publications';
import { NeutrinoCherenkovCanvas } from '../components/NeutrinoCherenkovCanvas';

export const NeutrinoPage: React.FC = () => {
  const { t } = useApp();
  const neutrinoPubs = publicationsData.filter((p) => p.category === 'Neutrino');

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('大气与海洋中微子探测研究', 'Atmospheric & Deep-Sea Neutrino Detection')}
        </h1>
      </div>

      <LazyMount minHeight="660px">
        <NeutrinoObservatory />
      </LazyMount>

      <div className="space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {t('课题组研究', 'Our Research')}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
          {t(
            '课题组围绕大气中微子与海洋中微子开展模拟与重建研究：利用深海天然水体作为切伦科夫介质，结合海铃计划（TRIDENT）构型探索大气中微子振荡参数测量、图神经网络事件重建及太阳/深海中微子方向性探测。',
            'ENPG investigates atmospheric and deep-sea neutrino detection using deep seawater as a Cherenkov medium, exploring atmospheric neutrino oscillation sensitivity, GNN event reconstruction under TRIDENT configurations, and directional solar/deep-sea neutrino studies.'
          )}
        </p>
      </div>

      {/* Interactive Cherenkov Animation */}
      <LazyMount>
        <NeutrinoCherenkovCanvas />
      </LazyMount>

      {/* Concept Overview + TRIDENT Visual */}
      <div className="rounded-2xl glass-panel overflow-hidden">
        <div className="w-full bg-slate-950 flex justify-center">
          <img
            src="./gallery/trident-official-2.png"
            alt="海铃计划（TRIDENT）深海中微子望远镜阵列概念图"
            loading="lazy"
            decoding="async"
            className="w-full max-h-[520px] object-contain"
          />
        </div>
        <div className="p-6 sm:p-8 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-8 space-y-2">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium">
                <Compass className="h-4 w-4" />
                <span>{t('方向性探测模拟', 'Directional Sensitivity')}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {t('深海水体切伦科夫定向观测', 'Deep-Seawater Cherenkov Directivity')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t(
                  '依托高透明度深海环境与天然宇宙线屏蔽，通过切伦科夫光锥与反冲轻子角分布重建中微子入射方向与能量，开展大气中微子振荡与海洋中微子定向探测模拟研究。',
                  'Leveraging natural cosmic-ray shielding and optical clarity in the deep ocean to reconstruct neutrino directions and energies for atmospheric neutrino oscillation and deep-sea directional detection studies.'
                )}
              </p>
            </div>

            <div className="md:col-span-4 md:border-l md:border-slate-200 dark:md:border-slate-800 md:pl-6 space-y-1.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                {t('后续更新计划', 'Upcoming Additions')}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {t(
                  '本专题页当前保持简洁展示，后续将补充深海光学模块（DOM）3D 结构与模拟可视化。',
                  'This module is currently concise; 3D optical module schematics and simulation visualizations will be added in future updates.'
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
            <FileText className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <span>{t('近期相关论文', 'Related Publications')}</span>
          </h2>
          <div className="rounded-2xl glass-panel divide-y divide-slate-200 dark:divide-slate-800">
            {neutrinoPubs.map((pub) => (
              <div key={pub.id} className="p-4 sm:p-5">
                <div className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base">{pub.title}</div>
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
    </div>
  );
};
