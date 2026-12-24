import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface AnimatedEnpgLogoProps {
  className?: string;
  interactive?: boolean;
}

interface BeamPulse {
  x: number; // normalized [0..1]
  speed: number;
  active: boolean;
}

interface SecondaryRay {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
}

interface CollisionTrack {
  x: number;
  y: number;
  vx: number;
  vy: number;
  curve: number;
  color: string;
  life: number;
  maxLife: number;
  history: Array<{ x: number; y: number }>;
}

interface ShockRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  color: string;
  life: number;
  maxLife: number;
}

// Normalized physical anchor coordinates calibrated to 1344x756 logo-enpg-hd.jpg
const ANCHORS = {
  beamY: 0.567,
  beamStartX: 0.172,
  targetX: 0.5,
  detectorXs: [0.630, 0.648, 0.664, 0.690, 0.715, 0.733, 0.750],
  detectorColors: ['#e879f9', '#f87171', '#4ade80', '#e879f9', '#4ade80', '#f87171', '#e879f9'],
  detectorHalfH: 0.046,
  greenNucleus: { x: 0.312, y: 0.708 },
  pinkNucleus: { x: 0.391, y: 0.708 },
  collisionMid: { x: 0.3515, y: 0.708 },
  leftArrowStartX: 0.178,
  leftArrowEndX: 0.254,
  rightArrowStartX: 0.526,
  rightArrowEndX: 0.448,
};

export const AnimatedEnpgLogo: React.FC<AnimatedEnpgLogoProps> = ({
  className = 'w-full',
  interactive = true,
}) => {
  const { theme } = useApp();
  const isLight = theme === 'light';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const triggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const paletteBeam = isLight ? 'rgba(2, 132, 199,' : 'rgba(56, 189, 248,';
    const paletteHeadCore = isLight ? '#0369a1' : '#ffffff';
    const paletteTarget = isLight ? 'rgba(220, 38, 38,' : 'rgba(248, 113, 113,';
    const palettePurpleRing = isLight ? 'rgba(147, 51, 234,' : 'rgba(192, 132, 252,';
    const paletteGreenRing = isLight ? 'rgba(22, 163, 74,' : 'rgba(74, 222, 128,';
    const paletteTracks = isLight
      ? ['#16a34a', '#c026d3', '#0284c7', '#9333ea', '#059669']
      : ['#4ade80', '#e879f9', '#38bdf8', '#f0abfc', '#86efac'];
    const paletteRays = isLight
      ? ['#0284c7', '#c026d3', '#16a34a']
      : ['#38bdf8', '#e879f9', '#4ade80'];
    const detColors = isLight
      ? ['#c026d3', '#dc2626', '#16a34a', '#c026d3', '#16a34a', '#dc2626', '#c026d3']
      : ANCHORS.detectorColors;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let beamTimer = 0.4;
    let collisionTimer = 1.6;
    let targetFlash = 0;
    const detectorGlow = ANCHORS.detectorXs.map(() => 0);

    const beamPulses: BeamPulse[] = [];
    const secondaryRays: SecondaryRay[] = [];
    const collisionTracks: CollisionTrack[] = [];
    const shockRings: ShockRing[] = [];

    const spawnBeamPulse = () => {
      beamPulses.push({
        x: ANCHORS.beamStartX,
        speed: 0.34,
        active: true,
      });
    };

    const spawnTargetImpact = () => {
      targetFlash = 1.0;
      shockRings.push({
        x: ANCHORS.targetX,
        y: ANCHORS.beamY,
        r: 0.006,
        maxR: 0.048,
        color: paletteTarget,
        life: 0,
        maxLife: 0.55,
      });

      // Forward secondary particles traversing the 7 detector modules
      for (let i = 0; i < 3; i++) {
        secondaryRays.push({
          x: ANCHORS.targetX + 0.008,
          y: ANCHORS.beamY + (i - 1) * 0.006,
          vx: 0.32 + i * 0.04,
          vy: (i - 1) * 0.018,
          color: paletteRays[i],
          life: 0,
          maxLife: 0.95,
        });
      }
    };

    const spawnNucleiCollision = () => {
      const { x, y } = ANCHORS.collisionMid;
      shockRings.push(
        {
          x,
          y,
          r: 0.005,
          maxR: 0.095,
          color: palettePurpleRing,
          life: 0,
          maxLife: 0.85,
        },
        {
          x,
          y,
          r: 0.004,
          maxR: 0.062,
          color: paletteGreenRing,
          life: 0,
          maxLife: 0.65,
        }
      );

      const count = 14;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 0.09 + Math.random() * 0.09;
        collisionTracks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 1.45,
          curve: (Math.random() - 0.5) * 2.2,
          color: paletteTracks[i % paletteTracks.length],
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          history: [{ x, y }],
        });
      }
    };

    triggerRef.current = () => {
      spawnBeamPulse();
      spawnNucleiCollision();
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Periodic beam & collision triggers
      beamTimer -= dt;
      if (beamTimer <= 0) {
        spawnBeamPulse();
        beamTimer = 1.65;
      }

      collisionTimer -= dt;
      if (collisionTimer <= 0) {
        spawnNucleiCollision();
        collisionTimer = 3.4;
      }

      // 1. Subtle orbiting nucleon glints inside the two colliding nuclei
      const orbitA = elapsed * 2.6;
      const orbitB = -elapsed * 2.6 + 1.2;
      const drawOrbitGlint = (
        cxNorm: number,
        cyNorm: number,
        angle: number,
        color: string
      ) => {
        const rx = 0.029 * w;
        const ry = 0.052 * h;
        const gx = cxNorm * w + Math.cos(angle) * rx;
        const gy = cyNorm * h + Math.sin(angle) * ry * 0.62;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * 0.014);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, w * 0.014, 0, Math.PI * 2);
        ctx.fill();
      };

      drawOrbitGlint(ANCHORS.greenNucleus.x, ANCHORS.greenNucleus.y, orbitA, 'rgba(74,222,128,0.85)');
      drawOrbitGlint(ANCHORS.greenNucleus.x, ANCHORS.greenNucleus.y, orbitA + Math.PI, 'rgba(134,239,172,0.55)');
      drawOrbitGlint(ANCHORS.pinkNucleus.x, ANCHORS.pinkNucleus.y, orbitB, 'rgba(232,121,249,0.85)');
      drawOrbitGlint(ANCHORS.pinkNucleus.x, ANCHORS.pinkNucleus.y, orbitB + Math.PI, 'rgba(240,171,252,0.55)');

      // 2. Subtle momentum flow particles along left green & right pink collision arrows
      const arrowPhase = (elapsed * 0.85) % 1;
      const drawArrowDot = (xNorm: number, yNorm: number, color: string) => {
        const px = xNorm * w;
        const py = yNorm * h;
        const r = w * 0.011;
        const g = ctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.4, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      };
      const lx = ANCHORS.leftArrowStartX + (ANCHORS.leftArrowEndX - ANCHORS.leftArrowStartX) * arrowPhase;
      const rxArrow = ANCHORS.rightArrowStartX + (ANCHORS.rightArrowEndX - ANCHORS.rightArrowStartX) * arrowPhase;
      drawArrowDot(lx, ANCHORS.greenNucleus.y, 'rgba(74,222,128,0.75)');
      drawArrowDot(rxArrow, ANCHORS.pinkNucleus.y, 'rgba(232,121,249,0.75)');

      // 3. Beam pulses flying left -> red target dot
      for (let i = beamPulses.length - 1; i >= 0; i--) {
        const p = beamPulses[i];
        p.x += p.speed * dt;
        if (p.x >= ANCHORS.targetX) {
          spawnTargetImpact();
          beamPulses.splice(i, 1);
          continue;
        }
        const px = p.x * w;
        const py = ANCHORS.beamY * h;
        const tailLen = w * 0.055;

        const trail = ctx.createLinearGradient(px - tailLen, py, px, py);
        trail.addColorStop(0, `${paletteBeam}0)`);
        trail.addColorStop(0.65, `${paletteBeam}0.75)`);
        trail.addColorStop(1, paletteHeadCore);
        ctx.strokeStyle = trail;
        ctx.lineWidth = Math.max(2, h * 0.008);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(Math.max(ANCHORS.beamStartX * w, px - tailLen), py);
        ctx.lineTo(px, py);
        ctx.stroke();

        const head = ctx.createRadialGradient(px, py, 0, px, py, w * 0.015);
        head.addColorStop(0, paletteHeadCore);
        head.addColorStop(0.35, `${paletteBeam}0.9)`);
        head.addColorStop(1, `${paletteBeam}0)`);
        ctx.fillStyle = head;
        ctx.beginPath();
        ctx.arc(px, py, w * 0.015, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Red target flash glow
      if (targetFlash > 0.01) {
        targetFlash = Math.max(0, targetFlash - dt * 2.4);
        const tx = ANCHORS.targetX * w;
        const ty = ANCHORS.beamY * h;
        const tr = w * (0.022 + (1 - targetFlash) * 0.018);
        const tg = ctx.createRadialGradient(tx, ty, 0, tx, ty, tr);
        tg.addColorStop(0, `rgba(255,255,255,${targetFlash * 0.9})`);
        tg.addColorStop(0.4, `rgba(248,113,113,${targetFlash * 0.75})`);
        tg.addColorStop(1, 'rgba(248,113,113,0)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, ty, tr, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Secondary rays traversing detector stack & lighting modules
      for (let i = secondaryRays.length - 1; i >= 0; i--) {
        const r = secondaryRays[i];
        r.life += dt;
        const prevX = r.x;
        r.x += r.vx * dt;
        r.y += r.vy * dt;

        // Check crossing each detector module
        ANCHORS.detectorXs.forEach((dx, idx) => {
          if (prevX <= dx && r.x >= dx) {
            detectorGlow[idx] = 1.0;
          }
        });

        if (r.life >= r.maxLife || r.x > 0.81) {
          secondaryRays.splice(i, 1);
          continue;
        }
        const alpha = 1 - r.life / r.maxLife;
        const px = r.x * w;
        const py = r.y * h;
        const g = ctx.createRadialGradient(px, py, 0, px, py, w * 0.01);
        g.addColorStop(0, `rgba(255,255,255,${alpha * 0.9})`);
        g.addColorStop(0.5, r.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, w * 0.01, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Detector module triggered readout pulses
      ANCHORS.detectorXs.forEach((dx, idx) => {
        if (detectorGlow[idx] > 0.01) {
          detectorGlow[idx] = Math.max(0, detectorGlow[idx] - dt * 2.8);
          const alpha = detectorGlow[idx];
          const cx = dx * w;
          const cy = ANCHORS.beamY * h;
          const bw = w * 0.014;
          const bh = h * ANCHORS.detectorHalfH * 2;
          ctx.save();
          ctx.globalAlpha = alpha * (isLight ? 0.42 : 0.55);
          ctx.fillStyle = detColors[idx];
          ctx.shadowColor = detColors[idx];
          ctx.shadowBlur = w * 0.015;
          ctx.fillRect(cx - bw / 2, cy - bh / 2, bw, bh);
          ctx.restore();
        }
      });

      // 6. Shock rings (target & collision vertex)
      for (let i = shockRings.length - 1; i >= 0; i--) {
        const s = shockRings[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          shockRings.splice(i, 1);
          continue;
        }
        const prog = s.life / s.maxLife;
        const radius = (s.r + (s.maxR - s.r) * (1 - Math.pow(1 - prog, 2))) * w;
        const alpha = (1 - prog) * 0.72;
        ctx.strokeStyle = `${s.color}${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(1.2, w * 0.0022 * (1 - prog * 0.5));
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. Curved secondary collision tracks radiating from green+pink overlap
      for (let i = collisionTracks.length - 1; i >= 0; i--) {
        const tr = collisionTracks[i];
        tr.life += dt;
        if (tr.life >= tr.maxLife) {
          collisionTracks.splice(i, 1);
          continue;
        }
        // Mild magnetic-field curvature
        const cosC = Math.cos(tr.curve * dt);
        const sinC = Math.sin(tr.curve * dt);
        const nvx = tr.vx * cosC - tr.vy * sinC;
        const nvy = tr.vx * sinC + tr.vy * cosC;
        tr.vx = nvx * 0.985;
        tr.vy = nvy * 0.985;
        tr.x += tr.vx * dt;
        tr.y += tr.vy * dt;
        tr.history.push({ x: tr.x, y: tr.y });
        if (tr.history.length > 12) tr.history.shift();

        const alpha = Math.pow(1 - tr.life / tr.maxLife, 1.3);
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = Math.max(1.2, w * 0.0018);
        ctx.lineCap = 'round';
        ctx.beginPath();
        tr.history.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x * w, pt.y * h);
          else ctx.lineTo(pt.x * w, pt.y * h);
        });
        ctx.stroke();

        // Tiny bright particle tip
        ctx.fillStyle = isLight ? tr.color : '#ffffff';
        ctx.beginPath();
        ctx.arc(tr.x * w, tr.y * h, Math.max(1.3, w * 0.0022), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isLight]);

  return (
    <div
      onClick={interactive ? () => triggerRef.current?.() : undefined}
      title={interactive ? '点击触发高能束流打靶与双核对撞 / Click to trigger beam impact & collision' : undefined}
      className={`relative aspect-video overflow-hidden rounded-xl select-none transition-colors ${
        isLight ? 'bg-transparent' : 'bg-[#070d1b]'
      } ${interactive ? 'cursor-pointer' : ''} ${className}`}
    >
      <img
        src={isLight ? './logo-enpg-light.png' : './logo-enpg-hd.jpg'}
        alt="ENPG — Experimental Nuclear Physics Group, Tsinghua University"
        className="h-full w-full object-contain pointer-events-none"
      />
      <canvas
        ref={canvasRef}
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          isLight ? '' : 'mix-blend-screen'
        }`}
      />
    </div>
  );
};
