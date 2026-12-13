import { ResearchDomainId } from '../../data/members';

export type SelectionTarget =
  | { type: 'galaxy' }
  | { type: 'star'; id: ResearchDomainId }
  | { type: 'planet'; id: string }
  | { type: 'satellite'; memberId: string; index: number };

export interface LabelDescriptor {
  key: string;
  textZh: string;
  textEn: string;
  kind: 'galaxy' | 'star' | 'planet' | 'blackhole' | 'satellite' | 'alumni';
}

export interface StarVisualCfg {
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

export const STAR_VISUALS: Record<ResearchDomainId, StarVisualCfg> = {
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

export interface PlanetVisualCfg {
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

export const PLANET_VISUALS: Record<string, PlanetVisualCfg> = {
  // Around CSHINE: 5 single-star members evenly spaced (r = 5.0..12.2)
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
  // Around CEE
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
  // Around Neutrino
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
  // Around SAMURAI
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
  // Cross-domain Lagrange barycenter orbits
  'qin-zhi': {
    kind: 'gas',
    palette: ['#451a03', '#b45309', '#f59e0b', '#fef3c7'],
    atmoColor: '#fcd34d',
    ringColor: '#fde68a',
    seed: 113,
    orbitR: 2.0,
    orbitSpeed: 0.038,
    initAngle: 0.7,
    tilt: -0.12,
  },
  'zou-renjie': {
    kind: 'terrestrial',
    palette: ['#1e1b4b', '#3730a3', '#818cf8', '#e0e7ff'],
    atmoColor: '#818cf8',
    seed: 139,
    orbitR: 2.0,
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
    orbitR: 1.8,
    orbitSpeed: 0.035,
    initAngle: 1.4,
    tilt: 0.1,
  },
};
