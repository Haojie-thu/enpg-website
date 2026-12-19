import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';

export function NeutrinoObservatory() {
  const { lang, t } = useApp();
  const section = useRef<HTMLElement>(null);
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
      ref={section}
      aria-labelledby="observatory-title"
      className="glass-panel flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-950 fullscreen:rounded-none fullscreen:overflow-y-auto"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <h2 id="observatory-title" className="font-bold text-slate-900 dark:text-white sm:text-lg">
          {t('中微子观测站', 'Neutrino Observatory')}
        </h2>
        <FullscreenButton targetRef={section} />
      </div>
      <div className="relative h-[740px] flex-auto bg-[#050b16] md:h-[580px]">
        <div data-observatory="" ref={layer} className="absolute inset-0" />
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
      <p className="px-4 py-3 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:px-5">
        {t(
          '拖动地球，点选站点或搜索实验。站址为近似位置，事例演示为示意，并非实测数据。',
          'Drag the globe, select a marker or search for an experiment. Locations are approximate. Event displays are illustrative, not data. News and detailed studies are in Chinese.',
        )}
        {' · '}
        <a
          className="underline underline-offset-2"
          href="https://neutrino-atlas.com/data/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Neutrino Atlas
        </a>
        {' · 2026-12 · '}
        <a
          className="underline underline-offset-2"
          href="https://creativecommons.org/licenses/by/4.0/"
          target="_blank"
          rel="noopener noreferrer"
        >
          CC BY 4.0
        </a>
      </p>
    </section>
  );
}
