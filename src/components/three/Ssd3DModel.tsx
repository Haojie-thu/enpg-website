import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Expand, Eye, Info, Layers, Minimize2, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';
import { createEdgedMeshHelper, disposeObject3D, observeSceneViewport } from './threeUtils';

type SsdLayerKey = 'housing' | 'sssd' | 'dssd' | 'csi' | 'readout' | 'ic';

interface SsdLayerMeta {
  key: SsdLayerKey;
  shortLabel: string;
  color: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  specsZh: string;
  specsEn: string;
}

const SSD_LAYERS: Record<SsdLayerKey, SsdLayerMeta> = {
  housing: {
    key: 'housing',
    shortLabel: '屏蔽外壳',
    color: '#ec4899',
    nameZh: '精密铝合金屏蔽框架与前准直窗',
    nameEn: 'Precision Aluminum Shielding Frame & Aperture',
    descZh:
      '依据 CSHINE 2024 靶室内总装图纸建模的模块化方形铝合金壳体：提供电磁屏蔽、遮光保护与微米级定位基准，前端方形准直窗精准界定立体角接收度。',
    descEn:
      'Modular anodized aluminum housing modeled after CSHINE 2024 CAD drawings: provides RF shielding, light-tight enclosure, precision mounting registration, and defined solid-angle acceptance.',
    specsZh: '模块化外框：~98×98 mm 截面；带侧面固定螺孔，支持多角度球面阵列快速拼装',
    specsEn: 'Modular housing (~98×98 mm cross-section) with precision mounting holes for spherical array assembly',
  },
  sssd: {
    key: 'sssd',
    shortLabel: 'L1 · SSSD',
    color: '#38bdf8',
    nameZh: '第一层：单面硅条探测器（L1 · SSSD）',
    nameEn: 'Layer 1: Single-Sided Silicon Strip Detector (SSSD)',
    descZh:
      '面向靶点的第一级能量损失层（ΔE₁）：64×64 mm² 有效灵敏区划分为 16 条一维硅微条（条宽 4 mm），结合第二层实现极低能重碎片与轻粒子的第一级 ΔE₁–ΔE₂ 鉴别。',
    descEn:
      'First energy-loss stage (ΔE₁) facing the target: 64×64 mm² active area segmented into 16 strips (4 mm pitch) for low-threshold ΔE₁–ΔE₂ identification of light particles and IMFs.',
    specsZh: '有效面积：64×64 mm²（16 条，4 mm pitch）；典型厚度：300 μm（或 150 μm 可置换）',
    specsEn: 'Active area: 64×64 mm² (16 strips, 4 mm pitch); Typical thickness: 300 μm (or 150 μm)',
  },
  dssd: {
    key: 'dssd',
    shortLabel: 'L2 · DSSD',
    color: '#a855f7',
    nameZh: '第二层：双面硅条探测器（L2 · DSSD）',
    nameEn: 'Layer 2: Double-Sided Silicon Strip Detector (DSSD)',
    descZh:
      '正面 16 条（X 向）与背面 16 条（Y 向）正交微条构成 16×16 = 256 个像素单元（4×4 mm²），同步测量第二级能损（ΔE₂）与高精度二维命中位置（θ, φ），支撑双粒子飞米关联高角分辨重建。',
    descEn:
      '16 front (X) × 16 back (Y) orthogonal strips forming 256 pixels (4×4 mm²), measuring ΔE₂ and precise 2D hit coordinates (θ, φ) for high-resolution two-particle femtoscopy.',
    specsZh: '有效面积：64×64 mm²（16×16 = 256 像素）；典型厚度：500–1000 μm；角分辨 ~1°',
    specsEn: 'Active area: 64×64 mm² (16×16 = 256 pixels); Typical thickness: 500–1000 μm; ~1° angular resolution',
  },
  csi: {
    key: 'csi',
    shortLabel: 'L3 · 3×3 CsI(Tl)',
    color: '#f59e0b',
    nameZh: '第三层：3×3 CsI(Tl) 闪烁晶体量能器阵列',
    nameEn: 'Layer 3: 3×3 CsI(Tl) Scintillator Crystal Hodoscope',
    descZh:
      '9 块带 ESR 高反射膜隔离的 CsI(Tl) 闪烁晶体组成 3×3 矩阵，完整吸收穿透前两层硅条的高能轻带电粒子（p, d, t, ³He, α）残余能量（E_res），构成高分辨 ΔE₂–E 同位素鉴别香蕉带。',
    descEn:
      '3×3 matrix of ESR-wrapped CsI(Tl) crystals fully stopping penetrating light charged particles (p, d, t, ³He, α) to measure residual energy (E_res) for crisp ΔE₂–E isotope PID.',
    specsZh: '阵列规模：3×3 = 9 单元（单块约 23×23×50 mm³）；可阻停 >100 MeV 质子',
    specsEn: 'Matrix: 3×3 = 9 crystals (~23×23×50 mm³ each); Stops protons >100 MeV',
  },
  readout: {
    key: 'readout',
    shortLabel: '后端 PD 读出',
    color: '#10b981',
    nameZh: '后端 3×3 光电二极管（PD）与信号转接板',
    nameEn: 'Rear 3×3 Photodiode (PD) & Signal Readout PCB',
    descZh:
      '紧耦合于 9 块 CsI(Tl) 晶体后端的大面积硅光电二极管（PD）阵列及低噪声信号转接 PCB，汇总硅条柔性排线与晶体读出通道，经靶室真空法兰引出至前放与 VME DAQ。',
    descEn:
      'Large-area silicon photodiodes coupled directly to the rear face of all 9 CsI(Tl) crystals with low-noise PCB routing to vacuum feedthroughs, preamplifiers, and VME DAQ.',
    specsZh: '读出通道：L1 (16ch) + L2 (32ch) + CsI/PD (9ch) = 单套 57 路独立信号通道',
    specsEn: 'Channels: L1 (16ch) + L2 (32ch) + CsI/PD (9ch) = 57 independent readout channels/module',
  },
  ic: {
    key: 'ic',
    shortLabel: '前置电离室 (选配)',
    color: '#22d3ee',
    nameZh: '前置梯形屏栅电离室（IC · CSHINE 2024 选配扩展）',
    nameEn: 'Front Trapezoidal Ionization Chamber (Optional IC)',
    descZh:
      '依据 CSHINE 2024 新型带电离室望远镜图纸建模：加装于望远镜最前端的紧凑型气体屏栅电离室（极薄 Mylar 窗 + 阴极/栅极/阳极平行电极），将粒子鉴别下阈拓展至低能重碎片与裂变碎片。',
    descEn:
      'Modeled after CSHINE 2024 IC-telescope drawings: compact gas Frish-grid ionization chamber mounted ahead of L1 to extend Z-identification down to low-energy heavy fragments and fission products.',
    specsZh: '结构：梯形铝合金气室 + 阴极/屏栅/阳极电极板；可按实验物理目标模块化拆装',
    specsEn: 'Trapezoidal gas cell with cathode/Frish-grid/anode planes; modularly mountable ahead of L1',
  },
};

export const Ssd3DModel: React.FC = () => {
  const { lang, theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [exploded, setExploded] = useState(true);
  const [showIc, setShowIc] = useState(false);
  const [activeLayer, setActiveLayer] = useState<SsdLayerKey>('dssd');

  const explodedRef = useRef(true);
  const showIcRef = useRef(false);
  const activeRef = useRef<SsdLayerKey>('dssd');
  const sceneRef = useRef<THREE.Scene | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    showIcRef.current = showIc;
    if (!showIc && activeRef.current === 'ic') {
      setActiveLayer('dssd');
    }
  }, [showIc]);

  useEffect(() => {
    activeRef.current = activeLayer;
  }, [activeLayer]);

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

    const camera = new THREE.PerspectiveCamera(
      40,
      Math.max(1, mount.clientWidth) / Math.max(1, mount.clientHeight),
      0.1,
      120
    );
    const defaultCamPos = new THREE.Vector3(7.4, 4.6, 8.8);
    const defaultTarget = new THREE.Vector3(0, 0, 0.2);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.5;
    controls.maxDistance = 24;

    resetCamRef.current = () => {
      camera.position.copy(defaultCamPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Studio CAD Lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(10, 14, 10);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    fillLight.position.set(-10, -6, -8);
    scene.add(fillLight);

    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.35 });
    const { addWithEdges, disposeEdges } = createEdgedMeshHelper(edgeMat);

    const root = new THREE.Group();
    scene.add(root);

    interface LayerEntry {
      key: SsdLayerKey;
      group: THREE.Group;
      baseZ: number;
      explodedZ: number;
    }
    const layers: LayerEntry[] = [];

    const markLayer = (obj: THREE.Object3D, key: SsdLayerKey) => {
      obj.traverse((child) => {
        child.userData.layer = key;
      });
    };

    // ------------------------------------------------------------------------
    // 1. Optional Front Trapezoidal Ionization Chamber (IC, z = +2.4 assembled)
    // ------------------------------------------------------------------------
    const icGroup = new THREE.Group();
    const icMetalMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.52,
      roughness: 0.36,
      transparent: true,
      opacity: 0.88,
    });
    const icFrameThickness = 0.16;
    const icW = 3.55;
    const icH = 3.55;
    const icDepth = 1.65;

    // Outer 4 walls of IC box (open front & back aperture)
    const icTop = addWithEdges(icGroup, new THREE.BoxGeometry(icW, icFrameThickness, icDepth), icMetalMat);
    icTop.position.y = icH / 2 - icFrameThickness / 2;
    const icBot = addWithEdges(icGroup, new THREE.BoxGeometry(icW, icFrameThickness, icDepth), icMetalMat);
    icBot.position.y = -icH / 2 + icFrameThickness / 2;
    const icLeft = addWithEdges(icGroup, new THREE.BoxGeometry(icFrameThickness, icH, icDepth), icMetalMat);
    icLeft.position.x = -icW / 2 + icFrameThickness / 2;
    const icRight = addWithEdges(icGroup, new THREE.BoxGeometry(icFrameThickness, icH, icDepth), icMetalMat);
    icRight.position.x = icW / 2 - icFrameThickness / 2;

    // Front Mylar entrance foil
    const mylarMat = new THREE.MeshPhysicalMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.28,
      roughness: 0.15,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const mylar = new THREE.Mesh(new THREE.PlaneGeometry(icW - 0.35, icH - 0.35), mylarMat);
    mylar.position.z = icDepth / 2 - 0.04;
    icGroup.add(mylar);

    // Internal parallel cathode / Frish-grid / anode plates
    const electrodeMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      metalness: 0.65,
      roughness: 0.3,
      transparent: true,
      opacity: 0.55,
    });
    [-0.45, 0.0, 0.45].forEach((ez) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(icW - 0.5, icH - 0.5, 0.04), electrodeMat);
      plate.position.z = ez;
      icGroup.add(plate);
    });
    markLayer(icGroup, 'ic');
    root.add(icGroup);
    layers.push({ key: 'ic', group: icGroup, baseZ: 2.35, explodedZ: 5.5 });

    // ------------------------------------------------------------------------
    // 2. Precision Anodized Aluminum Shielding Housing (Pink/Magenta CAD style)
    // ------------------------------------------------------------------------
    const housingGroup = new THREE.Group();
    const housingMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      metalness: 0.38,
      roughness: 0.42,
      transparent: true,
      opacity: 0.86,
    });
    const hW = 3.7;
    const hH = 3.7;
    const hD = 3.1;
    const wallT = 0.16;

    // Open-front, open-back square aluminum sleeve (4 side plates)
    const hTop = addWithEdges(housingGroup, new THREE.BoxGeometry(hW, wallT, hD), housingMat);
    hTop.position.y = hH / 2 - wallT / 2;
    const hBot = addWithEdges(housingGroup, new THREE.BoxGeometry(hW, wallT, hD), housingMat);
    hBot.position.y = -hH / 2 + wallT / 2;
    const hLeft = addWithEdges(housingGroup, new THREE.BoxGeometry(wallT, hH - wallT * 2, hD), housingMat);
    hLeft.position.x = -hW / 2 + wallT / 2;
    const hRight = addWithEdges(housingGroup, new THREE.BoxGeometry(wallT, hH - wallT * 2, hD), housingMat);
    hRight.position.x = hW / 2 - wallT / 2;

    // Front aperture collimator bezel (4 narrow strips forming 64x64 mm window)
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0xbe185d, metalness: 0.5, roughness: 0.35 });
    const bezelDepth = 0.14;
    const bezelBar = 0.42;
    const bz = hD / 2 + bezelDepth / 2;
    const bTop = addWithEdges(housingGroup, new THREE.BoxGeometry(hW, bezelBar, bezelDepth), bezelMat);
    bTop.position.set(0, hH / 2 - bezelBar / 2, bz);
    const bBot = addWithEdges(housingGroup, new THREE.BoxGeometry(hW, bezelBar, bezelDepth), bezelMat);
    bBot.position.set(0, -hH / 2 + bezelBar / 2, bz);
    const bLeft = addWithEdges(housingGroup, new THREE.BoxGeometry(bezelBar, hH - bezelBar * 2, bezelDepth), bezelMat);
    bLeft.position.set(-hW / 2 + bezelBar / 2, 0, bz);
    const bRight = addWithEdges(housingGroup, new THREE.BoxGeometry(bezelBar, hH - bezelBar * 2, bezelDepth), bezelMat);
    bRight.position.set(hW / 2 - bezelBar / 2, 0, bz);

    // Corner stainless-steel screws on front face
    const screwGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 12);
    screwGeo.rotateX(Math.PI / 2);
    const screwMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.25 });
    [
      [-1.55, 1.55],
      [1.55, 1.55],
      [-1.55, -1.55],
      [1.55, -1.55],
    ].forEach(([sx, sy]) => {
      const sc = new THREE.Mesh(screwGeo, screwMat);
      sc.position.set(sx, sy, bz + 0.06);
      housingGroup.add(sc);
    });

    markLayer(housingGroup, 'housing');
    root.add(housingGroup);
    layers.push({ key: 'housing', group: housingGroup, baseZ: -0.05, explodedZ: 3.1 });

    // Helper for silicon wafer PCB frame
    const pcbMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62, metalness: 0.15 });
    const siliconMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 0.8,
    });
    const buildPcbFrame = (parent: THREE.Group, outer: number, inner: number, thick: number) => {
      const border = (outer - inner) / 2;
      const top = addWithEdges(parent, new THREE.BoxGeometry(outer, border, thick), pcbMat);
      top.position.y = (inner + border) / 2;
      const bot = addWithEdges(parent, new THREE.BoxGeometry(outer, border, thick), pcbMat);
      bot.position.y = -(inner + border) / 2;
      const left = addWithEdges(parent, new THREE.BoxGeometry(border, inner, thick), pcbMat);
      left.position.x = -(inner + border) / 2;
      const right = addWithEdges(parent, new THREE.BoxGeometry(border, inner, thick), pcbMat);
      right.position.x = (inner + border) / 2;

      // Side gold flex-cable connector tab
      const tab = addWithEdges(
        parent,
        new THREE.BoxGeometry(0.45, 1.15, thick * 0.75),
        new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 })
      );
      tab.position.set(outer / 2 + 0.2, 0, 0);
    };

    // ------------------------------------------------------------------------
    // 3. Layer 1: SSSD (16 horizontal 1D silicon strips, 64x64 mm, 300 um)
    // ------------------------------------------------------------------------
    const sssdGroup = new THREE.Group();
    buildPcbFrame(sssdGroup, 3.28, 2.52, 0.12);

    const wafer1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 0.06), siliconMat);
    sssdGroup.add(wafer1);

    // 16 distinct horizontal silicon strip electrodes
    const strip1Mat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.55,
      roughness: 0.28,
      emissive: 0x0369a1,
      emissiveIntensity: 0.25,
    });
    const strip1HitMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const stripGeoH = new THREE.BoxGeometry(2.42, 0.12, 0.02);
    for (let i = 0; i < 16; i++) {
      const sy = -1.17 + i * (2.34 / 15);
      const isHit = i === 10;
      const strip = new THREE.Mesh(stripGeoH, isHit ? strip1HitMat : strip1Mat);
      strip.position.set(0, sy, 0.036);
      sssdGroup.add(strip);
    }

    markLayer(sssdGroup, 'sssd');
    root.add(sssdGroup);
    layers.push({ key: 'sssd', group: sssdGroup, baseZ: 1.05, explodedZ: 1.55 });

    // ------------------------------------------------------------------------
    // 4. Layer 2: DSSD (16x16 orthogonal double-sided silicon strips, 64x64 mm)
    // ------------------------------------------------------------------------
    const dssdGroup = new THREE.Group();
    buildPcbFrame(dssdGroup, 3.28, 2.52, 0.14);

    const wafer2 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 0.09), siliconMat);
    dssdGroup.add(wafer2);

    // Front 16 vertical (X) strips
    const stripXMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      metalness: 0.55,
      roughness: 0.28,
      emissive: 0x6b21a8,
      emissiveIntensity: 0.25,
    });
    const stripGeoV = new THREE.BoxGeometry(0.11, 2.42, 0.02);
    for (let i = 0; i < 16; i++) {
      const sx = -1.17 + i * (2.34 / 15);
      const isHit = i === 9;
      const strip = new THREE.Mesh(stripGeoV, isHit ? strip1HitMat : stripXMat);
      strip.position.set(sx, 0, 0.052);
      dssdGroup.add(strip);
    }

    // Back 16 horizontal (Y) strips
    const stripYMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      metalness: 0.55,
      roughness: 0.28,
      emissive: 0x581c87,
      emissiveIntensity: 0.2,
    });
    for (let i = 0; i < 16; i++) {
      const sy = -1.17 + i * (2.34 / 15);
      const isHit = i === 10;
      const strip = new THREE.Mesh(stripGeoH, isHit ? strip1HitMat : stripYMat);
      strip.position.set(0, sy, -0.052);
      dssdGroup.add(strip);
    }

    markLayer(dssdGroup, 'dssd');
    root.add(dssdGroup);
    layers.push({ key: 'dssd', group: dssdGroup, baseZ: 0.55, explodedZ: 0.25 });

    // ------------------------------------------------------------------------
    // 5. Layer 3: 3x3 CsI(Tl) Scintillator Crystal Array (9 crystals, ~50 mm deep)
    // ------------------------------------------------------------------------
    const csiGroup = new THREE.Group();
    const csiGeo = new THREE.BoxGeometry(0.84, 0.84, 1.85);
    const csiNormalMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.78,
      roughness: 0.14,
      metalness: 0.08,
      transmission: 0.25,
      emissive: 0xd97706,
      emissiveIntensity: 0.12,
    });
    const csiHitMat = new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.94,
      roughness: 0.1,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.72,
    });
    const esrMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.35,
      metalness: 0.2,
    });

    const step = 0.91;
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const isHitCell = r === 0 && c === 0;
        // Thin white ESR optical reflector separator + glowing crystal
        const crystal = addWithEdges(csiGroup, csiGeo, isHitCell ? csiHitMat : csiNormalMat);
        crystal.position.set(c * step, r * step, 0);
      }
    }
    // Thin white optical divider cross grids between crystals
    [-step / 2, step / 2].forEach((offset) => {
      const divV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 2.7, 1.86), esrMat);
      divV.position.x = offset;
      csiGroup.add(divV);
      const divH = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.03, 1.86), esrMat);
      divH.position.y = offset;
      csiGroup.add(divH);
    });

    markLayer(csiGroup, 'csi');
    root.add(csiGroup);
    layers.push({ key: 'csi', group: csiGroup, baseZ: -0.65, explodedZ: -1.65 });

    // ------------------------------------------------------------------------
    // 6. Rear 3x3 Photodiode (PD) & Readout PCB
    // ------------------------------------------------------------------------
    const readoutGroup = new THREE.Group();
    const rearPcb = addWithEdges(
      readoutGroup,
      new THREE.BoxGeometry(3.25, 3.25, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.55, metalness: 0.2 })
    );
    rearPcb.position.z = -0.14;

    // 3x3 Silicon Photodiodes facing the CsI crystals
    const pdGeo = new THREE.BoxGeometry(0.56, 0.56, 0.08);
    const pdMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.72, roughness: 0.22 });
    for (let r = -1; r <= 1; r++) {
      for (let c = -1; c <= 1; c++) {
        const pd = addWithEdges(readoutGroup, pdGeo, pdMat);
        pd.position.set(c * step, r * step, 0.02);
      }
    }

    // Rear signal connectors (LEMO / multi-pin headers)
    const connGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.34, 14);
    connGeo.rotateX(Math.PI / 2);
    const connMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.25 });
    [-0.95, 0, 0.95].forEach((cx) => {
      const conn = new THREE.Mesh(connGeo, connMat);
      conn.position.set(cx, -1.05, -0.34);
      readoutGroup.add(conn);
    });

    markLayer(readoutGroup, 'readout');
    root.add(readoutGroup);
    layers.push({ key: 'readout', group: readoutGroup, baseZ: -1.68, explodedZ: -3.55 });

    // ------------------------------------------------------------------------
    // 7. Charged-Particle Track Visual (Target -> L1 -> L2 -> stopped in L3 CsI)
    // ------------------------------------------------------------------------
    const trackMat = new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.95 });
    const trackGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.45, 0.72, 6.2),
      new THREE.Vector3(0.18, 0.32, 0.25),
      new THREE.Vector3(0.02, 0.05, -1.65),
    ]);
    const trackLine = new THREE.Line(trackGeo, trackMat);
    root.add(trackLine);

    const pulseSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    root.add(pulseSphere);

    // Raycaster for click layer selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      for (const h of hits) {
        const k = h.object.userData.layer as SsdLayerKey | undefined;
        if (k) {
          if (k === 'ic' && !showIcRef.current) continue;
          setActiveLayer(k);
          break;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let isVisible = true;
    let factor = 1;
    let animId = 0;
    const tmpStart = new THREE.Vector3(0.45, 0.72, 6.2);
    const tmpEnd = new THREE.Vector3(0.02, 0.05, -1.65);

    const stopViewport = observeSceneViewport(mount, camera, renderer, (v) => {
      isVisible = v;
    });

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const target = explodedRef.current ? 1 : 0;
      factor += (target - factor) * 0.085;

      icGroup.visible = showIcRef.current;

      for (const l of layers) {
        if (l.key === 'ic' && !showIcRef.current) continue;
        l.group.position.z = l.baseZ + (l.explodedZ - l.baseZ) * factor;
        const isSel = activeRef.current === l.key;
        const targetScale = isSel ? 1.04 : 1.0;
        l.group.scale.x += (targetScale - l.group.scale.x) * 0.12;
        l.group.scale.y += (targetScale - l.group.scale.y) * 0.12;
      }

      // Sync charged-particle stopping endpoint with CsI z-position
      const csiZ = -0.65 + (-1.65 - -0.65) * factor;
      const startZ = showIcRef.current ? 4.4 + factor * 2.6 : 2.9 + factor * 2.3;
      tmpStart.set(0.42, 0.68, startZ);
      tmpEnd.set(0.02, 0.05, csiZ);

      const posAttr = trackGeo.attributes.position as THREE.BufferAttribute;
      posAttr.setXYZ(0, tmpStart.x, tmpStart.y, tmpStart.z);
      posAttr.setXYZ(1, (tmpStart.x + tmpEnd.x) * 0.5, (tmpStart.y + tmpEnd.y) * 0.5, (tmpStart.z + tmpEnd.z) * 0.5);
      posAttr.setXYZ(2, tmpEnd.x, tmpEnd.y, tmpEnd.z);
      posAttr.needsUpdate = true;

      // Smooth traveling particle indicator along ΔE1-ΔE2-E track
      const u = ((now * 0.00055) % 1);
      pulseSphere.position.lerpVectors(tmpStart, tmpEnd, u);

      controls.update();
      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      stopViewport();
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposeEdges();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  const meta = SSD_LAYERS[activeLayer];

  return (
    <div ref={containerRef} className="enpg-3d-stage rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#070d1b] flex flex-col">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
          <Layers className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span>
            {t(
              'CSHINE 单个硅条望远镜（SSDT）三维结构示意图（L1 SSSD + L2 DSSD + L3 3×3 CsI(Tl)）',
              'Single CSHINE SSD Telescope 3D Schematic (L1 SSSD + L2 DSSD + L3 3×3 CsI(Tl))'
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setExploded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#660874] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#52065e] transition"
          >
            {exploded ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
            <span>{exploded ? t('合拢望远镜', 'Assemble Unit') : t('分层爆炸展开', 'Explode Layers')}</span>
          </button>
          <button
            onClick={() => {
              setShowIc((v) => {
                const next = !v;
                if (next) setActiveLayer('ic');
                return next;
              });
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              showIc
                ? 'border-[#660874] bg-[#660874]/10 text-[#660874] dark:border-purple-400 dark:text-purple-300'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t('前置电离室 (选配)', 'Optional IC')}</span>
          </button>
          <button
            onClick={() => resetCamRef.current?.()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置', 'Reset')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      {/* 3D Canvas + Right Layer Inspector */}
      <div className="enpg-3d-grid grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0">
        <div className="enpg-3d-viewport lg:col-span-8 relative">
          <div ref={mountRef} className="enpg-3d-canvas h-[440px] w-full cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/90 border border-slate-800 px-2.5 py-1 text-[11px] font-mono text-amber-300">
            {t(
              '黄色径迹：带电粒子穿透 L1(ΔE₁) → L2(ΔE₂) 并阻停于 L3 CsI(Tl) 晶体(E_res)',
              'Yellow track: Charged particle crossing L1(ΔE₁) → L2(ΔE₂) & stopping in L3 CsI(Tl) (E_res)'
            )}
          </div>
        </div>

        <div className="enpg-3d-panel lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: meta.color }} />
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {t('SSD 望远镜结构层解析', 'SSDT Layer Inspector')}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {lang === 'zh' ? meta.nameZh : meta.nameEn}
            </h3>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? meta.descZh : meta.descEn}
            </p>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-300 leading-relaxed">
              {lang === 'zh' ? meta.specsZh : meta.specsEn}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-2">
              <Info className="h-3 w-3" />
              <span>{t('点击切换查看各结构层：', 'Select SSDT layer:')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SSD_LAYERS) as SsdLayerKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    if (k === 'ic') setShowIc(true);
                    setActiveLayer(k);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono transition ${
                    activeLayer === k
                      ? 'bg-[#660874] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {SSD_LAYERS[k].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
