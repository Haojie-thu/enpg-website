import React, { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FullscreenButtonProps {
  targetRef: React.RefObject<HTMLElement | null>;
}

export const FullscreenButton: React.FC<FullscreenButtonProps> = ({ targetRef }) => {
  const { t } = useApp();
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const onFsChange = () => {
      const el = targetRef.current;
      const active = Boolean(document.fullscreenElement && (!el || document.fullscreenElement === el));
      setIsFs(active);
      if (el) {
        if (active) el.setAttribute('data-fullscreen', 'true');
        else el.removeAttribute('data-fullscreen');
      }
      // Trigger Three.js / Canvas resize smoothly (twice to cover fullscreen transition settling)
      setTimeout(() => window.dispatchEvent(new Event('resize')), 60);
      setTimeout(() => window.dispatchEvent(new Event('resize')), 240);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      targetRef.current?.removeAttribute('data-fullscreen');
    };
  }, [targetRef]);

  const toggle = async () => {
    const el = targetRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if browser restricts fullscreen
    }
  };

  return (
    <button
      onClick={toggle}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/60 transition"
      title={isFs ? t('退出全屏', 'Exit Fullscreen') : t('全屏演示（适合组会投影）', 'Fullscreen Presentation')}
    >
      {isFs ? <Minimize2 className="h-3.5 w-3.5 text-cyan-500" /> : <Maximize2 className="h-3.5 w-3.5 text-cyan-500" />}
      <span className="hidden sm:inline">{isFs ? t('退出', 'Exit') : t('全屏', 'Fullscreen')}</span>
    </button>
  );
};
