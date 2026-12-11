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

type AlumniBodyKind = 'whiteDwarf' | 'pulsar' | 'nebula' | 'starship' | 'station' | 'comet';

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
 * High-Resolution Procedural PBR & Bump Texture Generators (512x256)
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

function fbm(x: number, y: number, seed: number, octaves = 5): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 19.3);
    freq *= 2.04;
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

/** Soft radial glow sprite texture */
function createGlowSpriteTexture(innerHex: string, midHex: string, outerHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.22, midHex);
  grad.addColorStop(0.55, outerHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Procedural deep-space Milky Way & multi-hue nebula skybox dome texture */
function createCosmicBackdropTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich cosmic deep-indigo gradient base
  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#02040e');
  base.addColorStop(0.5, '#060c1f');
  base.addColorStop(1, '#02040c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Subtle multi-hue Milky Way nebula clouds (never overpowering foreground stars)
  const clouds = [
    { x: 0.22, y: 0.42, rx: 0.28, c1: 'rgba(37, 99, 235, 0.20)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.48, y: 0.52, rx: 0.34, c1: 'rgba(109, 40, 217, 0.18)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.74, y: 0.44, rx: 0.28, c1: 'rgba(14, 165, 233, 0.16)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.36, y: 0.62, rx: 0.24, c1: 'rgba(219, 39, 119, 0.13)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.64, y: 0.36, rx: 0.22, c1: 'rgba(217, 119, 6, 0.11)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.88, y: 0.58, rx: 0.24, c1: 'rgba(99, 102, 241, 0.16)', c2: 'rgba(15, 23, 42, 0)' },
  ];
  for (const cl of clouds) {
    const cx = cl.x * w;
    const cy = cl.y * h;
    const r = cl.rx * w;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    grad.addColorStop(0, cl.c1);
    grad.addColorStop(1, cl.c2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine distant Milky Way star dust band
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * w;
    const bandCenter = h * (0.48 + 0.14 * Math.sin((x / w) * Math.PI * 2));
    const spread = (Math.random() - 0.5) * (Math.random() < 0.7 ? h * 0.24 : h * 0.85);
    const y = Math.max(0, Math.min(h - 1, bandCenter + spread));
    const r = Math.random() * 1.05;
    const alpha = 0.14 + Math.random() * 0.42;
    ctx.fillStyle = `rgba(226, 238, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp 4-point optical diffraction flare texture for White Dwarfs */
function createFlareTexture(tint: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const core = ctx.createRadialGradient(half, half, 0, half, half, half * 0.42);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.35, tint);
  core.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Thin horizontal & vertical spikes
  const hGrad = ctx.createLinearGradient(0, half, size, half);
  hGrad.addColorStop(0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.5, 'rgba(255,255,255,0.92)');
  hGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, half - 1.5, size, 3);

  const vGrad = ctx.createLinearGradient(half, 0, half, size);
  vGrad.addColorStop(0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.5, 'rgba(255,255,255,0.92)');
  vGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(half - 1.5, 0, 3, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-resolution realistic planetary albedo + bump height map */
function createRealisticPlanetMaps(
  kind: 'gas' | 'terrestrial' | 'ice' | 'desert',
  palette: [string, string, string, string],
  seed: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(w, h);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(w, h);

  const c0 = hexToRgb(palette[0]);
  const c1 = hexToRgb(palette[1]);
  const c2 = hexToRgb(palette[2]);
  const c3 = hexToRgb(palette[3]);

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2; // 0 equator -> 1 pole
    for (let x = 0; x < w; x++) {
      const u = (x / w) * Math.PI * 2;
      const cx = Math.cos(u) * 2.1;
      const sx = Math.sin(u) * 2.1;
      let val = 0.5;
      let elev = 0.5;

      if (kind === 'gas') {
        const warp = fbm(cx * 1.1 + 3.1, sx * 1.1 + v * 7.2, seed, 5);
        const micro = fbm(cx * 3.4 + 9.2, sx * 3.4 + v * 16.0, seed + 41, 4);
        const jet = Math.sin((v * 14 + warp * 1.8) * Math.PI) * 0.5 + 0.5;
        val = jet * 0.65 + warp * 0.22 + micro * 0.13;
        elev = val * 0.4 + 0.3;
      } else if (kind === 'terrestrial') {
        const cont = fbm(cx * 1.3 + 2.0, sx * 1.3 + v * 4.4, seed, 5);
        const detail = fbm(cx * 4.5 + 7.4, sx * 4.5 + v * 11.0, seed + 29, 4);
        const hVal = cont * 0.78 + detail * 0.22;
        if (lat > 0.84 + (detail - 0.5) * 0.12) {
          val = 0.96; // polar ice cap
          elev = 0.72;
        } else {
          val = hVal;
          elev = hVal > 0.48 ? 0.5 + (hVal - 0.48) * 1.4 : 0.25;
        }
      } else if (kind === 'ice') {
        const ridge = Math.abs(fbm(cx * 2.0 + 4.3, sx * 2.0 + v * 6.2, seed, 5) - 0.5) * 2;
        const frost = fbm(cx * 4.2 + 12.1, sx * 4.2 + v * 10.4, seed + 57, 4);
        val = (1 - ridge) * 0.65 + frost * 0.35;
        elev = ridge * 0.8 + frost * 0.2;
      } else {
        // desert / Mars-like cratered terrain
        const base = fbm(cx * 1.8 + 5.1, sx * 1.8 + v * 5.2, seed, 5);
        const crater = fbm(cx * 5.6 + 13.7, sx * 5.6 + v * 13.0, seed + 73, 4);
        val = base * 0.7 + crater * 0.3;
        elev = Math.min(1, Math.max(0, base * 0.55 + crater * 0.45));
      }

      let rgb: [number, number, number];
      if (val < 0.33) rgb = lerpColor(c0, c1, val / 0.33);
      else if (val < 0.66) rgb = lerpColor(c1, c2, (val - 0.33) / 0.33);
      else rgb = lerpColor(c2, c3, (val - 0.66) / 0.34);

      const idx = (y * w + x) * 4;
      aImg.data[idx] = rgb[0];
      aImg.data[idx + 1] = rgb[1];
      aImg.data[idx + 2] = rgb[2];
      aImg.data[idx + 3] = 255;

      const bByte = Math.round(Math.max(0, Math.min(1, elev)) * 255);
      bImg.data[idx] = bByte;
      bImg.data[idx + 1] = bByte;
      bImg.data[idx + 2] = bByte;
      bImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

/** Realistic Saturn-like multi-ring texture with Cassini division */
function createRingTexture(tintHex: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = hexToRgb(tintHex);
  for (let x = 0; x < size; x++) {
    const t = x / size;
    const edge = Math.pow(Math.sin(t * Math.PI), 0.6);
    const cassini = t > 0.57 && t < 0.63 ? 0.08 : 1;
    const encke = t > 0.82 && t < 0.84 ? 0.15 : 1;
    const ringlets = 0.5 + 0.35 * Math.sin(t * 140) + 0.15 * Math.cos(t * 37);
    const alpha = Math.max(0, Math.min(0.84, edge * cassini * encke * ringlets * 0.78));
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** High-detail swirling accretion disk texture for Xu Junhuai's Gargantua Black Hole */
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
  const cDeep = hexToRgb('#7c2d12');

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const dy = (y - half) / half;
      const dist = Math.hypot(dx, dy);
      const idx = (y * size + x) * 4;
      if (dist < 0.33 || dist > 0.98) {
        img.data[idx + 3] = 0;
        continue;
      }
      const norm = (dist - 0.33) / 0.65;
      const angle = Math.atan2(dy, dx);
      const swirl1 = Math.sin(angle * 4 + dist * 26) * 0.5 + 0.5;
      const swirl2 = Math.sin(angle * 11 - dist * 42) * 0.5 + 0.5;
      const intensity = (1 - norm) * (0.6 + swirl1 * 0.25 + swirl2 * 0.2);
      const rgb =
        norm < 0.32
          ? lerpColor(cHot, cGold, norm / 0.32)
          : lerpColor(cGold, cDeep, (norm - 0.32) / 0.68);
      const alpha = Math.pow(Math.sin(norm * Math.PI), 0.7) * Math.min(1, intensity * 1.4);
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
 * Custom GLSL Shaders for Cinematic Sci-Fi Stars & Planetary Atmospheres
 * ============================================================================ */

function createStarPhotosphereMaterial(
  coreHex: string,
  midHex: string,
  darkHex: string,
  seed: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: seed },
      uOpacity: { value: 1.0 },
      uCore: { value: new THREE.Color(coreHex) },
      uMid: { value: new THREE.Color(midHex) },
      uDark: { value: new THREE.Color(darkHex) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewDir;
      void main() {
        vPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSeed;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uMid;
      uniform vec3 uDark;
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise3d(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise3d(p);
          p = p * 2.05 + vec3(1.7, -1.2, 0.9);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 p = normalize(vPos) * 2.8 + vec3(uSeed * 0.31);
        float n1 = fbm3(p + vec3(uTime * 0.12, -uTime * 0.08, uTime * 0.06));
        float n2 = fbm3(p * 2.2 - vec3(uTime * 0.18, uTime * 0.1, -uTime * 0.14));
        float plasma = clamp(n1 * 0.62 + n2 * 0.45, 0.0, 1.0);

        float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
        float limb = pow(1.0 - ndotv, 2.2);

        vec3 col = mix(uDark, uMid, smoothstep(0.18, 0.68, plasma));
        col = mix(col, uCore, smoothstep(0.55, 0.92, plasma) * 0.92);
        // Subtle limb corona brilliance
        col += uCore * limb * 0.42;

        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}

/** Realistic Rayleigh Fresnel atmosphere rim shell for planets */
function createAtmosphereMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: 0.72 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(clamp(0.65 - dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0), 2.6);
        gl_FragColor = vec4(uColor, rim * uIntensity);
      }
    `,
  });
}

/* ============================================================================
 * Domain Stars, Member Planets & Diverse Alumni Celestial Builders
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
    mid: '#60a5fa',
    dark: '#1e3a8a',
    glowMid: 'rgba(96, 165, 250, 0.68)',
    glowOuter: 'rgba(30, 58, 138, 0.14)',
    orbitRadius: 31,
    initAngle: -Math.PI * 0.78,
    yOffset: 1.5,
    seed: 11,
  },
  STAR: {
    core: '#faf5ff',
    mid: '#c084fc',
    dark: '#581c87',
    glowMid: 'rgba(192, 132, 252, 0.68)',
    glowOuter: 'rgba(88, 28, 135, 0.14)',
    orbitRadius: 31,
    initAngle: -Math.PI * 0.38,
    yOffset: -0.9,
    seed: 67,
  },
  CEE: {
    core: '#fffbeb',
    mid: '#f59e0b',
    dark: '#9a3412',
    glowMid: 'rgba(245, 158, 11, 0.68)',
    glowOuter: 'rgba(154, 52, 18, 0.14)',
    orbitRadius: 31,
    initAngle: Math.PI * 0.02,
    yOffset: 1.2,
    seed: 23,
  },
  Neutrino: {
    core: '#f0fdfa',
    mid: '#2dd4bf',
    dark: '#0c4a6e',
    glowMid: 'rgba(45, 212, 191, 0.68)',
    glowOuter: 'rgba(12, 74, 110, 0.14)',
    orbitRadius: 31,
    initAngle: Math.PI * 0.42,
    yOffset: -1.2,
    seed: 37,
  },
  SAMURAI: {
    core: '#fff1f2',
    mid: '#fb7185',
    dark: '#881337',
    glowMid: 'rgba(251, 113, 133, 0.68)',
    glowOuter: 'rgba(136, 19, 55, 0.14)',
    orbitRadius: 31,
    initAngle: Math.PI * 0.82,
    yOffset: 1.0,
    seed: 53,
  },
};

interface PlanetVisualCfg {
  kind: 'gas' | 'terrestrial' | 'ice' | 'desert';
  palette: [string, string, string, string];
  atmoColor: string;
  ringColor?: string;
  isBlackHole?: boolean;
  seed: number;
  orbitR: number;
  orbitSpeed: number;
  initAngle: number;
  tilt: number;
}

/** Strictly separated non-overlapping concentric orbital radii per star */
const PLANET_VISUALS: Record<string, PlanetVisualCfg> = {
  // Around CSHINE: 5 single-star members at r = 5.0, 6.8, 8.6, 10.4, 12.2 (spaced 1.8 apart, zero overlap)
  'wei-xiaobao': {
    kind: 'gas',
    palette: ['#042f2e', '#0f766e', '#5eead4', '#ccfbf1'],
    atmoColor: '#5eead4',
    ringColor: '#99f6e4',
    seed: 101,
    orbitR: 5.0,
    orbitSpeed: 0.048,
    initAngle: 0.3,
    tilt: 0.12,
  },
  'gao-zhaoji': {
    kind: 'terrestrial',
    palette: ['#0c4a6e', '#0e7490', '#67e8f9', '#ecfeff'],
    atmoColor: '#38bdf8',
    seed: 131,
    orbitR: 6.8,
    orbitSpeed: 0.043,
    initAngle: 1.55,
    tilt: -0.1,
  },
  'xiao-sheng': {
    kind: 'ice',
    palette: ['#1e1b4b', '#5b21b6', '#a78bfa', '#ede9fe'],
    atmoColor: '#c4b5fd',
    seed: 127,
    orbitR: 8.6,
    orbitSpeed: 0.038,
    initAngle: 2.8,
    tilt: 0.14,
  },
  'luo-zichen': {
    kind: 'terrestrial',
    palette: ['#083344', '#0284c7', '#22d3ee', '#cffafe'],
    atmoColor: '#22d3ee',
    seed: 199,
    orbitR: 10.4,
    orbitSpeed: 0.035,
    initAngle: 4.05,
    tilt: -0.12,
  },
  'zhang-haojie': {
    kind: 'gas',
    palette: ['#0f172a', '#1d4ed8', '#60a5fa', '#dbeafe'],
    atmoColor: '#60a5fa',
    ringColor: '#93c5fd',
    seed: 211,
    orbitR: 12.2,
    orbitSpeed: 0.031,
    initAngle: 5.3,
    tilt: 0.14,
  },

  // Around CEE: Yang Haoran (single star)
  'yang-haoran': {
    kind: 'desert',
    palette: ['#431407', '#9a3412', '#ea580c', '#fed7aa'],
    atmoColor: '#fb923c',
    seed: 149,
    orbitR: 6.4,
    orbitSpeed: 0.044,
    initAngle: 1.2,
    tilt: 0.12,
  },

  // Around Neutrino: Zhou Yan (r=5.8) & Yao Ruijian (r=8.4)
  'zhou-yan': {
    kind: 'ice',
    palette: ['#082f49', '#0369a1', '#38bdf8', '#e0f2fe'],
    atmoColor: '#38bdf8',
    seed: 163,
    orbitR: 5.8,
    orbitSpeed: 0.046,
    initAngle: 1.5,
    tilt: -0.12,
  },
  'yao-ruijian': {
    kind: 'terrestrial',
    palette: ['#064e3b', '#047857', '#34d399', '#d1fae5'],
    atmoColor: '#34d399',
    seed: 179,
    orbitR: 8.6,
    orbitSpeed: 0.038,
    initAngle: 4.6,
    tilt: 0.12,
  },

  // Around SAMURAI: Tian Baiting
  'tian-baiting': {
    kind: 'gas',
    palette: ['#4c0519', '#9f1239', '#fb7185', '#ffe4e6'],
    atmoColor: '#fb7185',
    ringColor: '#fda4af',
    seed: 191,
    orbitR: 6.6,
    orbitSpeed: 0.044,
    initAngle: 2.4,
    tilt: 0.15,
  },

  // Cross-domain Lagrange barycenter orbits (small gentle radius to avoid collisions)
  'qin-zhi': {
    kind: 'gas',
    palette: ['#451a03', '#b45309', '#f59e0b', '#fef3c7'],
    atmoColor: '#fcd34d',
    ringColor: '#fde68a',
    seed: 113,
    orbitR: 2.0, // between CEE & STAR
    orbitSpeed: 0.038,
    initAngle: 0.7,
    tilt: -0.12,
  },
  'zou-renjie': {
    kind: 'terrestrial',
    palette: ['#1e1b4b', '#3730a3', '#818cf8', '#e0e7ff'],
    atmoColor: '#818cf8',
    seed: 139,
    orbitR: 2.0, // between CSHINE & STAR
    orbitSpeed: 0.036,
    initAngle: 2.8,
    tilt: 0.12,
  },
  'xu-junhuai': {
    kind: 'desert',
    palette: ['#000000', '#7c2d12', '#f97316', '#fffbeb'],
    atmoColor: '#fb923c',
    isBlackHole: true,
    seed: 227,
    orbitR: 1.8, // between CSHINE, CEE & Neutrino
    orbitSpeed: 0.035,
    initAngle: 1.4,
    tilt: 0.1,
  },
};

/** Assign distinct, dignified sci-fi celestial body types to each graduated alumnus */
const ALUMNI_BODY_MAP: Record<string, AlumniBodyKind> = {
  'wang-yijie': 'whiteDwarf',
  'si-dawei': 'pulsar',
  'zhang-boyuan': 'nebula',
  'zheng-kun': 'station',
  'cheng-wenjing': 'whiteDwarf',
  'qin-yuhao': 'station',
  'guo-dong': 'starship',
  'diao-xinyue': 'nebula',
  'guan-fenhai': 'station',
  'wu-qianghua': 'comet',
  'zhang-yan': 'whiteDwarf',
  'lv-liming': 'starship',
  'yan-weihua': 'comet',
};

const ALUMNI_KIND_LABEL: Record<AlumniBodyKind, { zh: string; en: string }> = {
  whiteDwarf: { zh: '白矮星 · 已毕业校友', en: 'White Dwarf · Alumni' },
  pulsar: { zh: '脉冲星 · 已毕业校友', en: 'Pulsar · Alumni' },
  nebula: { zh: '蟹状星云 · 已毕业校友', en: 'Crab Nebula · Alumni' },
  starship: { zh: '深空探索飞船 · 已毕业校友', en: 'Deep-Space Probe · Alumni' },
  station: { zh: '轨道空间站 · 已毕业校友', en: 'Orbital Station · Alumni' },
  comet: { zh: '深空彗星 · 已毕业校友', en: 'Deep-Space Comet · Alumni' },
};

/** Build compact, realistic 3D models for graduated alumni (never oversized) */
function buildAlumniCelestialBody(
  kind: AlumniBodyKind,
  memberId: string,
  softDotTex: THREE.CanvasTexture,
  flareTex: THREE.CanvasTexture
): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  spinTarget?: THREE.Object3D;
  nebulaMat?: THREE.PointsMaterial;
  alignToVelocity?: boolean;
} {
  const group = new THREE.Group();
  let spinTarget: THREE.Object3D | undefined;
  let nebulaMat: THREE.PointsMaterial | undefined;
  let alignToVelocity = false;

  if (kind === 'whiteDwarf') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf0f9ff })
    );
    group.add(core);
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    flare.scale.set(2.4, 2.4, 1);
    group.add(flare);
  } else if (kind === 'pulsar') {
    const pivot = new THREE.Group();
    pivot.rotation.z = 0.55;
    group.add(pivot);
    spinTarget = pivot;

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
    );
    pivot.add(core);

    // Bipolar relativistic pulsar jets (subtle & crisp)
    const jetMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const jetTop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.2, 12, 1, true), jetMat);
    jetTop.position.y = 1.1;
    jetTop.rotation.x = Math.PI;
    pivot.add(jetTop);

    const jetBot = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.2, 12, 1, true), jetMat);
    jetBot.position.y = -1.1;
    pivot.add(jetBot);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.025, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);
  } else if (kind === 'nebula') {
    // Compact Crab Nebula filamentary supernova remnant (150 micro-particles)
    const count = 150;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cInner = new THREE.Color('#67e8f9');
    const cMid = new THREE.Color('#c084fc');
    const cOuter = new THREE.Color('#fb7185');

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.75) * 1.15;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      // Filament distortion
      const fil = 1 + 0.25 * Math.sin(th * 3 + ph * 2);
      pos[i * 3] = r * fil * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * 0.75 * Math.cos(ph);
      pos[i * 3 + 2] = r * fil * Math.sin(ph) * Math.sin(th);

      const t = r / 1.15;
      const c = new THREE.Color();
      if (t < 0.45) c.copy(cInner).lerp(cMid, t / 0.45);
      else c.copy(cMid).lerp(cOuter, (t - 0.45) / 0.55);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    nebulaMat = new THREE.PointsMaterial({
      size: 0.34,
      map: softDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, nebulaMat);
    group.add(pts);
    spinTarget = pts;

    // Tiny central remnant star
    const seedStar = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    group.add(seedStar);
  } else if (kind === 'starship') {
    // Sleek metallic sci-fi deep-space probe / starship
    alignToVelocity = true;
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.78,
      roughness: 0.28,
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
    });
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.55,
      roughness: 0.25,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.45,
    });

    // Main fuselage along +Z
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.05, 12), hullMat);
    fuselage.rotation.x = Math.PI / 2;
    group.add(fuselage);

    // Forward nose cone
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), hullMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.7;
    group.add(nose);

    // High-gain dish antenna
    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.04, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, metalness: 0.8, roughness: 0.25 })
    );
    dish.position.set(0, 0.24, 0.15);
    dish.rotation.x = 0.4;
    group.add(dish);

    // Twin solar arrays
    const wingGeo = new THREE.BoxGeometry(1.55, 0.03, 0.36);
    const wings = new THREE.Mesh(wingGeo, panelMat);
    wings.position.z = -0.05;
    group.add(wings);

    // Aft ion thruster glow
    const engine = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    engine.position.z = -0.58;
    group.add(engine);
  } else if (kind === 'station') {
    // Rotating metallic ring orbital station
    const pivot = new THREE.Group();
    pivot.rotation.x = 0.5;
    group.add(pivot);
    spinTarget = pivot;

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.72,
      roughness: 0.32,
      emissive: 0x334155,
      emissiveIntensity: 0.35,
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 32), metalMat);
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.78, 12), metalMat);
    pivot.add(hub);

    // Cross spokes
    const spoke1 = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.05), metalMat);
    const spoke2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.22), metalMat);
    pivot.add(spoke1, spoke2);

    // Subtle warm beacon light at center
    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    beacon.position.y = 0.42;
    pivot.add(beacon);
  } else {
    // Deep-Space Comet: icy rocky nucleus + subtle cyan ion tail
    alignToVelocity = true;
    const nuc = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32, 1),
      new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.8,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.35,
      })
    );
    group.add(nuc);

    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.3, 2.1, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -1.1;
    group.add(tail);
  }

  // Uniform invisible hit sphere for easy hover/click
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData.target = { type: 'planet', id: memberId } as SelectionTarget;
  group.add(hitMesh);

  return { group, hitMesh, spinTarget, nebulaMat, alignToVelocity };
}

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
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.0028);

    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.2, 500);
    const defaultCamPos = new THREE.Vector3(0, 46, 66);
    const defaultTarget = new THREE.Vector3(0, 0, 0);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 18;
    controls.maxDistance = 145;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.copy(defaultTarget);

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Cinematic lighting: low cool ambient for realistic night-side planet terminators
    const ambient = new THREE.AmbientLight(0x475569, 0.48);
    scene.add(ambient);
    const galacticLight = new THREE.PointLight(0xffedd5, 2.8, 160, 0.7);
    galacticLight.position.set(0, 6, 0);
    scene.add(galacticLight);

    const softDotTex = createGlowSpriteTexture('#ffffff', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)');
    const flareTex = createFlareTexture('rgba(186, 230, 253, 0.8)');

    // 0. Deep-Space Milky Way Nebula Skybox Dome (subtle cosmic backdrop)
    const skyTex = createCosmicBackdropTexture();
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(280, 32, 24),
      new THREE.MeshBasicMaterial({
        map: skyTex,
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    scene.add(skyDome);

    // 1. Subtle, non-distracting Deep-Space Background Starfield (2600 fine stars)
    const starCount = 2600;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const bgPalette = [
      new THREE.Color('#dbeafe'),
      new THREE.Color('#f8fafc'),
      new THREE.Color('#fef3c7'),
      new THREE.Color('#fed7aa'),
      new THREE.Color('#cbd5e1'),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 105 + Math.random() * 190;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const col = bgPalette[Math.floor(Math.random() * bgPalette.length)];
      const dim = 0.45 + Math.random() * 0.55;
      starColors[i * 3] = col.r * dim;
      starColors[i * 3 + 1] = col.g * dim;
      starColors[i * 3 + 2] = col.b * dim;
    }
    const bgGeo = new THREE.BufferGeometry();
    bgGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    bgGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const bgMat = new THREE.PointsMaterial({
      size: 0.46,
      map: softDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bgStarfield = new THREE.Points(bgGeo, bgMat);
    scene.add(bgStarfield);

    // 1b. Occasional Visible & Graceful Deep-Space Shooting Stars (Meteors)
    interface Meteor {
      group: THREE.Group;
      tailMat: THREE.MeshBasicMaterial;
      headMat: THREE.SpriteMaterial;
      head: THREE.Vector3;
      vel: THREE.Vector3;
      age: number;
      life: number;
    }
    const meteors: Meteor[] = [];
    let nextMeteorAt = 2.2 + Math.random() * 3.0;
    const meteorGlowTex = createGlowSpriteTexture('#ffffff', 'rgba(186, 230, 253, 0.9)', 'rgba(56, 189, 248, 0)');

    const spawnMeteor = () => {
      const side = Math.random() > 0.5 ? 1 : -1;
      const start = new THREE.Vector3(
        side * (45 + Math.random() * 40),
        18 + Math.random() * 26,
        -35 - Math.random() * 50
      );
      const dir = new THREE.Vector3(
        -side * (0.78 + Math.random() * 0.35),
        -0.32 - Math.random() * 0.25,
        0.1 + Math.random() * 0.25
      ).normalize();
      const speed = 52 + Math.random() * 26;
      const vel = dir.clone().multiplyScalar(speed);
      const tailLen = 11 + Math.random() * 7;

      const group = new THREE.Group();
      group.position.copy(start);

      const headMat = new THREE.SpriteMaterial({
        map: meteorGlowTex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const headSprite = new THREE.Sprite(headMat);
      headSprite.scale.set(2.2, 2.2, 1);
      group.add(headSprite);

      // Tapered luminous plasma tail pointing opposite to velocity
      const tailMat = new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.16, tailLen, 8, 1, true), tailMat);
      tailMesh.rotation.x = Math.PI / 2;
      tailMesh.position.z = -tailLen / 2;
      group.add(tailMesh);

      group.lookAt(start.clone().add(vel));
      scene.add(group);
      meteors.push({ group, tailMat, headMat, head: start, vel, age: 0, life: 1.0 + Math.random() * 0.55 });
    };

    // 2. Central 3D Spiral Galaxy: Prof. Zhigang Xiao (4600 luminous particles + enlarged bulge)
    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const gParticleCount = 4600;
    const gPos = new Float32Array(gParticleCount * 3);
    const gCol = new Float32Array(gParticleCount * 3);
    const gInside = new THREE.Color('#fffbeb');
    const gMid = new THREE.Color('#f59e0b');
    const gOuterBlue = new THREE.Color('#60a5fa');
    const gOuterRose = new THREE.Color('#e879f9');

    const galaxyMaxR = 16.2;
    for (let i = 0; i < gParticleCount; i++) {
      const radius = Math.pow(Math.random(), 1.35) * galaxyMaxR;
      const branch = i % 4;
      const branchAngle = (branch / 4) * Math.PI * 2;
      // Trailing spiral arms aligned with clockwise orbital revolution
      const spinAngle = -radius * 0.34;
      const spread = Math.pow(Math.random(), 2.3) * (Math.random() < 0.5 ? 1 : -1) * (0.38 + radius * 0.17);
      const spreadY = (Math.random() - 0.5) * (1.65 / (1 + radius * 0.3));
      const spreadZ = Math.pow(Math.random(), 2.3) * (Math.random() < 0.5 ? 1 : -1) * (0.38 + radius * 0.17);

      gPos[i * 3] = Math.cos(branchAngle + spinAngle) * radius + spread;
      gPos[i * 3 + 1] = spreadY;
      gPos[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * radius + spreadZ;

      const tNorm = radius / galaxyMaxR;
      const c = new THREE.Color();
      if (tNorm < 0.24) {
        c.copy(gInside).lerp(gMid, tNorm / 0.24);
      } else {
        const targetOuter = branch % 2 === 0 ? gOuterBlue : gOuterRose;
        c.copy(gMid).lerp(targetOuter, (tNorm - 0.24) / 0.76);
      }
      gCol[i * 3] = c.r;
      gCol[i * 3 + 1] = c.g;
      gCol[i * 3 + 2] = c.b;
    }

    const galaxyGeo = new THREE.BufferGeometry();
    galaxyGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
    galaxyGeo.setAttribute('color', new THREE.BufferAttribute(gCol, 3));
    const galaxyPointsMat = new THREE.PointsMaterial({
      size: 0.54,
      map: softDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const galaxyPoints = new THREE.Points(galaxyGeo, galaxyPointsMat);
    galaxyGroup.add(galaxyPoints);

    const bulgeTex = createGlowSpriteTexture('#ffffff', 'rgba(254, 240, 138, 0.72)', 'rgba(139, 92, 246, 0.15)');
    const bulgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: bulgeTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    bulgeSprite.scale.set(14.0, 14.0, 1);
    galaxyGroup.add(bulgeSprite);

    const galaxyHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(8.2, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    galaxyHitMesh.userData.target = { type: 'galaxy' } as SelectionTarget;
    galaxyGroup.add(galaxyHitMesh);

    // Subtle galactic outer orbit track for the 5 research stars (r = 31)
    const mainOrbitPts = new THREE.EllipseCurve(0, 0, 31, 31, 0, Math.PI * 2, false, 0)
      .getPoints(160)
      .map((p) => new THREE.Vector3(p.x, 0, p.y));
    const mainOrbitLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(mainOrbitPts),
      new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.24 })
    );
    scene.add(mainOrbitLine);

    // 3. Build 5 Research Domain Stars (Dynamic GLSL Photosphere Shader + Corona + PointLight)
    interface StarRuntime {
      id: ResearchDomainId;
      meta: ResearchDomainStar;
      group: THREE.Group;
      mesh: THREE.Mesh;
      shaderMat: THREE.ShaderMaterial;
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

      const shaderMat = createStarPhotosphereMaterial(vis.core, vis.mid, vis.dark, vis.seed);
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(2.25, 42, 42), shaderMat);
      mesh.userData.target = { type: 'star', id: s.id } as SelectionTarget;
      group.add(mesh);
      pickables.push(mesh);

      const coronaTex = createGlowSpriteTexture(vis.core, vis.glowMid, vis.glowOuter);
      const corona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: coronaTex,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      corona.scale.set(10.2, 10.2, 1);
      group.add(corona);

      const rPts = new THREE.EllipseCurve(0, 0, 3.4, 3.4, 0, Math.PI * 2, false, 0)
        .getPoints(64)
        .map((p) => new THREE.Vector3(p.x, 0, p.y));
      const ring = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(rPts),
        new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: 0.35 })
      );
      ring.rotation.x = 0.24;
      group.add(ring);

      const starLight = new THREE.PointLight(new THREE.Color(vis.mid), 2.4, 34, 1.1);
      group.add(starLight);

      const bridgeGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(vis.orbitRadius, 0, 0),
      ]);
      const bridgeMat = new THREE.LineBasicMaterial({
        color: s.color,
        transparent: true,
        opacity: 0.18,
      });
      const bridgeLine = new THREE.Line(bridgeGeo, bridgeMat);
      scene.add(bridgeLine);

      starRuntimes.set(s.id, {
        id: s.id,
        meta: s,
        group,
        mesh,
        shaderMat,
        corona,
        ring,
        orbitRadius: vis.orbitRadius,
        angle: vis.initAngle,
        yOffset: vis.yOffset,
        bridgeLine,
        bridgeMat,
      });
    });

    // 4. Build Member Planets (PBR + Bump + Fresnel Atmosphere), Black Hole, Satellites & Diverse Alumni Bodies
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
      atmoMat?: THREE.ShaderMaterial;
      blackHoleDisk?: THREE.Mesh;
      blackHoleWarpDisk?: THREE.Mesh;
      blackHoleHalo?: THREE.Sprite;
      ringMesh?: THREE.Mesh;
      orbitLine?: THREE.Line;
      alumniSpinTarget?: THREE.Object3D;
      alumniNebulaMat?: THREE.PointsMaterial;
      alignToVelocity?: boolean;
      prevPos: THREE.Vector3;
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

    // Pre-count alumni per primary star for even angular distribution without overlaps
    const alumniTotalPerStar = new Map<ResearchDomainId, number>();
    membersData.forEach((m) => {
      if (m.role === 'alumni' && m.projects.length > 0) {
        const p0 = m.projects[0];
        alumniTotalPerStar.set(p0, (alumniTotalPerStar.get(p0) ?? 0) + 1);
      }
    });
    const alumniIdxPerStar = new Map<ResearchDomainId, number>();

    membersData.forEach((m, mIdx) => {
      if (!m.projects || m.projects.length === 0) return;
      const isAlumni = m.role === 'alumni';
      const group = new THREE.Group();
      scene.add(group);

      const radius = m.role === 'postdoc' ? 1.18 : 1.05;
      let orbitR = 6.5;
      let orbitSpeed = 0.04;
      let initAngle = mIdx * 1.3;
      let tilt = (mIdx % 2 === 0 ? 1 : -1) * 0.12;
      let isBlackHole = false;

      let hitMesh: THREE.Mesh;
      let bodyMat: THREE.MeshStandardMaterial | undefined;
      let atmoMat: THREE.ShaderMaterial | undefined;
      let blackHoleDisk: THREE.Mesh | undefined;
      let blackHoleWarpDisk: THREE.Mesh | undefined;
      let blackHoleHalo: THREE.Sprite | undefined;
      let ringMesh: THREE.Mesh | undefined;
      let alumniSpinTarget: THREE.Object3D | undefined;
      let alumniNebulaMat: THREE.PointsMaterial | undefined;
      let alignToVelocity = false;

      if (!isAlumni && PLANET_VISUALS[m.id]) {
        const cfg = PLANET_VISUALS[m.id];
        orbitR = cfg.orbitR;
        orbitSpeed = cfg.orbitSpeed;
        initAngle = cfg.initAngle;
        tilt = cfg.tilt;
        isBlackHole = Boolean(cfg.isBlackHole);

        if (isBlackHole) {
          // Compact Gargantua-style 3D Black Hole (exact same core radius 1.05 as other PhDs)
          const ehMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * 0.78, 36, 36),
            new THREE.MeshBasicMaterial({ color: 0x000000 })
          );
          ehMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(ehMesh);

          const photonMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * 0.83, 36, 36),
            new THREE.MeshBasicMaterial({
              color: 0xfffbeb,
              transparent: true,
              opacity: 0.48,
              side: THREE.BackSide,
            })
          );
          group.add(photonMesh);

          blackHoleDisk = new THREE.Mesh(
            new THREE.PlaneGeometry(radius * 4.4, radius * 4.4),
            new THREE.MeshBasicMaterial({
              map: accretionTex,
              transparent: true,
              opacity: 0.95,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          blackHoleDisk.rotation.x = Math.PI / 2 - 0.28;
          group.add(blackHoleDisk);

          blackHoleWarpDisk = new THREE.Mesh(
            new THREE.PlaneGeometry(radius * 2.75, radius * 2.75),
            new THREE.MeshBasicMaterial({
              map: accretionTex,
              transparent: true,
              opacity: 0.78,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          group.add(blackHoleWarpDisk);

          const bhHaloTex = createGlowSpriteTexture(
            'rgba(255,247,237,0.42)',
            'rgba(249,115,22,0.42)',
            'rgba(154,52,18,0)'
          );
          blackHoleHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: bhHaloTex,
              transparent: true,
              opacity: 0.82,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            })
          );
          blackHoleHalo.scale.set(radius * 4.6, radius * 4.6, 1);
          group.add(blackHoleHalo);

          hitMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * 1.45, 16, 16),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(hitMesh);
        } else {
          // High-res PBR Planet + BumpMap + Rayleigh Fresnel Atmosphere
          const { map, bumpMap } = createRealisticPlanetMaps(cfg.kind, cfg.palette, cfg.seed);
          bodyMat = new THREE.MeshStandardMaterial({
            map,
            bumpMap,
            bumpScale: cfg.kind === 'gas' ? 0.015 : 0.085,
            roughness: cfg.kind === 'gas' ? 0.65 : cfg.kind === 'ice' ? 0.42 : 0.78,
            metalness: 0.06,
            emissive: new THREE.Color(cfg.palette[1]),
            emissiveIntensity: 0.06, // low emissive preserves realistic sunlit/night terminator!
            transparent: true,
            opacity: 1,
          });
          const pMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 40), bodyMat);
          pMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(pMesh);
          hitMesh = pMesh;

          // Rayleigh Fresnel Atmospheric Scattering Shell
          atmoMat = createAtmosphereMaterial(cfg.atmoColor);
          const atmoShell = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.15, 32, 32), atmoMat);
          group.add(atmoShell);

          if (cfg.ringColor) {
            const rTex = createRingTexture(cfg.ringColor);
            const rGeo = new THREE.RingGeometry(radius * 1.38, radius * 2.25, 72);
            const posAttr = rGeo.attributes.position;
            const uvAttr = rGeo.attributes.uv;
            for (let i = 0; i < posAttr.count; i++) {
              const d = Math.hypot(posAttr.getX(i), posAttr.getY(i));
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
            ringMesh.rotation.x = Math.PI / 2 - 0.34;
            group.add(ringMesh);
          }
        }
      } else {
        // Graduated Alumni: Diverse Realistic Sci-Fi Celestial Wonders (compact & evenly distributed)
        const primary = m.projects[0];
        const total = alumniTotalPerStar.get(primary) ?? 1;
        const idx = alumniIdxPerStar.get(primary) ?? 0;
        alumniIdxPerStar.set(primary, idx + 1);

        // Outer ring well beyond active planets (14.2 or 15.6 alternating) & evenly spaced angles
        orbitR = primary === 'CSHINE' ? 14.3 + (idx % 2) * 1.45 : 11.4 + (idx % 2) * 1.2;
        orbitSpeed = 0.02 + (idx % 2) * 0.002;
        initAngle = (idx / total) * Math.PI * 2 + 0.4;
        tilt = ((idx % 3) - 1) * 0.14;

        const bodyKind = ALUMNI_BODY_MAP[m.id] ?? 'whiteDwarf';
        const built = buildAlumniCelestialBody(bodyKind, m.id, softDotTex, flareTex);
        group.add(built.group);
        hitMesh = built.hitMesh;
        alumniSpinTarget = built.spinTarget;
        alumniNebulaMat = built.nebulaMat;
        alignToVelocity = Boolean(built.alignToVelocity);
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
            new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.22 })
          );
          hostStar.group.add(orbitLine);
        }
      }

      // Orbiting satellites (secondary/theoretical topics)
      const satellites: SatelliteRuntime[] = [];
      if (m.satellites && m.satellites.length > 0) {
        m.satellites.forEach((sat, sIdx) => {
          const satOrbitR = radius + 2.25 + sIdx * 0.8;
          const sPts = new THREE.EllipseCurve(0, 0, satOrbitR, satOrbitR, 0, Math.PI * 2, false, 0)
            .getPoints(48)
            .map((pt) => new THREE.Vector3(pt.x, 0, pt.y));
          const satOrbitLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(sPts),
            new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.3 })
          );
          group.add(satOrbitLine);

          const satMat = new THREE.MeshStandardMaterial({
            color: 0xfef3c7,
            emissive: 0xd97706,
            emissiveIntensity: 0.35,
            roughness: 0.65,
            transparent: true,
            opacity: 1,
          });
          const satMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 18), satMat);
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
            speed: 0.14,
          });
        });
      }

      // Dynamic 3D curved gravity links + energy pulse spheres
      const links = m.projects.map((domainId, lIdx) => {
        const starMeta = starMap.get(domainId);
        const linkColor = isBlackHole ? '#fb923c' : starMeta?.color ?? '#60a5fa';
        const lineGeo = new THREE.BufferGeometry().setFromPoints(
          Array.from({ length: 24 }, () => new THREE.Vector3())
        );
        const lineMat = new THREE.LineBasicMaterial({
          color: linkColor,
          transparent: true,
          opacity: isAlumni ? 0.1 : 0.22,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        scene.add(line);

        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0,
        });
        const pulse = new THREE.Mesh(new THREE.SphereGeometry(isAlumni ? 0.15 : 0.22, 10, 10), pulseMat);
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
        atmoMat,
        blackHoleDisk,
        blackHoleWarpDisk,
        blackHoleHalo,
        ringMesh,
        orbitLine,
        alumniSpinTarget,
        alumniNebulaMat,
        alignToVelocity,
        prevPos: new THREE.Vector3(),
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

    // Raycaster for hover & click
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
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;
      const hit = pickAt(e.clientX, e.clientY);
      if (!hit) setLocked(null);
      else setLocked((prev) => (isSameTarget(prev, hit) ? null : hit));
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
    const tmpVel = new THREE.Vector3();

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const tSec = now * 0.001;

      const focus = hoveredRef.current ?? lockedRef.current;
      const visibleAlumni = showAlumniRef.current;
      const orbitFactor = orbitPausedRef.current ? 0 : hoveredRef.current ? 0.06 : 1;

      // Occasional distant shooting stars
      nextMeteorAt -= dt;
      if (nextMeteorAt <= 0 && meteors.length < 2) {
        spawnMeteor();
        nextMeteorAt = 3.5 + Math.random() * 4.5;
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.age += dt;
        if (m.age >= m.life) {
          scene.remove(m.group);
          m.tailMat.dispose();
          m.headMat.dispose();
          meteors.splice(i, 1);
          continue;
        }
        m.head.addScaledVector(m.vel, dt);
        m.group.position.copy(m.head);
        const fade = Math.sin((m.age / m.life) * Math.PI);
        m.tailMat.opacity = fade * 0.72;
        m.headMat.opacity = fade * 0.95;
      }

      // Highlight sets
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

      // Very slow clockwise rotation of Prof. Xiao's central spiral galaxy (matching orbital revolution)
      galaxyGroup.rotation.y -= dt * (isGalaxyFocus ? 0.12 : 0.028);
      galaxyPointsMat.opacity += ((focus && !isGalaxyFocus ? 0.35 : 0.92) - galaxyPointsMat.opacity) * 0.08;
      bgStarfield.rotation.y += dt * 0.0025;

      // Update 5 Research Stars along grand slow galactic orbit
      starRuntimes.forEach((sr) => {
        sr.angle += dt * 0.018 * orbitFactor;
        sr.group.position.set(
          Math.cos(sr.angle) * sr.orbitRadius,
          sr.yOffset,
          Math.sin(sr.angle) * sr.orbitRadius
        );

        const isStarActive = focus ? activeStars.has(sr.id) : false;
        const isStarDim = focus !== null && !isStarActive;

        sr.shaderMat.uniforms.uTime.value = tSec;
        const curOp = sr.shaderMat.uniforms.uOpacity.value as number;
        sr.shaderMat.uniforms.uOpacity.value = curOp + ((isStarDim ? 0.25 : 1.0) - curOp) * 0.1;

        sr.mesh.rotation.y += dt * (isStarActive ? 0.45 : 0.1);
        sr.ring.rotation.z += dt * (isStarActive ? 0.8 : 0.12);

        const targetScale = isStarActive ? 1.16 : 1.0;
        sr.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        (sr.corona.material as THREE.SpriteMaterial).opacity +=
          ((isStarDim ? 0.18 : isStarActive ? 1.0 : 0.82) -
            (sr.corona.material as THREE.SpriteMaterial).opacity) *
          0.1;

        const bPos = sr.bridgeLine.geometry.attributes.position as THREE.BufferAttribute;
        bPos.setXYZ(1, sr.group.position.x, sr.group.position.y, sr.group.position.z);
        bPos.needsUpdate = true;
        const bridgeActive = isGalaxyFocus || (focus?.type === 'star' && focus.id === sr.id);
        sr.bridgeMat.opacity +=
          ((focus ? (bridgeActive ? 0.62 : 0.05) : 0.16) - sr.bridgeMat.opacity) * 0.1;
      });

      // Update Member Planets, Black Hole, Satellites & Diverse Alumni Bodies
      for (const pr of planetRuntimes) {
        const show = !pr.isAlumni || visibleAlumni;
        pr.group.visible = show;
        pr.links.forEach((l) => {
          l.line.visible = show;
          l.pulse.visible = show;
        });
        if (!show) continue;

        pr.prevPos.copy(pr.group.position);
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
          // Cross-domain barycenter gentle orbit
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
            tmpVec.y + (pr.isBlackHole ? 2.6 : -1.0) + lz * Math.sin(pr.tilt),
            tmpVec.z + lz * Math.cos(pr.tilt)
          );
        }

        const isActive = focus ? activePlanets.has(pr.member.id) : false;
        const isDim = focus !== null && !isActive;

        if (pr.isBlackHole) {
          if (pr.blackHoleDisk) {
            pr.blackHoleDisk.rotation.z -= dt * (isActive ? 2.2 : 0.72);
            (pr.blackHoleDisk.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.18 : 0.96;
          }
          if (pr.blackHoleWarpDisk) {
            pr.blackHoleWarpDisk.lookAt(camera.position);
            pr.blackHoleWarpDisk.rotation.z += dt * (isActive ? 1.5 : 0.45);
            (pr.blackHoleWarpDisk.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.12 : 0.78;
          }
          if (pr.blackHoleHalo) {
            (pr.blackHoleHalo.material as THREE.SpriteMaterial).opacity = isDim ? 0.14 : isActive ? 1 : 0.8;
          }
        } else if (pr.isAlumni) {
          if (pr.alumniSpinTarget) {
            pr.alumniSpinTarget.rotation.y += dt * (isActive ? 1.2 : 0.45);
          }
          if (pr.alumniNebulaMat) {
            pr.alumniNebulaMat.opacity = isDim ? 0.18 : isActive ? 1 : 0.85;
          }
          if (pr.alignToVelocity) {
            tmpVel.subVectors(pr.group.position, pr.prevPos);
            if (tmpVel.lengthSq() > 1e-7) {
              pr.group.lookAt(pr.group.position.clone().add(tmpVel));
            }
          }
          const sc = isActive ? 1.22 : 1.0;
          pr.group.scale.lerp(new THREE.Vector3(sc, sc, sc), 0.12);
        } else {
          pr.hitMesh.rotation.y += dt * 0.18;
          if (pr.bodyMat) {
            pr.bodyMat.opacity += ((isDim ? 0.16 : 1) - pr.bodyMat.opacity) * 0.1;
            pr.bodyMat.emissiveIntensity += ((isActive ? 0.32 : 0.06) - pr.bodyMat.emissiveIntensity) * 0.1;
          }
          if (pr.atmoMat) {
            pr.atmoMat.uniforms.uIntensity.value = isDim ? 0.12 : isActive ? 1.0 : 0.72;
          }
          if (pr.ringMesh) {
            (pr.ringMesh.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.12 : 0.82;
          }
        }

        if (pr.orbitLine) {
          (pr.orbitLine.material as THREE.LineBasicMaterial).opacity = isDim ? 0.04 : isActive ? 0.42 : 0.2;
        }

        // Orbiting satellites
        for (const sat of pr.satellites) {
          sat.angle += dt * sat.speed * orbitFactor;
          sat.mesh.position.set(
            Math.cos(sat.angle) * sat.orbitR,
            Math.sin(sat.angle * 0.7) * 0.32,
            Math.sin(sat.angle) * sat.orbitR
          );
          sat.mat.opacity = isDim ? 0.15 : 1;
          (sat.orbitLine.material as THREE.LineBasicMaterial).opacity = isDim ? 0.05 : 0.34;
        }

        // 3D curved gravity links
        for (const link of pr.links) {
          const host = starRuntimes.get(link.domainId);
          if (!host) continue;
          const isLinkActive =
            focus !== null && activeStars.has(link.domainId) && activePlanets.has(pr.member.id);

          const p0 = host.group.position;
          const p2 = pr.group.position;
          tmpMid.addVectors(p0, p2).multiplyScalar(0.5);
          tmpMid.y += pr.isBlackHole ? 2.4 : 1.1;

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
              : 0.9
            : focus
            ? 0.04
            : pr.isAlumni
            ? 0.1
            : 0.2;
          link.mat.opacity += (targetOp - link.mat.opacity) * 0.12;

          if (isLinkActive) {
            const u = (tSec * 0.42 + link.pulsePhase) % 1;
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

      // Project crisp HTML labels at ~30fps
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

        const gProj = project(galaxyGroup.position, -3.5);
        nextLabels.push({
          key: 'galaxy',
          text: curLang === 'zh' ? '肖志刚教授' : 'Prof. Zhigang Xiao',
          kind: 'galaxy',
          ...gProj,
          dimmed: focus !== null && !isGalaxyFocus,
          highlighted: isGalaxyFocus,
        });

        starRuntimes.forEach((sr) => {
          const sp = project(sr.group.position, -3.2);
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

        for (const pr of planetRuntimes) {
          if (pr.isAlumni && !visibleAlumni) continue;
          const hl = focus ? activePlanets.has(pr.member.id) : false;
          if (!pr.isAlumni || hl) {
            const pp = project(pr.group.position, pr.isBlackHole ? -2.1 : pr.isAlumni ? -1.4 : -1.8);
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

  const selectedAlumniKind =
    selectedMember?.role === 'alumni' ? ALUMNI_BODY_MAP[selectedMember.id] ?? 'whiteDwarf' : null;

  return (
    <div
      ref={containerRef}
      className={`glass-panel overflow-hidden bg-white dark:bg-[#02040a] flex flex-col ${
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
          className={`lg:col-span-8 relative bg-[#02040a] overflow-hidden ${
            isFullscreen ? 'h-full min-h-0' : ''
          }`}
        >
          <div
            ref={mountRef}
            className={`w-full cursor-grab active:cursor-grabbing ${
              isFullscreen ? 'h-full' : 'h-[520px] sm:h-[580px]'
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

        {/* Right Detail Inspector */}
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
                  <span>{t('课题组核心（PI）', 'Principal Investigator')}</span>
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
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor: selectedSatellite
                        ? '#fbbf24'
                        : selectedMember.role === 'alumni'
                        ? '#7dd3fc'
                        : PLANET_VISUALS[selectedMember.id]?.atmoColor ?? '#38bdf8',
                    }}
                  />
                  <span>
                    {selectedSatellite
                      ? t('延伸方向卫星课题', 'Satellite Research Topic')
                      : selectedAlumniKind
                      ? lang === 'zh'
                        ? ALUMNI_KIND_LABEL[selectedAlumniKind].zh
                        : ALUMNI_KIND_LABEL[selectedAlumniKind].en
                      : selectedMember.projects.length > 1
                      ? t('跨方向核心成员', 'Multi-Domain Member')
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
                  '中央 3D 旋涡大星系为肖志刚教授领衔的课题组核心，四周五颗恒星（CSHINE、CEE、海洋中微子、SAMURAI、STAR）沿星系轨道极缓慢公转，在研成员行星、延伸课题卫星及往届校友星体（白矮星、脉冲星、蟹状星云、深空飞船与轨道空间站等）环绕其间。拖拽画面可 360° 俯仰观察。',
                  'Prof. Zhigang Xiao anchors the central 3D spiral galaxy surrounded by five slowly revolving domain stars (CSHINE, CEE, Deep-Sea Neutrino, SAMURAI, STAR), member planets, satellites, and diverse alumni celestial bodies (white dwarfs, pulsars, nebulae, deep-space probes, and orbital stations).'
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
