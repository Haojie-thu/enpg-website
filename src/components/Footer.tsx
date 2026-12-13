import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Eye, GitPullRequest, Heart, Mail, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EnpgLogo } from './EnpgLogo';

const COUNTER_NS = 'enpg-tsinghua-site';
const COUNTER_BASE = 'https://abacus.jasoncameron.dev';

export const Footer: React.FC = () => {
  const { t } = useApp();
  const [views, setViews] = useState<number | null>(() => {
    const cached = localStorage.getItem('enpg-views-v2');
    return cached !== null && !Number.isNaN(Number(cached)) ? Number(cached) : null;
  });
  const [likes, setLikes] = useState<number | null>(() => {
    const cached = localStorage.getItem('enpg-likes-v2');
    return cached !== null && !Number.isNaN(Number(cached)) ? Number(cached) : null;
  });
  const [liked, setLiked] = useState<boolean>(() => localStorage.getItem('enpg-user-liked-v2') === '1');
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    let active = true;

    const syncViews = async () => {
      const alreadyCounted = sessionStorage.getItem('enpg-viewed-session-v2') === '1';
      const action = alreadyCounted ? 'get' : 'hit';
      try {
        const res = await fetch(`${COUNTER_BASE}/${action}/${COUNTER_NS}/views`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (active && typeof data.value === 'number') {
            sessionStorage.setItem('enpg-viewed-session-v2', '1');
            setViews(data.value);
            localStorage.setItem('enpg-views-v2', String(data.value));
            return;
          }
        } else if (res.status === 404 && alreadyCounted) {
          const hitRes = await fetch(`${COUNTER_BASE}/hit/${COUNTER_NS}/views`, { cache: 'no-store' });
          if (hitRes.ok) {
            const data = await hitRes.json();
            if (active && typeof data.value === 'number') {
              setViews(data.value);
              localStorage.setItem('enpg-views-v2', String(data.value));
            }
          }
        }
      } catch {
        // Keep cached value if offline
      }
    };

    const syncLikes = async () => {
      try {
        const res = await fetch(`${COUNTER_BASE}/get/${COUNTER_NS}/likes`, {
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (active && typeof data.value === 'number') {
            setLikes(data.value);
            localStorage.setItem('enpg-likes-v2', String(data.value));
          }
        } else if (res.status === 404 && active) {
          setLikes(0);
          localStorage.setItem('enpg-likes-v2', '0');
        }
      } catch {
        // Keep cached value if offline
      }
    };

    syncViews();
    syncLikes();
    return () => {
      active = false;
    };
  }, []);

  const handleLike = async () => {
    if (liked || liking) return;
    setLiking(true);
    const prevLikes = likes ?? 0;
    setLiked(true);
    setLikes(prevLikes + 1);
    try {
      const res = await fetch(`${COUNTER_BASE}/hit/${COUNTER_NS}/likes`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.value === 'number') {
          setLikes(data.value);
          localStorage.setItem('enpg-likes-v2', String(data.value));
          localStorage.setItem('enpg-user-liked-v2', '1');
          return;
        }
      }
      // Revert if server rejected request so user can retry
      setLiked(false);
      setLikes(prevLikes);
    } catch {
      setLiked(false);
      setLikes(prevLikes);
    } finally {
      setLiking(false);
    }
  };

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090d16]">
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
                '研究重离子核反应动力学、飞米尺度关联成像、高密核物质状态方程与核物理谱仪研制。',
                'Heavy-ion reaction dynamics, femtoscopy, dense nuclear EOS, and nuclear spectrometer instrumentation.'
              )}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">
              {t('研究方向', 'Research')}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/cshine" className="hover:text-slate-900 dark:hover:text-white transition-colors">CSHINE / CSHINE+ Spectrometer</Link></li>
              <li><Link to="/cee" className="hover:text-slate-900 dark:hover:text-white transition-colors">HIRFL-CSR CEE &amp; MWDC</Link></li>
              <li><Link to="/neutrino" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('大气与海洋中微子', 'Atmospheric & Deep-Sea Neutrino')}</Link></li>
              <li><Link to="/collaborations" className="hover:text-slate-900 dark:hover:text-white transition-colors">RIKEN SAMURAI &amp; RHIC STAR</Link></li>
              <li><Link to="/gallery" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('照片墙', 'Photo Gallery')}</Link></li>
              <li><Link to="/knowledge" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t('核物理知识库', 'Knowledge Base')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white mb-3">
              {t('联系与协作', 'Contact')}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                <span>{t('北京市海淀区清华大学物理楼 W257（100084）', 'Room W257, Physics Building, Tsinghua Univ., Beijing 100084')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500 shrink-0" />
                <a href="mailto:xiaozg@tsinghua.edu.cn" className="hover:text-slate-900 dark:hover:text-white transition-colors">
                  xiaozg@tsinghua.edu.cn
                </a>
              </li>
              <li className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-slate-500 shrink-0" />
                <a
                  href="https://www.phys.tsinghua.edu.cn/info/1101/4265.htm"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  {t('清华大学物理系导师主页', 'Tsinghua Physics Faculty Page')}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <GitPullRequest className="h-4 w-4 text-slate-500 shrink-0" />
                <a
                  href="https://github.com/Haojie-thu/enpg-website/pulls"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  {t('提交页面修改（Pull Request）', 'Submit Changes (PR)')}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright + Views & Like Counter */}
        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>© {new Date().getFullYear()} ENPG · Experimental Nuclear Physics Group, Tsinghua University.</div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-700 dark:text-slate-300"
              title={t('网站累计浏览量', 'Total Page Views')}
            >
              <Eye className="h-3.5 w-3.5 text-slate-500" />
              <span>{t('浏览', 'Views')}</span>
              <span className="font-bold text-slate-900 dark:text-white">
                {views !== null ? views.toLocaleString() : '—'}
              </span>
            </div>

            <button
              onClick={handleLike}
              disabled={liked || liking}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                liked
                  ? 'border-[#660874] bg-[#660874]/10 text-[#660874] dark:border-slate-500 dark:bg-slate-800 dark:text-white cursor-default'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400 cursor-pointer'
              }`}
              title={liked ? t('已点赞', 'Liked') : t('点赞', 'Like')}
            >
              <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-current' : ''}`} />
              <span>{liked ? t('已赞', 'Liked') : t('点赞', 'Like')}</span>
              <span className="font-bold">{likes !== null ? likes.toLocaleString() : '—'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
