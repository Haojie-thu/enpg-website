import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Expand, Minimize2, Info, MousePointerClick, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';
import { CSHINE_SUBSYSTEMS, SubsystemKey } from '../../data/cshineSubsystems';
import { createEdgedMeshHelper, disposeObject3D, observeSceneViewport } from './threeUtils';

export type { SubsystemKey };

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
  const wakeRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    explodedRef.current = exploded || isHoveredCanvas;
    wakeRenderRef.current?.();
  }, [exploded, isHoveredCanvas]);

  useEffect(() => {
    activeKeyRef.current = activeKey;
    wakeRenderRef.current?.();
  }, [activeKey]);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(theme === 'dark' ? 0x060b18 : 0xf1f5f9);
      wakeRenderRef.current?.();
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

    const { addWithEdges: addEdgedMesh, disposeEdges } = createEdgedMeshHelper(edgeDark);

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

    // Raycaster for hover & click (pre-flattened mesh list + throttled pointermove)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    const allMeshes = parts.flatMap((p) => p.meshes);
    let lastPickTs = 0;

    let explodeFactor = 0;
    let animId = 0;
    let isVisible = true;
    let needsRender = true;

    const wakeRender = () => {
      needsRender = true;
    };
    wakeRenderRef.current = wakeRender;

    const onControlChange = () => {
      needsRender = true;
    };
    controls.addEventListener('change', onControlChange);

    const pickSubsystem = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return undefined;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(allMeshes, false);
      if (hits.length > 0) {
        return hits[0].object.userData.subsystem as SubsystemKey | undefined;
      }
      return undefined;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastPickTs < 32) return;
      lastPickTs = now;
      const key = pickSubsystem(e);
      if (key) {
        if (hoveredKeyRef.current !== key) {
          hoveredKeyRef.current = key;
          needsRender = true;
        }
        if (activeKeyRef.current !== key) {
          setActiveKey(key);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        if (hoveredKeyRef.current !== null) {
          hoveredKeyRef.current = null;
          needsRender = true;
        }
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });

    const stopViewport = observeSceneViewport(mount, camera, renderer, (v) => {
      isVisible = v;
      if (v) needsRender = true;
    });

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const targetFactor = explodedRef.current ? 1 : 0;
      const factorDiff = targetFactor - explodeFactor;
      let stillAnimating = Math.abs(factorDiff) > 0.0005;
      explodeFactor = stillAnimating ? explodeFactor + factorDiff * 0.08 : targetFactor;

      const focusKey = hoveredKeyRef.current || (explodedRef.current ? activeKeyRef.current : null);

      for (const p of parts) {
        p.group.position.copy(p.basePos).addScaledVector(p.explodeOffset, explodeFactor);
        p.guideMat.opacity = explodeFactor * 0.65;

        const isFocused = focusKey === p.key;
        for (const item of p.highlightMats) {
          const targetEmissive = isFocused ? Math.max(0.55, item.baseEmissive * 3.2) : item.baseEmissive;
          const emDiff = targetEmissive - item.mat.emissiveIntensity;
          if (Math.abs(emDiff) > 0.001) {
            item.mat.emissiveIntensity += emDiff * 0.14;
            stillAnimating = true;
          } else {
            item.mat.emissiveIntensity = targetEmissive;
          }
        }
      }

      const controlsChanged = controls.update();
      if (needsRender || stillAnimating || controlsChanged) {
        renderer.render(scene, camera);
        needsRender = false;
      }
    };
    animId = requestAnimationFrame(animate);

    return () => {
      stopViewport();
      cancelAnimationFrame(animId);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      wakeRenderRef.current = null;
      controls.dispose();
      disposeEdges();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const info = CSHINE_SUBSYSTEMS[activeKey];

  return (
    <div ref={containerRef} className="rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#060b18] flex flex-col">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
          <MousePointerClick className="h-4 w-4 text-slate-500 dark:text-slate-400" />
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
                ? 'bg-[#660874] text-white'
                : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
            }`}
          >
            {exploded ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
            <span>{exploded ? t('锁定合并视图', 'Lock Assembled') : t('锁定爆炸分解视图', 'Lock Exploded View')}</span>
          </button>
          <button
            onClick={() => resetCamRef.current?.()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition"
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
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/90 px-2.5 py-1 text-[11px] font-mono text-slate-200 border border-slate-800">
            {exploded || isHoveredCanvas
              ? t('状态：爆炸分解展开（CAD 轴线引导）', 'State: Exploded View (CAD Guide Axes)')
              : t('状态：完整装配（移入鼠标自动展开）', 'State: Assembled (Hover to Explode)')}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: info.color }}
              />
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {t('子探测器详情', 'Subsystem Inspector')}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
              {lang === 'zh' ? info.nameZh : info.nameEn}
            </h3>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
              <div className="py-3">
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  {t('基本信息 / 几何参数', 'Basic Specs')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'zh' ? info.specsZh : info.specsEn}
                </p>
              </div>

              <div className="py-3">
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  {t('探测功能', 'Detection Function')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'zh' ? info.funcZh : info.funcEn}
                </p>
              </div>

              <div className="py-3 pb-0">
                <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  {t('核心物理目标', 'Physics Goals')}
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {lang === 'zh' ? info.physicsZh : info.physicsEn}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-2">
              <Info className="h-3 w-3" />
              <span>{t('快速切换子探测器：', 'Quick select:')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CSHINE_SUBSYSTEMS) as SubsystemKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => {
                    setActiveKey(k);
                    setExploded(true);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono transition ${
                    activeKey === k
                      ? 'bg-[#660874] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {CSHINE_SUBSYSTEMS[k].shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
