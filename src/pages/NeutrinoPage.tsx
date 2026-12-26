import React from 'react';
import { LazyMount } from '../components/LazyMount';
import { NeutrinoObservatory } from '../components/observatory/NeutrinoObservatory';
import { FileText, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { publicationsData } from '../data/publications';
import { NeutrinoCherenkovCanvas } from '../components/NeutrinoCherenkovCanvas';

export const NeutrinoPage: React.FC = () => {
  const { t } = useApp();
  const neutrinoPubs = publicationsData
    .filter((p) => p.category === 'Neutrino')
    .sort((a, b) => b.year - a.year);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('大气与海洋中微子探测研究', 'Atmospheric & Deep-Sea Neutrino Detection')}
        </h1>
      </div>

      <LazyMount minHeight="660px">
        <NeutrinoObservatory />
      </LazyMount>

      {/* Interactive Cherenkov Animation */}
      <LazyMount>
        <NeutrinoCherenkovCanvas />
      </LazyMount>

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