import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, Maximize2, Minimize2, Orbit, Pause, Play, RotateCcw, Users, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { advisorData } from '../data/advisor';
import {
  membersData,
  Member,
  researchDomainStars,
  ResearchDomainId,
  ResearchDomainStar,
} from '../data/members';
import {
  ALUMNI_BODY_MAP,
  ALUMNI_KIND_LABEL,
  buildAlumniCelestialBody,
  createAccretionDiskTexture,
  createAtmosphereMaterial,
  createCosmicBackdropTexture,
  createFlareTexture,
  createGlowSpriteTexture,
  createRealisticPlanetMaps,
  createRingTexture,
  createStarPhotosphereMaterial,
  disposeSceneResources,
} from './three/galaxyProcedural';
import { InterstellarAudioEngine } from './three/interstellarAudio';

type SelectionTarget =
  | { type: 'galaxy' }
  | { type: 'star'; id: ResearchDomainId }
  | { type: 'planet'; id: string }
  | { type: 'satellite'; memberId: string; index: number };

interface LabelDescriptor {
  key: string;
  textZh: string;
  textEn: string;
  kind: 'galaxy' | 'star' | 'planet' | 'blackhole' | 'satellite' | 'alumni';
}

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

const PLANET_VISUALS: Record<string, PlanetVisualCfg> = {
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

export const ResearchGalaxyMap: React.FC = () => {
  const { lang, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const labelElMapRef = useRef<Map<string, HTMLDivElement>>(new Map());

  const [hovered, setHovered] = useState<SelectionTarget | null>(null);
  const [locked, setLocked] = useState<SelectionTarget | null>(null);
  const [showAlumni, setShowAlumni] = useState(true);
  const [orbitPaused, setOrbitPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMusicMuted, setIsMusicMuted] = useState(false);

  const hoveredRef = useRef<SelectionTarget | null>(null);
  const lockedRef = useRef<SelectionTarget | null>(null);
  const showAlumniRef = useRef(true);
  const orbitPausedRef = useRef(false);
  const resetCamRef = useRef<(() => void) | null>(null);
  const audioEngineRef = useRef<InterstellarAudioEngine | null>(null);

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
    const onFsChange = () => {
      const fsEl =
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement;
      const active = fsEl === containerRef.current;
      setIsFullscreen(active);
      if (!active) {
        audioEngineRef.current?.stop();
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      audioEngineRef.current?.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  const enterFullscreen = async () => {
    const el = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> })
      | null;
    if (!el) return;
    // Start Interstellar-style soundtrack directly inside user gesture so browser allows Web Audio
    if (!audioEngineRef.current) {
      audioEngineRef.current = new InterstellarAudioEngine();
    }
    audioEngineRef.current.setMuted(isMusicMuted);
    audioEngineRef.current.start();
    try {
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
    } catch {
      audioEngineRef.current.stop();
    }
  };

  const exitFullscreen = async () => {
    audioEngineRef.current?.stop();
    const doc = document as Document & { webkitExitFullscreen?: () => Promise<void> };
    try {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
    } catch {
      // Ignore exit errors
    }
  };

  const toggleMusicMute = () => {
    setIsMusicMuted((prev) => {
      const next = !prev;
      audioEngineRef.current?.setMuted(next);
      return next;
    });
  };

  const starMap = useMemo(() => {
    const map = new Map<ResearchDomainId, ResearchDomainStar>();
    researchDomainStars.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  /** Precomputed static label descriptors (positions updated imperatively via DOM refs at 0 React re-renders/sec) */
  const labelDescriptors = useMemo<LabelDescriptor[]>(() => {
    const list: LabelDescriptor[] = [
      { key: 'galaxy', textZh: '肖志刚教授', textEn: 'Prof. Zhigang Xiao', kind: 'galaxy' },
    ];
    researchDomainStars.forEach((s) => {
      list.push({ key: `star-${s.id}`, textZh: s.nameZh, textEn: s.nameEn, kind: 'star' });
    });
    membersData.forEach((m) => {
      if (!m.projects || m.projects.length === 0) return;
      const isBh = Boolean(PLANET_VISUALS[m.id]?.isBlackHole);
      const isCoreStar = m.id === 'wang-yijie';
      list.push({
        key: `planet-${m.id}`,
        textZh: m.nameZh,
        textEn: m.nameEn,
        kind: isCoreStar ? 'star' : isBh ? 'blackhole' : m.role === 'alumni' ? 'alumni' : 'planet',
      });
      m.satellites?.forEach((sat, idx) => {
        list.push({
          key: `sat-${m.id}-${idx}`,
          textZh: sat.labelZh,
          textEn: sat.labelEn,
          kind: 'satellite',
        });
      });
    });
    return list;
  }, []);

  const activeTarget = hovered ?? locked;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.0024);

    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.2, 520);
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

    scene.add(new THREE.AmbientLight(0x475569, 0.48));
    const galacticLight = new THREE.PointLight(0xffedd5, 2.8, 160, 0.7);
    galacticLight.position.set(0, 6, 0);
    scene.add(galacticLight);

    const softDotTex = createGlowSpriteTexture('#ffffff', 'rgba(255,255,255,0.6)', 'rgba(255,255,255,0)');
    const flareTex = createFlareTexture('rgba(186, 230, 253, 0.8)');
    const meteorGlowTex = createGlowSpriteTexture('#ffffff', 'rgba(186, 230, 253, 0.9)', 'rgba(56, 189, 248, 0)');

    // 0. Deep-Space Milky Way Nebula Skybox Dome
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(280, 32, 24),
      new THREE.MeshBasicMaterial({
        map: createCosmicBackdropTexture(),
        side: THREE.BackSide,
        depthWrite: false,
      })
    );
    scene.add(skyDome);

    // 1. Subtle Deep-Space Background Starfield (2600 fine stars)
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
      const r = 105 + Math.random() * 165;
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
    const bgStarfield = new THREE.Points(
      bgGeo,
      new THREE.PointsMaterial({
        size: 0.46,
        map: softDotTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(bgStarfield);

    // 1b. Occasional Visible & Graceful Deep-Space Shooting Stars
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
    const sharedTailGeo = new THREE.ConeGeometry(0.16, 1, 8, 1, true);
    sharedTailGeo.rotateX(Math.PI / 2);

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
      const vel = dir.multiplyScalar(52 + Math.random() * 26);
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

      const tailMat = new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const tailMesh = new THREE.Mesh(sharedTailGeo, tailMat);
      tailMesh.scale.set(1, 1, tailLen);
      tailMesh.position.z = -tailLen / 2;
      group.add(tailMesh);

      group.lookAt(start.x + vel.x, start.y + vel.y, start.z + vel.z);
      scene.add(group);
      meteors.push({ group, tailMat, headMat, head: start, vel, age: 0, life: 1.0 + Math.random() * 0.55 });
    };

    // 2. Central 3D Spiral Galaxy: Prof. Zhigang Xiao (4600 particles, clockwise trailing arms)
    const galaxyGroup = new THREE.Group();
    scene.add(galaxyGroup);

    const gParticleCount = 4600;
    const gPos = new Float32Array(gParticleCount * 3);
    const gCol = new Float32Array(gParticleCount * 3);
    const gInside = new THREE.Color('#fffbeb');
    const gMid = new THREE.Color('#f59e0b');
    const gOuterBlue = new THREE.Color('#60a5fa');
    const gOuterRose = new THREE.Color('#e879f9');
    const tmpColor = new THREE.Color();
    const galaxyMaxR = 16.2;

    for (let i = 0; i < gParticleCount; i++) {
      const radius = Math.pow(Math.random(), 1.35) * galaxyMaxR;
      const branch = i % 4;
      const branchAngle = (branch / 4) * Math.PI * 2;
      const spinAngle = -radius * 0.34;
      const spread = Math.pow(Math.random(), 2.3) * (Math.random() < 0.5 ? 1 : -1) * (0.38 + radius * 0.17);
      const spreadY = (Math.random() - 0.5) * (1.65 / (1 + radius * 0.3));
      const spreadZ = Math.pow(Math.random(), 2.3) * (Math.random() < 0.5 ? 1 : -1) * (0.38 + radius * 0.17);

      gPos[i * 3] = Math.cos(branchAngle + spinAngle) * radius + spread;
      gPos[i * 3 + 1] = spreadY;
      gPos[i * 3 + 2] = Math.sin(branchAngle + spinAngle) * radius + spreadZ;

      const tNorm = radius / galaxyMaxR;
      if (tNorm < 0.24) tmpColor.copy(gInside).lerp(gMid, tNorm / 0.24);
      else tmpColor.copy(gMid).lerp(branch % 2 === 0 ? gOuterBlue : gOuterRose, (tNorm - 0.24) / 0.76);
      gCol[i * 3] = tmpColor.r;
      gCol[i * 3 + 1] = tmpColor.g;
      gCol[i * 3 + 2] = tmpColor.b;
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
    galaxyGroup.add(new THREE.Points(galaxyGeo, galaxyPointsMat));

    const bulgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSpriteTexture('#ffffff', 'rgba(254, 240, 138, 0.72)', 'rgba(139, 92, 246, 0.15)'),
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

    const mainOrbitPts = new THREE.EllipseCurve(0, 0, 31, 31, 0, Math.PI * 2, false, 0)
      .getPoints(160)
      .map((p) => new THREE.Vector3(p.x, 0, p.y));
    scene.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(mainOrbitPts),
        new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.24 })
      )
    );

    // 3. Build 5 Research Domain Stars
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

      const corona = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: createGlowSpriteTexture(vis.core, vis.glowMid, vis.glowOuter),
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

      group.add(new THREE.PointLight(new THREE.Color(vis.mid), 2.4, 34, 1.1));

      const bridgeMat = new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: 0.18 });
      const bridgeLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(vis.orbitRadius, 0, 0),
        ]),
        bridgeMat
      );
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

    // 4. Build Member Planets, Black Hole, Satellites & Diverse Alumni Bodies
    interface SatelliteRuntime {
      memberId: string;
      index: number;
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
      coreStarShaderMat?: THREE.ShaderMaterial;
      coreStarCorona?: THREE.Sprite;
      coreStarRing?: THREE.Line;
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
      isCoreStar: boolean;
      isBlackHole: boolean;
      orbitR: number;
      orbitSpeed: number;
      angle: number;
      tilt: number;
      yBias: number;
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

    const alumniSingleTotal = new Map<ResearchDomainId, number>();
    const alumniCrossTotal = new Map<string, number>();
    membersData.forEach((m) => {
      if (m.role !== 'alumni' || m.id === 'wang-yijie' || m.projects.length === 0) return;
      if (m.projects.length === 1) {
        alumniSingleTotal.set(m.projects[0], (alumniSingleTotal.get(m.projects[0]) ?? 0) + 1);
      } else {
        const pairKey = [...m.projects].sort().join('+');
        alumniCrossTotal.set(pairKey, (alumniCrossTotal.get(pairKey) ?? 0) + 1);
      }
    });
    const alumniSingleIdx = new Map<ResearchDomainId, number>();
    const alumniCrossIdx = new Map<string, number>();

    membersData.forEach((m, mIdx) => {
      if (!m.projects || m.projects.length === 0) return;
      const isCoreStar = m.id === 'wang-yijie';
      // Core member star (Wang Yijie) stays permanently visible even when Alumni toggle is off
      const isAlumni = m.role === 'alumni' && !isCoreStar;
      const group = new THREE.Group();
      scene.add(group);

      const radius = isCoreStar ? 1.75 : m.role === 'postdoc' ? 1.18 : 1.05;
      let orbitR = 6.5;
      let orbitSpeed = 0.04;
      let initAngle = mIdx * 1.3;
      let tilt = (mIdx % 2 === 0 ? 1 : -1) * 0.12;
      let yBias = 0;
      let isBlackHole = false;

      let hitMesh: THREE.Mesh;
      let bodyMat: THREE.MeshStandardMaterial | undefined;
      let atmoMat: THREE.ShaderMaterial | undefined;
      let coreStarShaderMat: THREE.ShaderMaterial | undefined;
      let coreStarCorona: THREE.Sprite | undefined;
      let coreStarRing: THREE.Line | undefined;
      let blackHoleDisk: THREE.Mesh | undefined;
      let blackHoleWarpDisk: THREE.Mesh | undefined;
      let blackHoleHalo: THREE.Sprite | undefined;
      let ringMesh: THREE.Mesh | undefined;
      let alumniSpinTarget: THREE.Object3D | undefined;
      let alumniNebulaMat: THREE.PointsMaterial | undefined;
      let alignToVelocity = false;

      if (isCoreStar) {
        // Wang Yijie: Main Core Member Star (realistic GLSL golden-silver photosphere + corona + light)
        orbitR = 2.6;
        orbitSpeed = 0.028;
        initAngle = 0.6;
        tilt = 0.12;
        yBias = 2.2;

        coreStarShaderMat = createStarPhotosphereMaterial('#ffffff', '#fcd34d', '#b45309', 89);
        const sMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 40), coreStarShaderMat);
        sMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
        group.add(sMesh);
        hitMesh = sMesh;

        coreStarCorona = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: createGlowSpriteTexture('#ffffff', 'rgba(253, 224, 71, 0.72)', 'rgba(217, 119, 6, 0.15)'),
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          })
        );
        coreStarCorona.scale.set(8.2, 8.2, 1);
        group.add(coreStarCorona);

        const rPts = new THREE.EllipseCurve(0, 0, radius + 1.0, radius + 1.0, 0, Math.PI * 2, false, 0)
          .getPoints(64)
          .map((p) => new THREE.Vector3(p.x, 0, p.y));
        coreStarRing = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(rPts),
          new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.38 })
        );
        coreStarRing.rotation.x = 0.25;
        group.add(coreStarRing);

        group.add(new THREE.PointLight(0xfde68a, 1.8, 28, 1.1));
      } else if (!isAlumni && PLANET_VISUALS[m.id]) {
        const cfg = PLANET_VISUALS[m.id];
        orbitR = cfg.orbitR;
        orbitSpeed = cfg.orbitSpeed;
        initAngle = cfg.initAngle;
        tilt = cfg.tilt;
        isBlackHole = Boolean(cfg.isBlackHole);
        yBias = isBlackHole ? 2.6 : m.projects.length > 1 ? -1.0 : 0;

        if (isBlackHole) {
          const ehMesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius * 0.78, 36, 36),
            new THREE.MeshBasicMaterial({ color: 0x000000 })
          );
          ehMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(ehMesh);

          group.add(
            new THREE.Mesh(
              new THREE.SphereGeometry(radius * 0.83, 36, 36),
              new THREE.MeshBasicMaterial({
                color: 0xfffbeb,
                transparent: true,
                opacity: 0.48,
                side: THREE.BackSide,
              })
            )
          );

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

          blackHoleHalo = new THREE.Sprite(
            new THREE.SpriteMaterial({
              map: createGlowSpriteTexture(
                'rgba(255,247,237,0.42)',
                'rgba(249,115,22,0.42)',
                'rgba(154,52,18,0)'
              ),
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
          const { map, bumpMap } = createRealisticPlanetMaps(cfg.kind, cfg.palette, cfg.seed);
          bodyMat = new THREE.MeshStandardMaterial({
            map,
            bumpMap,
            bumpScale: cfg.kind === 'gas' ? 0.015 : 0.085,
            roughness: cfg.kind === 'gas' ? 0.65 : cfg.kind === 'ice' ? 0.42 : 0.78,
            metalness: 0.06,
            emissive: new THREE.Color(cfg.palette[1]),
            emissiveIntensity: 0.06,
            transparent: true,
            opacity: 1,
          });
          const pMesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 40), bodyMat);
          pMesh.userData.target = { type: 'planet', id: m.id } as SelectionTarget;
          group.add(pMesh);
          hitMesh = pMesh;

          atmoMat = createAtmosphereMaterial(cfg.atmoColor);
          group.add(new THREE.Mesh(new THREE.SphereGeometry(radius * 1.15, 32, 32), atmoMat));

          if (cfg.ringColor) {
            const rGeo = new THREE.RingGeometry(radius * 1.38, radius * 2.25, 72);
            const posAttr = rGeo.attributes.position;
            const uvAttr = rGeo.attributes.uv;
            for (let i = 0; i < posAttr.count; i++) {
              const d = Math.hypot(posAttr.getX(i), posAttr.getY(i));
              uvAttr.setXY(i, (d - radius * 1.38) / (radius * 2.25 - radius * 1.38), 0.5);
            }
            ringMesh = new THREE.Mesh(
              rGeo,
              new THREE.MeshBasicMaterial({
                map: createRingTexture(cfg.ringColor),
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
        if (m.projects.length === 1) {
          const primary = m.projects[0];
          const total = alumniSingleTotal.get(primary) ?? 1;
          const idx = alumniSingleIdx.get(primary) ?? 0;
          alumniSingleIdx.set(primary, idx + 1);
          orbitR = primary === 'CSHINE' ? 14.4 + (idx % 2) * 1.4 : 10.6 + (idx % 2) * 1.4;
          orbitSpeed = 0.02 + (idx % 2) * 0.002;
          initAngle = (idx / total) * Math.PI * 2 + 0.4;
          tilt = ((idx % 3) - 1) * 0.14;
        } else {
          // Cross-domain alumni: offset radius, angle & yBias per pair so Wang Yijie & Zhang Boyuan never overlap
          const pairKey = [...m.projects].sort().join('+');
          const total = alumniCrossTotal.get(pairKey) ?? 1;
          const idx = alumniCrossIdx.get(pairKey) ?? 0;
          alumniCrossIdx.set(pairKey, idx + 1);
          orbitR = 2.6 + idx * 1.9;
          orbitSpeed = 0.024 + idx * 0.003;
          initAngle = (idx / total) * Math.PI * 2 + 0.6;
          tilt = (idx % 2 === 0 ? 1 : -1) * 0.15;
          yBias = idx % 2 === 0 ? 1.8 : -1.8;
        }

        const built = buildAlumniCelestialBody(
          ALUMNI_BODY_MAP[m.id] ?? 'whiteDwarf',
          m.id,
          softDotTex,
          flareTex
        );
        group.add(built.group);
        hitMesh = built.hitMesh;
        alumniSpinTarget = built.spinTarget;
        alumniNebulaMat = built.nebulaMat;
        alignToVelocity = Boolean(built.alignToVelocity);
      }

      pickables.push(hitMesh);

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

      const satellites: SatelliteRuntime[] = [];
      m.satellites?.forEach((_, sIdx) => {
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
        satMesh.userData.target = { type: 'satellite', memberId: m.id, index: sIdx } as SelectionTarget;
        group.add(satMesh);
        pickables.push(satMesh);

        satellites.push({
          memberId: m.id,
          index: sIdx,
          mesh: satMesh,
          mat: satMat,
          orbitLine: satOrbitLine,
          orbitR: satOrbitR,
          angle: sIdx * Math.PI + 0.5,
          speed: 0.14,
        });
      });

      const links = m.projects.map((domainId, lIdx) => {
        const starMeta = starMap.get(domainId);
        const linkColor = isBlackHole ? '#fb923c' : starMeta?.color ?? '#60a5fa';
        const lineMat = new THREE.LineBasicMaterial({
          color: linkColor,
          transparent: true,
          opacity: isAlumni ? 0.1 : 0.22,
        });
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, () => new THREE.Vector3())),
          lineMat
        );
        scene.add(line);

        const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
        const pulse = new THREE.Mesh(new THREE.SphereGeometry(isAlumni ? 0.15 : 0.22, 10, 10), pulseMat);
        scene.add(pulse);

        return { domainId, line, mat: lineMat, pulse, pulseMat, pulsePhase: mIdx * 0.23 + lIdx * 0.37 };
      });

      planetRuntimes.push({
        member: m,
        group,
        hitMesh,
        bodyMat,
        atmoMat,
        coreStarShaderMat,
        coreStarCorona,
        coreStarRing,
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
        isCoreStar,
        isBlackHole,
        orbitR,
        orbitSpeed,
        angle: initAngle,
        tilt,
        yBias,
        satellites,
        links,
      });
    });

    // Raycaster & Pointer Events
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

    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
      const hit = pickAt(e.clientX, e.clientY);
      if (!hit) setLocked(null);
      else setLocked((prev) => (isSameTarget(prev, hit) ? null : hit));
    };
    const onPointerMove = (e: PointerEvent) => {
      const hit = pickAt(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      setHovered((prev) => (isSameTarget(prev, hit) ? prev : hit));
    };
    const onPointerLeave = () => setHovered(null);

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

    // Pre-allocated scratch objects for zero-GC hot animation loop
    const tmpVec = new THREE.Vector3();
    const tmpMid = new THREE.Vector3();
    const tmpVel = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const tmpScale = new THREE.Vector3();
    const tmpSatWorld = new THREE.Vector3();
    const activeStars = new Set<ResearchDomainId>();
    const activePlanets = new Set<string>();

    const updateDomLabel = (
      key: string,
      worldPos: THREE.Vector3,
      yLift: number,
      w: number,
      h: number,
      shouldShow: boolean,
      dimmed: boolean
    ) => {
      const el = labelElMapRef.current.get(key);
      if (!el) return;
      if (!shouldShow) {
        el.style.opacity = '0';
        return;
      }
      tmpVec.copy(worldPos);
      tmpVec.y += yLift;
      tmpVec.project(camera);
      const inView =
        tmpVec.z < 1 && tmpVec.x > -1.04 && tmpVec.x < 1.04 && tmpVec.y > -1.04 && tmpVec.y < 1.04;
      if (!inView) {
        el.style.opacity = '0';
        return;
      }
      const sx = (tmpVec.x * 0.5 + 0.5) * w;
      const sy = (-tmpVec.y * 0.5 + 0.5) * h;
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
      el.style.opacity = dimmed ? '0.2' : '1';
    };

    let lastTime = performance.now();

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

      // Compute active highlight sets without allocating new Sets
      activeStars.clear();
      activePlanets.clear();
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

      // Central galaxy clockwise rotation matching orbital revolution
      galaxyGroup.rotation.y -= dt * (isGalaxyFocus ? 0.12 : 0.028);
      galaxyPointsMat.opacity += ((focus && !isGalaxyFocus ? 0.35 : 0.92) - galaxyPointsMat.opacity) * 0.08;
      bgStarfield.rotation.y -= dt * 0.002;

      // Update 5 Research Stars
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
        tmpScale.set(targetScale, targetScale, targetScale);
        sr.mesh.scale.lerp(tmpScale, 0.1);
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
        for (const l of pr.links) {
          l.line.visible = show;
          l.pulse.visible = show;
        }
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
          tmpVec.set(0, 0, 0);
          for (const pid of pr.member.projects) {
            const st = starRuntimes.get(pid);
            if (st) tmpVec.add(st.group.position);
          }
          tmpVec.divideScalar(pr.member.projects.length);
          const lx = Math.cos(pr.angle) * pr.orbitR;
          const lz = Math.sin(pr.angle) * pr.orbitR;
          pr.group.position.set(
            tmpVec.x + lx,
            tmpVec.y + pr.yBias + lz * Math.sin(pr.tilt),
            tmpVec.z + lz * Math.cos(pr.tilt)
          );
        }

        const isActive = focus ? activePlanets.has(pr.member.id) : false;
        const isDim = focus !== null && !isActive;

        if (pr.isCoreStar) {
          if (pr.coreStarShaderMat) {
            pr.coreStarShaderMat.uniforms.uTime.value = tSec;
            const curOp = pr.coreStarShaderMat.uniforms.uOpacity.value as number;
            pr.coreStarShaderMat.uniforms.uOpacity.value = curOp + ((isDim ? 0.25 : 1.0) - curOp) * 0.1;
          }
          pr.hitMesh.rotation.y += dt * (isActive ? 0.45 : 0.12);
          if (pr.coreStarRing) pr.coreStarRing.rotation.z += dt * (isActive ? 0.75 : 0.15);
          if (pr.coreStarCorona) {
            (pr.coreStarCorona.material as THREE.SpriteMaterial).opacity +=
              ((isDim ? 0.18 : isActive ? 1.0 : 0.86) -
                (pr.coreStarCorona.material as THREE.SpriteMaterial).opacity) *
              0.1;
          }
          const sc = isActive ? 1.15 : 1.0;
          tmpScale.set(sc, sc, sc);
          pr.hitMesh.scale.lerp(tmpScale, 0.1);
        } else if (pr.isBlackHole) {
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
          if (pr.alumniSpinTarget) pr.alumniSpinTarget.rotation.y += dt * (isActive ? 1.2 : 0.45);
          if (pr.alumniNebulaMat) pr.alumniNebulaMat.opacity = isDim ? 0.18 : isActive ? 1 : 0.85;
          if (pr.alignToVelocity) {
            tmpVel.subVectors(pr.group.position, pr.prevPos);
            if (tmpVel.lengthSq() > 1e-7) {
              tmpLook.addVectors(pr.group.position, tmpVel);
              pr.group.lookAt(tmpLook);
            }
          }
          const sc = isActive ? 1.22 : 1.0;
          tmpScale.set(sc, sc, sc);
          pr.group.scale.lerp(tmpScale, 0.12);
        } else {
          pr.hitMesh.rotation.y += dt * 0.18;
          if (pr.bodyMat) {
            pr.bodyMat.opacity += ((isDim ? 0.16 : 1) - pr.bodyMat.opacity) * 0.1;
            pr.bodyMat.emissiveIntensity += ((isActive ? 0.32 : 0.06) - pr.bodyMat.emissiveIntensity) * 0.1;
          }
          if (pr.atmoMat) pr.atmoMat.uniforms.uIntensity.value = isDim ? 0.12 : isActive ? 1.0 : 0.72;
          if (pr.ringMesh) (pr.ringMesh.material as THREE.MeshBasicMaterial).opacity = isDim ? 0.12 : 0.82;
        }

        if (pr.orbitLine) {
          (pr.orbitLine.material as THREE.LineBasicMaterial).opacity = isDim ? 0.04 : isActive ? 0.42 : 0.2;
        }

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

      // Direct imperative DOM label projection (0 React state updates per frame!)
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      updateDomLabel('galaxy', galaxyGroup.position, -3.5, w, h, true, focus !== null && !isGalaxyFocus);

      starRuntimes.forEach((sr) => {
        const hl = focus ? activeStars.has(sr.id) : false;
        updateDomLabel(`star-${sr.id}`, sr.group.position, -3.2, w, h, true, focus !== null && !hl);
      });

      for (const pr of planetRuntimes) {
        const hl = focus ? activePlanets.has(pr.member.id) : false;
        const showPlanetLabel = (!pr.isAlumni && true) || (visibleAlumni && hl);
        updateDomLabel(
          `planet-${pr.member.id}`,
          pr.group.position,
          pr.isCoreStar ? -2.6 : pr.isBlackHole ? -2.1 : pr.isAlumni ? -1.4 : -1.8,
          w,
          h,
          showPlanetLabel,
          focus !== null && !hl
        );
        for (const sat of pr.satellites) {
          sat.mesh.getWorldPosition(tmpSatWorld);
          updateDomLabel(
            `sat-${sat.memberId}-${sat.index}`,
            tmpSatWorld,
            0.9,
            w,
            h,
            true,
            focus !== null && !hl
          );
        }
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
      sharedTailGeo.dispose();
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [starMap]);

  // Right-panel / fullscreen-overlay resolved selection
  const selectedGalaxy = activeTarget?.type === 'galaxy';
  const selectedStar = activeTarget?.type === 'star' ? starMap.get(activeTarget.id) ?? null : null;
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
      {/* Top Control Toolbar (Completely Hidden in Fullscreen for Pure Immersive Mode) */}
      {!isFullscreen && (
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

            <button
              onClick={enterFullscreen}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
              title={t('全屏沉浸观星（配深空原声）', 'Immersive Fullscreen with Ambient Space Soundtrack')}
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>{t('全屏', 'Fullscreen')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Layout: 100% Full-Bleed Canvas in Fullscreen; Split with Right Inspector in Inline Mode */}
      <div
        className={
          isFullscreen
            ? 'flex-1 min-h-0 h-full w-full relative'
            : 'grid grid-cols-1 lg:grid-cols-12'
        }
      >
        <div
          className={`relative bg-[#02040a] overflow-hidden ${
            isFullscreen ? 'w-full h-full' : 'lg:col-span-8'
          }`}
        >
          <div
            ref={mountRef}
            className={`w-full cursor-grab active:cursor-grabbing ${
              isFullscreen ? 'h-full' : 'h-[520px] sm:h-[580px]'
            }`}
          />

          {/* Imperatively Updated 3D Projected Labels (Zero React re-renders per frame) */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {labelDescriptors.map((lb) => (
              <div
                key={lb.key}
                ref={(el) => {
                  if (el) labelElMapRef.current.set(lb.key, el);
                  else labelElMapRef.current.delete(lb.key);
                }}
                style={{ opacity: 0 }}
                className={`absolute top-0 left-0 whitespace-nowrap select-none will-change-transform ${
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
                {lang === 'zh' ? lb.textZh : lb.textEn}
              </div>
            ))}
          </div>

          {/* Fullscreen Ultra-Minimal Floating Controls (Audio Mute + Exit Fullscreen; dim until hovered) */}
          {isFullscreen && (
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2 opacity-30 hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={toggleMusicMute}
                className="inline-flex items-center justify-center rounded-full bg-slate-950/80 border border-slate-700 p-2 text-slate-200 hover:text-white"
                title={isMusicMuted ? t('开启背景音乐', 'Unmute Music') : t('静音', 'Mute Music')}
              >
                {isMusicMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <button
                onClick={exitFullscreen}
                className="inline-flex items-center justify-center rounded-full bg-slate-950/80 border border-slate-700 p-2 text-slate-200 hover:text-white"
                title={t('退出全屏 (ESC)', 'Exit Fullscreen (ESC)')}
              >
                <Minimize2 className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Fullscreen Compact Floating Tooltip (only visible when hovering/selecting an object) */}
          {isFullscreen && (selectedMember || selectedStar) && (
            <div className="pointer-events-none absolute top-4 left-4 max-w-xs rounded-xl bg-slate-950/88 border border-slate-700 px-4 py-3 text-xs text-slate-200 space-y-1">
              {selectedStar && (
                <>
                  <div className="font-bold text-sm text-white">
                    {lang === 'zh' ? selectedStar.nameZh : selectedStar.nameEn}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {lang === 'zh' ? selectedStar.subtitleZh : selectedStar.subtitleEn}
                  </p>
                </>
              )}
              {selectedMember && (
                <>
                  <div className="font-bold text-sm text-white">
                    {lang === 'zh' ? selectedMember.nameZh : selectedMember.nameEn}
                    {selectedMember.currentPositionZh && (
                      <span className="ml-2 text-[11px] font-normal text-sky-300">
                        {lang === 'zh' ? selectedMember.currentPositionZh : selectedMember.currentPositionEn}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {lang === 'zh' ? selectedMember.focusZh : selectedMember.focusEn}
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right Detail Inspector (Hidden in Fullscreen for 100% Full-Bleed View) */}
        {!isFullscreen && (
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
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
                        : selectedMember.id === 'wang-yijie'
                        ? t('主要核心成员恒星', 'Core Member Star')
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
                        ? selectedMember.currentPositionZh || '已毕业校友'
                        : selectedMember.currentPositionEn || 'Alumni'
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
                    'Prof. Zhigang Xiao anchors the central 3D spiral galaxy surrounded by five slowly revolving domain stars (CSHINE, CEE, Deep-Sea Neutrino, SAMURAI, STAR), member planets, satellites, and diverse alumni celestial bodies.'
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
        )}
      </div>
    </div>
  );
};
