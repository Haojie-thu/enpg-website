import React, { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { galleryData, GalleryCategory } from '../data/gallery';
import { ImageZoomModal, ZoomableImageItem } from '../components/ImageZoomModal';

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

  const zoomItems: ZoomableImageItem[] = filtered.map((item) => ({
    id: item.id,
    src: item.src,
    titleZh: item.titleZh,
    titleEn: item.titleEn,
    captionZh: item.captionZh,
    captionEn: item.captionEn,
    meta: item.date ? `${item.category} · ${item.date}` : item.category,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t('课题组科研照片墙与实验图集', 'ENPG Research Photo Gallery')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
          {t(
            '记录 CSHINE 谱仪现场、CEE-MWDC 激光测试与准直、深海中微子概念、国际合作装置及实验室日常。点击任意图片可放大浏览详情。',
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
                ? 'bg-[#660874] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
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
            className="group cursor-pointer rounded-2xl glass-panel overflow-hidden hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex flex-col"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
              <img
                src={item.src}
                alt={lang === 'zh' ? item.titleZh : item.titleEn}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <div className="absolute right-2.5 bottom-2.5 p-1.5 rounded-md bg-slate-950/75 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="h-4 w-4" />
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between space-y-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-1">
                  <span>{item.category}</span>
                  {item.date && <span>{item.date}</span>}
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-snug group-hover:text-[#660874] dark:group-hover:text-purple-300 transition-colors">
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

      {/* Unified Zoom & Pan Viewer Modal */}
      <ImageZoomModal
        items={zoomItems}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
};
