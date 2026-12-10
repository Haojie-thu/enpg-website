import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Expand, Minimize2, Info, MousePointerClick, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';

export type SubsystemKey = 'gnw' | 'ssdt' | 'rcc' | 'hega' | 't0' | 'target';

interface SubsystemInfo {
  key: SubsystemKey;
  shortLabel: string;
  color: string;
  nameZh: string;
  nameEn: string;
  specsZh: string;
  specsEn: string;
  funcZh: string;
  funcEn: string;
  physicsZh: string;
  physicsEn: string;
}

const SUBSYSTEMS: Record<SubsystemKey, SubsystemInfo> = {
  gnw: {
    key: 'gnw',
    shortLabel: 'GNW (60n)',
    color: '#10b981',
    nameZh: '颗粒型中子墙（GNW · 60 单元）',
    nameEn: 'Granular Neutron Wall (GNW · 60 Units)',
    specsZh: '3 组弧形墙（每组 5×4=20 单元），共 60 块 12×12×12 cm³ 块状塑料闪烁体 + 后端 PMT 与支撑钢架，相邻单元预留间距以压制串扰。',
    specsEn: '3 curved walls (5×4 units each, 60 modular 12×12×12 cm³ plastic-scintillator blocks + rear PMTs & steel frames) spaced to suppress cross-talk.',
    funcZh: '探测 10–100 MeV 快中子，通过飞行时间法（TOF）实现 n-γ 甄别与动量重建；配合 T0 起始时间探测器，中子 TOF 分辨接近 700 ps，并经 CSNS Back-n 白光中子源标定效率。',
    funcEn: 'Measures 10–100 MeV fast neutrons via TOF with n-γ discrimination (~700 ps resolution with T0), calibrated at CSNS Back-n white-neutron facility.',
    physicsZh: '测量中子-中子（n-n）与中子-质子（n-p）关联函数（PRL 2025）、n/p 产额比，提取中子发射时空演化与核物质对称能。',
    physicsEn: 'Measures n-n & n-p correlation functions (PRL 2025) and n/p yield ratios to probe neutron emission dynamics and nuclear symmetry energy.',
  },
  ssdt: {
    key: 'ssdt',
    shortLabel: 'SSDT (12×)',
    color: '#f472b6',
    nameZh: '硅条探测器望远镜阵列（SSDT · 12 套）',
    nameEn: 'Silicon-Strip Detector Telescopes (SSDT · 12 Modules)',
    specsZh: '采用 SSD1（一维硅条）+ SSD2（二维硅条）+ 3×3 CsI(Tl) 闪烁晶体模块化构型，硅厚度 300–1000 μm 可按角度与能区置换调整。',
    specsEn: 'Modular SSD1 (1D strip) + SSD2 (2D strip) + 3×3 CsI(Tl) crystal hodoscope; silicon thickness (300–1000 μm) is interchangeable by angle and kinematics.',
    funcZh: '通过多级 ΔE–E 能量损失关联实现轻带电粒子（p, d, t, 3He, α）与中等质量碎片（IMF）的高分辨同位素鉴别，颗粒度满足两体与三体关联事件探测。',
    funcEn: 'Achieves high-resolution isotope identification for light charged particles and IMFs via multi-stage ΔE–E, with granularity for 2- and 3-body correlations.',
    physicsZh: '开展 p-p / d-d / LCP-LCP 飞米关联成像、t/3He 同位旋产额比及出平面丰中子粒子发射动力学研究。',
    physicsEn: 'Probes p-p/d-d/LCP femtoscopy, t/3He isospin ratios, and out-of-plane neutron-rich cluster emission.',
  },
  rcc: {
    key: 'rcc',
    shortLabel: 'RCC (多重度)',
    color: '#3b82f6',
    nameZh: '反应中心度 / 多重度探测器（RCC · 前角环形阵列）',
    nameEn: 'Reaction Centrality & Multiplicity Counter (RCC)',
    specsZh: '位于靶下游前角 5°–20° 区域的 3 圈 48 扇区（升级至 64 路 SiPM 塑料闪烁体）环形多重度阵列，中央预留束流通道，支持与 PPAC 裂变阵列模块化互换。',
    specsEn: 'Forward 5°–20° annular plastic-scintillator multiplicity array (3 concentric rings / upgraded 64-ch SiPM array) around the beam hole, interchangeable with PPACs.',
    funcZh: '高速记录每个核反应事例的前角类弹碎片与带电粒子多重度，为谱仪提供反应中心度（Centrality）标定与硬件触发选择。',
    funcEn: 'Counts forward projectile-like fragments and charged-particle multiplicity event-by-event for collision centrality determination and fast triggering.',
    physicsZh: '按中心/半中心/周边碰撞精细分箱，压低关联函数与对称能测量中的几何混合误差；与 PPAC 互换可兼顾多重碎裂与裂变物理。',
    physicsEn: 'Provides fine centrality binning to suppress geometric mixing in femtoscopy and EOS observables, switching cleanly between multifragmentation and fission.',
  },
  hega: {
    key: 'hega',
    shortLabel: 'HEGA (4×4 γ)',
    color: '#f97316',
    nameZh: '高能 γ 探测器阵列（HEGA · 4×4 CsI(Tl)）',
    nameEn: 'High-Energy Gamma Array (HEGA · 4×4 CsI(Tl))',
    specsZh: '4×4 阵列的 CsI(Tl) 晶体（单元 6×6×20 cm³，横向覆盖 >2 倍莫里哀半径）+ 16 路后端 PMT，四面包裹 4 cm 厚塑料闪烁体反符合计数器。',
    specsEn: '4×4 CsI(Tl) crystal matrix (6×6×20 cm³ each, >2 Molière radii transverse) with 16 PMTs, enclosed by 4 cm plastic-scintillator veto paddles on all four sides.',
    funcZh: '全吸收测量 10–100 MeV 高能核反应韧致辐射 γ 光子，外围反符合层高效剔除宇宙线与带电粒子本底并拓展角分布测量能力。',
    funcEn: 'Measures full-energy deposition of 10–100 MeV bremsstrahlung gamma-rays while outer veto paddles reject cosmic rays and charged-particle background.',
    physicsZh: '国际上独具特色的中能重离子韧致辐射 γ 探测装置，精密提取原子核内高动量尾（HMT）与核子短程关联（SRC）（PRR 2025 / PRC 2026）。',
    physicsEn: 'Uniquely measures intermediate-energy heavy-ion bremsstrahlung γ spectra to extract nucleon high-momentum tails and Short-Range Correlations (SRC).',
  },
  t0: {
    key: 't0',
    shortLabel: 'T0 (4×方形)',
    color: '#22d3ee',
    nameZh: '起始时间探测器（T0 · 4 单元方形阵列）',
    nameEn: 'Start-Time Detector (T0 · 4-Unit Square Array)',
    specsZh: '紧邻束流上游分布的 2×2 共 4 个方形快时间闪烁体探测单元（BaF₂ / 塑闪）+ 光导管与高速光电倍增管（PMT），时间分辨可达 ~150 ps。',
    specsEn: 'Compact 2×2 array of 4 square fast-timing scintillator modules (BaF₂ / fast plastic) with light guides and high-speed PMTs near the beamline (~150 ps resolution).',
    funcZh: '克服加速器高频信号的时间分辨限制，为全谱仪（尤其是 60 单元颗粒型中子墙 GNW 的飞行时间法）提供亚纳秒级高精度碰撞起始时间（t₀）基准。',
    funcEn: 'Overcomes RF timing limitations by delivering ~150 ps collision start-time (t₀) reference for the entire spectrometer, especially GNW neutron TOF.',
    physicsZh: '保障快中子能量与动量的高精度飞行时间重建，直接决定低相对动量区 n-n / n-p 关联函数的动量分辨精度。',
    physicsEn: 'Directly underpins fast-neutron momentum resolution and low-relative-momentum precision in n-n / n-p femtoscopy.',
  },
  target: {
    key: 'target',
    shortLabel: 'Target 靶室',
    color: '#ef4444',
    nameZh: '高真空靶室与开槽精密底板（Target Chamber）',
    nameEn: 'High-Vacuum Target Chamber & Slotted Baseplate',
    specsZh: '高真空圆柱形靶室、上下不锈钢密封法兰环、开槽圆形精密支撑底板及中心固体靶架（如 124Sn / 208Pb 靶）。',
    specsEn: 'High-vacuum cylindrical chamber with stainless-steel sealing flanges, slotted circular baseplate, and central target ladder (e.g., 124Sn, 208Pb).',
    funcZh: '维持高真空环境避免重离子束流与出射轻粒子在空气中发生能损散射，并为靶室内 SSDT、RCC 与 T0 阵列提供微米级机械定位基准。',
    funcEn: 'Maintains high vacuum to prevent beam/fragment energy straggling and provides precision mechanical registration for inner SSDT, RCC & T0 arrays.',
    physicsZh: '承接 HIRFL-RIBLL1 费米能区（25–50 MeV/u）重离子束流轰击，构建高温同位旋非对称瞬态核反应源。',
    physicsEn: 'Hosts Fermi-energy (25–50 MeV/u) heavy-ion collisions creating transient hot, isospin-asymmetric nuclear emission sources.',
  },
};

export const CshineExplodedView: React.FC = () => {
  const { lang, theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [exploded, setExploded] = useState(false);
  const [activeKey, setActiveKey] = useState<SubsystemKey>('gnw');
  const [isHoveredCanvas, setIsHoveredCanvas] = useState(false);

  const explodedRef = useRef(false);
  const hoveredKeyRef = useRef<SubsystemKey | null>(null);
  const activeKeyRef = useRef<SubsystemKey>('gnw');
  const sceneRef = useRef<THREE.Scene | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    explodedRef.current = exploded || isHoveredCanvas;
  }, [exploded, isHoveredCanvas]);

  useEffect(() => {
    activeKeyRef.current = activeKey;
  }, [activeKey]);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(theme === 'dark' ? 0x060b18 : 0xf1f5f9);
    }
  }, [theme]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(theme === 'dark' ? 0x060b18 : 0xf1f5f9);

    const camera = new THREE.PerspectiveCamera(36, mount.clientWidth / mount.clientHeight, 0.1, 280);
    const defaultCamPos = new THREE.Vector3(-9.5, 19.2, -25.5);
    const defaultTarget = new THREE.Vector3(0.2, 0.2, 1.8);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 9;
    controls.maxDistance = 68;
    controls.update();

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Studio-grade 3-point lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(16, 28, -20);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    fillLight.position.set(-20, 12, 22);
    scene.add(fillLight);
    const backLight = new THREE.DirectionalLight(0xa855f7, 0.4);
    backLight.position.set(8, -10, 18);
    scene.add(backLight);

    const grid = new THREE.GridHelper(44, 44, 0x334155, 0x1e293b);
    grid.position.y = -4.6;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.28;
    scene.add(grid);

    const root = new THREE.Group();
    scene.add(root);

    const edgeDark = new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.55 });
    const edgeSteel = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 });

    function addEdgedMesh(
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      eMat: THREE.LineBasicMaterial = edgeDark
    ) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMat));
      parent.add(mesh);
      return mesh;
    }

    interface ExplodableGroup {
      key: SubsystemKey;
      group: THREE.Group;
      basePos: THREE.Vector3;
      explodeOffset: THREE.Vector3;
      highlightMats: { mat: THREE.MeshStandardMaterial; baseEmissive: number }[];
      meshes: THREE.Mesh[];
      guideLine: THREE.Line;
      guideMat: THREE.LineDashedMaterial;
    }

    const parts: ExplodableGroup[] = [];

    function registerPart(
      key: SubsystemKey,
      group: THREE.Group,
      explodeOffset: THREE.Vector3,
      anchorLocal: THREE.Vector3,
      colorHex: number
    ) {
      const meshes: THREE.Mesh[] = [];
      const highlightMats: { mat: THREE.MeshStandardMaterial; baseEmissive: number }[] = [];
      const seenMats = new Set<THREE.Material>();

      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.userData.subsystem = key;
          meshes.push(m);
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && 'emissiveIntensity' in mat && !seenMats.has(mat)) {
            seenMats.add(mat);
            highlightMats.push({ mat, baseEmissive: mat.emissiveIntensity });
          }
        }
      });

      // CAD-style dashed guide line connecting assembled anchor -> exploded anchor
      const p0 = group.position.clone().add(anchorLocal);
      const p1 = p0.clone().add(explodeOffset);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([p0, p1]);
      const guideMat = new THREE.LineDashedMaterial({
        color: colorHex,
        dashSize: 0.35,
        gapSize: 0.22,
        transparent: true,
        opacity: 0,
      });
      const guideLine = new THREE.Line(lineGeo, guideMat);
      guideLine.computeLineDistances();
      root.add(guideLine);

      parts.push({
        key,
        group,
        basePos: group.position.clone(),
        explodeOffset,
        highlightMats,
        meshes,
        guideLine,
        guideMat,
      });
      root.add(group);
    }

    // =========================================================================
    // 1. TARGET CHAMBER + SLOTTED BASEPLATE + FLANGE RINGS + BEAM AXIS
    // =========================================================================
    const targetGroup = new THREE.Group();
    const plateShape = new THREE.Shape();
    const plateR = 5.3;
    const slitHalf = 0.42;
    const slitAngle = Math.asin(slitHalf / plateR);
    plateShape.absarc(0, 0, plateR, -Math.PI / 2 + slitAngle, Math.PI * 1.5 - slitAngle, false);
    plateShape.lineTo(-slitHalf, -1.35);
    plateShape.absarc(0, 0, 1.38, -Math.PI / 2 - 0.3, Math.PI * 1.5 + 0.3, true);
    const basePlateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.22, bevelEnabled: false, curveSegments: 48 });
    basePlateGeo.rotateX(Math.PI / 2);
    const basePlateMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0xef4444,
      emissiveIntensity: 0.02,
      roughness: 0.42,
      metalness: 0.55,
    });
    const basePlate = addEdgedMesh(targetGroup, basePlateGeo, basePlateMat, edgeDark);
    basePlate.position.y = -2.25;

    // Translucent vacuum chamber shell + stainless top/bottom flange rings
    const chamberWall = new THREE.Mesh(
      new THREE.CylinderGeometry(5.48, 5.48, 4.9, 48, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.12,
        roughness: 0.1,
        metalness: 0.15,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    chamberWall.position.y = 0.2;
    targetGroup.add(chamberWall);

    const flangeGeo = new THREE.TorusGeometry(5.48, 0.085, 14, 64);
    const flangeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0xef4444,
      emissiveIntensity: 0.02,
      metalness: 0.7,
      roughness: 0.25,
    });
    const topFlange = new THREE.Mesh(flangeGeo, flangeMat);
    topFlange.rotation.x = Math.PI / 2;
    topFlange.position.y = 2.65;
    targetGroup.add(topFlange);
    const botFlange = topFlange.clone();
    botFlange.position.y = -2.25;
    targetGroup.add(botFlange);

    // Target ladder + glowing red target core + beam axis
    const ladder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 2.3, 12),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 })
    );
    ladder.position.y = -1.15;
    targetGroup.add(ladder);

    const targetCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    targetGroup.add(targetCore);

    const beamArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -9.2), 2.5, 0xef4444, 0.6, 0.3);
    targetGroup.add(beamArrow);

    registerPart('target', targetGroup, new THREE.Vector3(0, -3.6, 0), new THREE.Vector3(0, -2.2, 0), 0xef4444);

    // =========================================================================
    // 2. RCC — FORWARD 3-RING MULTIPLICITY / CENTRALITY ARRAY (48 3D SECTORS)
    // =========================================================================
    const rccGroup = new THREE.Group();
    rccGroup.position.set(0, 0, 3.65);
    const rccRingSpecs = [
      { rIn: 0.58, rOut: 1.04, segs: 16, col: 0x1d4ed8 },
      { rIn: 1.08, rOut: 1.56, segs: 16, col: 0x2563eb },
      { rIn: 1.60, rOut: 2.12, segs: 16, col: 0x3b82f6 },
    ];
    for (const ring of rccRingSpecs) {
      const dPhi = (Math.PI * 2) / ring.segs;
      const ringMat = new THREE.MeshStandardMaterial({
        color: ring.col,
        emissive: 0x3b82f6,
        emissiveIntensity: 0.14,
        roughness: 0.3,
        metalness: 0.35,
      });
      for (let i = 0; i < ring.segs; i++) {
        const a0 = i * dPhi + 0.028;
        const a1 = (i + 1) * dPhi - 0.028;
        const sh = new THREE.Shape();
        sh.absarc(0, 0, ring.rOut, a0, a1, false);
        sh.absarc(0, 0, ring.rIn, a1, a0, true);
        sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 8 });
        addEdgedMesh(rccGroup, geo, ringMat, edgeDark);
      }
    }
    // Outer precision mounting ring & inner beam collar
    const rccMountRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.24, 0.09, 14, 48),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x3b82f6, emissiveIntensity: 0.06, metalness: 0.72, roughness: 0.28 })
    );
    rccMountRing.position.z = 0.17;
    rccGroup.add(rccMountRing);

    const rccBeamCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.52, 0.44, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25, side: THREE.DoubleSide })
    );
    rccBeamCollar.rotation.x = Math.PI / 2;
    rccBeamCollar.position.z = 0.17;
    rccGroup.add(rccBeamCollar);

    registerPart('rcc', rccGroup, new THREE.Vector3(0, 2.2, 5.2), new THREE.Vector3(0, 0, 0.2), 0x3b82f6);

    // =========================================================================
    // 3. SSDT — 12 DETAILED TELESCOPES (SSD1 + SSD2 SILICON + 3x3 CsI(Tl) BODY)
    // =========================================================================
    const ssdtGroup = new THREE.Group();
    const ssdtHousingGeo = new THREE.BoxGeometry(1.22, 1.22, 1.28);
    const ssdWaferGeo = new THREE.BoxGeometry(0.98, 0.98, 0.06);
    const ssdPcbGeo = new THREE.BoxGeometry(1.16, 1.16, 0.05);
    const csiCellGeo = new THREE.BoxGeometry(0.32, 0.32, 0.22);

    const ssdtBodyMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      emissive: 0xdb2777,
      emissiveIntensity: 0.1,
      roughness: 0.35,
      metalness: 0.32,
    });
    const ssdWaferMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      emissive: 0xf472b6,
      emissiveIntensity: 0.12,
      roughness: 0.15,
      metalness: 0.85,
    });
    const ssdPcbMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      emissive: 0x14b8a6,
      emissiveIntensity: 0.08,
      roughness: 0.5,
      metalness: 0.25,
    });
    const csiMat = new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      emissive: 0xf472b6,
      emissiveIntensity: 0.15,
      roughness: 0.2,
      metalness: 0.2,
    });

    const ssdtAzimuthsDeg = [34, 58, 82, -34, -58, -82];
    const ssdtElevsDeg = [-13, 18];
    const R_SSDT = 3.55;
    for (const azDeg of ssdtAzimuthsDeg) {
      for (const elDeg of ssdtElevsDeg) {
        const az = THREE.MathUtils.degToRad(azDeg);
        const el = THREE.MathUtils.degToRad(elDeg);
        const uGroup = new THREE.Group();
        uGroup.position.set(
          R_SSDT * Math.cos(el) * Math.sin(az),
          R_SSDT * Math.sin(el),
          R_SSDT * Math.cos(el) * Math.cos(az)
        );
        uGroup.lookAt(0, 0, 0);

        // Main CsI(Tl) housing
        const body = addEdgedMesh(uGroup, ssdtHousingGeo, ssdtBodyMat, edgeDark);
        body.position.z = -0.1;

        // SSD1 & SSD2 dual silicon-strip layers on front face (toward target +Z in lookAt coords)
        const pcb1 = addEdgedMesh(uGroup, ssdPcbGeo, ssdPcbMat, edgeDark);
        pcb1.position.z = 0.62;
        const wafer1 = new THREE.Mesh(ssdWaferGeo, ssdWaferMat);
        wafer1.position.z = 0.66;
        uGroup.add(wafer1);

        const pcb2 = addEdgedMesh(uGroup, ssdPcbGeo, ssdPcbMat, edgeDark);
        pcb2.position.z = 0.78;
        const wafer2 = new THREE.Mesh(ssdWaferGeo, ssdWaferMat);
        wafer2.position.z = 0.82;
        uGroup.add(wafer2);

        // 3x3 CsI(Tl) rear crystal readout indicators
        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            const cell = new THREE.Mesh(csiCellGeo, csiMat);
            cell.position.set(c * 0.35, r * 0.35, -0.78);
            uGroup.add(cell);
          }
        }
        ssdtGroup.add(uGroup);
      }
    }
    registerPart('ssdt', ssdtGroup, new THREE.Vector3(0, 4.4, 0.4), new THREE.Vector3(0, 0.8, 1.5), 0xf472b6);

    // =========================================================================
    // 4. T0 — 4 SQUARE START-TIME DETECTORS (2x2 SCINTILLATOR + LIGHTGUIDE + PMT)
    // =========================================================================
    const t0Group = new THREE.Group();
    const t0BoxGeo = new THREE.BoxGeometry(0.92, 0.92, 0.88);
    const t0ConeGeo = new THREE.CylinderGeometry(0.32, 0.44, 0.42, 16);
    const t0PmtGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.72, 18);
    const t0BaseGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 18);

    const t0ScintMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.16,
      roughness: 0.22,
      metalness: 0.35,
    });
    const t0MetalMat = new THREE.MeshStandardMaterial({
      color: 0x0e7490,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.08,
      roughness: 0.35,
      metalness: 0.65,
    });
    const t0CapMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.7,
    });

    const t0Positions: [number, number, number][] = [
      [-0.98, -0.58, -2.55],
      [-0.98, 0.52, -2.55],
      [0.98, -0.58, -2.55],
      [0.98, 0.52, -2.55],
    ];
    for (const [mx, my, mz] of t0Positions) {
      const g = new THREE.Group();
      g.position.set(mx, my, mz);
      addEdgedMesh(g, t0BoxGeo, t0ScintMat, edgeDark);
      const cone = addEdgedMesh(g, t0ConeGeo, t0MetalMat, edgeSteel);
      cone.rotation.x = Math.PI / 2;
      cone.position.z = -0.64;
      const pmt = addEdgedMesh(g, t0PmtGeo, t0MetalMat, edgeSteel);
      pmt.rotation.x = Math.PI / 2;
      pmt.position.z = -1.2;
      const cap = new THREE.Mesh(t0BaseGeo, t0CapMat);
      cap.rotation.x = Math.PI / 2;
      cap.position.z = -1.65;
      g.add(cap);
      t0Group.add(g);
    }
    registerPart('t0', t0Group, new THREE.Vector3(0, 1.5, -5.2), new THREE.Vector3(0, 0, -2.6), 0x22d3ee);

    // =========================================================================
    // 5. GNW — 60-UNIT GRANULAR NEUTRON WALLS (3 CURVED WALLS + FRAMES + PMTs)
    // =========================================================================
    const gnwGroup = new THREE.Group();
    const nScintGeo = new THREE.BoxGeometry(1.38, 1.38, 1.58);
    const nConeGeo = new THREE.CylinderGeometry(0.38, 0.56, 0.42, 14);
    const nPmtGeo = new THREE.CylinderGeometry(0.38, 0.38, 1.12, 14);
    const nSideGeo = new THREE.BoxGeometry(0.14, 7.6, 1.85);
    const nTopGeo = new THREE.BoxGeometry(1.72, 0.16, 1.85);
    const nFootGeo = new THREE.BoxGeometry(2.05, 0.26, 2.5);

    const nScintMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.12,
      roughness: 0.32,
      metalness: 0.22,
    });
    const nFrameMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x10b981,
      emissiveIntensity: 0.03,
      roughness: 0.45,
      metalness: 0.55,
    });
    const nPmtMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0x10b981,
      emissiveIntensity: 0.04,
      roughness: 0.3,
      metalness: 0.7,
    });

    const wallConfigs = [
      { azCenter: 38, azStep: 10.5 },
      { azCenter: -38, azStep: 10.5 },
      { azCenter: -96, azStep: 10.5 },
    ];
    const R_N = 11.2;
    const rowYs = [-2.52, -0.84, 0.84, 2.52];

    for (const wall of wallConfigs) {
      for (let col = -2; col <= 2; col++) {
        const az = THREE.MathUtils.degToRad(wall.azCenter + col * wall.azStep);
        const colGroup = new THREE.Group();
        const cx = R_N * Math.sin(az);
        const cz = R_N * Math.cos(az);
        colGroup.position.set(cx, 0, cz);
        colGroup.lookAt(0, 0, 0);

        const sL = addEdgedMesh(colGroup, nSideGeo, nFrameMat, edgeSteel);
        sL.position.set(-0.82, 0, -0.2);
        const sR = addEdgedMesh(colGroup, nSideGeo, nFrameMat, edgeSteel);
        sR.position.set(0.82, 0, -0.2);
        const topCap = addEdgedMesh(colGroup, nTopGeo, nFrameMat, edgeSteel);
        topCap.position.set(0, 3.85, -0.2);
        const foot = addEdgedMesh(colGroup, nFootGeo, nFrameMat, edgeSteel);
        foot.position.set(0, -3.95, -0.2);

        for (const uy of rowYs) {
          const uGroup = new THREE.Group();
          uGroup.position.set(0, uy, 0);
          uGroup.rotation.x = Math.atan2(uy, R_N);
          addEdgedMesh(uGroup, nScintGeo, nScintMat, edgeDark);
          const cone = new THREE.Mesh(nConeGeo, nPmtMat);
          cone.rotation.x = Math.PI / 2;
          cone.position.z = -1.0;
          uGroup.add(cone);
          const pmt = addEdgedMesh(uGroup, nPmtGeo, nPmtMat, edgeSteel);
          pmt.rotation.x = Math.PI / 2;
          pmt.position.z = -1.72;
          colGroup.add(uGroup);
        }
        gnwGroup.add(colGroup);
      }
    }
    registerPart('gnw', gnwGroup, new THREE.Vector3(-3.0, 0.8, 4.6), new THREE.Vector3(-4.5, 0, 9.5), 0x10b981);

    // =========================================================================
    // 6. HEGA — 4x4 HIGH-ENERGY GAMMA ARRAY (16 CsI CRYSTALS + PMTs + 4 VETO PADDLES)
    // =========================================================================
    const hegaGroup = new THREE.Group();
    const hegaAz = THREE.MathUtils.degToRad(108);
    const R_HEGA = 10.4;
    hegaGroup.position.set(R_HEGA * Math.sin(hegaAz), -1.35, R_HEGA * Math.cos(hegaAz));
    hegaGroup.lookAt(0, 0, 0);

    const hegaFrameMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0xf97316,
      emissiveIntensity: 0.05,
      roughness: 0.4,
      metalness: 0.6,
    });
    const hegaCrystalMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.16,
      roughness: 0.22,
      metalness: 0.25,
    });
    const hegaVetoMat = new THREE.MeshPhysicalMaterial({
      color: 0xfdba74,
      emissive: 0xf97316,
      emissiveIntensity: 0.12,
      transparent: true,
      opacity: 0.42,
      roughness: 0.15,
      metalness: 0.1,
    });

    // Outer steel housing shell + handles
    addEdgedMesh(hegaGroup, new THREE.BoxGeometry(3.5, 3.5, 3.3), hegaFrameMat, edgeDark);
    const handleGeo = new THREE.BoxGeometry(0.18, 0.22, 3.8);
    const hL = addEdgedMesh(hegaGroup, handleGeo, hegaFrameMat, edgeDark);
    hL.position.set(-1.4, 1.92, 0);
    const hR = addEdgedMesh(hegaGroup, handleGeo, hegaFrameMat, edgeDark);
    hR.position.set(1.4, 1.92, 0);

    // 4x4 individual CsI(Tl) crystal front blocks + 16 rear PMTs
    const crysGeo = new THREE.BoxGeometry(0.7, 0.7, 0.35);
    const hPmtGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.92, 14);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const px = (c - 1.5) * 0.78;
        const py = (r - 1.5) * 0.78;
        const crys = addEdgedMesh(hegaGroup, crysGeo, hegaCrystalMat, edgeDark);
        crys.position.set(px, py, 1.72);
        const pmt = addEdgedMesh(hegaGroup, hPmtGeo, nPmtMat, edgeSteel);
        pmt.rotation.x = Math.PI / 2;
        pmt.position.set(px, py, -2.1);
      }
    }

    // 4-side plastic-scintillator anti-coincidence veto paddles
    const vetoH = new THREE.BoxGeometry(3.85, 0.24, 3.7);
    const vetoV = new THREE.BoxGeometry(0.24, 3.85, 3.7);
    const vTop = new THREE.Mesh(vetoH, hegaVetoMat); vTop.position.set(0, 1.98, 0.08); hegaGroup.add(vTop);
    const vBot = new THREE.Mesh(vetoH, hegaVetoMat); vBot.position.set(0, -1.98, 0.08); hegaGroup.add(vBot);
    const vLeft = new THREE.Mesh(vetoV, hegaVetoMat); vLeft.position.set(-1.98, 0, 0.08); hegaGroup.add(vLeft);
    const vRight = new THREE.Mesh(vetoV, hegaVetoMat); vRight.position.set(1.98, 0, 0.08); hegaGroup.add(vRight);

    registerPart('hega', hegaGroup, new THREE.Vector3(5.2, 1.8, -1.8), new THREE.Vector3(0, 0, 0), 0xf97316);

    // Raycaster for hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);

    const pickSubsystem = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const allMeshes = parts.flatMap((p) => p.meshes);
      const hits = raycaster.intersectObjects(allMeshes, false);
      if (hits.length > 0) {
        return hits[0].object.userData.subsystem as SubsystemKey | undefined;
      }
      return undefined;
    };

    const onPointerMove = (e: PointerEvent) => {
      const key = pickSubsystem(e);
      if (key) {
        hoveredKeyRef.current = key;
        setActiveKey(key);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredKeyRef.current = null;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);

    let explodeFactor = 0;
    let animId = 0;
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    observer.observe(mount);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;
      const targetFactor = explodedRef.current ? 1 : 0;
      explodeFactor += (targetFactor - explodeFactor) * 0.08;

      const focusKey = hoveredKeyRef.current || (explodedRef.current ? activeKeyRef.current : null);

      for (const p of parts) {
        p.group.position.copy(p.basePos).addScaledVector(p.explodeOffset, explodeFactor);
        p.guideMat.opacity = explodeFactor * 0.65;

        const isFocused = focusKey === p.key;
        for (const item of p.highlightMats) {
          const targetEmissive = isFocused ? Math.max(0.55, item.baseEmissive * 3.2) : item.baseEmissive;
          item.mat.emissiveIntensity += (targetEmissive - item.mat.emissiveIntensity) * 0.14;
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
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const info = SUBSYSTEMS[activeKey];

  return (
    <div ref={containerRef} className="rounded-2xl glass-panel overflow-hidden shadow-xl bg-white dark:bg-[#060b18] flex flex-col">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 px-4 py-3 bg-slate-50/70 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 text-xs font-mono text-indigo-600 dark:text-indigo-300">
          <MousePointerClick className="h-4 w-4" />
          <span>
            {t(
              '鼠标移入自动爆炸分解，悬停任意精细子探测器查看参数与物理目标',
              'Hover canvas to explode view; point at any detailed subsystem for specs & physics goals'
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setExploded((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              exploded
                ? 'bg-indigo-600 text-white'
                : 'border border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20'
            }`}
          >
            {exploded ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
            <span>{exploded ? t('锁定合并视图', 'Lock Assembled') : t('锁定爆炸分解视图', 'Lock Exploded View')}</span>
          </button>
          <button
            onClick={() => resetCamRef.current?.()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-cyan-500/50 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置视角', 'Reset')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      {/* 3D Canvas + Subsystem Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className="lg:col-span-8 relative"
          onMouseEnter={() => setIsHoveredCanvas(true)}
          onMouseLeave={() => setIsHoveredCanvas(false)}
        >
          <div ref={mountRef} className="h-[480px] w-full" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-2.5 py-1 text-[11px] font-mono text-cyan-300 backdrop-blur border border-cyan-500/20">
            {exploded || isHoveredCanvas
              ? t('状态：爆炸分解展开（CAD 轴线引导）', 'State: Exploded View (CAD Guide Axes)')
              : t('状态：完整装配（移入鼠标自动展开）', 'State: Assembled (Hover to Explode)')}
          </div>
        </div>

        {/* Right Floating Detail Box */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-slate-800 p-5 flex flex-col justify-between bg-white/50 dark:bg-slate-950/50">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: info.color, boxShadow: `0 0 10px ${info.color}` }}
              />
              <span className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('子探测器详情', 'Subsystem Inspector')}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {lang === 'zh' ? info.nameZh : info.nameEn}
            </h3>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200/70 dark:border-slate-800">
                <div className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400 mb-1">
                  {t('基本信息 / 几何参数', 'Basic Specs')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'zh' ? info.specsZh : info.specsEn}
                </p>
              </div>

              <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200/70 dark:border-slate-800">
                <div className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 mb-1">
                  {t('探测功能', 'Detection Function')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'zh' ? info.funcZh : info.funcEn}
                </p>
              </div>

              <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200/70 dark:border-slate-800">
                <div className="font-mono text-[11px] text-purple-600 dark:text-purple-400 mb-1">
                  {t('核心物理目标', 'Physics Goals')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'zh' ? info.physicsZh : info.physicsEn}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-2">
              <Info className="h-3 w-3" />
              <span>{t('快速切换子探测器：', 'Quick select:')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SUBSYSTEMS) as SubsystemKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    setActiveKey(k);
                    setExploded(true);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono transition ${
                    activeKey === k
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {SUBSYSTEMS[k].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
