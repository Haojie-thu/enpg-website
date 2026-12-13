import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface NodeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  r: number;
  color: string;
}

export const SciTechBackground: React.FC = () => {
  const { theme } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = window.innerWidth;
    let H = window.innerHeight;

    let nodes: NodeParticle[] = [];
    const buildNodes = () => {
      // Keep particle count light for crisp aesthetics & smooth 60fps
      const count = Math.min(46, Math.max(24, Math.floor((W * H) / 36000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1.4 + Math.random() * 1.6,
        hue: Math.random() > 0.45 ? 198 : 275, // Tech cyan & Tsinghua purple
      }));
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    };
    resize();
    window.addEventListener('resize', resize);

    const mouse = { x: -9999, y: -9999, active: false };
    const sparks: TrailSpark[] = [];
    let lastSparkTs = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      const now = performance.now();
      if (now - lastSparkTs > 38) {
        lastSparkTs = now;
        const isDark = themeRef.current === 'dark';
        const palette = isDark
          ? ['#38bdf8', '#818cf8', '#c084fc']
          : ['#660874', '#0284c7', '#6366f1'];
        sparks.push({
          x: e.clientX + (Math.random() - 0.5) * 8,
          y: e.clientY + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9 - 0.25,
          alpha: isDark ? 0.65 : 0.48,
          r: 1.4 + Math.random() * 1.6,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
        if (sparks.length > 28) sparks.shift();
      }
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    let animId = 0;
    let t = 0;
    let lastFrameTs = 0;
    const FRAME_INTERVAL_MS = 33; // ~30 fps is smooth for slow ambient drift and halves CPU usage

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (document.hidden) return;
      if (now - lastFrameTs < FRAME_INTERVAL_MS) return;
      lastFrameTs = now;
      t += 0.008;

      const isDark = themeRef.current === 'dark';
      ctx.clearRect(0, 0, W, H);

      // 1. Subtle slow-rotating orbital tech rings in upper-right & lower-left corners
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.07)' : 'rgba(102, 8, 116, 0.06)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.translate(W * 0.88, H * 0.22);
      ctx.rotate(t);
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-t * 1.7);
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 2. Soft cursor magnetic halo (non-intrusive)
      if (mouse.active) {
        const halo = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 145);
        if (isDark) {
          halo.addColorStop(0, 'rgba(56, 189, 248, 0.12)');
          halo.addColorStop(0.5, 'rgba(139, 92, 246, 0.05)');
          halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
          halo.addColorStop(0, 'rgba(102, 8, 116, 0.08)');
          halo.addColorStop(0.5, 'rgba(2, 132, 199, 0.04)');
          halo.addColorStop(1, 'rgba(2, 132, 199, 0)');
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 145, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Particle constellation drift + mouse interaction lines
      const linkDist = 135;
      const linkDistSq = linkDist * linkDist;
      const mouseLinkDist = 165;
      const mouseLinkDistSq = mouseLinkDist * mouseLinkDist;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * 1.8;
        n.y += n.vy * 1.8;

        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;

        // Gentle magnetic attraction toward cursor
        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < mouseLinkDistSq && distSq > 324) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / mouseLinkDist) * (isDark ? 0.32 : 0.24);
            ctx.strokeStyle = isDark
              ? `rgba(56, 189, 248, ${lineAlpha})`
              : `rgba(102, 8, 116, ${lineAlpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();

            // Subtle drift toward cursor
            n.x += (dx / dist) * 0.22;
            n.y += (dy / dist) * 0.22;
          }
        }

        // Pairwise constellation links (squared-distance reject before sqrt)
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < linkDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / linkDist) * (isDark ? 0.16 : 0.11);
            ctx.strokeStyle = isDark
              ? `rgba(125, 211, 252, ${alpha})`
              : `rgba(79, 70, 229, ${alpha})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        // Draw particle dot
        ctx.fillStyle = isDark
          ? `hsla(${n.hue}, 88%, 68%, 0.45)`
          : `hsla(${n.hue}, 72%, 42%, 0.32)`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Micro cursor trail sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.022;
        if (s.alpha <= 0.01) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
