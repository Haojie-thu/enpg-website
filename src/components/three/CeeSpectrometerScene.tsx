import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, RotateCcw, Sparkles, Layers, Compass, MousePointerClick } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';

type CeeSubKey = 't0' | 'magnet' | 'tpc' | 'itof' | 'mwdc' | 'etof' | 'zdc';

interface CeeSubMeta {
  key: CeeSubKey;
  color: string;
  labelZh: string;
  labelEn: string;
  zCoord: string;
  descZh: string;
  descEn: string;
}

const CEE_SUBSYSTEMS: CeeSubMeta[] = [
  {
    key: 't0',
    color: '#f43f5e',
    labelZh: 'BM / T0 起始时间 & 靶点',
    labelEn: 'BM / T0 Start-Time & Target',
    zCoord: 'z = -110 / -72.5 / -35 cm',
    descZh: '上游束流监测（BM）、T0 起始时间探测器与固体靶点，提供高精度束流定位与全谱仪飞行时间基准。',
    descEn: 'Upstream beam monitor, T0 start-time counter & fixed target defining collision vertex and TOF reference.',
  },
  {
    key: 'magnet',
    color: '#d97706',
    labelZh: '0.5 T 超导二极磁铁',
    labelEn: '0.5 T Superconducting Dipole',
    zCoord: 'z = 0 cm (120×80×90 cm)',
    descZh: '大口径 H 型超导二极磁铁，提供 0.5 T 竖直均匀磁场使带电粒子偏转，实现高精度磁刚度与动量测量。',
    descEn: 'Large-aperture 0.5 T superconducting dipole magnet bending charged trajectories for precision momentum measurement.',
  },
  {
    key: 'tpc',
    color: '#38bdf8',
    labelZh: '双箱时间投影室（TPC）',
    labelEn: 'Dual-Box TPC',
    zCoord: 'z = 0 cm (磁铁内部)',
    descZh: '置于磁场中央的左右双箱结构（预留主束流通道），通过三维电离径迹与 dE/dx 实现大接收度带电粒子鉴别。',
    descEn: 'Split dual-box Time Projection Chamber inside the dipole providing 3D tracking and dE/dx particle identification.',
  },
  {
    key: 'itof',
    color: '#06b6d4',
    labelZh: '内飞行时间墙（iTOF）',
    labelEn: 'Inner TOF Walls (iTOF)',
    zCoord: '围绕 TPC 左 / 右 / 底面',
    descZh: '紧密包裹 TPC 侧面与底面的 MRPC 飞行时间墙，与 TPC 径迹联立实现大角度轻核与介子鉴别。',
    descEn: 'MRPC time-of-flight panels surrounding the TPC sides and bottom for large-angle hadron and light-nuclei PID.',
  },
  {
    key: 'mwdc',
    color: '#3b82f6',
    labelZh: '前向多丝漂移室（MWDC 1–3）',
    labelEn: 'Forward MWDC 1–3 Array',
    zCoord: 'z = 80 / 115 / 195 cm',
    descZh: 'ENPG 核心研制：三站逐级张开的前向多丝漂移室（X/U/V 立体丝面 + 中央避束区），空间分辨 ~200–300 μm。',
    descEn: 'Led by ENPG: three expanding forward drift chambers (X/U/V stereo planes + beam hole) with ~200–300 μm resolution.',
  },
  {
    key: 'etof',
    color: '#f59e0b',
    labelZh: '外飞行时间墙（eTOF MRPC）',
    labelEn: 'External TOF Wall (eTOF)',
    zCoord: 'z = 234 cm',
    descZh: '位于 MWDC 下游的大型分段 MRPC 飞行时间墙，与 MWDC 精确匹配实现前向高动量带电粒子鉴别。',
    descEn: 'Large segmented MRPC wall downstream of MWDC1–3 providing sub-100 ps timing for forward particle identification.',
  },
  {
    key: 'zdc',
    color: '#10b981',
    labelZh: '零度量能器（ZDC 8×24）',
    labelEn: 'Zero Degree Calorimeter (ZDC)',
    zCoord: 'z = 297 cm, x = -23.1 cm',
    descZh: '沿磁场偏转方向偏移布置的环形分段量能器，探测极前角旁观核碎片以标定碰撞中心度与反应平面。',
    descEn: 'Annular segmented calorimeter shifted along the beam deflection axis measuring spectator fragments for centrality & reaction plane.',
  },
];

export const CeeSpectrometerScene: React.FC = () => {
  const { lang, theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [yokeMode, setYokeMode] = useState(1);
  const [hoveredSub, setHoveredSub] = useState<CeeSubKey | null>(null);
  const [lockedSub, setLockedSub] = useState<CeeSubKey | null>(null);
  const [readout, setReadout] = useState('HIRFL-CSR CEE · 0.5 T Dipole · U+U / Au+Au @ 0.5 GeV/u');

  const activeSub = hoveredSub ?? lockedSub;
  const activeSubRef = useRef<CeeSubKey | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  useEffect(() => {
    activeSubRef.current = activeSub;
  }, [activeSub]);

  const apiRef = useRef<{
    fireEvent: () => void;
    togglePause: () => void;
    cycleYoke: () => void;
    topView: () => void;
    resetView: () => void;
  } | null>(null);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(theme === 'dark' ? 0x070d1b : 0xf1f5f9);
    }
  }, [theme]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(theme === 'dark' ? 0x070d1b : 0xf1f5f9);

    const S = 1 / 20;
    const Z_OFF = -5.0;
    const zToWorld = (zCm: number) => zCm * S + Z_OFF;

    const camera = new THREE.PerspectiveCamera(36, mount.clientWidth / mount.clientHeight, 0.1, 260);
    const defaultCamPos = new THREE.Vector3(18.5, 12.8, 13.5);
    const defaultTarget = new THREE.Vector3(-0.3, 0.0, 0.6);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 58;
    controls.update();

    scene.add(new THREE.AmbientLight(0xffffff, 0.94));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(16, 26, 18);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    fillLight.position.set(-16, 10, -14);
    scene.add(fillLight);

    const root = new THREE.Group();
    scene.add(root);

    const grid = new THREE.GridHelper(36, 36, 0x334155, 0x1e293b);
    grid.position.y = -5.6;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    scene.add(grid);

    // Subsystem material registry for smooth hover highlight / dimming
    interface MatEntry {
      sub: CeeSubKey;
      mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
      baseOpacity: number;
      highlightOpacity: number;
      baseEmissive: number;
      highlightEmissive: number;
    }
    interface LineEntry {
      sub: CeeSubKey;
      mat: THREE.LineBasicMaterial;
      baseOpacity: number;
    }

    const matEntries: MatEntry[] = [];
    const lineEntries: LineEntry[] = [];

    function regMat(
      sub: CeeSubKey,
      mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
      baseOpacity: number,
      highlightOpacity: number,
      baseEmissive: number,
      highlightEmissive: number
    ) {
      mat.transparent = true;
      mat.opacity = baseOpacity;
      mat.emissiveIntensity = baseEmissive;
      matEntries.push({ sub, mat, baseOpacity, highlightOpacity, baseEmissive, highlightEmissive });
      return mat;
    }

    function addBox(
      parent: THREE.Object3D,
      sub: CeeSubKey,
      w: number,
      h: number,
      d: number,
      mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial,
      edgeColor = 0x334155,
      edgeOp = 0.58
    ) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      const eMat = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: edgeOp });
      lineEntries.push({ sub, mat: eMat, baseOpacity: edgeOp });
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMat));
      parent.add(mesh);
      return mesh;
    }

    // 1. Beam Axis & Upstream BM / T0 / Target
    const beamZStart = zToWorld(-140);
    const beamZEnd = zToWorld(325);
    const beamAxis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, beamZEnd - beamZStart, 10),
      new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })
    );
    beamAxis.rotation.x = Math.PI / 2;
    beamAxis.position.z = (beamZStart + beamZEnd) / 2;
    root.add(beamAxis);
    root.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, zToWorld(-138)), 2.2, 0xef4444, 0.55, 0.28));

    const bmMat = regMat('t0', new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0xf43f5e, roughness: 0.4, metalness: 0.3 }), 0.92, 1.0, 0.04, 0.75);
    const bmMesh = addBox(root, 't0', 1.1, 1.1, 0.55, bmMat);
    bmMesh.position.z = zToWorld(-110);

    const t0Mat = regMat('t0', new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, roughness: 0.3 }), 0.95, 1.0, 0.25, 1.25);
    const t0Mesh = addBox(root, 't0', 20 * S, 10 * S, 0.16, t0Mat);
    t0Mesh.position.z = zToWorld(-72.5);

    const targetZWorld = zToWorld(-35);
    const targetMat = regMat('t0', new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444 }), 1.0, 1.0, 0.6, 1.4);
    const targetDot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), targetMat);
    targetDot.position.z = targetZWorld;
    root.add(targetDot);

    // 2. 0.5 T Superconducting Dipole Magnet
    const magnetGroup = new THREE.Group();
    magnetGroup.position.z = zToWorld(0);
    const yokeMat = regMat(
      'magnet',
      new THREE.MeshStandardMaterial({ color: 0x64748b, emissive: 0xd97706, roughness: 0.45, metalness: 0.55, depthWrite: false }),
      0.26,
      0.62,
      0.02,
      0.38
    );
    const yokeTop = addBox(magnetGroup, 'magnet', 10.2, 1.1, 6.0, yokeMat); yokeTop.position.y = 3.25;
    const yokeBot = addBox(magnetGroup, 'magnet', 10.2, 1.1, 6.0, yokeMat); yokeBot.position.y = -3.25;
    const yokeL = addBox(magnetGroup, 'magnet', 1.2, 5.4, 6.0, yokeMat); yokeL.position.x = 4.5;
    const yokeR = addBox(magnetGroup, 'magnet', 1.2, 5.4, 6.0, yokeMat); yokeR.position.x = -4.5;

    const coilMat = regMat(
      'magnet',
      new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xf59e0b, roughness: 0.35, metalness: 0.65 }),
      0.58,
      0.95,
      0.08,
      0.85
    );
    const coilTop = addBox(magnetGroup, 'magnet', 7.2, 0.52, 5.2, coilMat); coilTop.position.y = 2.4;
    const coilBot = addBox(magnetGroup, 'magnet', 7.2, 0.52, 5.2, coilMat); coilBot.position.y = -2.4;
    for (const bx of [-1.8, 1.8]) {
      magnetGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(bx, -1.6, 0), 3.2, 0x2563eb, 0.45, 0.22));
    }
    root.add(magnetGroup);

    // 3. Dual-Box TPC
    const tpcMat = regMat(
      'tpc',
      new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, roughness: 0.15, depthWrite: false }),
      0.26,
      0.68,
      0.08,
      0.85
    );
    const tpcL = addBox(root, 'tpc', 2.2, 3.6, 4.4, tpcMat, 0x3b82f6, 0.8);
    tpcL.position.set(1.55, 0, zToWorld(0));
    const tpcR = addBox(root, 'tpc', 2.2, 3.6, 4.4, tpcMat, 0x3b82f6, 0.8);
    tpcR.position.set(-1.55, 0, zToWorld(0));

    // 4. iTOF Walls
    const itofMat = regMat(
      'itof',
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x22d3ee, roughness: 0.3 }),
      0.65,
      0.98,
      0.08,
      0.95
    );
    const itofSpecs: { pos: [number, number, number]; size: [number, number, number] }[] = [
      { pos: [2.95, 0, zToWorld(0)], size: [0.16, 3.8, 4.6] },
      { pos: [-2.95, 0, zToWorld(0)], size: [0.16, 3.8, 4.6] },
      { pos: [0, -2.02, zToWorld(0)], size: [5.6, 0.16, 4.6] },
    ];
    for (const sp of itofSpecs) {
      const m = addBox(root, 'itof', sp.size[0], sp.size[1], sp.size[2], itofMat);
      m.position.set(...sp.pos);
    }

    // 5. MWDC 1–3 Stations
    const mwdcSpecs = [
      { name: 'MWDC1', zCm: 80, wCm: 118, hCm: 93 },
      { name: 'MWDC2', zCm: 115, wCm: 164, hCm: 128 },
      { name: 'MWDC3', zCm: 195, wCm: 230, hCm: 176 },
    ];
    const mwdcMat = regMat(
      'mwdc',
      new THREE.MeshPhysicalMaterial({ color: 0x3b82f6, emissive: 0x2563eb, roughness: 0.15, depthWrite: false }),
      0.26,
      0.65,
      0.08,
      0.92
    );
    for (const st of mwdcSpecs) {
      const g = new THREE.Group();
      g.position.z = zToWorld(st.zCm);
      const w = st.wCm * S, h = st.hCm * S, d = 0.42;
      addBox(g, 'mwdc', w, h, d, mwdcMat, 0x3b82f6, 0.85);
      const wirePts: THREE.Vector3[] = [];
      for (let i = -3; i <= 3; i++) {
        const x = (i / 4) * w;
        wirePts.push(new THREE.Vector3(x, -h / 2, 0), new THREE.Vector3(x, h / 2, 0));
      }
      const wireMat = new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.45 });
      lineEntries.push({ sub: 'mwdc', mat: wireMat, baseOpacity: 0.45 });
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePts), wireMat));
      root.add(g);
    }

    // 6. eTOF MRPC Wall
    const etofZWorld = zToWorld(234);
    const etofMat = regMat(
      'etof',
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, roughness: 0.35, metalness: 0.2 }),
      0.75,
      1.0,
      0.08,
      0.9
    );
    const cellW = 1.95, cellH = 1.38;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const x = (c - 2.5) * (cellW + 0.08);
        const y = (r - 2.5) * (cellH + 0.08);
        if (Math.abs(x + 0.8) < 1.1 && Math.abs(y) < 0.9) continue;
        const m = addBox(root, 'etof', cellW, cellH, 0.28, etofMat);
        m.position.set(x, y, etofZWorld);
      }
    }

    // 7. ZDC Zero Degree Calorimeter
    const zdcZWorld = zToWorld(297);
    const zdcXWorld = -23.06 * S;
    const zdcGroup = new THREE.Group();
    zdcGroup.position.set(zdcXWorld, 0, zdcZWorld);
    const zdcMatA = regMat('zdc', new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x34d399, roughness: 0.4 }), 0.92, 1.0, 0.06, 0.95);
    const zdcMatB = regMat('zdc', new THREE.MeshStandardMaterial({ color: 0x059669, emissive: 0x10b981, roughness: 0.4 }), 0.92, 1.0, 0.06, 0.95);
    const nRings = 6, nSectors = 24;
    const rMin = 5 * S, rMax = 96 * S;
    const dr = (rMax - rMin) / nRings;
    const dPhi = (Math.PI * 2) / nSectors;
    for (let ri = 0; ri < nRings; ri++) {
      const r0 = rMin + ri * dr + 0.02;
      const r1 = rMin + (ri + 1) * dr - 0.02;
      for (let si = 0; si < nSectors; si++) {
        const a0 = si * dPhi + 0.015;
        const a1 = (si + 1) * dPhi - 0.015;
        const sh = new THREE.Shape();
        sh.absarc(0, 0, r1, a0, a1, false);
        sh.absarc(0, 0, r0, a1, a0, true);
        sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false, curveSegments: 4 });
        zdcGroup.add(new THREE.Mesh(geo, ri % 2 === 0 ? zdcMatA : zdcMatB));
      }
    }
    root.add(zdcGroup);

    // 8. Lorentz-Bending Track Engine
    const fxGroup = new THREE.Group();
    root.add(fxGroup);

    const projMesh = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    projMesh.visible = false;
    fxGroup.add(projMesh);

    const fireball = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0, depthWrite: false })
    );
    fireball.position.z = targetZWorld;
    fxGroup.add(fireball);

    const headGeo = new THREE.SphereGeometry(0.14, 10, 10);

    interface TrackObj {
      pts: THREE.Vector3[];
      line: THREE.Line;
      lineMat: THREE.LineBasicMaterial;
      head: THREE.Mesh;
      speed: number;
    }

    let tracks: TrackObj[] = [];
    let evtTime = -1;
    let isPaused = false;
    let curYokeMode = 1;
    const BEAM_DUR = 0.42;
    const B_Z_MIN = zToWorld(-45);
    const B_Z_MAX = zToWorld(45);

    function clearFx() {
      for (const tr of tracks) {
        fxGroup.remove(tr.line);
        tr.line.geometry.dispose();
        tr.lineMat.dispose();
        fxGroup.remove(tr.head);
        (tr.head.material as THREE.Material).dispose();
      }
      tracks = [];
    }

    function traceTrack(vx0: number, vy0: number, vz0: number, qOverP: number, maxZ: number, colorHex: number, speed: number) {
      const pts: THREE.Vector3[] = [];
      const p = new THREE.Vector3(0, 0, targetZWorld);
      const v = new THREE.Vector3(vx0, vy0, vz0).normalize();
      const ds = 0.16;
      pts.push(p.clone());

      for (let step = 0; step < 220; step++) {
        if (p.z >= B_Z_MIN && p.z <= B_Z_MAX && Math.abs(p.x) < 3.4 && Math.abs(p.y) < 2.2) {
          const ax = -qOverP * v.z;
          const az = qOverP * v.x;
          v.x += ax * ds;
          v.z += az * ds;
          v.normalize();
        }
        p.addScaledVector(v, ds);
        pts.push(p.clone());
        if (p.z >= maxZ || Math.abs(p.x) > 8.5 || Math.abs(p.y) > 5.5) break;
      }

      const geo = new THREE.BufferGeometry().setFromPoints([pts[0], pts[0]]);
      const lineMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.9 });
      const line = new THREE.Line(geo, lineMat);
      fxGroup.add(line);

      const head = new THREE.Mesh(headGeo, new THREE.MeshBasicMaterial({ color: colorHex }));
      head.visible = false;
      fxGroup.add(head);
      tracks.push({ pts, line, lineMat, head, speed });
    }

    function fireEvent() {
      clearFx();
      evtTime = 0;
      projMesh.visible = true;

      for (let i = 0; i < 6; i++) {
        traceTrack((Math.random() - 0.35) * 0.45, (Math.random() - 0.5) * 0.32, 1.0, 0.07 + Math.random() * 0.08, etofZWorld, 0x38bdf8, 15 + Math.random() * 4);
      }
      for (let i = 0; i < 3; i++) {
        traceTrack((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.3, 1.0, -(0.09 + Math.random() * 0.08), etofZWorld, 0xf472b6, 16 + Math.random() * 4);
      }
      for (let i = 0; i < 2; i++) {
        traceTrack((Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.06, 1.0, 0.045, zdcZWorld, 0x34d399, 19);
      }
      setReadout('CEE Event · 6 p/frag (cyan) · 3 π⁻ (pink) · 2 ZDC spectators (green) · B = 0.5 T');
    }

    apiRef.current = {
      fireEvent,
      togglePause: () => {
        isPaused = !isPaused;
        setPaused(isPaused);
      },
      cycleYoke: () => {
        curYokeMode = (curYokeMode + 1) % 3;
        setYokeMode(curYokeMode);
        magnetGroup.visible = curYokeMode !== 0;
      },
      topView: () => {
        camera.position.set(0, 32, 1.5);
        controls.target.set(0, 0, 1.5);
        controls.update();
      },
      resetView: () => {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();
      },
    };

    fireEvent();

    let animId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(mount);

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!isVisible) return;

      // Smoothly highlight hovered/selected subsystem and dim all others
      const sel = activeSubRef.current;
      for (const e of matEntries) {
        let targetOp = e.baseOpacity;
        let targetEm = e.baseEmissive;

        if (e.sub === 'magnet' && e.mat === yokeMat && curYokeMode === 2 && !sel) {
          targetOp = 0.78;
        }

        if (sel !== null) {
          if (e.sub === sel) {
            targetOp = e.highlightOpacity;
            targetEm = e.highlightEmissive;
          } else {
            targetOp = Math.min(e.baseOpacity * 0.16, 0.09);
            targetEm = 0;
          }
        }
        e.mat.opacity += (targetOp - e.mat.opacity) * 0.14;
        e.mat.emissiveIntensity += (targetEm - e.mat.emissiveIntensity) * 0.14;
      }

      for (const l of lineEntries) {
        const targetOp = sel === null ? l.baseOpacity : l.sub === sel ? Math.min(1, l.baseOpacity * 1.4) : 0.07;
        l.mat.opacity += (targetOp - l.mat.opacity) * 0.14;
      }

      if (!isPaused && evtTime >= 0) {
        evtTime += dt;
        if (evtTime < BEAM_DUR) {
          const f = evtTime / BEAM_DUR;
          projMesh.visible = true;
          projMesh.position.set(0, 0, beamZStart + (targetZWorld - beamZStart) * f);
        } else {
          projMesh.visible = false;
          const tPost = evtTime - BEAM_DUR;
          const fbOp = Math.max(0, 1 - tPost * 2.5);
          (fireball.material as THREE.MeshBasicMaterial).opacity = fbOp;
          fireball.scale.setScalar(1 + tPost * 3.8);

          for (const tr of tracks) {
            const maxIdx = Math.min(tr.pts.length - 1, Math.floor(tPost * tr.speed * 4.5));
            if (maxIdx >= 1) {
              tr.line.geometry.dispose();
              tr.line.geometry = new THREE.BufferGeometry().setFromPoints(tr.pts.slice(0, maxIdx + 1));
              tr.head.visible = true;
              tr.head.position.copy(tr.pts[maxIdx]);
            }
            // Dim tracks slightly while inspecting a single subsystem
            tr.lineMat.opacity = sel ? 0.25 : 0.9;
          }

          if (tPost > 3.8) fireEvent();
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  const currentMeta = CEE_SUBSYSTEMS.find((s) => s.key === activeSub) ?? null;

  return (
    <div ref={containerRef} className="rounded-2xl glass-panel overflow-hidden shadow-xl bg-white dark:bg-[#070d1b] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 px-4 py-3 bg-slate-50/70 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 dark:text-indigo-300">
          <Sparkles className="h-4 w-4" />
          <span>{readout}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => apiRef.current?.fireEvent()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('发射事件', 'Fire Event')}</span>
          </button>
          <button
            onClick={() => apiRef.current?.togglePause()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{paused ? t('继续', 'Resume') : t('暂停', 'Pause')}</span>
          </button>
          <button
            onClick={() => apiRef.current?.cycleYoke()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{t('磁轭', 'Yoke')}: {['Off', 'Glass', 'Solid'][yokeMode]}</span>
          </button>
          <button
            onClick={() => apiRef.current?.topView()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{t('俯视', 'Top')}</span>
          </button>
          <button
            onClick={() => {
              setLockedSub(null);
              apiRef.current?.resetView();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置', 'Reset')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      {/* 3D Canvas + Right Subsystem Hover-Highlight Selector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 xl:col-span-9 relative">
          <div ref={mountRef} className="h-[480px] w-full cursor-grab active:cursor-grabbing" />
          {currentMeta && (
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-md rounded-xl bg-slate-950/85 border border-cyan-500/30 p-3 text-xs text-slate-200 backdrop-blur shadow-lg">
              <div className="flex items-center gap-2 font-bold text-white">
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: currentMeta.color }} />
                <span>{lang === 'zh' ? currentMeta.labelZh : currentMeta.labelEn}</span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-cyan-300">{currentMeta.zCoord}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                {lang === 'zh' ? currentMeta.descZh : currentMeta.descEn}
              </p>
            </div>
          )}
        </div>

        {/* Right Subsystem Interactive Buttons */}
        <div className="lg:col-span-4 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-slate-800 p-4 flex flex-col justify-between bg-white/60 dark:bg-slate-950/60">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-300">
                <MousePointerClick className="h-3.5 w-3.5" />
                <span>{t('子探测器高亮切换', 'Highlight Subsystems')}</span>
              </span>
              {lockedSub && (
                <button
                  onClick={() => setLockedSub(null)}
                  className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 hover:underline"
                >
                  {t('取消锁定', 'Clear')}
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
              {t('鼠标移至按钮高亮对应模块（其余变淡），点击可锁定观察。', 'Hover to isolate & highlight a module; click to lock.')}
            </p>

            <div className="space-y-1.5">
              {CEE_SUBSYSTEMS.map((sub) => {
                const isActive = activeSub === sub.key;
                const isLocked = lockedSub === sub.key;
                return (
                  <button
                    key={sub.key}
                    onMouseEnter={() => setHoveredSub(sub.key)}
                    onMouseLeave={() => setHoveredSub(null)}
                    onClick={() => setLockedSub((prev) => (prev === sub.key ? null : sub.key))}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all border ${
                      isActive
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20 scale-[1.01]'
                        : 'bg-slate-50/90 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-800 hover:border-indigo-400'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: sub.color,
                          boxShadow: isActive ? `0 0 8px ${sub.color}` : 'none',
                        }}
                      />
                      <span className="truncate">{lang === 'zh' ? sub.labelZh : sub.labelEn}</span>
                    </span>
                    {isLocked && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/20 shrink-0">
                        LOCK
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 text-[11px] font-mono text-slate-400">
            {t('坐标来源：CEESM / CeeRoot', 'Geometry: CEESM / CeeRoot')}
          </div>
        </div>
      </div>
    </div>
  );
};
