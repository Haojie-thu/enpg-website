import React, { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { galleryData, GalleryCategory } from '../data/gallery';

export const GalleryPage: React.FC = () => {
  const { lang, t } = useApp();
  const [category, setCategory] = useState<'ALL' | GalleryCategory>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const catLabels: Record<'ALL' | GalleryCategory, { zh: string; en: string }> = {
    ALL: { zh: '全部照片', en: 'All Photos' },
    CSHINE: { zh: 'CSHINE 谱仪', en: 'CSHINE' },
    CEE: { zh: 'CEE & MWDC', en: 'CEE & MWDC' },
    Neutrino: { zh: '海洋中微子', en: 'Neutrino' },
    Collaboration: { zh: '国际合作', en: 'SAMURAI & STAR' },
    Lab: { zh: '实验室与团队', en: 'Lab & Group' },
  };

  const filtered =
    category === 'ALL' ? galleryData : galleryData.filter((item) => item.category === category);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-mono text-cyan-700 dark:text-cyan-300">
          <Camera className="h-3.5 w-3.5" />
          <span>ENPG · PHOTO GALLERY</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          {t('课题组科研照片墙与实验图集', 'ENPG Research Photo Gallery')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
          {t(
            '记录 CSHINE 谱仪现场、CEE-MWDC 激光测试与准直、深海中微子概念、国际合作装置及实验室日常。点击任意图片可放大浏览详情（新照片可随时放入 public/gallery/ 目录）。',
            'Highlights from CSHINE commissioning, CEE-MWDC calibration, deep-sea neutrino concepts, international facilities, and lab life. Click any image to inspect in lightbox mode.'
          )}
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(catLabels) as ('ALL' | GalleryCategory)[]).map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCategory(cat);
              setLightboxIdx(null);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
              category === cat
                ? 'bg-cyan-600 text-white shadow'
                : 'bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/50'
            }`}
          >
            {lang === 'zh' ? catLabels[cat].zh : catLabels[cat].en}
          </button>
        ))}
      </div>

      {/* Responsive Photo Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => setLightboxIdx(idx)}
            className="group cursor-pointer rounded-2xl glass-panel overflow-hidden shadow-sm hover:shadow-xl hover:border-cyan-500/50 transition-all duration-300 flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
              <img
                src={item.src}
                alt={lang === 'zh' ? item.titleZh : item.titleEn}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                <span className="rounded bg-black/60 px-2 py-0.5 text-[11px] font-mono text-cyan-300">
                  {item.category}
                </span>
                <span className="rounded-full bg-white/90 p-1.5 text-slate-900 shadow">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-cyan-600 dark:text-cyan-400 mb-1">
                  <span>{item.category}</span>
                  {item.date && <span className="text-slate-400">{item.date}</span>}
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-snug group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition">
                  {lang === 'zh' ? item.titleZh : item.titleEn}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-3">
                  {lang === 'zh' ? item.captionZh : item.captionEn}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightboxIdx(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-slate-900/75 p-2 text-white hover:bg-slate-800 transition"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative bg-slate-100 dark:bg-slate-950 flex items-center justify-center max-h-[68vh]">
              <img
                src={activeItem.src}
                alt={activeItem.titleEn}
                className="max-h-[68vh] w-auto object-contain"
              />
              {filtered.length > 1 && (
                <>
                  <button
                    onClick={() => setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-800 transition"
                    aria-label="Previous"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-800 transition"
                    aria-label="Next"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono text-cyan-600 dark:text-cyan-400">
                <span>{activeItem.category}</span>
                <span>
                  {lightboxIdx + 1} / {filtered.length}
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'zh' ? activeItem.titleZh : activeItem.titleEn}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {lang === 'zh' ? activeItem.captionZh : activeItem.captionEn}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
