import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, Orbit, Pause, Play, RotateCcw, Users } from 'lucide-react';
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

interface LabelItem {
  key: string;
  text: string;
  kind: 'galaxy' | 'star' | 'planet' | 'blackhole' | 'satellite' | 'alumni';
  x: number;
  y: number;
  visible: boolean;
  dimmed: boolean;
  highlighted: boolean;
}

/* ============================================================================
 * Procedural High-Res Sci-Fi Celestial Texture Generators (Zero external CORS)
 * ============================================================================ */

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 19.3);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace('#', '');
  const n = parseInt(v, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpColor(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * k),
    Math.round(c1[1] + (c2[1] - c1[1]) * k),
    Math.round(c1[2] + (c2[2] - c1[2]) * k),
  ];
}

/** Soft radial glow sprite texture for star coronas & galaxy particles */
function createGlowSpriteTexture(innerHex: string, midHex: string, outerHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.24, midHex);
  grad.addColorStop(0.58, outerHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Realistic turbulent stellar photosphere texture (granulation + plasma flares) */
function createStarSurfaceTexture(
  coreHex: string,
  midHex: string,
  darkHex: string,
  seed: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const cCore = hexToRgb(coreHex);
  const cMid = hexToRgb(midHex);
  const cDark = hexToRgb(darkHex);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Seamless horizontal wrap via trig projection
      const u = (x / w) * Math.PI * 2;
      const v = y / h;
      const n1 = fbm(Math.cos(u) * 2.2 + 4, Math.sin(u) * 2.2 + v * 5.2, seed, 4);
      const n2 = fbm(Math.cos(u) * 5.0 + 11, Math.sin(u) * 5.0 + v * 9.0, seed + 31, 3);
      const heat = Math.min(1, Math.max(0, n1 * 0.65 + n2 * 0.45));
      const rgb = heat < 0.5 ? lerpColor(cDark, cMid, heat * 2) : lerpColor(cMid, cCore, (heat - 0.5) * 2);
      const idx = (y * w + x) * 4;
      img.data[idx] = rgb[0];
      img.data[idx + 1] = rgb[1];
      img.data[idx + 2] = rgb[2];
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Realistic planetary texture (gas giant bands OR terrestrial continents/ice) */
function createPlanetTexture(
  kind: 'gas' | 'terrestrial' | 'ice' | 'rock',
  palette: [string, string, string],
  seed: number
): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);
  const c0 = hexToRgb(palette[0]);
  const c1 = hexToRgb(palette[1]);
  const c2 = hexToRgb(palette[2]);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const poleFactor = Math.abs(v - 0.5) * 2;
    for (let x = 0; x < w; x++) {
      const u = (x / w) * Math.PI * 2;
      let val = 0.5;
      if (kind === 'gas') {
        const turb = fbm(Math.cos(u) * 1.8 + 3, Math.sin(u) * 1.8 + v * 6, seed, 4);
        const band = Math.sin((v * 11 + turb * 1.45) * Math.PI) * 0.5 + 0.5;
        val = band * 0.72 + turb * 0.28;
      } else if (kind === 'terrestrial') {
        const cont = fbm(Math.cos(u) * 1.7 + 2, Math.sin(u) * 1.7 + v * 3.8, seed, 5);
        val = poleFactor > 0.86 ? 0.96 : cont;
      } else if (kind === 'ice') {
        const crack = fbm(Math.cos(u) * 2.5 + 7, Math.sin(u) * 2.5 + v * 5.0, seed, 4);
        val = crack * 0.8 + (1 - poleFactor) * 0.2;
      } else {
        val = fbm(Math.cos(u) * 3.2 + 5, Math.sin(u) * 3.2 + v * 6.0, seed, 4);
      }

      const rgb = val < 0.5 ? lerpColor(c0, c1, val * 2) : lerpColor(c1, c2, (val - 0.5) * 2);
      const idx = (y * w + x) * 4;
      img.data[idx] = rgb[0];
      img.data[idx + 1] = rgb[1];
      img.data[idx + 2] = rgb[2];
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Concentric planetary ring texture (Saturn-like multi-band transparency) */
function createRingTexture(tintHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = hexToRgb(tintHex);
  for (let x = 0; x < size; x++) {
    const t = x / size;
    const edgeFade = Math.sin(t * Math.PI);
    const cassiniGap = t > 0.58 && t < 0.65 ? 0.12 : 1;
    const fine = 0.55 + 0.45 * Math.sin(t * 75) * Math.cos(t * 23);
    const alpha = Math.max(0, Math.min(0.82, edgeFade * cassiniGap * fine * 0.78));
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Swirling fiery accretion disk texture for Xu Junhuai's Gargantua Black Hole */
function createAccretionDiskTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const img = ctx.createImageData(size, size);

  const cHot = hexToRgb('#fffbeb');
  const cGold = hexToRgb('#fb923c');
  const cRed = hexToRgb('#9a3412');

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const dist = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;
      if (dist < 0.34 || dist > 0.98) {
        img.data[idx + 3] = 0;
        continue;
      }
      const norm = (dist - 0.34) / 0.64; // 0 inner hot edge -> 1 outer dim edge
      const angle = Math.atan2(dy, dx);
      const swirl = Math.sin(angle * 4 + dist * 22) * 0.5 + 0.5;
      const streak = Math.sin(angle * 9 - dist * 34) * 0.5 + 0.5;
      const intensity = (1 - norm) * (0.65 + swirl * 0.25 + streak * 0.18);
      const rgb =
        norm < 0.35
          ? lerpColor(cHot, cGold, norm / 0.35)
          : lerpColor(cGold, cRed, (norm - 0.35) / 0.65);

      const alpha = Math.pow(Math.sin(norm * Math.PI), 0.72) * Math.min(1, intensity * 1.35);
      img.data[idx] = rgb[0];
      img.data[idx + 1] = rgb[1];
      img.data[idx + 2] = rgb[2];
      img.data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ============================================================================
 * Domain & Planet Visual Config
 * ============================================================================ */

const STAR_VISUALS: Record<
  ResearchDomainId,
  {
    core: string;
    mid: string;
    dark: string;
    glowMid: string;
    glowOuter: string;
    orbitRadius: number;
    initAngle: number;
    yOffset: number;
    seed: number;
  }
> = {
  CSHINE: {
    core: '#ffffff',
    mid: '#7dd3fc',
    dark: '#1d4ed8',
    glowMid: 'rgba(96, 165, 250, 0.72)',
    glowOuter: 'rgba(37, 99, 235, 0.16)',
    orbitRadius: 22,
    initAngle: -Math.PI * 0.78,
    yOffset: 1.4,
    seed: 11,
  },
  STAR: {
    core: '#faf5ff',
    mid: '#c084fc',
    dark: '#6b21a8',
    glowMid: 'rgba(192, 132, 252, 0.72)',
    glowOuter: 'rgba(126, 34, 206, 0.16)',
    orbitRadius: 22,
    initAngle: -Math.PI * 0.38,
    yOffset: -0.8,
    seed: 67,
  },
  CEE: {
    core: '#fffbeb',
    mid: '#fbbf24',
    dark: '#c2410c',
    glowMid: 'rgba(245, 158, 11, 0.72)',
    glowOuter: 'rgba(234, 88, 12, 0.16)',
    orbitRadius: 22,
    initAngle: Math.PI * 0.02,
    yOffset: 1.1,
    seed: 23,
  },
  Neutrino: {
    core: '#f0fdfa',
    mid: '#2dd4bf',
    dark: '#0369a1',
    glowMid: 'rgba(45, 212, 191, 0.72)',
    glowOuter: 'rgba(2, 132, 199, 0.16)',
    orbitRadius: 22,
    initAngle: Math.PI * 0.42,
    yOffset: -1.1,
    seed: 37,
  },
  SAMURAI: {
    core: '#fff1f2',
    mid: '#fb7185',
    dark: '#9f1239',
    glowMid: 'rgba(251, 113, 133, 0.72)',
    glowOuter: 'rgba(190, 18, 60, 0.16)',
    orbitRadius: 22,
    initAngle: Math.PI * 0.82,
    yOffset: 0.9,
    seed: 53,
  },
};

interface PlanetVisualCfg {
  kind: 'gas' | 'terrestrial' | 'ice' | 'rock';
  palette: [string, string, string];
  ringColor?: string;
  isBlackHole?: boolean;
  seed: number;
  orbitR: number;
  orbitSpeed: number;
  initAngle: number;
  tilt: number;
}

const PLANET_VISUALS: Record<string, PlanetVisualCfg> = {
  // Postdocs
  'wei-xiaobao': {
    kind: 'gas',
    palette: ['#042f2e', '#0d9488', '#99f6e4'],
    ringColor: '#5eead4',
    seed: 101,
    orbitR: 6.2,
    orbitSpeed: 0.055,
    initAngle: 0.6,
    tilt: 0.16,
  },
  'qin-zhi': {
    kind: 'gas',
    palette: ['#451a03', '#d97706', '#fef3c7'],
    ringColor: '#fde68a',
    seed: 113,
    orbitR: 3.4, // gentle slow orbit between CEE & STAR
    orbitSpeed: 0.044,
    initAngle: 0.8,
    tilt: -0.16,
  },
  // PhD students (all equal core radius; slow graceful orbits)
  'xiao-sheng': {
    kind: 'ice',
    palette: ['#1e1b4b', '#7c3aed', '#e9d5ff'],
    seed: 127,
    orbitR: 8.6,
    orbitSpeed: 0.042,
    initAngle: 2.3,
    tilt: -0.14,
  },
  'gao-zhaoji': {
    kind: 'terrestrial',
    palette: ['#064e3b', '#14b8a6', '#ccfbf1'],
    seed: 131,
    orbitR: 7.4,
    orbitSpeed: 0.048,
    initAngle: 4.9,
    tilt: 0.14,
  },
  'zou-renjie': {
    kind: 'terrestrial',
    palette: ['#1e3a8a', '#3b82f6', '#dbeafe'],
    seed: 139,
    orbitR: 3.2, // gentle slow orbit between CSHINE & STAR
    orbitSpeed: 0.042,
    initAngle: 3.2,
    tilt: 0.12,
  },
  'yang-haoran': {
    kind: 'terrestrial',
    palette: ['#431407', '#ea580c', '#ffedd5'],
    seed: 149,
    orbitR: 7.6,
    orbitSpeed: 0.044,
    initAngle: 3.7,
    tilt: 0.15,
  },
  'zhou-yan': {
    kind: 'ice',
    palette: ['#082f49', '#0284c7', '#e0f2fe'],
    seed: 163,
    orbitR: 6.4,
    orbitSpeed: 0.05,
    initAngle: 1.4,
    tilt: -0.15,
  },
  'yao-ruijian': {
    kind: 'terrestrial',
    palette: ['#064e3b', '#10b981', '#d1fae5'],
    seed: 179,
    orbitR: 9.0,
    orbitSpeed: 0.04,
    initAngle: 4.5,
    tilt: 0.14,
  },
  'tian-baiting': {
    kind: 'gas',
    palette: ['#4c0519', '#e11d48', '#ffe4e6'],
    ringColor: '#fda4af',
    seed: 191,
    orbitR: 6.8,
    orbitSpeed: 0.048,
    initAngle: 2.1,
    tilt: 0.18,
  },
  'zhang-haojie': {
    kind: 'gas',
    palette: ['#172554', '#2563eb', '#bfdbfe'],
    ringColor: '#93c5fd',
    seed: 211,
    orbitR: 10.6,
    orbitSpeed: 0.036,
    initAngle: 3.8,
    tilt: 0.18,
  },
  // Xu Junhuai: Compact Gargantua Black Hole (exact same core size as other PhDs!)
  'xu-junhuai': {
    kind: 'rock',
    palette: ['#000000', '#f97316', '#fffbeb'],
    isBlackHole: true,
    seed: 227,
    orbitR: 2.8, // gentle slow orbit around CSHINE-CEE-Neutrino barycenter
    orbitSpeed: 0.04,
    initAngle: 1.8,
    tilt: 0.15,
  },
};

export const ResearchGalaxyMap: React.FC = () => {
  const { lang, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState<SelectionTarget | null>(null);
  const [locked, setLocked] = useState<SelectionTarget | null>(null);
  const [showAlumni, setShowAlumni] = useState(true);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [labels, setLabels] = useState<LabelItem[]>([]);

  const hoveredRef = useRef<SelectionTarget | null>(null);
  const lockedRef = useRef<SelectionTarget | null>(null);
  const showAlumniRef = useRef(true);
  const orbitPausedRef = useRef(false);
  const langRef = useRef(lang);
  const resetCamRef = useRef<(() => void) | null>(null);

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
    orbitPausedRef.current = orbitPaused;
  }, [orbitPaused]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    const onFsChange = () => {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement;
      setIsFullscreen(fsEl === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const starMap = useMemo(() => {
    const map = new Map<ResearchDomainId, ResearchDomainStar>();
    researchDomainStars.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  const activeTarget = hovered ?? locked;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040b);
    scene.fog = new THREE.FogExp2(0x02040b, 0.0045);

    const camera = new THREE.PerspectiveCamera(44, mount.clientWidth / mount.clientHeight, 0.2, 400);
    const defaultCamPos = new THREE.Vector3(0, 34, 48);
    const defaultTarget = new THREE.Vector3(0, 0, 0);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 16;
    controls.maxDistance = 105;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.copy(defaultTarget);

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Lighting: warm galactic core light + soft ambient cosmic fill
    const ambient = new THREE.AmbientLight(0x8ba4d0, 0.55);
    scene.add(ambient);
    const galacticLight = new THREE.PointLight(0xffedd5, 3.2, 120, 0.8);
    galacticLight.position.set(0, 4, 0);
    scene.add(galacticLight);

    // 1. Deep-Space 3D Starfield (2200 colored stars)
    const starCount = 2200;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const bgPalette = [
      new THREE.Color('#e0f2fe'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#fed7aa'),
      new THREE.Color('#bfdbfe'),
      new THREE.Color('#f5d0fe'),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 75 + Math.random() * 140;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const col = bgPalette[Math.floor(Math.random() * bgPalette.length)];
      starColors[i * 3] = col.r;
      starColors[i * 3 + 1] = col.g;
      starColors[i * 3 + 2] = col.b;
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    bgGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const softDotTex = createGlowSpriteTexture('#ffffff', 'rgba(255,255,255,0.65)', 'rgba(255,255,255,0)');
    const bgMat = new THREE.PointsMaterial({
      size: 0.7,
      map: softDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bgStarfield = new THREE.Points(bgGeo, bgMat);
    scene.add(bgStarfield);

    // 2. Central 3D Spiral Galaxy: Prof. Zhigang Xiao (3200 luminous star-cluster particles + glowing bulge)
    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const gParticleCount = 3200;
    const gPos = new Float32Array(gParticleCount * 3);
    const gCol = new Float32Array(gParticleCount * 3);
    const gInside = new THREE.Color('#fffbeb');
    const gMid = new THREE.Color('#fbbf24');
    const gOuterBlue = new THREE.Color('#60a5fa');
    const gOuterRose = new THREE.Color('#f472b6');

    for (let i = 0; i < gParticleCount; i++) {
      const radius = Math.pow(Math.random(), 1.35) * 10.2;
      const branch = i % 4;
      const branchAngle = (branch / 4) * Math.PI * 2;
      const spinAngle = radius * 0.42;
      const spread = Math.pow(Math.random(), 2.2) * (Math.random() < 0.5 ? 1 : -1) * (0.28 + radius * 0.16);
      const spreadY = (Math.random() - 0.5) * (1.25 / (1 + radius * 0.35));
      const spreadZ = Math.pow(Math.random(), 2.2) * (Math.random() < 0.5 ? 1 : -1) * (0.28 + radius * 0.16);

      gPos[i * 3] = Math.cos(branchAngle + spinAngle) * radius + spread;
      gPos[i * 3 + 1] = spreadY;
      gPos[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * radius + spreadZ;

      const tNorm = radius / 10.2;
      const c = new THREE.Color();
      if (tNorm < 0.25) {
        c.copy(gInside).lerp(gMid, tNorm / 0.25);
      } else {
        const targetOuter = branch % 2 === 0 ? gOuterBlue : gOuterRose;
        c.copy(gMid).lerp(targetOuter, (tNorm - 0.25) / 0.75);
      }
      gCol[i * 3] = c.r;
      gCol[i * 3 + 1] = c.g;
      gCol[i * 3 + 2] = c.b;
    }

    const galaxyGeo = new THREE.BufferGeometry();
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
    const galaxyPointsMat = new THREE.PointsMaterial({
      size: 0.52,
      map: softDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyPointsMat);
    galaxyGroup.add(galaxyPoints);

    // Galactic Bulge Glow Sprite
    const bulgeTex = createGlowSpriteTexture('#ffffff', 'rgba(254, 240, 138, 0.75)', 'rgba(167, 139, 250, 0.18)');
    const bulgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: bulgeTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    bulgeSprite.scale.set(9.5, 9.5, 1);
    galaxyGroup.add(bulgeSprite);

    // Invisible hit collider for central galaxy
    const galaxyHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5.5, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    galaxyHitMesh.userData.target = { type: 'galaxy' } as SelectionTarget;
    galaxyGroup.add(galaxyHitMesh);

    // Subtle galactic outer orbit track for the 5 research stars
    const mainOrbitCurve = new THREE.EllipseCurve(0, 0, 22, 22, 0, Math.PI * 2, false, 0);
    const mainOrbitPts = mainOrbitCurve.getPoints(128).map((p) => new THREE.Vector3(p.x, 0, p.y));
    const mainOrbitLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(mainOrbitPts),
      new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.28 })
    );
    scene.add(mainOrbitLine);

    // 3. Build 4 Research Domain Stars (realistic turbulent photosphere + corona + light + slow orbit)
    interface StarRuntime {
      id: ResearchDomainId;
      meta: ResearchDomainStar;
      group: THREE.Group;
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      corona: THREE.Sprite;
      ring: THREE.Line;
      orbitRadius: number;
      angle: number;
      yOffset: number;
      bridgeLine: THREE.Line;
      bridgeMat: THREE.LineBasicMaterial;
    }

    const starRuntimes = new Map<ResearchDomainId, StarRuntime>();
    const pickables: THREE.Object3D[] = [galaxyHitMesh];

    researchDomainStars.forEach((s) => {
      const vis = STAR_VISUALS[s.id];
      const group = new THREE.Group();
      scene.add(group);

      const surfTex = createStarSurfaceTexture(vis.core, vis.mid, vis.dark, vis.seed);
      const mat = new THREE.MeshBasicMaterial({ map: surfTex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(2.15, 36, 36), mat);
      mesh.userData.target = { type: 'star', id: s.id } as SelectionTarget;
      group.add(mesh);
      pickables.push(mesh);

      // Corona glow sprite
      const coronaTex = createGlowSpriteTexture(vis.core, vis.glowMid, vis.glowOuter);
      const corona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: coronaTex,
          transparent: true,
          opacity: 0.95,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      corona.scale.set(9.8, 9.8, 1);
      group.add(corona);

      // Precision orbital ring around star
      const rPts = new THREE.EllipseCurve(0, 0, 3.3, 3.3, 0, Math.PI * 2, false, 0)
        .getPoints(64)
        .map((p) => new THREE.Vector3(p.x, 0, p.y));
      const ring = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(rPts),
        new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: 0.45 })
      );
      ring.rotation.x = 0.25;
      group.add(ring);

      // PointLight illuminating nearby planets realistically
      const starLight = new THREE.PointLight(new THREE.Color(vis.mid), 1.6, 26, 1.2);
      group.add(starLight);

      // Galactic bridge from central galaxy (0,0,0) to this star
      const bridgeGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(vis.orbitRadius, 0, 0),
      ]);
      const bridgeMat = new THREE.LineBasicMaterial({
        color: s.color,
        transparent: true,
        opacity: 0.22,
      });
      const bridgeLine = new THREE.Line(bridgeGeo, bridgeMat);
      scene.add(bridgeLine);

      starRuntimes.set(s.id, {
        id: s.id,
        meta: s,
        group,
        mesh,
        mat,
        corona,
        ring,
        orbitRadius: vis.orbitRadius,
        angle: vis.initAngle,
        yOffset: vis.yOffset,
        bridgeLine,
        bridgeMat,
      });
    });

    // 4. Build Member Planets, Xu Junhuai's 3D Black Hole, Satellites & Alumni Minor Planets
    interface SatelliteRuntime {
      memberId: string;
      index: number;
      labelZh: string;
      labelEn: string;
      mesh: THREE.Mesh;
      mat: THREE.MeshStandardMaterial;
      orbitLine: THREE.Line;
      orbitR: number;
      angle: number;
      speed: number;
    }

    interface PlanetRuntime {
      member: Member;
      group: THREE.Group;
      hitMesh: THREE.Mesh;
      bodyMat?: THREE.MeshStandardMaterial;
      blackHoleDisk?: THREE.Mesh;
      blackHoleWarpDisk?: THREE.Mesh;
      blackHoleHalo?: THREE.Sprite;
      ringMesh?: THREE.Mesh;
      orbitLine?: THREE.Line;
      isAlumni: boolean;
      isBlackHole: boolean;
      orbitR: number;
      orbitSpeed: number;
      angle: number;
      tilt: number;
      satellites: SatelliteRuntime[];
      links: {
        domainId: ResearchDomainId;
        line: THREE.Line;
        mat: THREE.LineBasicMaterial;
        pulse: THREE.Mesh;
        pulseMat: THREE.MeshBasicMaterial;
        pulsePhase: number;
      }[];
    }

    const planetRuntimes: PlanetRuntime[] = [];
    const accretionTex = createAccretionDiskTexture();
    const alumniCountPerStar = new Map<ResearchDomainId, number>();

    membersData.forEach((m, mIdx) => {
      if (!m.projects || m.projects.length === 0) return;
      const isAlumni = m.role === 'alumni';
      const group = new THREE.Group();
      scene.add(group);

      let radius = isAlumni ? 0.52 : m.role === 'postdoc' ? 1.2 : 1.05;
      let orbitR = 6.5;
      let orbitSpeed = 0.045;
      let initAngle = mIdx * 1.3;
      let tilt = (mIdx % 2 === 0 ? 1 : -1) * 0.14;
      let isBlackHole = false;

      let hitMesh: THREE.Mesh;
      let bodyMat: THREE.MeshStandardMaterial | undefined;
      let blackHoleDisk: THREE.Mesh | undefined;
      let blackHoleWarpDisk: THREE.Mesh | undefined;
      let blackHoleHalo: THREE.Sprite | undefined;
      let ringMesh: THREE.Mesh | undefined;

      if (!isAlumni && PLANET_VISUALS[m.id]) {
        const cfg = PLANET_VISUALS[m.id];
        orbitR = cfg.orbitR;
        orbitSpeed = cfg.orbitSpeed;
        initAngle = cfg.initAngle;
        tilt = cfg.tilt;
        isBlackHole = Boolean(cfg.isBlackHole);

        if (isBlackHole) {
          // Xu Junhuai: 3D Interstellar Gargantua-style Black Hole (EXACT same core radius as other PhDs: 1.05)
          const ehMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
          const ehMesh = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.78, 32, 32), ehMat);
          ehMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(ehMesh);

          // Razor-thin photon sphere ring
          const photonMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * 0.83, 32, 32),
            new THREE.MeshBasicMaterial({
              color: 0xfffbeb,
              transparent: true,
              opacity: 0.48,
              side: THREE.BackSide,
            })
          );
          group.add(photonMesh);

          // Horizontal tilted fiery swirling accretion disk
          const diskMat = new THREE.MeshBasicMaterial({
            map: accretionTex,
            transparent: true,
            opacity: 0.95,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          blackHoleDisk = new THREE.Mesh(new THREE.PlaneGeometry(radius * 4.4, radius * 4.4), diskMat);
          blackHoleDisk.rotation.x = Math.PI / 2 - 0.28;
          group.add(blackHoleDisk);

          // Gravitational-lensing vertical warped disk (always faces camera slightly for Gargantua silhouette)
          const warpMat = new THREE.MeshBasicMaterial({
            map: accretionTex,
            transparent: true,
            opacity: 0.78,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          blackHoleWarpDisk = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2.75, radius * 2.75), warpMat);
          group.add(blackHoleWarpDisk);

          // Warm amber lensing halo
          const bhHaloTex = createGlowSpriteTexture(
            'rgba(255,247,237,0.45)',
            'rgba(249,115,22,0.45)',
            'rgba(154,52,18,0)'
          );
          blackHoleHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: bhHaloTex,
              transparent: true,
              opacity: 0.85,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          blackHoleHalo.scale.set(radius * 4.6, radius * 4.6, 1);
          group.add(blackHoleHalo);

          // Slightly larger invisible hit sphere for easy hover/click
          hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * 1.45, 16, 16),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(hitMesh);
        } else {
          const pTex = createPlanetTexture(cfg.kind, cfg.palette, cfg.seed);
          bodyMat = new THREE.MeshStandardMaterial({
            map: pTex,
            roughness: cfg.kind === 'gas' ? 0.58 : 0.72,
            metalness: 0.08,
            emissive: new THREE.Color(cfg.palette[1]),
            emissiveIntensity: 0.18,
            transparent: true,
            opacity: 1,
          });
          const pMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 32), bodyMat);
          pMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(pMesh);
          hitMesh = pMesh;

          // Subtle atmospheric rim sprite
          const atmoTex = createGlowSpriteTexture(
            'rgba(255,255,255,0)',
            cfg.palette[2] + '55',
            'rgba(0,0,0,0)'
          );
          const atmoSprite = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: atmoTex,
              transparent: true,
              opacity: 0.55,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          atmoSprite.scale.set(radius * 2.9, radius * 2.9, 1);
          group.add(atmoSprite);

          if (cfg.ringColor) {
            const rTex = createRingTexture(cfg.ringColor);
            const rGeo = new THREE.RingGeometry(radius * 1.38, radius * 2.25, 64);
            // Fix UVs radially so ring texture maps from inner to outer edge
            const posAttr = rGeo.attributes.position;
            const uvAttr = rGeo.attributes.uv;
            for (let i = 0; i < posAttr.count; i++) {
              const vx = posAttr.getX(i);
              const vy = posAttr.getY(i);
              const d = Math.hypot(vx, vy);
              const u = (d - radius * 1.38) / (radius * 2.25 - radius * 1.38);
              uvAttr.setXY(i, u, 0.5);
            }
            ringMesh = new THREE.Mesh(
              rGeo,
              new THREE.MeshBasicMaterial({
                map: rTex,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.82,
                depthWrite: false,
              })
            );
            ringMesh.rotation.x = Math.PI / 2 - 0.35;
            group.add(ringMesh);
          }
        }
      } else {
        // Alumni minor planet (compact rocky asteroid / moonlet in outer ring of its primary star)
        const primary = m.projects[0];
        const count = alumniCountPerStar.get(primary) ?? 0;
        alumniCountPerStar.set(primary, count + 1);
        orbitR = 12.2 + (count % 3) * 1.35;
        orbitSpeed = 0.022 + (count % 4) * 0.004;
        initAngle = count * 0.85 + 0.3;
        tilt = ((count % 3) - 1) * 0.14;

        const rockTex = createPlanetTexture('rock', ['#1e293b', '#64748b', '#cbd5e1'], 300 + mIdx * 17);
        bodyMat = new THREE.MeshStandardMaterial({
          map: rockTex,
          roughness: 0.88,
          metalness: 0.12,
          emissive: new THREE.Color(0x475569),
          emissiveIntensity: 0.16,
          transparent: true,
          opacity: 0.9,
        });
        const aMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 18), bodyMat);
        aMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
        group.add(aMesh);
        hitMesh = aMesh;
      }

      pickables.push(hitMesh);

      // Orbit ring for single-star active planets
      let orbitLine: THREE.Line | undefined;
      if (!isAlumni && m.projects.length === 1) {
        const hostStar = starRuntimes.get(m.projects[0]);
        if (hostStar) {
          const pts = new THREE.EllipseCurve(0, 0, orbitR, orbitR, 0, Math.PI * 2, false, 0)
            .getPoints(80)
            .map((pt) => new THREE.Vector3(pt.x, pt.y * Math.sin(tilt), pt.y * Math.cos(tilt)));
          orbitLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(pts),
            new THREE.LineBasicMaterial({ color: 0x475569, transparent: true, opacity: 0.24 })
          );
          hostStar.group.add(orbitLine);
        }
      }

      // Build orbiting satellites (secondary/theoretical directions)
      const satellites: SatelliteRuntime[] = [];
      if (m.satellites && m.satellites.length > 0) {
        m.satellites.forEach((sat, sIdx) => {
          const satOrbitR = radius + 2.35 + sIdx * 0.85;
          const sPts = new THREE.EllipseCurve(0, 0, satOrbitR, satOrbitR, 0, Math.PI * 2, false, 0)
            .getPoints(48)
            .map((pt) => new THREE.Vector3(pt.x, 0, pt.y));
          const satOrbitLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(sPts),
            new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.35 })
          );
          group.add(satOrbitLine);

          const satMat = new THREE.MeshStandardMaterial({
            color: 0xfde68a,
            emissive: 0xd97706,
            emissiveIntensity: 0.45,
            roughness: 0.5,
            transparent: true,
            opacity: 1,
          });
          const satMesh = new THREE.Mesh(new THREE.SphereGeometry(0.38, 18, 18), satMat);
          satMesh.userData.target = {
            type: 'satellite',
            memberId: m.id,
            index: sIdx,
          } as SelectionTarget;
          group.add(satMesh);
          pickables.push(satMesh);

          satellites.push({
            memberId: m.id,
            index: sIdx,
            labelZh: sat.labelZh,
            labelEn: sat.labelEn,
            mesh: satMesh,
            mat: satMat,
            orbitLine: satOrbitLine,
            orbitR: satOrbitR,
            angle: sIdx * Math.PI + 0.5,
            speed: 0.16,
          });
        });
      }

      // Build dynamic 3D gravity connection curves + energy pulse spheres to each connected star
      const links = m.projects.map((domainId, lIdx) => {
        const starMeta = starMap.get(domainId);
        const linkColor = isBlackHole ? '#fb923c' : starMeta?.color ?? '#60a5fa';
        const lineGeo = new THREE.BufferGeometry().setFromPoints(
          Array.from({ length: 24 }, () => new THREE.Vector3())
        );
        const lineMat = new THREE.LineBasicMaterial({
          color: linkColor,
          transparent: true,
          opacity: isAlumni ? 0.12 : 0.25,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        scene.add(line);

        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
        });
        const pulse = new THREE.Mesh(new THREE.SphereGeometry(isAlumni ? 0.16 : 0.24, 10, 10), pulseMat);
        scene.add(pulse);

        return {
          domainId,
          line,
          mat: lineMat,
          pulse,
          pulseMat,
          pulsePhase: mIdx * 0.23 + lIdx * 0.37,
        };
      });

      planetRuntimes.push({
        member: m,
        group,
        hitMesh,
        bodyMat,
        blackHoleDisk,
        blackHoleWarpDisk,
        blackHoleHalo,
        ringMesh,
        orbitLine,
        isAlumni,
        isBlackHole,
        orbitR,
        orbitSpeed,
        angle: initAngle,
        tilt,
        satellites,
        links,
      });
    });

    // Raycaster for crisp 3D hover & click selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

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

    const pickAt = (clientX: number, clientY: number): SelectionTarget | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      for (const h of hits) {
        const tgt = h.object.userData.target as SelectionTarget | undefined;
        if (!tgt) continue;
        if (tgt.type === 'planet') {
          const pr = planetRuntimes.find((p) => p.member.id === tgt.id);
          if (pr?.isAlumni && !showAlumniRef.current) continue;
        }
        return tgt;
      }
      return null;
    };

    let downPos = { x: 0, y: 0 };
    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return; // dragged camera
      const hit = pickAt(e.clientX, e.clientY);
      if (!hit) {
        setLocked(null);
      } else {
        setLocked((prev) => (isSameTarget(prev, hit) ? null : hit));
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const hit = pickAt(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      setHovered((prev) => (isSameTarget(prev, hit) ? prev : hit));
    };
    const onPointerLeave = () => {
      setHovered(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    let animId = 0;
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(mount);

    let lastTime = performance.now();
    let labelTick = 0;
    const tmpVec = new THREE.Vector3();
    const tmpMid = new THREE.Vector3();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const focus = hoveredRef.current ?? lockedRef.current;
      const visibleAlumni = showAlumniRef.current;
      // Gently pause orbital revolution while hovered or manually paused so clicking is effortless
      const orbitFactor = orbitPausedRef.current ? 0 : hoveredRef.current ? 0.08 : 1;

      // Determine highlighted sets
      const activeStars = new Set<ResearchDomainId>();
      const activePlanets = new Set<string>();
      const isGalaxyFocus = focus?.type === 'galaxy';

      if (focus) {
        if (focus.type === 'galaxy') {
          researchDomainStars.forEach((s) => activeStars.add(s.id));
          planetRuntimes.forEach((p) => activePlanets.add(p.member.id));
        } else if (focus.type === 'star') {
          activeStars.add(focus.id);
          planetRuntimes.forEach((p) => {
            if (p.member.projects.includes(focus.id)) activePlanets.add(p.member.id);
          });
        } else if (focus.type === 'planet') {
          activePlanets.add(focus.id);
          const pr = planetRuntimes.find((p) => p.member.id === focus.id);
          pr?.member.projects.forEach((pid) => activeStars.add(pid));
        } else if (focus.type === 'satellite') {
          activePlanets.add(focus.memberId);
          const pr = planetRuntimes.find((p) => p.member.id === focus.memberId);
          pr?.member.projects.forEach((pid) => activeStars.add(pid));
        }
      }

      // Very slow, majestic rotation of Prof. Xiao's central spiral galaxy
      galaxyGroup.rotation.y += dt * (isGalaxyFocus ? 0.14 : 0.032);
      const targetGalaxyOp = focus && !isGalaxyFocus ? 0.35 : 0.94;
      galaxyPointsMat.opacity += (targetGalaxyOp - galaxyPointsMat.opacity) * 0.08;
      bgStarfield.rotation.y += dt * 0.004;

      // Update 4 Research Stars along very slow grand galactic orbit (~4.5 min per revolution)
      starRuntimes.forEach((sr) => {
        sr.angle += dt * 0.022 * orbitFactor;
        sr.group.position.set(
          Math.cos(sr.angle) * sr.orbitRadius,
          sr.yOffset,
          Math.sin(sr.angle) * sr.orbitRadius
        );

        const isStarActive = focus ? activeStars.has(sr.id) : false;
        const isStarDim = focus !== null && !isStarActive;

        // Star axial spin accelerates subtly on hover
        sr.mesh.rotation.y += dt * (isStarActive ? 0.55 : 0.12);
        sr.ring.rotation.z += dt * (isStarActive ? 0.9 : 0.15);

        const targetScale = isStarActive ? 1.18 : 1.0;
        sr.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        sr.mat.opacity += ((isStarDim ? 0.25 : 1) - sr.mat.opacity) * 0.1;
        (sr.corona.material as THREE.SpriteMaterial).opacity +=
          ((isStarDim ? 0.2 : isStarActive ? 1.0 : 0.82) -
            (sr.corona.material as THREE.SpriteMaterial).opacity) *
          0.1;

        // Update galactic bridge line from (0,0,0) to star
        const bPos = sr.bridgeLine.geometry.attributes.position as THREE.BufferAttribute;
        bPos.setXYZ(1, sr.group.position.x, sr.group.position.y, sr.group.position.z);
        bPos.needsUpdate = true;
        const bridgeActive = isGalaxyFocus || (focus?.type === 'star' && focus.id === sr.id);
        sr.bridgeMat.opacity +=
          ((focus ? (bridgeActive ? 0.65 : 0.06) : 0.2) - sr.bridgeMat.opacity) * 0.1;
      });

      // Update Member Planets, Xu Junhuai Black Hole, Satellites & Dynamic 3D Links
      for (const pr of planetRuntimes) {
        const show = !pr.isAlumni || visibleAlumni;
        pr.group.visible = show;
        pr.links.forEach((l) => {
          l.line.visible = show;
          l.pulse.visible = show;
        });
        if (!show) continue;

        pr.angle += dt * pr.orbitSpeed * orbitFactor;

        if (pr.member.projects.length === 1) {
          const host = starRuntimes.get(pr.member.projects[0])!;
          const lx = Math.cos(pr.angle) * pr.orbitR;
          const lz = Math.sin(pr.angle) * pr.orbitR;
          pr.group.position.set(
            host.group.position.x + lx,
            host.group.position.y + lz * Math.sin(pr.tilt),
            host.group.position.z + lz * Math.cos(pr.tilt)
          );
        } else {
          // Multi-star bridge member: gently orbit the gravitational barycenter of its connected stars
          tmpVec.set(0, 0, 0);
          pr.member.projects.forEach((pid) => {
            const st = starRuntimes.get(pid);
            if (st) tmpVec.add(st.group.position);
          });
          tmpVec.divideScalar(pr.member.projects.length);
          const lx = Math.cos(pr.angle) * pr.orbitR;
          const lz = Math.sin(pr.angle) * pr.orbitR;
          pr.group.position.set(
            tmpVec.x + lx,
            tmpVec.y + (pr.isBlackHole ? 2.4 : -1.2) + lz * Math.sin(pr.tilt),
            tmpVec.z + lz * Math.cos(pr.tilt)
          );
        }

        const isActive = focus ? activePlanets.has(pr.member.id) : false;
        const isDim = focus !== null && !isActive;

        if (pr.isBlackHole) {
          // Swirl accretion disk & align gravitational-lensing warp disk to face camera
          if (pr.blackHoleDisk) {
            pr.blackHoleDisk.rotation.z -= dt * (isActive ? 2.2 : 0.75);
            (pr.blackHoleDisk.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.2 : 0.96;
          }
          if (pr.blackHoleWarpDisk) {
            pr.blackHoleWarpDisk.lookAt(camera.position);
            pr.blackHoleWarpDisk.rotation.z += dt * (isActive ? 1.5 : 0.5);
            (pr.blackHoleWarpDisk.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.14 : 0.78;
          }
          if (pr.blackHoleHalo) {
            (pr.blackHoleHalo.material as THREE.SpriteMaterial).opacity = isDim ? 0.16 : isActive ? 1 : 0.8;
          }
        } else {
          pr.hitMesh.rotation.y += dt * 0.22;
          if (pr.bodyMat) {
            pr.bodyMat.opacity += ((isDim ? 0.18 : 1) - pr.bodyMat.opacity) * 0.1;
            pr.bodyMat.emissiveIntensity += ((isActive ? 0.55 : 0.18) - pr.bodyMat.emissiveIntensity) * 0.1;
          }
          if (pr.ringMesh) {
            (pr.ringMesh.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.12 : 0.82;
          }
        }

        if (pr.orbitLine) {
          (pr.orbitLine.material as THREE.LineBasicMaterial).opacity = isDim ? 0.05 : isActive ? 0.45 : 0.22;
        }

        // Update orbiting satellites
        for (const sat of pr.satellites) {
          sat.angle += dt * sat.speed * orbitFactor;
          sat.mesh.position.set(
            Math.cos(sat.angle) * sat.orbitR,
            Math.sin(sat.angle * 0.7) * 0.35,
            Math.sin(sat.angle) * sat.orbitR
          );
          sat.mat.opacity = isDim ? 0.15 : 1;
          (sat.orbitLine.material as THREE.LineBasicMaterial).opacity = isDim ? 0.06 : 0.38;
        }

        // Update 3D curved gravity links + flowing pulse spheres
        for (const link of pr.links) {
          const host = starRuntimes.get(link.domainId);
          if (!host) continue;
          const isLinkActive =
            focus !== null && activeStars.has(link.domainId) && activePlanets.has(pr.member.id);

          const p0 = host.group.position;
          const p2 = pr.group.position;
          tmpMid.addVectors(p0, p2).multiplyScalar(0.5);
          tmpMid.y += pr.isBlackHole ? 2.2 : 1.1;

          const posAttr = link.line.geometry.attributes.position as THREE.BufferAttribute;
          const segs = posAttr.count - 1;
          for (let i = 0; i <= segs; i++) {
            const u = i / segs;
            const inv = 1 - u;
            posAttr.setXYZ(
              i,
              inv * inv * p0.x + 2 * inv * u * tmpMid.x + u * u * p2.x,
              inv * inv * p0.y + 2 * inv * u * tmpMid.y + u * u * p2.y,
              inv * inv * p0.z + 2 * inv * u * tmpMid.z + u * u * p2.z
            );
          }
          posAttr.needsUpdate = true;

          const targetOp = isLinkActive
            ? pr.isAlumni
              ? 0.65
              : 0.92
            : focus
            ? 0.04
            : pr.isAlumni
            ? 0.1
            : 0.24;
          link.mat.opacity += (targetOp - link.mat.opacity) * 0.12;

          if (isLinkActive) {
            const u = (tSec * 0.45 + link.pulsePhase) % 1;
            const inv = 1 - u;
            link.pulse.position.set(
              inv * inv * p0.x + 2 * inv * u * tmpMid.x + u * u * p2.x,
              inv * inv * p0.y + 2 * inv * u * tmpMid.y + u * u * p2.y,
              inv * inv * p0.z + 2 * inv * u * tmpMid.z + u * u * p2.z
            );
            link.pulseMat.opacity = 0.95;
          } else {
            link.pulseMat.opacity = 0;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Project crisp HTML labels at ~30fps to keep React overhead minimal
      labelTick = (labelTick + 1) % 2;
      if (labelTick === 0) {
        const w = mount.clientWidth;
        const h = mount.clientHeight;
        const nextLabels: LabelItem[] = [];
        const curLang = langRef.current;

        const project = (worldPos: THREE.Vector3, yLift = 0) => {
          tmpVec.copy(worldPos);
          tmpVec.y += yLift;
          tmpVec.project(camera);
          return {
            x: (tmpVec.x * 0.5 + 0.5) * w,
            y: (-tmpVec.y * 0.5 + 0.5) * h,
            visible: tmpVec.z < 1 && tmpVec.x > -1.05 && tmpVec.x < 1.05 && tmpVec.y > -1.05 && tmpVec.y < 1.05,
          };
        };

        // Central Galaxy Label
        const gProj = project(galaxyGroup.position, -2.6);
        nextLabels.push({
          key: 'galaxy',
          text: curLang === 'zh' ? '肖志刚教授' : 'Prof. Zhigang Xiao',
          kind: 'galaxy',
          ...gProj,
          dimmed: focus !== null && !isGalaxyFocus,
          highlighted: isGalaxyFocus,
        });

        // 4 Research Star Labels
        starRuntimes.forEach((sr) => {
          const sp = project(sr.group.position, -3.1);
          const hl = focus ? activeStars.has(sr.id) : false;
          nextLabels.push({
            key: `star-${sr.id}`,
            text: curLang === 'zh' ? sr.meta.nameZh : sr.meta.nameEn,
            kind: 'star',
            ...sp,
            dimmed: focus !== null && !hl,
            highlighted: hl,
          });
        });

        // Member Planet, Black Hole & Satellite Labels
        for (const pr of planetRuntimes) {
          if (pr.isAlumni && !visibleAlumni) continue;
          const hl = focus ? activePlanets.has(pr.member.id) : false;
          if (!pr.isAlumni || hl) {
            const pp = project(pr.group.position, pr.isBlackHole ? -2.0 : -1.7);
            nextLabels.push({
              key: `planet-${pr.member.id}`,
              text: curLang === 'zh' ? pr.member.nameZh : pr.member.nameEn,
              kind: pr.isBlackHole ? 'blackhole' : pr.isAlumni ? 'alumni' : 'planet',
              ...pp,
              dimmed: focus !== null && !hl,
              highlighted: hl,
            });
          }

          for (const sat of pr.satellites) {
            const worldSat = sat.mesh.getWorldPosition(new THREE.Vector3());
            const sp = project(worldSat, 0.9);
            nextLabels.push({
              key: `sat-${sat.memberId}-${sat.index}`,
              text: curLang === 'zh' ? sat.labelZh : sat.labelEn,
              kind: 'satellite',
              ...sp,
              dimmed: focus !== null && !hl,
              highlighted: hl,
            });
          }
        }

        setLabels(nextLabels);
      }
    };

    animId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!mount) return;
      const w = Math.max(1, mount.clientWidth);
      const h = Math.max(1, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [starMap]);

  // Right-panel resolved selection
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
      className={`glass-panel overflow-hidden bg-white dark:bg-[#02040b] flex flex-col ${
        isFullscreen ? 'w-screen h-screen rounded-none' : 'rounded-2xl'
      }`}
    >
      {/* Top Control Toolbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
          <Orbit className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span>
            {t(
              '3D 科幻星系（拖拽旋转 · 滚轮缩放 · 悬停星体自动减速并点亮分工连线）',
              '3D Sci-Fi Galaxy (Drag to rotate · Scroll to zoom · Hover to highlight links)'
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
            <span>{t('肖志刚教授', 'Prof. Zhigang Xiao')}</span>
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
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
              </button>
            );
          })}

          <button
            onClick={() => setOrbitPaused((v) => !v)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
          >
            {orbitPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{orbitPaused ? t('继续公转', 'Resume') : t('暂停公转', 'Pause')}</span>
          </button>

          <button
            onClick={() => setShowAlumni((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              showAlumni
                ? 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{t('校友', 'Alumni')}</span>
          </button>

          <button
            onClick={() => {
              setLocked(null);
              resetCamRef.current?.();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置', 'Reset')}</span>
          </button>

          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      {/* 3D WebGL Scene + Right Info Panel */}
      <div
        className={`grid grid-cols-1 lg:grid-cols-12 ${
          isFullscreen ? 'flex-1 min-h-0 h-full' : ''
        }`}
      >
        <div
          className={`lg:col-span-8 relative bg-[#02040b] overflow-hidden ${
            isFullscreen ? 'h-full min-h-0' : ''
          }`}
        >
          <div
            ref={mountRef}
            className={`w-full cursor-grab active:cursor-grabbing ${
              isFullscreen ? 'h-full' : 'h-[500px] sm:h-[560px]'
            }`}
          />

          {/* Crisp Projected 3D Celestial Labels */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {labels.map(
              (lb) =>
                lb.visible && (
                  <div
                    key={lb.key}
                    style={{
                      transform: `translate3d(${lb.x}px, ${lb.y}px, 0) translate(-50%, -50%)`,
                      opacity: lb.dimmed ? 0.2 : 1,
                    }}
                    className={`absolute top-0 left-0 whitespace-nowrap select-none transition-opacity duration-200 ${
                      lb.kind === 'galaxy'
                        ? 'text-xs font-bold text-amber-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]'
                        : lb.kind === 'star'
                        ? 'text-xs font-bold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]'
                        : lb.kind === 'blackhole'
                        ? 'text-[11px] font-bold text-orange-200 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]'
                        : lb.kind === 'satellite'
                        ? 'text-[10px] font-medium text-amber-300/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]'
                        : lb.kind === 'alumni'
                        ? 'text-[10px] font-medium text-slate-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)]'
                        : 'text-[11px] font-semibold text-slate-100 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]'
                    }`}
                  >
                    {lb.text}
                  </div>
                )
            )}
          </div>
        </div>

        {/* Right Detail Inspector (Single-layer, 1px hairline dividers) */}
        <div
          className={`lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950 ${
            isFullscreen ? 'h-full overflow-y-auto' : ''
          }`}
        >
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
                              : PLANET_VISUALS[selectedMember.id]?.palette[1] ?? '#38bdf8',
                          }
                    }
                  />
                  <span>
                    {selectedSatellite
                      ? t('延伸方向卫星课题', 'Satellite Research Topic')
                      : selectedMember.id === 'xu-junhuai'
                      ? t('跨三方向核心成员', 'Multi-Domain Member')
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
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: st.color }} />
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
                <span>{t('课题组科研星系总览', 'ENPG 3D Research Galaxy')}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {t('ENPG 3D 旋涡星系与五大方向图谱', 'ENPG 3D Spiral Galaxy & Five Core Directions')}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {t(
                  '中央 3D 旋涡大星系为肖志刚教授领衔的课题组核心，四周五颗恒星（CSHINE、CEE、海洋中微子、SAMURAI、STAR）沿星系轨道极缓慢公转，成员行星与公转卫星环绕各自研究方向。拖拽画面可 360° 俯仰观察。',
                  'Prof. Zhigang Xiao anchors the central 3D spiral galaxy while five domain stars (CSHINE, CEE, Deep-Sea Neutrino, SAMURAI, STAR) revolve slowly along the galactic orbit with member planets and satellites. Drag to orbit in 3D.'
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
              : t('提示：拖拽旋转 3D 宇宙视角，悬停任意星体自动缓速聚焦', 'Tip: Drag to orbit in 3D; hover any body to slow & focus')}
          </div>
        </div>
      </div>
    </div>
  );
};
