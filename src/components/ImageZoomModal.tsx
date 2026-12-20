import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

export interface ZoomableImageItem {
  id: string;
  src: string;
  titleZh: string;
  titleEn: string;
  captionZh?: string;
  captionEn?: string;
  meta?: string;
}

interface ImageZoomModalProps {
  items: ZoomableImageItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export const ImageZoomModal: React.FC<ImageZoomModalProps> = ({
  items,
  index,
  onClose,
  onChangeIndex,
}) => {
  const { lang, t } = useApp();
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const item = index !== null ? items[index] ?? null : null;

  // Reset zoom/pan whenever switching image
  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  }, [index]);

  // Keyboard navigation
  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (items.length > 1 && e.key === 'ArrowRight') {
        onChangeIndex((index + 1) % items.length);
      }
      if (items.length > 1 && e.key === 'ArrowLeft') {
        onChangeIndex((index - 1 + items.length) % items.length);
      }
      if (e.key === '+' || e.key === '=') {
        setScale((s) => Math.min(5, Number((s * 1.25).toFixed(2))));
      }
      if (e.key === '-') {
        setScale((s) => {
          const next = Math.max(0.8, Number((s / 1.25).toFixed(2)));
          if (next <= 1) setOffset({ x: 0, y: 0 });
          return next;
        });
      }
      if (e.key === '0') {
        setScale(1);
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onChangeIndex, onClose]);

  // Non-passive wheel zoom on stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el || index === null) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.16 : 0.86;
      setScale((prev) => {
        const next = Math.min(5, Math.max(0.8, prev * factor));
        if (next <= 1.01) setOffset({ x: 0, y: 0 });
        return next;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [index]);

  if (!item || index === null) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    setDragging(true);
    dragStartRef.current = {
      mx: e.clientX,
      my: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setOffset({
      x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.mx),
      y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.my),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const resetView = () => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/95 text-slate-100"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 border-b border-slate-800 px-4 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            {item.meta && <span>{item.meta}</span>}
            {items.length > 1 && (
              <span>
                {index + 1} / {items.length}
              </span>
            )}
          </div>
          <h3 className="truncate text-sm sm:text-base font-bold text-white">
            {lang === 'zh' ? item.titleZh : item.titleEn}
          </h3>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setScale((s) => Math.max(0.8, s / 1.25))}
            className="p-2 rounded-md border border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200 transition"
            title={t('缩小 (-)', 'Zoom Out (-)')}
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-xs font-mono text-slate-300">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale((s) => Math.min(5, s * 1.25))}
            className="p-2 rounded-md border border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200 transition"
            title={t('放大 (+)', 'Zoom In (+)')}
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={resetView}
            className="p-2 rounded-md border border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200 transition"
            title={t('重置视图 (0)', 'Reset View (0)')}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <div className="mx-1 h-4 w-px bg-slate-800" />
          <button
            onClick={onClose}
            className="p-2 rounded-md border border-slate-800 bg-slate-900 hover:border-slate-600 text-slate-200 transition"
            title={t('关闭 (Esc)', 'Close (Esc)')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Zoomable / Pannable Image Stage */}
      <div
        ref={stageRef}
        className={`relative flex-1 overflow-hidden flex items-center justify-center select-none ${
          scale > 1
            ? dragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-zoom-in'
        }`}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={() => {
          if (scale > 1.1) resetView();
          else setScale(2.2);
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <img
          src={item.src}
          alt={lang === 'zh' ? item.titleZh : item.titleEn}
          draggable={false}
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transition: dragging ? 'none' : 'transform 120ms ease-out',
          }}
          className="max-h-[78vh] max-w-[90vw] object-contain pointer-events-none"
        />

        {items.length > 1 && (
          <>
            <button
              onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
              className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 p-2.5 rounded-full border border-slate-700 bg-slate-900/90 text-white hover:border-slate-500 transition"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => onChangeIndex((index + 1) % items.length)}
              className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 p-2.5 rounded-full border border-slate-700 bg-slate-900/90 text-white hover:border-slate-500 transition"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Bottom Caption & Controls Hint */}
      <div
        className="border-t border-slate-800 px-4 py-3 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-slate-300 leading-relaxed max-w-4xl">
          {lang === 'zh' ? item.captionZh : item.captionEn}
        </p>
        <span className="font-mono text-[11px] text-slate-500 shrink-0">
          {t('滚轮缩放 · 放大后拖拽平移 · 双击切换 2.2× · Esc 关闭', 'Scroll to zoom · Drag when zoomed · Double-click 2.2× · Esc to close')}
        </span>
      </div>
    </div>
  );
};
