import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';

export function NeutrinoObservatory() {
  const { lang, t } = useApp();
  const layer = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const el = layer.current!;
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const earth = new Image();
    earth.src = new URL('./earth.webp', import.meta.url).href;
    setState('loading');
    Promise.all([import('./atlas.js'), earth.decode()])
      .then(([atlas]) => {
        if (cancelled) return;
        dispose = atlas.startAtlas(el, earth, lang);
        setState('ready');
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('Neutrino observatory:', error);
        setState('error');
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [lang, attempt]);

  return (
    <section
      aria-labelledby="observatory-title"
      className="glass-panel flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-950"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <h2 id="observatory-title" className="font-bold text-slate-900 dark:text-white sm:text-lg">
          {t('中微子观测站', 'Neutrino Observatory')}
        </h2>
        {state === 'ready' && <FullscreenButton targetRef={layer} />}
      </div>
      <div className="relative h-[clamp(1000px,calc(800px+55vw),1120px)] min-h-0 flex-auto bg-[#050b16] min-[600px]:h-[900px] min-[852px]:h-[clamp(880px,82svh,920px)]">
        <div
          data-observatory=""
          aria-labelledby="observatory-title"
          role="region"
          ref={layer}
          className="absolute inset-0"
        />
        {state !== 'ready' && (
          <div
            role="status"
            className="absolute inset-0 grid place-content-center text-center text-sm text-slate-200"
          >
            {state === 'loading' ? (
              t('正在加载地球…', 'Loading globe…')
            ) : (
              <button className="underline" onClick={() => setAttempt((n) => n + 1)}>
                {t('地图加载失败，点击重试', 'Map unavailable. Retry')}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
