import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Orbit, RotateCcw, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  membersData,
  Member,
  researchDomainStars,
  ResearchDomainId,
  ResearchDomainStar,
} from '../data/members';
import { FullscreenButton } from './FullscreenButton';

type SelectionTarget =
  | { type: 'star'; id: ResearchDomainId }
  | { type: 'planet'; id: string }
  | { type: 'satellite'; memberId: string; index: number };

interface BgStar {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
}

interface PlanetLayout {
  member: Member;
  /** Anchor normalized coords in [0..1, 0..1] */
  nx: number;
  ny: number;
  radius: number;
  color: string;
  isAlumni: boolean;
  orbitPhase: number;
  orbitAmp: number;
}

interface SatelliteRender {
  memberId: string;
  index: number;
  labelZh: string;
  labelEn: string;
  x: number;
  y: number;
  r: number;
}

const PLANET_COLORS: Record<string, string> = {
  'wei-xiaobao': '#2dd4bf',
  'qin-zhi': '#818cf8',
  'xiao-sheng': '#c084fc',
  'zhou-yan': '#38bdf8',
  'xu-junhuai': '#fbbf24',
  'zhang-haojie': '#60a5fa',
  'tian-baiting': '#fb7185',
  'zou-renjie': '#a78bfa',
  'yang-haoran': '#818cf8',
  'yao-ruijian': '#34d399',
};

/** Hand-tuned normalized coordinates for clean, non-overlapping orbital composition */
const ACTIVE_PLANET_ANCHORS: Record<string, { nx: number; ny: number }> = {
  // Around CSHINE (0.27, 0.36)
  'wei-xiaobao': { nx: 0.14, ny: 0.22 },
  'xiao-sheng': { nx: 0.33, ny: 0.15 },
  'zou-renjie': { nx: 0.12, ny: 0.45 },

  // Multi-star bridge planets (CSHINE <-> CEE <-> Neutrino)
  'zhang-haojie': { nx: 0.49, ny: 0.31 },
  'xu-junhuai': { nx: 0.50, ny: 0.50 },

  // Around CEE (0.72, 0.34)
  'qin-zhi': { nx: 0.84, ny: 0.21 },
  'yang-haoran': { nx: 0.86, ny: 0.46 },

  // Around Neutrino (0.56, 0.74)
  'zhou-yan': { nx: 0.44, ny: 0.84 },
  'yao-ruijian': { nx: 0.71, ny: 0.82 },

  // Around SAMURAI (0.19, 0.74)
  'tian-baiting': { nx: 0.14, ny: 0.89 },
};

const ALUMNI_PLANET_ANCHORS: Record<string, { nx: number; ny: number }> = {
  'wang-yijie': { nx: 0.21, ny: 0.14 },
  'si-dawei': { nx: 0.38, ny: 0.62 },
  'zhang-boyuan': { nx: 0.24, ny: 0.57 },
  'qin-yuhao': { nx: 0.08, ny: 0.33 },
  'guo-dong': { nx: 0.55, ny: 0.18 },
  'diao-xinyue': { nx: 0.39, ny: 0.22 },
  'guan-fenhai': { nx: 0.24, ny: 0.24 },
  'wu-qianghua': { nx: 0.17, ny: 0.53 },
  'zhang-yan': { nx: 0.29, ny: 0.48 },
  'lv-liming': { nx: 0.73, ny: 0.16 },
};

export const ResearchGalaxyMap: React.FC = () => {
  const { lang, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [hovered, setHovered] = useState<SelectionTarget | null>(null);
  const [locked, setLocked] = useState<SelectionTarget | null>(null);
  const [showAlumni, setShowAlumni] = useState(true);

  const hoveredRef = useRef<SelectionTarget | null>(null);
  const lockedRef = useRef<SelectionTarget | null>(null);
  const showAlumniRef = useRef(true);
  const langRef = useRef(lang);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    lockedRef.current = locked;
  }, [locked]);

  useEffect(() => {
    showAlumniRef.current = showAlumni;
  }, [showAlumni]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const starMap = useMemo(() => {
    const map = new Map<ResearchDomainId, ResearchDomainStar>();
    researchDomainStars.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  const planets = useMemo<PlanetLayout[]>(() => {
    const list: PlanetLayout[] = [];
    membersData.forEach((m, idx) => {
      if (!m.projects || m.projects.length === 0) return;
      const isAlumni = m.role === 'alumni';
      const anchor = isAlumni ? ALUMNI_PLANET_ANCHORS[m.id] : ACTIVE_PLANET_ANCHORS[m.id];
      if (!anchor) return;
      list.push({
        member: m,
        nx: anchor.nx,
        ny: anchor.ny,
        radius: isAlumni ? 5.5 : m.role === 'postdoc' ? 12.5 : 10.5,
        color: isAlumni ? '#94a3b8' : PLANET_COLORS[m.id] ?? '#38bdf8',
        isAlumni,
        orbitPhase: idx * 1.15,
        orbitAmp: isAlumni ? 3.2 : 4.5,
      });
    });
    return list;
  }, []);

  const activeTarget = hovered ?? locked;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 800;
    let height = 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const bgStars: BgStar[] = Array.from({ length: 120 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.5 + Math.random() * 1.3,
      baseAlpha: 0.18 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4,
    }));

    const starRotation = new Map<ResearchDomainId, number>();
    const starFocusLerp = new Map<ResearchDomainId, number>();
    researchDomainStars.forEach((s) => {
      starRotation.set(s.id, Math.random() * Math.PI * 2);
      starFocusLerp.set(s.id, 0);
    });

    // Latest screen coordinates for accurate hit-testing
    const starCoords = new Map<ResearchDomainId, { x: number; y: number; r: number }>();
    const planetCoords = new Map<string, { x: number; y: number; r: number; isAlumni: boolean }>();
    let satelliteCoords: SatelliteRender[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(420, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const hitTest = (mx: number, my: number): SelectionTarget | null => {
      // 1. Check stars first
      for (const s of researchDomainStars) {
        const c = starCoords.get(s.id);
        if (!c) continue;
        const dx = mx - c.x;
        const dy = my - c.y;
        if (dx * dx + dy * dy <= (c.r + 14) * (c.r + 14)) {
          return { type: 'star', id: s.id };
        }
      }
      // 2. Check satellites
      for (const sat of satelliteCoords) {
        const dx = mx - sat.x;
        const dy = my - sat.y;
        if (dx * dx + dy * dy <= (sat.r + 10) * (sat.r + 10)) {
          return { type: 'satellite', memberId: sat.memberId, index: sat.index };
        }
      }
      // 3. Check active planets, then alumni
      for (const p of planets) {
        if (p.isAlumni && !showAlumniRef.current) continue;
        const c = planetCoords.get(p.member.id);
        if (!c) continue;
        const dx = mx - c.x;
        const dy = my - c.y;
        const hitR = c.isAlumni ? c.r + 8 : c.r + 11;
        if (dx * dx + dy * dy <= hitR * hitR) {
          return { type: 'planet', id: p.member.id };
        }
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = hitTest(mx, my);
      canvas.style.cursor = hit ? 'pointer' : 'default';
      setHovered((prev) => {
        if (!prev && !hit) return prev;
        if (prev && hit && prev.type === hit.type) {
          if (prev.type === 'star' && hit.type === 'star' && prev.id === hit.id) return prev;
          if (prev.type === 'planet' && hit.type === 'planet' && prev.id === hit.id) return prev;
          if (
            prev.type === 'satellite' &&
            hit.type === 'satellite' &&
            prev.memberId === hit.memberId &&
            prev.index === hit.index
          ) {
            return prev;
          }
        }
        return hit;
      });
    };

    const onPointerLeave = () => {
      setHovered(null);
      canvas.style.cursor = 'default';
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = hitTest(mx, my);
      if (!hit) {
        setLocked(null);
        return;
      }
      setLocked((prev) => {
        if (prev && prev.type === hit.type) {
          if (prev.type === 'star' && hit.type === 'star' && prev.id === hit.id) return null;
          if (prev.type === 'planet' && hit.type === 'planet' && prev.id === hit.id) return null;
          if (
            prev.type === 'satellite' &&
            hit.type === 'satellite' &&
            prev.memberId === hit.memberId &&
            prev.index === hit.index
          ) {
            return null;
          }
        }
        return hit;
      });
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('click', onClick);

    let animId = 0;
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(canvas);

    let lastTime = performance.now();

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (!isVisible) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const focus = hoveredRef.current ?? lockedRef.current;
      const currentLang = langRef.current;
      const visibleAlumni = showAlumniRef.current;

      // 1. Deep-space background
      ctx.fillStyle = '#050a14';
      ctx.fillRect(0, 0, width, height);

      // Subtle nebula depth centered around the 4 stars
      for (const s of researchDomainStars) {
        const sx = s.nx * width;
        const sy = s.ny * height;
        const grad = ctx.createRadialGradient(sx, sy, 8, sx, sy, Math.min(width, height) * 0.28);
        grad.addColorStop(0, s.glow.replace('0.55', '0.10'));
        grad.addColorStop(1, 'rgba(5, 10, 20, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.min(width, height) * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Background starfield
      for (const bs of bgStars) {
        const a = bs.baseAlpha * (0.65 + 0.35 * Math.sin(tSec * bs.speed + bs.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bs.x * width, bs.y * height, bs.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Determine highlighted sets
      const activeStars = new Set<ResearchDomainId>();
      const activePlanets = new Set<string>();
      let activeSatKey: string | null = null;

      if (focus) {
        if (focus.type === 'star') {
          activeStars.add(focus.id);
          planets.forEach((p) => {
            if (p.member.projects.includes(focus.id)) activePlanets.add(p.member.id);
          });
        } else if (focus.type === 'planet') {
          activePlanets.add(focus.id);
          const p = planets.find((item) => item.member.id === focus.id);
          p?.member.projects.forEach((pid) => activeStars.add(pid));
        } else if (focus.type === 'satellite') {
          activeSatKey = `${focus.memberId}:${focus.index}`;
          activePlanets.add(focus.memberId);
          const p = planets.find((item) => item.member.id === focus.memberId);
          p?.member.projects.forEach((pid) => activeStars.add(pid));
        }
      }

      // Compute current star & planet screen positions
      const starRadiusBase = Math.max(22, Math.min(28, width * 0.032));
      for (const s of researchDomainStars) {
        const isStarFocus = focus ? activeStars.has(s.id) : false;
        const prevLerp = starFocusLerp.get(s.id) ?? 0;
        const nextLerp = prevLerp + ((isStarFocus ? 1 : 0) - prevLerp) * 0.12;
        starFocusLerp.set(s.id, nextLerp);

        const spinSpeed = 0.22 + nextLerp * 0.95;
        starRotation.set(s.id, (starRotation.get(s.id) ?? 0) + dt * spinSpeed);

        starCoords.set(s.id, {
          x: s.nx * width,
          y: s.ny * height,
          r: starRadiusBase + nextLerp * 4,
        });
      }

      planetCoords.clear();
      for (const p of planets) {
        if (p.isAlumni && !visibleAlumni) continue;
        const driftX = Math.cos(tSec * 0.45 + p.orbitPhase) * p.orbitAmp;
        const driftY = Math.sin(tSec * 0.38 + p.orbitPhase) * p.orbitAmp;
        planetCoords.set(p.member.id, {
          x: p.nx * width + driftX,
          y: p.ny * height + driftY,
          r: p.radius,
          isAlumni: p.isAlumni,
        });
      }

      // 2. Draw orbital rings around each star
      for (const s of researchDomainStars) {
        const sc = starCoords.get(s.id)!;
        const fVal = starFocusLerp.get(s.id) ?? 0;
        const dim = focus && !activeStars.has(s.id) ? 0.15 : 1;

        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate((starRotation.get(s.id) ?? 0) * 0.35);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = (0.12 + fVal * 0.26) * dim;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(width, height) * 0.16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 3. Draw gravity connection lines between stars and planets
      for (const p of planets) {
        if (p.isAlumni && !visibleAlumni) continue;
        const pc = planetCoords.get(p.member.id);
        if (!pc) continue;

        for (const domainId of p.member.projects) {
          const sc = starCoords.get(domainId);
          const starMeta = starMap.get(domainId);
          if (!sc || !starMeta) continue;

          const isLinkActive =
            focus !== null && activeStars.has(domainId) && activePlanets.has(p.member.id);
          const isDimmed = focus !== null && !isLinkActive;

          // Subtle curved arc for visual elegance
          const midX = (sc.x + pc.x) * 0.5;
          const midY = (sc.y + pc.y) * 0.5;
          const dx = pc.x - sc.x;
          const dy = pc.y - sc.y;
          const curveOffset = p.member.projects.length > 1 ? 14 : 6;
          const len = Math.hypot(dx, dy) || 1;
          const cpx = midX - (dy / len) * curveOffset;
          const cpy = midY + (dx / len) * curveOffset;

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(sc.x, sc.y);
          ctx.quadraticCurveTo(cpx, cpy, pc.x, pc.y);

          if (isLinkActive) {
            ctx.strokeStyle = starMeta.color;
            ctx.lineWidth = p.isAlumni ? 1.35 : 2.1;
            ctx.globalAlpha = p.isAlumni ? 0.68 : 0.92;
            ctx.shadowColor = starMeta.color;
            ctx.shadowBlur = 10;
          } else {
            ctx.strokeStyle = starMeta.color;
            ctx.lineWidth = p.isAlumni ? 0.7 : 1.05;
            ctx.globalAlpha = isDimmed ? 0.05 : p.isAlumni ? 0.14 : 0.24;
          }
          ctx.stroke();
          ctx.restore();

          // Flowing energy pulse traveling along highlighted link
          if (isLinkActive) {
            const u = (tSec * 0.55 + p.orbitPhase * 0.25) % 1;
            const inv = 1 - u;
            const px = inv * inv * sc.x + 2 * inv * u * cpx + u * u * pc.x;
            const py = inv * inv * sc.y + 2 * inv * u * cpy + u * u * pc.y;
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = starMeta.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(px, py, p.isAlumni ? 2.1 : 3.0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // 4. Draw Satellites (secondary/theoretical directions orbiting around planets)
      satelliteCoords = [];
      for (const p of planets) {
        if (!p.member.satellites || p.member.satellites.length === 0) continue;
        const pc = planetCoords.get(p.member.id);
        if (!pc) continue;

        const isParentActive = focus ? activePlanets.has(p.member.id) : true;
        const orbitR = pc.r + 22;

        // Satellite orbit track
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.globalAlpha = isParentActive ? 0.42 : 0.08;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(pc.x, pc.y, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        p.member.satellites.forEach((sat, sIdx) => {
          const angle = tSec * 0.65 + p.orbitPhase + sIdx * Math.PI;
          const sx = pc.x + Math.cos(angle) * orbitR;
          const sy = pc.y + Math.sin(angle) * orbitR;
          const satKey = `${p.member.id}:${sIdx}`;
          const isSatHighlight = activeSatKey === satKey || (focus !== null && activePlanets.has(p.member.id));
          const satR = isSatHighlight ? 5.2 : 3.8;

          satelliteCoords.push({
            memberId: p.member.id,
            index: sIdx,
            labelZh: sat.labelZh,
            labelEn: sat.labelEn,
            x: sx,
            y: sy,
            r: satR,
          });

          ctx.save();
          ctx.globalAlpha = focus && !isParentActive ? 0.14 : 1;
          ctx.fillStyle = '#fbbf24';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = isSatHighlight ? 12 : 5;
          ctx.beginPath();
          ctx.arc(sx, sy, satR, 0, Math.PI * 2);
          ctx.fill();

          // Satellite label
          const label = currentLang === 'zh' ? sat.labelZh : sat.labelEn;
          ctx.shadowBlur = 0;
          ctx.font = isSatHighlight
            ? '600 11px ui-sans-serif, system-ui, sans-serif'
            : '500 10px ui-sans-serif, system-ui, sans-serif';
          ctx.fillStyle = isSatHighlight ? '#fde68a' : 'rgba(253, 230, 138, 0.72)';
          ctx.textAlign = 'center';
          ctx.fillText(label, sx, sy - satR - 5);
          ctx.restore();
        });
      }

      // 5. Draw Planets (Team Members)
      for (const p of planets) {
        if (p.isAlumni && !visibleAlumni) continue;
        const pc = planetCoords.get(p.member.id);
        if (!pc) continue;

        const isHighlight = focus ? activePlanets.has(p.member.id) : false;
        const isDimmed = focus !== null && !isHighlight;
        const drawR = pc.r + (isHighlight ? 2.6 : 0);

        ctx.save();
        ctx.globalAlpha = isDimmed ? 0.16 : 1;

        // Multi-project planets get a subtle outer orbital ring
        if (p.member.projects.length > 1 && !p.isAlumni) {
          ctx.save();
          ctx.translate(pc.x, pc.y);
          ctx.rotate(-0.35 + Math.sin(tSec * 0.5 + p.orbitPhase) * 0.08);
          ctx.strokeStyle = isHighlight ? '#ffffff' : p.color;
          ctx.globalAlpha = isDimmed ? 0.1 : isHighlight ? 0.85 : 0.45;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.ellipse(0, 0, drawR + 6, drawR * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Planet body with radial lighting
        const grad = ctx.createRadialGradient(
          pc.x - drawR * 0.35,
          pc.y - drawR * 0.35,
          1,
          pc.x,
          pc.y,
          drawR
        );
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, p.color);
        grad.addColorStop(1, '#0f172a');

        if (isHighlight) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 16;
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pc.x, pc.y, drawR, 0, Math.PI * 2);
        ctx.fill();

        // Crisp rim
        ctx.shadowBlur = 0;
        ctx.strokeStyle = isHighlight ? '#ffffff' : 'rgba(255,255,255,0.35)';
        ctx.lineWidth = isHighlight ? 1.5 : 0.8;
        ctx.stroke();

        // Member name label
        const showLabel = !p.isAlumni || isHighlight;
        if (showLabel) {
          const name = currentLang === 'zh' ? p.member.nameZh : p.member.nameEn;
          ctx.font = p.isAlumni
            ? '500 10.5px ui-sans-serif, system-ui, sans-serif'
            : isHighlight
            ? '700 12.5px ui-sans-serif, system-ui, sans-serif'
            : '600 11.5px ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = isHighlight ? '#ffffff' : p.isAlumni ? '#cbd5e1' : '#e2e8f0';
          ctx.fillText(name, pc.x, pc.y + drawR + 14);
        }
        ctx.restore();
      }

      // 6. Draw Research Domain Stars
      for (const s of researchDomainStars) {
        const sc = starCoords.get(s.id)!;
        const fVal = starFocusLerp.get(s.id) ?? 0;
        const rot = starRotation.get(s.id) ?? 0;
        const isDimmed = focus !== null && !activeStars.has(s.id);

        ctx.save();
        ctx.globalAlpha = isDimmed ? 0.22 : 1;

        // Outer corona glow
        const coronaR = sc.r * (2.2 + fVal * 0.75);
        const corona = ctx.createRadialGradient(sc.x, sc.y, sc.r * 0.4, sc.x, sc.y, coronaR);
        corona.addColorStop(0, s.glow);
        corona.addColorStop(0.55, s.glow.replace('0.55', '0.18'));
        corona.addColorStop(1, 'rgba(5,10,20,0)');
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, coronaR, 0, Math.PI * 2);
        ctx.fill();

        // Rotating precision ring & tick marks around star (accelerates on hover)
        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(rot);
        const ringR = sc.r + 8 + fVal * 4;
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = (0.45 + fVal * 0.5) * (isDimmed ? 0.22 : 1);
        ctx.lineWidth = 1.2 + fVal * 0.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // 4 cardinal orbital ticks
        for (let k = 0; k < 4; k++) {
          const ang = (k * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * (ringR - 3), Math.sin(ang) * (ringR - 3));
          ctx.lineTo(Math.cos(ang) * (ringR + 4 + fVal * 2), Math.sin(ang) * (ringR + 4 + fVal * 2));
          ctx.stroke();
        }
        ctx.restore();

        // Star core
        const coreGrad = ctx.createRadialGradient(
          sc.x - sc.r * 0.25,
          sc.y - sc.r * 0.25,
          2,
          sc.x,
          sc.y,
          sc.r
        );
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.45, s.color);
        coreGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = coreGrad;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 18 + fVal * 14;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2);
        ctx.fill();

        // Star title label
        ctx.shadowBlur = 0;
        ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(currentLang === 'zh' ? s.nameZh : s.nameEn, sc.x, sc.y + sc.r + 22);

        ctx.restore();
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, [planets, starMap]);

  // Resolve right-panel details
  const selectedStar =
    activeTarget?.type === 'star' ? starMap.get(activeTarget.id) ?? null : null;
  const selectedMember =
    activeTarget?.type === 'planet'
      ? membersData.find((m) => m.id === activeTarget.id) ?? null
      : activeTarget?.type === 'satellite'
      ? membersData.find((m) => m.id === activeTarget.memberId) ?? null
      : null;
  const selectedSatellite =
    activeTarget?.type === 'satellite' && selectedMember?.satellites
      ? selectedMember.satellites[activeTarget.index] ?? null
      : null;

  const starActiveMembers = selectedStar
    ? membersData.filter((m) => m.role !== 'alumni' && m.projects.includes(selectedStar.id))
    : [];
  const starAlumniMembers = selectedStar
    ? membersData.filter((m) => m.role === 'alumni' && m.projects.includes(selectedStar.id))
    : [];

  return (
    <div
      ref={containerRef}
      className="rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#050a14] flex flex-col"
    >
      {/* Top Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
          <Orbit className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span>
            {t(
              '悬停或点击恒星（研究方向）、行星（成员）与卫星（延伸课题）查看分工关联',
              'Hover or click stars (domains), planets (members), and satellites (sub-topics)'
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {researchDomainStars.map((s) => {
            const isSelected = activeTarget?.type === 'star' && activeTarget.id === s.id;
            return (
              <button
                key={s.id}
                onMouseEnter={() => setHovered({ type: 'star', id: s.id })}
                onMouseLeave={() => setHovered(null)}
                onClick={() =>
                  setLocked((prev) =>
                    prev?.type === 'star' && prev.id === s.id ? null : { type: 'star', id: s.id }
                  )
                }
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors border ${
                  isSelected
                    ? 'bg-[#660874] text-white border-[#660874]'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: s.color }}
                />
                <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
              </button>
            );
          })}

          <button
            onClick={() => setShowAlumni((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              showAlumni
                ? 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{t('校友小行星', 'Alumni')}</span>
          </button>

          {locked && (
            <button
              onClick={() => setLocked(null)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t('重置', 'Reset')}</span>
            </button>
          )}

          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      {/* Main Constellation Canvas + Right Info Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 relative bg-[#050a14]">
          <canvas ref={canvasRef} className="block w-full h-[460px] sm:h-[520px]" />

          {/* Legend Bar inside Canvas Bottom */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-1.5 text-[11px] font-mono text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
              {t('恒星：核心大项目', 'Star: Core Project')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-indigo-400" />
              {t('行星：博后 / 在读博士', 'Planet: Postdoc / Ph.D.')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {t('卫星：延伸 / 理论课题', 'Satellite: Sub-topic')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
              {t('小行星：已毕业校友', 'Minor Planet: Alumni')}
            </span>
          </div>
        </div>

        {/* Right Detail Inspector (Single-layer, 1px hairline dividers) */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
          {selectedStar ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: selectedStar.color }}
                  />
                  <span>{t('研究领域恒星', 'Research Domain Star')}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'zh' ? selectedStar.nameZh : selectedStar.nameEn}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {lang === 'zh' ? selectedStar.subtitleZh : selectedStar.subtitleEn}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {t(`在研负责成员（${starActiveMembers.length}）`, `Active Members (${starActiveMembers.length})`)}
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[250px] overflow-y-auto pr-1">
                  {starActiveMembers.map((m) => (
                    <div key={m.id} className="py-2 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <span>{lang === 'zh' ? m.nameZh : m.nameEn}</span>
                        <span className="font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          {m.role === 'postdoc' ? t('博士后', 'Postdoc') : m.year || 'Ph.D.'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                        {lang === 'zh' ? m.focusZh : m.focusEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {starAlumniMembers.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {t(`相关已毕业校友（${starAlumniMembers.length}）`, `Alumni (${starAlumniMembers.length})`)}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {starAlumniMembers.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => setLocked({ type: 'planet', id: a.id })}
                        className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300 hover:text-[#660874] dark:hover:text-purple-300 transition-colors"
                      >
                        {lang === 'zh' ? a.nameZh : a.nameEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : selectedMember ? (
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: selectedSatellite
                        ? '#fbbf24'
                        : selectedMember.role === 'alumni'
                        ? '#94a3b8'
                        : PLANET_COLORS[selectedMember.id] ?? '#38bdf8',
                    }}
                  />
                  <span>
                    {selectedSatellite
                      ? t('延伸方向卫星课题', 'Satellite Research Topic')
                      : selectedMember.role === 'alumni'
                      ? t('已毕业校友小行星', 'Alumni Minor Planet')
                      : t('成员行星分工', 'Member Planet')}
                  </span>
                </div>

                {selectedSatellite && (
                  <div className="text-base font-bold text-amber-600 dark:text-amber-300">
                    {lang === 'zh' ? selectedSatellite.labelZh : selectedSatellite.labelEn}
                  </div>
                )}

                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'zh' ? selectedMember.nameZh : selectedMember.nameEn}{' '}
                  <span className="text-xs font-mono font-normal text-slate-400">
                    {lang === 'zh' ? selectedMember.nameEn : selectedMember.nameZh}
                  </span>
                </h3>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedMember.role === 'postdoc'
                    ? t('博士后 / 助理研究员', 'Postdoc')
                    : selectedMember.role === 'alumni'
                    ? lang === 'zh'
                      ? selectedMember.currentPositionZh || '已毕业博士'
                      : selectedMember.currentPositionEn || 'Ph.D. Alumni'
                    : selectedMember.year || t('在读博士', 'Ph.D. Student')}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {t('具体研究与分工', 'Responsibilities & Research')}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {lang === 'zh' ? selectedMember.focusZh : selectedMember.focusEn}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {t('关联核心方向恒星', 'Connected Research Stars')}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMember.projects.map((pid) => {
                    const st = starMap.get(pid);
                    if (!st) return null;
                    return (
                      <button
                        key={pid}
                        onClick={() => setLocked({ type: 'star', id: pid })}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: st.color }}
                        />
                        <span>{lang === 'zh' ? st.nameZh : st.nameEn}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedMember.satellites && selectedMember.satellites.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {t('环绕延伸方向卫星', 'Orbiting Satellite Topics')}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMember.satellites.map((sat, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-700 dark:text-amber-300"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                        <span>{lang === 'zh' ? sat.labelZh : sat.labelEn}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <Compass className="h-4 w-4" />
                <span>{t('课题组科研星系总览', 'ENPG Research Constellation')}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {t('四大实验方向与成员分工图谱', 'Four Core Directions & Member Network')}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t(
                  '将鼠标移至任意恒星（CSHINE、CEE、海洋中微子、SAMURAI），恒星将高亮旋转并点亮所有相关成员连线；移至任意成员行星可查看其跨项目分工及环绕的延伸课题卫星。点击任意天体可锁定视角。',
                  'Hover any star (CSHINE, CEE, Deep-Sea Neutrino, SAMURAI) to highlight its rotation and gravity links to contributing members. Hover a member planet to inspect cross-project roles and orbiting satellite topics. Click to lock focus.'
                )}
              </p>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                {researchDomainStars.map((s) => {
                  const activeCount = membersData.filter(
                    (m) => m.role !== 'alumni' && m.projects.includes(s.id)
                  ).length;
                  const alumniCount = membersData.filter(
                    (m) => m.role === 'alumni' && m.projects.includes(s.id)
                  ).length;
                  return (
                    <button
                      key={s.id}
                      onMouseEnter={() => setHovered({ type: 'star', id: s.id })}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setLocked({ type: 'star', id: s.id })}
                      className="w-full py-2.5 flex items-center justify-between text-left hover:text-[#660874] dark:hover:text-purple-300 transition-colors"
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: s.color }}
                        />
                        <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {t(`${activeCount} 在研`, `${activeCount} active`)}
                        {alumniCount > 0 ? ` · ${t(`${alumniCount} 校友`, `${alumniCount} alumni`)}` : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-400">
            {locked
              ? t('已锁定当前天体，点击空白处或“重置”恢复全景', 'Selection locked. Click empty space or Reset to restore.')
              : t('提示：跨方向成员位于多恒星交汇轨道', 'Tip: Cross-project members orbit between multiple stars')}
          </div>
        </div>
      </div>
    </div>
  );
};
