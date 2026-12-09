import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EnpgLogo } from './EnpgLogo';

export const Footer: React.FC = () => {
  const { t } = useApp();

  return (
    <footer className="mt-20 border-t border-slate-200/80 dark:border-cyan-500/15 bg-slate-50/80 dark:bg-[#040812]/90">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <EnpgLogo className="h-9 w-auto" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">ENPG · Tsinghua</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('清华大学物理系实验核物理课题组', 'Experimental Nuclear Physics Group')}
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              {t(
                '聚焦重离子核反应动力学、飞米尺度关联成像、高密核物质状态方程与先进核物理谱仪研发。',
                'Exploring heavy-ion reaction dynamics, femtoscopy, dense nuclear EOS, and next-generation spectrometers.'
              )}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-3">
              {t('研究模块', 'Research Modules')}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/cshine" className="hover:text-cyan-500 transition">CSHINE / CSHINE+ Spectrometer</Link></li>
              <li><Link to="/cee" className="hover:text-cyan-500 transition">HIRFL-CSR CEE &amp; MWDC</Link></li>
              <li><Link to="/neutrino" className="hover:text-cyan-500 transition">{t('深海海洋中微子探测', 'Deep-Sea Neutrino Detection')}</Link></li>
              <li><Link to="/collaborations" className="hover:text-cyan-500 transition">RIKEN SAMURAI &amp; RHIC STAR</Link></li>
              <li><Link to="/gallery" className="hover:text-cyan-500 transition">{t('课题组照片墙', 'Research Photo Gallery')}</Link></li>
              <li><Link to="/knowledge" className="hover:text-cyan-500 transition">{t('核物理知识库', 'Nuclear Physics Knowledge Base')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-3">
              {t('联系我们', 'Contact')}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>{t('北京市海淀区清华大学物理楼 W257（100084）', 'Room W257, Physics Building, Tsinghua Univ., Beijing 100084')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-cyan-500 shrink-0" />
                <a href="mailto:xiaozg@tsinghua.edu.cn" className="hover:text-cyan-500 transition">
                  xiaozg@tsinghua.edu.cn
                </a>
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-cyan-500 shrink-0" />
                <a
                  href="https://www.phys.tsinghua.edu.cn/info/1101/4265.htm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cyan-500 transition"
                >
                  {t('清华大学物理系导师主页', 'Tsinghua Physics Faculty Page')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200/70 dark:border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-500">
          <div>© {new Date().getFullYear()} ENPG · Experimental Nuclear Physics Group, Tsinghua University.</div>
          <div className="font-mono">Built for GitHub Pages &amp; Tsinghua Domain Migration</div>
        </div>
      </div>
    </footer>
  );
};
