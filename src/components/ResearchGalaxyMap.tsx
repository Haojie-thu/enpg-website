import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Orbit, RotateCcw, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { advisorData } from '../data/advisor';
import {
  membersData,
  Member,
  researchDomainStars,
  ResearchDomainId,
  ResearchDomainStar,
} from '../data/members';
import { FullscreenButton } from './FullscreenButton';

type SelectionTarget =
  | { type: 'galaxy' }
  | { type: 'star'; id: ResearchDomainId }
  | { type: 'planet'; id: string }
  | { type: 'satellite'; memberId: string; index: number };

interface BgStar {
  x: number;
  y: number;
  r: number;
  color: string;
  baseAlpha: number;
  phase: number;
  speed: number;
}

interface GalaxyParticle {
  arm: number;
  dist: number; // 0..1
  angleOffset: number;
  size: number;
  color: string;
  alpha: number;
}

interface PlanetStyle {
  light: string;
  mid: string;
  dark: string;
  atmo: string;
  band?: string;
  hasRing?: boolean;
  isBlackHole?: boolean;
}

interface PlanetLayout {
  member: Member;
  nx: number;
  ny: number;
  radius: number;
  style: PlanetStyle;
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

/** Realistic planetary palettes inspired by solar system & exoplanets */
const PLANET_STYLES: Record<string, PlanetStyle> = {
  // Postdocs (rich gas/ice giants)
  'wei-xiaobao': {
    light: '#a7f3d0',
    mid: '#0d9488',
    dark: '#042f2e',
    atmo: 'rgba(45, 212, 191, 0.55)',
    band: 'rgba(153, 246, 228, 0.28)',
    hasRing: true,
  },
  'qin-zhi': {
    light: '#fde68a',
    mid: '#d97706',
    dark: '#451a03',
    atmo: 'rgba(251, 191, 36, 0.5)',
    band: 'rgba(254, 243, 199, 0.3)',
    hasRing: true,
  },
  // PhD students (same visual radius; Xu Junhuai is a compact Gargantua-style black hole)
  'xiao-sheng': {
    light: '#e9d5ff',
    mid: '#7c3aed',
    dark: '#1e1b4b',
    atmo: 'rgba(167, 139, 250, 0.55)',
    band: 'rgba(221, 214, 254, 0.25)',
  },
  'zhou-yan': {
    light: '#bae6fd',
    mid: '#0284c7',
    dark: '#082f49',
    atmo: 'rgba(56, 189, 248, 0.6)',
    band: 'rgba(224, 242, 254, 0.28)',
  },
  'xu-junhuai': {
    light: '#fef3c7',
    mid: '#f97316',
    dark: '#000000',
    atmo: 'rgba(251, 146, 60, 0.75)',
    isBlackHole: true,
  },
  'zhang-haojie': {
    light: '#bfdbfe',
    mid: '#2563eb',
    dark: '#172554',
    atmo: 'rgba(96, 165, 250, 0.6)',
    band: 'rgba(147, 197, 253, 0.3)',
    hasRing: true,
  },
  'tian-baiting': {
    light: '#fecdd3',
    mid: '#e11d48',
    dark: '#4c0519',
    atmo: 'rgba(251, 113, 133, 0.55)',
    band: 'rgba(255, 228, 230, 0.22)',
  },
  'zou-renjie': {
    light: '#c7d2fe',
    mid: '#4f46e5',
    dark: '#1e1b4b',
    atmo: 'rgba(129, 140, 248, 0.55)',
  },
  'yang-haoran': {
    light: '#fed7aa',
    mid: '#ea580c',
    dark: '#431407',
    atmo: 'rgba(251, 146, 60, 0.55)',
    band: 'rgba(255, 237, 213, 0.25)',
  },
  'yao-ruijian': {
    light: '#99f6e4',
    mid: '#0891b2',
    dark: '#083344',
    atmo: 'rgba(34, 211, 238, 0.55)',
  },
};

const ALUMNI_STYLE: PlanetStyle = {
  light: '#e2e8f0',
  mid: '#64748b',
  dark: '#0f172a',
  atmo: 'rgba(148, 163, 184, 0.35)',
};

/** Realistic stellar spectra for each research star */
const STAR_SPECTRA: Record<
  ResearchDomainId,
  { core: string; inner: string; outer: string; corona: string }
> = {
  // O/B-type luminous blue-white giant
  CSHINE: {
    core: '#ffffff',
    inner: '#93c5fd',
    outer: '#2563eb',
    corona: 'rgba(96, 165, 250, 0.58)',
  },
  // G/K-type golden-orange solar giant
  CEE: {
    core: '#fffbeb',
    inner: '#fde047',
    outer: '#ea580c',
    corona: 'rgba(245, 158, 11, 0.58)',
  },
  // Wolf-Rayet / cyan-teal nebula star
  Neutrino: {
    core: '#f0fdfa',
    inner: '#5eead4',
    outer: '#0284c7',
    corona: 'rgba(45, 212, 191, 0.58)',
  },
  // M-type crimson-rose red supergiant
  SAMURAI: {
    core: '#fff1f2',
    inner: '#fda4af',
    outer: '#be123c',
    corona: 'rgba(251, 113, 133, 0.58)',
  },
};

/** Central galaxy coordinates (Prof. Zhigang Xiao) */
const GALAXY_ANCHOR = { nx: 0.5, ny: 0.5 };

/** Non-overlapping orbital anchors around the 4 stars + central galaxy */
const ACTIVE_PLANET_ANCHORS: Record<string, { nx: number; ny: number }> = {
  // Around CSHINE (0.24, 0.28)
  'wei-xiaobao': { nx: 0.11, ny: 0.17 },
  'xiao-sheng': { nx: 0.34, ny: 0.12 },
  'zou-renjie': { nx: 0.09, ny: 0.43 },

  // Multi-star bridge planets
  'zhang-haojie': { nx: 0.5, ny: 0.18 },
  // Xu Junhuai (Black Hole) positioned at CSHINE / CEE / Neutrino gravitational junction
  'xu-junhuai': { nx: 0.65, ny: 0.51 },

  // Around CEE (0.76, 0.28)
  'qin-zhi': { nx: 0.89, ny: 0.17 },
  'yang-haoran': { nx: 0.9, ny: 0.41 },

  // Around Neutrino (0.73, 0.75)
  'zhou-yan': { nx: 0.57, ny: 0.86 },
  'yao-ruijian': { nx: 0.88, ny: 0.82 },

  // Around SAMURAI (0.23, 0.76)
  'tian-baiting': { nx: 0.12, ny: 0.89 },
};

const ALUMNI_PLANET_ANCHORS: Record<string, { nx: number; ny: number }> = {
  'wang-yijie': { nx: 0.21, ny: 0.1 },
  'si-dawei': { nx: 0.43, ny: 0.78 },
  'zhang-boyuan': { nx: 0.28, ny: 0.57 },
  'qin-yuhao': { nx: 0.06, ny: 0.29 },
  'guo-dong': { nx: 0.58, ny: 0.1 },
  'diao-xinyue': { nx: 0.37, ny: 0.28 },
  'guan-fenhai': { nx: 0.18, ny: 0.44 },
  'wu-qianghua': { nx: 0.14, ny: 0.56 },
  'zhang-yan': { nx: 0.32, ny: 0.41 },
  'lv-liming': { nx: 0.76, ny: 0.11 },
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
        // Xu Junhuai black hole keeps the exact same radius (10.5) as all other PhD students
        radius: isAlumni ? 5.2 : m.role === 'postdoc' ? 12 : 10.5,
        style: isAlumni ? ALUMNI_STYLE : PLANET_STYLES[m.id] ?? ALUMNI_STYLE,
        isAlumni,
        orbitPhase: idx * 1.15,
        orbitAmp: isAlumni ? 2.6 : 3.8,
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

    let width = 820;
    let height = 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Realistic colored background starfield (O/B blue, A white, G yellow, K/M warm orange)
    const starPalette = ['#e0f2fe', '#ffffff', '#fef3c7', '#fed7aa', '#bfdbfe', '#fbcfe8'];
    const bgStars: BgStar[] = Array.from({ length: 185 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.45 + Math.random() * 1.35,
      color: starPalette[Math.floor(Math.random() * starPalette.length)],
      baseAlpha: 0.22 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.4,
    }));

    // Spiral galaxy star-cluster particles for Prof. Zhigang Xiao's central galaxy
    const galaxyColors = ['#fffbeb', '#fde68a', '#93c5fd', '#c4b5fd', '#f9a8d4', '#67e8f9'];
    const galaxyParticles: GalaxyParticle[] = Array.from({ length: 300 }, (_, i) => {
      const arm = i % 4;
      const dist = Math.pow(Math.random(), 0.72); // denser near bulge
      const scatter = (Math.random() - 0.5) * (0.35 + dist * 0.65);
      const color =
        dist < 0.28
          ? '#fffbeb'
          : dist < 0.52
          ? galaxyColors[Math.floor(Math.random() * 3)]
          : galaxyColors[2 + Math.floor(Math.random() * 4)];
      return {
        arm,
        dist,
        angleOffset: scatter,
        size: 0.7 + (1 - dist * 0.6) * 1.45,
        color,
        alpha: 0.3 + (1 - dist * 0.55) * 0.65,
      };
    });

    const starRotation = new Map<ResearchDomainId, number>();
    const starFocusLerp = new Map<ResearchDomainId, number>();
    researchDomainStars.forEach((s) => {
      starRotation.set(s.id, Math.random() * Math.PI * 2);
      starFocusLerp.set(s.id, 0);
    });
    let galaxyRot = 0;
    let galaxyFocusLerp = 0;

    // Screen hit-test coordinates
    let galaxyCoord = { x: 400, y: 280, rx: 58, ry: 34 };
    const starCoords = new Map<ResearchDomainId, { x: number; y: number; r: number }>();
    const planetCoords = new Map<string, { x: number; y: number; r: number; isAlumni: boolean }>();
    let satelliteCoords: SatelliteRender[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(440, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const hitTest = (mx: number, my: number): SelectionTarget | null => {
      // 1. Check research stars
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
      // 3. Check planets (including Xu Junhuai black hole)
      for (const p of planets) {
        if (p.isAlumni && !showAlumniRef.current) continue;
        const c = planetCoords.get(p.member.id);
        if (!c) continue;
        const dx = mx - c.x;
        const dy = my - c.y;
        const hitR = c.isAlumni ? c.r + 8 : c.r + 12;
        if (dx * dx + dy * dy <= hitR * hitR) {
          return { type: 'planet', id: p.member.id };
        }
      }
      // 4. Check central Prof. Xiao spiral galaxy
      const gdx = (mx - galaxyCoord.x) / (galaxyCoord.rx + 10);
      const gdy = (my - galaxyCoord.y) / (galaxyCoord.ry + 12);
      if (gdx * gdx + gdy * gdy <= 1) {
        return { type: 'galaxy' };
      }
      return null;
    };

    const isSameTarget = (a: SelectionTarget | null, b: SelectionTarget | null) => {
      if (!a && !b) return true;
      if (!a || !b || a.type !== b.type) return false;
      if (a.type === 'galaxy') return true;
      if (a.type === 'star' && b.type === 'star') return a.id === b.id;
      if (a.type === 'planet' && b.type === 'planet') return a.id === b.id;
      if (a.type === 'satellite' && b.type === 'satellite') {
        return a.memberId === b.memberId && a.index === b.index;
      }
      return false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const hit = hitTest(mx, my);
      canvas.style.cursor = hit ? 'pointer' : 'default';
      setHovered((prev) => (isSameTarget(prev, hit) ? prev : hit));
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
      setLocked((prev) => (isSameTarget(prev, hit) ? null : hit));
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

    /** Draw a compact Gargantua-style black hole (same diameter as other PhD student planets) */
    const drawBlackHole = (
      x: number,
      y: number,
      r: number,
      tSec: number,
      isHighlight: boolean,
      isDimmed: boolean
    ) => {
      const ehR = r * 0.72; // event horizon radius
      const diskRx = r * 1.95; // accretion disk outer width
      const diskRy = r * 0.52; // tilted perspective
      const tilt = -0.32;

      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.18 : 1;
      ctx.translate(x, y);

      // Subtle gravitational-lensing amber corona
      const aura = ctx.createRadialGradient(0, 0, ehR * 0.8, 0, 0, r * 2.4);
      aura.addColorStop(0, 'rgba(255, 237, 213, 0.35)');
      aura.addColorStop(0.45, isHighlight ? 'rgba(249, 115, 22, 0.45)' : 'rgba(234, 88, 12, 0.25)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.rotate(tilt);

      // 1. Gravitationally lensed upper & lower warp arches (light from back of accretion disk bent over top/bottom)
      ctx.strokeStyle = isHighlight ? '#fde68a' : '#fdba74';
      ctx.lineWidth = isHighlight ? 2.2 : 1.7;
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = isHighlight ? 12 : 7;
      ctx.beginPath();
      ctx.arc(0, 0, ehR + 2.4, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, ehR + 1.8, Math.PI * 0.12, Math.PI * 0.88);
      ctx.stroke();

      // 2. Back half of accretion disk
      ctx.shadowBlur = isHighlight ? 10 : 6;
      const backDisk = ctx.createLinearGradient(-diskRx, 0, diskRx, 0);
      backDisk.addColorStop(0, 'rgba(194, 65, 12, 0.25)');
      backDisk.addColorStop(0.5, 'rgba(254, 215, 170, 0.9)');
      backDisk.addColorStop(1, 'rgba(194, 65, 12, 0.25)');
      ctx.strokeStyle = backDisk;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, diskRx, diskRy, 0, Math.PI, Math.PI * 2);
      ctx.stroke();

      // 3. Pure black Event Horizon core
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(0, 0, ehR, 0, Math.PI * 2);
      ctx.fill();

      // Razor-thin bright photon ring hugging the shadow
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = isHighlight ? 1.35 : 1.0;
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(0, 0, ehR + 0.5, 0, Math.PI * 2);
      ctx.stroke();

      // 4. Front bright accretion disk sweeping across the event horizon
      const frontDisk = ctx.createLinearGradient(-diskRx, 0, diskRx, 0);
      frontDisk.addColorStop(0, 'rgba(234, 88, 12, 0.45)');
      frontDisk.addColorStop(0.28, '#fb923c');
      frontDisk.addColorStop(0.5, '#fffbeb');
      frontDisk.addColorStop(0.75, '#f97316');
      frontDisk.addColorStop(1, 'rgba(154, 52, 18, 0.4)');
      ctx.strokeStyle = frontDisk;
      ctx.lineWidth = isHighlight ? 3.2 : 2.5;
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = isHighlight ? 12 : 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, diskRx, diskRy, 0, 0, Math.PI);
      ctx.stroke();

      // Hot swirling plasma knots orbiting inside the disk
      const spin = tSec * (isHighlight ? 3.8 : 1.9);
      for (let k = 0; k < 2; k++) {
        const ang = spin + k * Math.PI;
        const px = Math.cos(ang) * diskRx * 0.84;
        const py = Math.sin(ang) * diskRy * 0.84;
        if (py >= -1) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      ctx.restore();
    };

    const render = (now: number) => {
      animId = requestAnimationFrame(render);
      if (!isVisible) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const focus = hoveredRef.current ?? lockedRef.current;
      const currentLang = langRef.current;
      const visibleAlumni = showAlumniRef.current;

      // 1. Rich Cosmic Deep-Space Background & Multi-hue Nebula Clouds
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78
      );
      bgGrad.addColorStop(0, '#0b1026');
      bgGrad.addColorStop(0.48, '#050817');
      bgGrad.addColorStop(1, '#02040a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Diagonal Milky Way cosmic dust & colorful emission nebulae
      const nebulae = [
        { x: 0.25, y: 0.28, r: 0.34, c: 'rgba(59, 130, 246, 0.14)' },
        { x: 0.75, y: 0.3, r: 0.32, c: 'rgba(245, 158, 11, 0.11)' },
        { x: 0.5, y: 0.5, r: 0.36, c: 'rgba(139, 92, 246, 0.15)' },
        { x: 0.24, y: 0.76, r: 0.3, c: 'rgba(244, 63, 94, 0.12)' },
        { x: 0.73, y: 0.75, r: 0.32, c: 'rgba(20, 184, 166, 0.13)' },
      ];
      for (const neb of nebulae) {
        const nx = neb.x * width;
        const ny = neb.y * height;
        const nr = Math.min(width, height) * neb.r;
        const g = ctx.createRadialGradient(nx, ny, 4, nx, ny, nr);
        g.addColorStop(0, neb.c);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Colored background starfield
      for (const bs of bgStars) {
        const a = bs.baseAlpha * (0.62 + 0.38 * Math.sin(tSec * bs.speed + bs.phase));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = bs.color;
        ctx.beginPath();
        ctx.arc(bs.x * width, bs.y * height, bs.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Determine highlighted sets
      const activeStars = new Set<ResearchDomainId>();
      const activePlanets = new Set<string>();
      let activeSatKey: string | null = null;
      const isGalaxyFocus = focus?.type === 'galaxy';

      if (focus) {
        if (focus.type === 'galaxy') {
          researchDomainStars.forEach((s) => activeStars.add(s.id));
          planets.forEach((p) => activePlanets.add(p.member.id));
        } else if (focus.type === 'star') {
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

      // Update central galaxy kinematics
      galaxyFocusLerp += ((isGalaxyFocus ? 1 : 0) - galaxyFocusLerp) * 0.1;
      galaxyRot += dt * (0.18 + galaxyFocusLerp * 0.55);
      const gx = GALAXY_ANCHOR.nx * width;
      const gy = GALAXY_ANCHOR.ny * height;
      const gScale = Math.max(46, Math.min(68, Math.min(width, height) * 0.125));
      galaxyCoord = { x: gx, y: gy, rx: gScale, ry: gScale * 0.56 };

      // Update star & planet coordinates
      const starRadiusBase = Math.max(20, Math.min(25, width * 0.028));
      for (const s of researchDomainStars) {
        const isStarFocus = focus ? activeStars.has(s.id) : false;
        const prevLerp = starFocusLerp.get(s.id) ?? 0;
        const nextLerp = prevLerp + ((isStarFocus ? 1 : 0) - prevLerp) * 0.12;
        starFocusLerp.set(s.id, nextLerp);

        const spinSpeed = 0.25 + nextLerp * 1.05;
        starRotation.set(s.id, (starRotation.get(s.id) ?? 0) + dt * spinSpeed);

        starCoords.set(s.id, {
          x: s.nx * width,
          y: s.ny * height,
          r: starRadiusBase + nextLerp * 3.8,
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

      // 2. Draw Galactic Bridges from Central Galaxy (Prof. Xiao) to 4 Research Stars
      for (const s of researchDomainStars) {
        const sc = starCoords.get(s.id)!;
        const activeBridge = isGalaxyFocus || (focus?.type === 'star' && focus.id === s.id);
        const dimBridge = focus !== null && !activeBridge;

        ctx.save();
        const lineGrad = ctx.createLinearGradient(gx, gy, sc.x, sc.y);
        lineGrad.addColorStop(0, 'rgba(253, 230, 138, 0.75)');
        lineGrad.addColorStop(1, s.color);
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = activeBridge ? 1.8 : 0.9;
        ctx.globalAlpha = dimBridge ? 0.05 : activeBridge ? 0.65 : 0.22;
        ctx.setLineDash(activeBridge ? [] : [4, 6]);
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(sc.x, sc.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 3. Draw Central Spiral Galaxy (Prof. Zhigang Xiao)
      const galaxyDim = focus !== null && !isGalaxyFocus ? 0.32 : 1;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.globalAlpha = galaxyDim;

      // Outer galactic halo
      const haloR = gScale * (1.55 + galaxyFocusLerp * 0.25);
      const haloGrad = ctx.createRadialGradient(0, 0, 6, 0, 0, haloR);
      haloGrad.addColorStop(0, 'rgba(254, 243, 199, 0.42)');
      haloGrad.addColorStop(0.32, 'rgba(167, 139, 250, 0.24)');
      haloGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.12)');
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, haloR, haloR * 0.62, -0.22, 0, Math.PI * 2);
      ctx.fill();

      // Tilted spiral disk
      ctx.save();
      ctx.rotate(-0.22);
      ctx.scale(1, 0.56);

      // Soft spiral nebula arms
      for (let arm = 0; arm < 4; arm++) {
        ctx.beginPath();
        const baseA = galaxyRot + (arm * Math.PI) / 2;
        for (let step = 0; step <= 26; step++) {
          const f = step / 26;
          const r = f * gScale * (1.02 + galaxyFocusLerp * 0.12);
          const a = baseA + f * 2.75;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = arm % 2 === 0 ? 'rgba(147, 197, 253, 0.22)' : 'rgba(244, 114, 182, 0.18)';
        ctx.lineWidth = 7 + galaxyFocusLerp * 3;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 300 glowing star-cluster particles along logarithmic spiral arms
      for (const gp of galaxyParticles) {
        const r = gp.dist * gScale * (1.06 + galaxyFocusLerp * 0.12);
        const a = galaxyRot + (gp.arm * Math.PI) / 2 + gp.dist * 2.8 + gp.angleOffset;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        ctx.fillStyle = gp.color;
        ctx.globalAlpha = gp.alpha * galaxyDim;
        ctx.beginPath();
        ctx.arc(px, py, gp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Luminous golden-white Galactic Bulge (core)
      const bulgeR = gScale * (0.34 + galaxyFocusLerp * 0.06);
      const bulge = ctx.createRadialGradient(0, 0, 1, 0, 0, bulgeR);
      bulge.addColorStop(0, '#ffffff');
      bulge.addColorStop(0.35, '#fef08a');
      bulge.addColorStop(0.7, 'rgba(251, 146, 60, 0.55)');
      bulge.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.globalAlpha = galaxyDim;
      ctx.fillStyle = bulge;
      ctx.beginPath();
      ctx.arc(0, 0, bulgeR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Label below Prof. Xiao's Central Galaxy
      ctx.globalAlpha = isGalaxyFocus ? 1 : focus ? 0.55 : 0.96;
      ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef3c7';
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 6;
      ctx.fillText(
        currentLang === 'zh' ? '肖志刚教授 · ENPG 星系核心' : 'Prof. Zhigang Xiao · ENPG Galaxy',
        0,
        gScale * 0.68 + 18
      );
      ctx.restore();

      // 4. Draw orbital rings around each research star
      for (const s of researchDomainStars) {
        const sc = starCoords.get(s.id)!;
        const fVal = starFocusLerp.get(s.id) ?? 0;
        const dim = focus && !activeStars.has(s.id) ? 0.12 : 1;

        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate((starRotation.get(s.id) ?? 0) * 0.35);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = (0.14 + fVal * 0.28) * dim;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(width, height) * 0.145, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 5. Draw Gravity Connection Lines between Research Stars & Member Planets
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
            ctx.strokeStyle = p.style.isBlackHole ? '#fb923c' : starMeta.color;
            ctx.lineWidth = p.isAlumni ? 1.3 : 2.1;
            ctx.globalAlpha = p.isAlumni ? 0.65 : 0.92;
            ctx.shadowColor = p.style.isBlackHole ? '#f97316' : starMeta.color;
            ctx.shadowBlur = 10;
          } else {
            ctx.strokeStyle = starMeta.color;
            ctx.lineWidth = p.isAlumni ? 0.65 : 1.0;
            ctx.globalAlpha = isDimmed ? 0.04 : p.isAlumni ? 0.14 : 0.24;
          }
          ctx.stroke();
          ctx.restore();

          // Flowing stellar energy pulses along active connections
          if (isLinkActive) {
            const u = (tSec * 0.58 + p.orbitPhase * 0.25) % 1;
            const inv = 1 - u;
            const px = inv * inv * sc.x + 2 * inv * u * cpx + u * u * pc.x;
            const py = inv * inv * sc.y + 2 * inv * u * cpy + u * u * pc.y;
            ctx.save();
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = p.style.isBlackHole ? '#fb923c' : starMeta.color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(px, py, p.isAlumni ? 2.0 : 2.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // 6. Draw Satellites (secondary/theoretical directions orbiting planets)
      satelliteCoords = [];
      for (const p of planets) {
        if (!p.member.satellites || p.member.satellites.length === 0) continue;
        const pc = planetCoords.get(p.member.id);
        if (!pc) continue;

        const isParentActive = focus ? activePlanets.has(p.member.id) : true;
        const orbitR = pc.r + 22;

        ctx.save();
        ctx.strokeStyle = '#fde68a';
        ctx.globalAlpha = isParentActive ? 0.42 : 0.07;
        ctx.lineWidth = 0.9;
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
          const isSatHighlight =
            activeSatKey === satKey || (focus !== null && activePlanets.has(p.member.id));
          const satR = isSatHighlight ? 5.0 : 3.8;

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
          const satGrad = ctx.createRadialGradient(sx - 1.2, sy - 1.2, 0.5, sx, sy, satR);
          satGrad.addColorStop(0, '#ffffff');
          satGrad.addColorStop(0.5, '#fcd34d');
          satGrad.addColorStop(1, '#78350f');
          ctx.fillStyle = satGrad;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = isSatHighlight ? 12 : 5;
          ctx.beginPath();
          ctx.arc(sx, sy, satR, 0, Math.PI * 2);
          ctx.fill();

          const label = currentLang === 'zh' ? sat.labelZh : sat.labelEn;
          ctx.shadowBlur = 0;
          ctx.font = isSatHighlight
            ? '600 11px ui-sans-serif, system-ui, sans-serif'
            : '500 10px ui-sans-serif, system-ui, sans-serif';
          ctx.fillStyle = isSatHighlight ? '#fef3c7' : 'rgba(253, 230, 138, 0.78)';
          ctx.textAlign = 'center';
          ctx.fillText(label, sx, sy - satR - 5);
          ctx.restore();
        });
      }

      // 7. Draw Member Planets & Xu Junhuai's Black Hole
      for (const p of planets) {
        if (p.isAlumni && !visibleAlumni) continue;
        const pc = planetCoords.get(p.member.id);
        if (!pc) continue;

        const isHighlight = focus ? activePlanets.has(p.member.id) : false;
        const isDimmed = focus !== null && !isHighlight;
        const drawR = pc.r + (isHighlight ? 2.2 : 0);

        if (p.style.isBlackHole) {
          drawBlackHole(pc.x, pc.y, drawR, tSec, isHighlight, isDimmed);
        } else {
          ctx.save();
          ctx.globalAlpha = isDimmed ? 0.15 : 1;

          // Atmospheric limb glow
          if (!p.isAlumni) {
            const atmoGrad = ctx.createRadialGradient(pc.x, pc.y, drawR * 0.7, pc.x, pc.y, drawR * 1.65);
            atmoGrad.addColorStop(0, p.style.atmo);
            atmoGrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = atmoGrad;
            ctx.beginPath();
            ctx.arc(pc.x, pc.y, drawR * 1.65, 0, Math.PI * 2);
            ctx.fill();
          }

          // Planetary ring (back half)
          if (p.style.hasRing && !p.isAlumni) {
            ctx.save();
            ctx.translate(pc.x, pc.y);
            ctx.rotate(-0.34);
            ctx.strokeStyle = p.style.light;
            ctx.globalAlpha = (isDimmed ? 0.08 : isHighlight ? 0.85 : 0.48);
            ctx.lineWidth = 2.0;
            ctx.beginPath();
            ctx.ellipse(0, 0, drawR * 1.72, drawR * 0.46, 0, Math.PI, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Realistic shaded planet sphere
          const grad = ctx.createRadialGradient(
            pc.x - drawR * 0.36,
            pc.y - drawR * 0.36,
            drawR * 0.12,
            pc.x,
            pc.y,
            drawR
          );
          grad.addColorStop(0, p.style.light);
          grad.addColorStop(0.5, p.style.mid);
          grad.addColorStop(1, p.style.dark);

          if (isHighlight) {
            ctx.shadowColor = p.style.mid;
            ctx.shadowBlur = 16;
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pc.x, pc.y, drawR, 0, Math.PI * 2);
          ctx.fill();

          // Subtle atmospheric cloud bands clipped inside sphere
          if (p.style.band && !p.isAlumni) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(pc.x, pc.y, drawR, 0, Math.PI * 2);
            ctx.clip();
            ctx.fillStyle = p.style.band;
            ctx.fillRect(pc.x - drawR, pc.y - drawR * 0.38, drawR * 2, drawR * 0.26);
            ctx.fillRect(pc.x - drawR, pc.y + drawR * 0.12, drawR * 2, drawR * 0.22);
            ctx.restore();
          }

          // Planetary ring (front half sweeping in front of sphere)
          if (p.style.hasRing && !p.isAlumni) {
            ctx.save();
            ctx.translate(pc.x, pc.y);
            ctx.rotate(-0.34);
            ctx.strokeStyle = p.style.light;
            ctx.globalAlpha = isDimmed ? 0.1 : isHighlight ? 0.95 : 0.65;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(0, 0, drawR * 1.72, drawR * 0.46, 0, 0, Math.PI);
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }

        // Member name label
        const showLabel = !p.isAlumni || isHighlight;
        if (showLabel) {
          ctx.save();
          ctx.globalAlpha = isDimmed ? 0.18 : 1;
          const name = currentLang === 'zh' ? p.member.nameZh : p.member.nameEn;
          ctx.font = p.isAlumni
            ? '500 10.5px ui-sans-serif, system-ui, sans-serif'
            : isHighlight
            ? '700 12.5px ui-sans-serif, system-ui, sans-serif'
            : '600 11.5px ui-sans-serif, system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.style.isBlackHole
            ? '#fed7aa'
            : isHighlight
            ? '#ffffff'
            : p.isAlumni
            ? '#cbd5e1'
            : '#f1f5f9';
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 4;
          ctx.fillText(name, pc.x, pc.y + drawR + (p.style.isBlackHole ? 16 : 14));
          ctx.restore();
        }
      }

      // 8. Draw 4 Research Domain Stars (realistic stellar spectra + diffraction spikes)
      for (const s of researchDomainStars) {
        const sc = starCoords.get(s.id)!;
        const spec = STAR_SPECTRA[s.id];
        const fVal = starFocusLerp.get(s.id) ?? 0;
        const rot = starRotation.get(s.id) ?? 0;
        const isDimmed = focus !== null && !activeStars.has(s.id);

        ctx.save();
        ctx.globalAlpha = isDimmed ? 0.2 : 1;

        // Multi-layer stellar corona
        const coronaR = sc.r * (2.6 + fVal * 0.85);
        const corona = ctx.createRadialGradient(sc.x, sc.y, sc.r * 0.3, sc.x, sc.y, coronaR);
        corona.addColorStop(0, spec.corona);
        corona.addColorStop(0.45, spec.corona.replace('0.58', '0.2'));
        corona.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, coronaR, 0, Math.PI * 2);
        ctx.fill();

        // Subtle optical diffraction spikes (4-point star flare)
        const spikeLen = sc.r * (1.85 + fVal * 0.75);
        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(rot * 0.18);
        for (let sp = 0; sp < 2; sp++) {
          ctx.rotate(Math.PI / 2);
          const sg = ctx.createLinearGradient(-spikeLen, 0, spikeLen, 0);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, 'rgba(255,255,255,0.75)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg;
          ctx.fillRect(-spikeLen, -0.8, spikeLen * 2, 1.6);
        }
        ctx.restore();

        // Rotating precision ring around star (accelerates on hover)
        ctx.save();
        ctx.translate(sc.x, sc.y);
        ctx.rotate(rot);
        const ringR = sc.r + 8 + fVal * 4;
        ctx.strokeStyle = spec.inner;
        ctx.globalAlpha = (0.42 + fVal * 0.5) * (isDimmed ? 0.2 : 1);
        ctx.lineWidth = 1.15 + fVal * 0.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Photosphere core
        const coreGrad = ctx.createRadialGradient(
          sc.x - sc.r * 0.2,
          sc.y - sc.r * 0.2,
          1.5,
          sc.x,
          sc.y,
          sc.r
        );
        coreGrad.addColorStop(0, spec.core);
        coreGrad.addColorStop(0.45, spec.inner);
        coreGrad.addColorStop(1, spec.outer);
        ctx.fillStyle = coreGrad;
        ctx.shadowColor = spec.inner;
        ctx.shadowBlur = 20 + fVal * 14;
        ctx.beginPath();
        ctx.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2);
        ctx.fill();

        // Star title label
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 5;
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
  const selectedGalaxy = activeTarget?.type === 'galaxy';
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
      className="rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#040714] flex flex-col"
    >
      {/* Top Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
          <Orbit className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span>
            {t(
              '悬停或点击中央星系、恒星（研究方向）、行星/黑洞（成员）与卫星查看分工关联',
              'Hover or click the central galaxy, stars (domains), planets/black hole (members), and satellites'
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onMouseEnter={() => setHovered({ type: 'galaxy' })}
            onMouseLeave={() => setHovered(null)}
            onClick={() => setLocked((prev) => (prev?.type === 'galaxy' ? null : { type: 'galaxy' }))}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors border ${
              selectedGalaxy
                ? 'bg-[#660874] text-white border-[#660874]'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-amber-300 shrink-0" />
            <span>{t('肖志刚星系', 'ENPG Galaxy')}</span>
          </button>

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

      {/* Main Cosmic Canvas + Right Info Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 relative bg-[#02040a]">
          <canvas ref={canvasRef} className="block w-full h-[480px] sm:h-[540px]" />

          {/* Legend Bar inside Canvas Bottom */}
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-1.5 text-[11px] font-mono text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-200" />
              {t('中央大星系：肖志刚教授', 'Central Galaxy: Prof. Xiao')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
              {t('恒星：核心方向', 'Star: Core Domain')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              {t('行星：在研成员', 'Planet: Member')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-black ring-1 ring-orange-400" />
              {t('黑洞：许俊怀（三方向汇聚）', 'Black Hole: Junhuai Xu')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              {t('卫星：延伸课题', 'Satellite: Sub-topic')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
              {t('小行星：校友', 'Minor Planet: Alumni')}
            </span>
          </div>
        </div>

        {/* Right Detail Inspector (Single-layer, 1px hairline dividers) */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
          {selectedGalaxy ? (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-300 shrink-0" />
                  <span>{t('课题组核心星系（PI）', 'Group Central Galaxy (PI)')}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'zh' ? advisorData.nameZh : advisorData.nameEn}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lang === 'zh' ? advisorData.titleZh : advisorData.titleEn}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {t('统筹研究方向', 'Research Leadership')}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {t(
                    '领衔清华大学物理系实验核物理课题组（ENPG），统筹 CSHINE 费米能区重离子谱仪、CEE 低温高密外靶实验（MWDC/TPC）、深海与大气海洋中微子探测，以及日本理化所 SAMURAI 与美国 RHIC-STAR 国际合作研究。',
                    'Principal Investigator of ENPG at Tsinghua University, leading CSHINE, CEE (MWDC/TPC), atmospheric & deep-sea neutrino detection, and RIKEN SAMURAI / RHIC-STAR international collaborations.'
                  )}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
                {researchDomainStars.map((s) => {
                  const activeCount = membersData.filter(
                    (m) => m.role !== 'alumni' && m.projects.includes(s.id)
                  ).length;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setLocked({ type: 'star', id: s.id })}
                      className="w-full py-2 flex items-center justify-between text-left hover:text-[#660874] dark:hover:text-purple-300 transition-colors"
                    >
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                        <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
                      </span>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {t(`${activeCount} 位在研成员`, `${activeCount} active`)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : selectedStar ? (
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
                    className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                      selectedMember.id === 'xu-junhuai' && !selectedSatellite
                        ? 'bg-black ring-1 ring-orange-400'
                        : ''
                    }`}
                    style={
                      selectedMember.id === 'xu-junhuai' && !selectedSatellite
                        ? undefined
                        : {
                            backgroundColor: selectedSatellite
                              ? '#fbbf24'
                              : selectedMember.role === 'alumni'
                              ? '#94a3b8'
                              : PLANET_STYLES[selectedMember.id]?.mid ?? '#38bdf8',
                          }
                    }
                  />
                  <span>
                    {selectedSatellite
                      ? t('延伸方向卫星课题', 'Satellite Research Topic')
                      : selectedMember.id === 'xu-junhuai'
                      ? t('跨三方向黑洞（引力汇聚）', 'Multi-Domain Black Hole')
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
                {t('ENPG 旋涡星系与四大方向图谱', 'ENPG Spiral Galaxy & Four Core Directions')}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t(
                  '中央旋涡大星系为肖志刚教授领衔的课题组核心，四周四颗不同光谱的恒星代表 CSHINE、CEE、海洋中微子与 SAMURAI 方向；课题组成员以真实行星环绕，跨三方向的许俊怀以吸积盘黑洞呈现，延伸课题化作公转卫星。',
                  'Prof. Zhigang Xiao anchors the central spiral galaxy surrounded by four spectral stars (CSHINE, CEE, Deep-Sea Neutrino, SAMURAI). Group members orbit as planets, tri-domain member Junhuai Xu appears as an accretion-disk black hole, and secondary topics revolve as satellites.'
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
              : t('提示：点击任意星系、恒星或行星可锁定观察', 'Tip: Click any galaxy, star, or planet to lock focus')}
          </div>
        </div>
      </div>
    </div>
  );
};
