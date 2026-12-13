import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

interface LazyMountProps {
  children: React.ReactNode;
  minHeight?: string;
  rootMargin?: string;
}

/**
 * Defers mounting heavy 3D / canvas scenes until the container approaches
 * the viewport, reducing initial page load CPU/GPU spikes and avoiding
 * simultaneous WebGL context creation for below-the-fold modules.
 */
export const LazyMount: React.FC<LazyMountProps> = ({
  children,
  minHeight = '520px',
  rootMargin = '280px',
}) => {
  const { t } = useApp();
  const hostRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (mounted) return;
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setMounted(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mounted, rootMargin]);

  if (mounted) {
    return <>{children}</>;
  }

  return (
    <div
      ref={hostRef}
      style={{ minHeight }}
      className="rounded-2xl glass-panel flex items-center justify-center bg-slate-50/70 dark:bg-[#070d1b]/80 text-xs font-mono text-slate-500 dark:text-slate-400"
    >
      {t('滚动至此自动加载 3D 交互视图…', '3D interactive view loads as you scroll here...')}
    </div>
  );
};
