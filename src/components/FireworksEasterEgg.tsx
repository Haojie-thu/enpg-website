import React, { useEffect, useRef } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FireworksEasterEggProps {
  open: boolean;
  onClose: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  sparkle: boolean;
}

export const FireworksEasterEgg: React.FC<FireworksEasterEggProps> = ({ open, onClose }) => {
  const { t } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = window.innerWidth;
    let H = window.innerHeight;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = [
      '#38bdf8',
      '#f472b6',
      '#fbbf24',
      '#34d399',
      '#a855f7',
      '#fb7185',
      '#f97316',
      '#fef08a',
    ];

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const explode = (x: number, y: number, color: string) => {
      const count = 65 + Math.floor(Math.random() * 45);
      const secondColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.15;
        const speed = 1.8 + Math.random() * 6.2;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.013,
          color: i % 3 === 0 ? secondColor : color,
          size: 1.8 + Math.random() * 2.4,
          sparkle: Math.random() > 0.55,
        });
      }
    };

    const launchRocket = () => {
      const x = W * (0.12 + Math.random() * 0.76);
      const targetY = H * (0.12 + Math.random() * 0.42);
      const color = palette[Math.floor(Math.random() * palette.length)];
      rockets.push({
        x,
        y: H + 10,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -(11.5 + Math.random() * 4.5),
        targetY,
        color,
      });
    };

    const launchSalvo = () => {
      for (let i = 0; i < 6; i++) {
        setTimeout(() => launchRocket(), i * 110);
      }
    };

    burstFnRef.current = launchSalvo;
    launchSalvo();

    const intervalId = window.setInterval(() => {
      launchRocket();
      if (Math.random() > 0.4) launchRocket();
    }, 520);

    let animId = 0;
    const render = () => {
      animId = requestAnimationFrame(render);
      // Translucent trail fade
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, W, H);

      ctx.globalCompositeOperation = 'lighter';

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -1.2) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.085;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.sparkle && Math.random() > 0.6 ? 0.35 : 1;
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(intervalId);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/78 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      {/* Fullscreen Fireworks Canvas */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 h-full w-full" />

      {/* Center Enlarged Photo Card */}
      <div
        className="relative z-10 max-w-xl w-full rounded-3xl bg-slate-900/90 border-2 border-amber-400/60 shadow-[0_0_60px_rgba(251,191,36,0.35)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-20 rounded-full bg-slate-950/75 p-2 text-white hover:bg-slate-800 transition"
          aria-label="Close Easter Egg"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative bg-slate-950">
          <img
            src="./photos/xu-junhuai.jpg"
            alt="许俊怀 / Junhuai Xu"
            className="w-full max-h-[62vh] object-contain"
          />
        </div>

        <div className="p-5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-slate-900 via-indigo-950/90 to-slate-900 text-white">
          <div className="text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>ENPG EASTER EGG UNLOCKED</span>
            </div>
            <h3 className="text-lg font-bold mt-0.5">
              {t('许俊怀 · 博士顺利毕业 & 国家奖学金！', 'Junhuai Xu · Ph.D. & National Scholarship!')}
            </h3>
          </div>

          <button
            onClick={() => burstFnRef.current?.()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-pink-500 px-4 py-2 text-xs font-bold text-white shadow-lg hover:brightness-110 transition shrink-0"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('再放一波烟花', 'More Fireworks!')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
