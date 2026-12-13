import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FullscreenButton } from './FullscreenButton';

interface DomNode {
  x: number;
  y: number;
  stringIdx: number;
  depthIdx: number;
  hitTime: number; // <0 means not hit yet
  hitIntensity: number;
  hitColor: string;
}

interface Dust {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

export const NeutrinoCherenkovCanvas: React.FC = () => {
  const { t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hud, setHud] = useState({ energy: '14.8 GeV', zenith: '118.4°', hits: 18 });
  const triggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let W = 960;
    let H = 440;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let bgGradient: CanvasGradient | null = null;
    const rebuildGradient = () => {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#04122b');
      bg.addColorStop(0.55, '#030b1c');
      bg.addColorStop(1, '#020612');
      bgGradient = bg;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(320, rect.width);
      H = Math.max(320, rect.height);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildGradient();
      buildDoms();
    };

    let doms: DomNode[] = [];
    const buildDoms = () => {
      doms = [];
      const cols = 7;
      const rows = 5;
      const padX = W * 0.12;
      const padTop = H * 0.14;
      const padBot = H * 0.86;
      for (let c = 0; c < cols; c++) {
        const sx = padX + (c / (cols - 1)) * (W - padX * 2);
        const depthScale = 0.85 + 0.15 * Math.sin(c * 1.1);
        for (let r = 0; r < rows; r++) {
          const sy = padTop + (r / (rows - 1)) * (padBot - padTop) * depthScale + (c % 2) * 10;
          doms.push({
            x: sx,
            y: sy,
            stringIdx: c,
            depthIdx: r,
            hitTime: -1,
            hitIntensity: 0,
            hitColor: '#38bdf8',
          });
        }
      }
    };

    const dust: Dust[] = Array.from({ length: 55 }, () => ({
      x: Math.random() * 1000,
      y: Math.random() * 480,
      r: 0.7 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 8,
      vy: -3 - Math.random() * 7,
      alpha: 0.15 + Math.random() * 0.35,
    }));

    // Active Neutrino Event State
    let evt = {
      t: 0,
      vx: 160,
      vy: 300,
      angle: -0.34,
      speed: 390, // px/sec
      coneHalfAngle: 0.42, // Cherenkov angle ~41 deg in water (projected)
      length: 760,
      hitCount: 0,
    };

    const hitPalette = ['#38bdf8', '#22d3ee', '#a855f7', '#f472b6', '#fbbf24'];

    const spawnEvent = () => {
      const fromLeft = Math.random() > 0.25;
      const vx = fromLeft ? W * (0.14 + Math.random() * 0.18) : W * (0.68 + Math.random() * 0.18);
      const vy = H * (0.35 + Math.random() * 0.42);
      const baseAngle = fromLeft ? -0.45 + Math.random() * 0.55 : Math.PI - 0.35 + Math.random() * 0.55;

      evt = {
        t: 0,
        vx,
        vy,
        angle: baseAngle,
        speed: W * 0.46,
        coneHalfAngle: 0.36,
        length: W * 0.85,
        hitCount: 0,
      };
      doms.forEach((d) => {
        d.hitTime = -1;
        d.hitIntensity = 0;
      });
      setHud({
        energy: `${(6.5 + Math.random() * 38).toFixed(1)} GeV`,
        zenith: `${(92 + Math.random() * 68).toFixed(1)}°`,
        hits: 0,
      });
    };

    triggerRef.current = spawnEvent;
    resize();
    spawnEvent();
    window.addEventListener('resize', resize);

    let animId = 0;
    let last = performance.now();
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) last = performance.now();
      },
      { rootMargin: '120px' }
    );
    observer.observe(canvas);

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      evt.t += dt;

      // 1. Deep-sea sapphire sci-fi gradient background (cached on resize)
      ctx.fillStyle = bgGradient ?? '#030b1c';
      ctx.fillRect(0, 0, W, H);

      // Subtle holographic sonar grid (batched into a single draw call)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let gx = 0; gx < W; gx += 48) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
      }
      for (let gy = 0; gy < H; gy += 48) {
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
      }
      ctx.stroke();

      // 2. Floating deep-sea particles
      for (const p of dust) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.y < -10) {
          p.y = H + 10;
          p.x = Math.random() * W;
        }
        ctx.fillStyle = `rgba(125, 211, 252, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x % W, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Vertical Mooring Strings
      const cols = 7;
      const padX = W * 0.12;
      for (let c = 0; c < cols; c++) {
        const sx = padX + (c / (cols - 1)) * (W - padX * 2);
        const sg = ctx.createLinearGradient(sx, 0, sx, H);
        sg.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
        sg.addColorStop(0.5, 'rgba(56, 189, 248, 0.24)');
        sg.addColorStop(1, 'rgba(56, 189, 248, 0.06)');
        ctx.strokeStyle = sg;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(sx, 20);
        ctx.lineTo(sx, H - 14);
        ctx.stroke();
      }

      // 4. Incoming Neutrino Dashed Track -> Vertex -> Cherenkov Light Cone
      const dirX = Math.cos(evt.angle);
      const dirY = Math.sin(evt.angle);
      const perpX = -dirY;
      const perpY = dirX;

      const preDur = 0.55;
      if (evt.t < preDur) {
        const f = evt.t / preDur;
        const startX = evt.vx - dirX * 220;
        const startY = evt.vy - dirY * 220;
        const curX = startX + (evt.vx - startX) * f;
        const curY = startY + (evt.vy - startY) * f;

        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(curX, curY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(curX, curY, 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const tPost = evt.t - preDur;
        const travel = Math.min(evt.length, tPost * evt.speed);
        const headX = evt.vx + dirX * travel;
        const headY = evt.vy + dirY * travel;

        // Fade out gently after 3.2s
        const fade = tPost > 2.6 ? Math.max(0, 1 - (tPost - 2.6) / 1.1) : 1;

        // Keep faint incoming neutrino line
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = `rgba(251, 191, 36, ${0.42 * fade})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(evt.vx - dirX * 220, evt.vy - dirY * 220);
        ctx.lineTo(evt.vx, evt.vy);
        ctx.stroke();
        ctx.restore();

        // Cherenkov cone polygon
        const coneSpan = travel * Math.tan(evt.coneHalfAngle);
        const wing1X = headX + perpX * coneSpan;
        const wing1Y = headY + perpY * coneSpan;
        const wing2X = headX - perpX * coneSpan;
        const wing2Y = headY - perpY * coneSpan;

        const coneGrad = ctx.createLinearGradient(evt.vx, evt.vy, headX, headY);
        coneGrad.addColorStop(0, `rgba(56, 189, 248, ${0.52 * fade})`);
        coneGrad.addColorStop(0.55, `rgba(6, 182, 212, ${0.22 * fade})`);
        coneGrad.addColorStop(1, `rgba(14, 165, 233, ${0.03 * fade})`);

        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(evt.vx, evt.vy);
        ctx.lineTo(wing1X, wing1Y);
        ctx.lineTo(wing2X, wing2Y);
        ctx.closePath();
        ctx.fill();

        // Cherenkov shockwave wavefront rings
        for (let r = 0; r < 3; r++) {
          const frac = Math.max(0, (travel - r * 110) / evt.length);
          if (frac <= 0.05) continue;
          const dist = frac * evt.length;
          const cx = evt.vx + dirX * dist;
          const cy = evt.vy + dirY * dist;
          const span = dist * Math.tan(evt.coneHalfAngle);
          ctx.strokeStyle = `rgba(125, 211, 252, ${0.38 * fade * (1 - r * 0.25)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(4, span * 0.22), Math.max(8, span), evt.angle, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Core relativistic lepton track
        ctx.save();
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = `rgba(224, 242, 254, ${0.95 * fade})`;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(evt.vx, evt.vy);
        ctx.lineTo(headX, headY);
        ctx.stroke();
        ctx.restore();

        // Interaction vertex burst
        const burstR = 12 + Math.min(28, tPost * 42);
        const vGrad = ctx.createRadialGradient(evt.vx, evt.vy, 1, evt.vx, evt.vy, burstR);
        vGrad.addColorStop(0, `rgba(254, 240, 138, ${0.95 * fade})`);
        vGrad.addColorStop(0.4, `rgba(56, 189, 248, ${0.55 * fade})`);
        vGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = vGrad;
        ctx.beginPath();
        ctx.arc(evt.vx, evt.vy, burstR, 0, Math.PI * 2);
        ctx.fill();

        // Check DOM illumination by Cherenkov cone
        let newHits = 0;
        for (const d of doms) {
          if (d.hitTime < 0) {
            const dx = d.x - evt.vx;
            const dy = d.y - evt.vy;
            const proj = dx * dirX + dy * dirY;
            const perp = Math.abs(dx * perpX + dy * perpY);
            if (proj > 12 && proj <= travel && perp <= proj * Math.tan(evt.coneHalfAngle) + 18) {
              d.hitTime = tPost;
              d.hitIntensity = 1;
              const colIdx = Math.min(hitPalette.length - 1, Math.floor((proj / evt.length) * hitPalette.length));
              d.hitColor = hitPalette[colIdx];
              newHits++;
            }
          }
        }
        if (newHits > 0) {
          evt.hitCount += newHits;
          setHud((prev) => ({ ...prev, hits: evt.hitCount }));
        }

        if (tPost > 4.0) {
          spawnEvent();
        }
      }

      // 5. Render Optical Modules (DOMs) with Hit Timing Ripples
      for (const d of doms) {
        if (d.hitTime >= 0) {
          const age = Math.max(0, evt.t - preDur - d.hitTime);
          d.hitIntensity = Math.max(0.25, 1 - age * 0.35);

          // Expanding glowing trigger ripple
          const rippleR = 9 + Math.min(34, age * 46);
          const rippleAlpha = Math.max(0, 0.75 - age * 0.6);
          if (rippleAlpha > 0.02) {
            ctx.strokeStyle = d.hitColor;
            ctx.globalAlpha = rippleAlpha;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(d.x, d.y, rippleR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
          }

          // Illuminated DOM glow
          const glow = ctx.createRadialGradient(d.x, d.y, 1, d.x, d.y, 20);
          glow.addColorStop(0, '#ffffff');
          glow.addColorStop(0.35, d.hitColor);
          glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.fillStyle = glow;
          ctx.globalAlpha = d.hitIntensity;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          // Glass sphere core
          ctx.fillStyle = d.hitColor;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 6.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          // Standby DOM sphere
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(d.x, d.y, 4.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    };

    animId = requestAnimationFrame(render);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div ref={containerRef} className="rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#040812] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
          <Radio className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span>
            {t(
              '深海中微子切伦科夫光锥实时动态模拟（点击画布触发新事例）',
              'Live Deep-Sea Neutrino Cherenkov Cone Simulation (Click canvas for new event)'
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => triggerRef.current?.()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#660874] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#52065e] transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('发射中微子事例', 'Fire Neutrino Event')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      <div className="relative w-full h-[380px] sm:h-[430px] cursor-pointer" onClick={() => triggerRef.current?.()}>
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Data HUD Overlay */}
        <div className="pointer-events-none absolute top-3 left-3 rounded-lg bg-slate-950/90 border border-slate-700 px-3 py-2 text-[11px] font-mono text-slate-200 space-y-0.5">
          <div className="text-cyan-300 font-semibold">DEEP-SEA ARRAY · -3500 m</div>
          <div>E_ν ≈ {hud.energy} · θ_zenith ≈ {hud.zenith}</div>
          <div>DOM Triggered: <span className="text-amber-300 font-bold">{hud.hits}</span></div>
        </div>

        <div className="pointer-events-none absolute bottom-3 right-3 rounded-lg bg-slate-950/90 border border-slate-800 px-2.5 py-1 text-[10px] font-mono text-slate-300">
          {t('颜色编码：青 → 紫 → 金 表示切伦科夫光子到达时间序列', 'Color coding: Cyan → Purple → Gold = Cherenkov Photon Arrival Time')}
        </div>
      </div>
    </div>
  );
};
