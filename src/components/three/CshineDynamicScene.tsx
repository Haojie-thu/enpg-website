import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, RotateCcw, Eye, Sparkles, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';

export const CshineDynamicScene: React.FC = () => {
  const { theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [showChamber, setShowChamber] = useState(false);
  const [readout, setReadout] = useState('Ready · 124Sn + 124Sn @ 25 MeV/u');

  const controlsApiRef = useRef<{
    fireEvent: () => void;
    togglePause: () => void;
    setChamber: (v: boolean) => void;
    topView: () => void;
    resetView: () => void;
  } | null>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);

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

    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 260);
    const defaultCamPos = new THREE.Vector3(-4.5, 19.5, -24.5);
    const defaultTarget = new THREE.Vector3(0.4, 0.2, 1.8);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 60;
    controls.update();

    scene.add(new THREE.AmbientLight(0xffffff, 0.92));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
    keyLight.position.set(16, 28, -18);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    rimLight.position.set(-18, 12, 22);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const grid = new THREE.GridHelper(36, 36, 0x334155, 0x1e293b);
    grid.position.y = -4.25;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.35;
    scene.add(grid);

    const edgeMatDark = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.65 });
    const edgeMatLight = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.5 });

    function addWithEdges(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, eMat = edgeMatDark) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMat));
      parent.add(mesh);
      return mesh;
    }

    // 1. Beamline & Target
    const beamLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 22, 10),
      new THREE.MeshBasicMaterial({ color: 0x64748b })
    );
    beamLine.rotation.x = Math.PI / 2;
    beamLine.position.z = 1.5;
    root.add(beamLine);

    root.add(
      new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -10.2), 2.4, 0xef4444, 0.65, 0.32)
    );

    const targetSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.55 })
    );
    root.add(targetSphere);

    // 2. Slotted Baseplate & Chamber
    const plateShape = new THREE.Shape();
    const plateR = 5.4;
    const slitHalf = 0.42;
    const slitAngle = Math.asin(slitHalf / plateR);
    plateShape.absarc(0, 0, plateR, -Math.PI / 2 + slitAngle, Math.PI * 1.5 - slitAngle, false);
    plateShape.lineTo(-slitHalf, -1.35);
    plateShape.absarc(0, 0, 1.4, -Math.PI / 2 - 0.3, Math.PI * 1.5 + 0.3, true);
    const basePlateGeo = new THREE.ExtrudeGeometry(plateShape, { depth: 0.16, bevelEnabled: false, curveSegments: 40 });
    basePlateGeo.rotateX(Math.PI / 2);
    const basePlate = addWithEdges(
      root,
      basePlateGeo,
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.35 })
    );
    basePlate.position.y = -2.25;

    const chamberGroup = new THREE.Group();
    chamberGroup.visible = false;
    chamberGroup.add(
      new THREE.Mesh(
        new THREE.CylinderGeometry(5.65, 5.65, 5.2, 48, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: 0xcbd5e1,
          transparent: true,
          opacity: 0.2,
          roughness: 0.12,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    );
    const ringGeo = new THREE.TorusGeometry(5.65, 0.06, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 });
    const topRing = new THREE.Mesh(ringGeo, ringMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 2.6;
    chamberGroup.add(topRing);
    const botRing = topRing.clone();
    botRing.position.y = -2.6;
    chamberGroup.add(botRing);
    chamberGroup.position.y = 0.25;
    root.add(chamberGroup);

    // 3. Forward 3-Ring RCC
    const rccGroup = new THREE.Group();
    rccGroup.position.set(0, 0, 3.65);
    const rccMats: { mat: THREE.MeshStandardMaterial; baseColor: number; pos: THREE.Vector3 }[] = [];
    const rccRings = [
      { rIn: 0.56, rOut: 1.02, segs: 16, col: 0x1d4ed8 },
      { rIn: 1.06, rOut: 1.54, segs: 16, col: 0x2563eb },
      { rIn: 1.58, rOut: 2.08, segs: 16, col: 0x1e40af },
    ];
    for (const ring of rccRings) {
      const dPhi = (Math.PI * 2) / ring.segs;
      for (let i = 0; i < ring.segs; i++) {
        const a0 = i * dPhi + 0.025;
        const a1 = (i + 1) * dPhi - 0.025;
        const segShape = new THREE.Shape();
        segShape.absarc(0, 0, ring.rOut, a0, a1, false);
        segShape.absarc(0, 0, ring.rIn, a1, a0, true);
        segShape.closePath();
        const segGeo = new THREE.ExtrudeGeometry(segShape, { depth: 0.28, bevelEnabled: false, curveSegments: 6 });
        const segMat = new THREE.MeshStandardMaterial({
          color: ring.col,
          emissive: 0x3b82f6,
          emissiveIntensity: 0.08,
          roughness: 0.35,
          metalness: 0.3,
        });
        addWithEdges(rccGroup, segGeo, segMat);
        rccMats.push({
          mat: segMat,
          baseColor: ring.col,
          pos: new THREE.Vector3(
            Math.cos((a0 + a1) / 2) * ((ring.rIn + ring.rOut) / 2),
            Math.sin((a0 + a1) / 2) * ((ring.rIn + ring.rOut) / 2),
            3.65
          ),
        });
      }
    }
    root.add(rccGroup);

    // 4. 12 SSDT Silicon-Strip Telescopes
    const ssdtUnits: { mat: THREE.MeshStandardMaterial; pos: THREE.Vector3 }[] = [];
    const ssdtBoxGeo = new THREE.BoxGeometry(1.18, 1.18, 1.48);
    const ssdtWinGeo = new THREE.BoxGeometry(0.92, 0.92, 0.08);
    const ssdtWinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.6 });
    const ssdtAzimuthsDeg = [34, 58, 82, -34, -58, -82];
    const ssdtElevsDeg = [-13, 18];
    const R_SSDT = 3.55;
    for (const azDeg of ssdtAzimuthsDeg) {
      for (const elDeg of ssdtElevsDeg) {
        const az = THREE.MathUtils.degToRad(azDeg);
        const el = THREE.MathUtils.degToRad(elDeg);
        const pos = new THREE.Vector3(
          R_SSDT * Math.cos(el) * Math.sin(az),
          R_SSDT * Math.sin(el),
          R_SSDT * Math.cos(el) * Math.cos(az)
        );
        const g = new THREE.Group();
        g.position.copy(pos);
        g.lookAt(0, 0, 0);
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0xf472b6,
          emissive: 0xdb2777,
          emissiveIntensity: 0.06,
          roughness: 0.38,
          metalness: 0.18,
        });
        addWithEdges(g, ssdtBoxGeo, bodyMat);
        const win = new THREE.Mesh(ssdtWinGeo, ssdtWinMat);
        win.position.z = 0.75;
        g.add(win);
        root.add(g);
        ssdtUnits.push({ mat: bodyMat, pos: pos.clone() });
      }
    }

    // 5. Near-Beam Multiplicity Array
    const multUnits: { mat: THREE.MeshStandardMaterial; pos: THREE.Vector3 }[] = [];
    const multBoxGeo = new THREE.BoxGeometry(0.92, 0.92, 0.96);
    const multPmtGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.65, 16);
    const multPmtMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35, metalness: 0.45 });
    const multPositions: [number, number, number][] = [
      [-0.96, -0.58, -2.55],
      [-0.96, 0.46, -2.55],
      [0.96, -0.58, -2.55],
      [0.96, 0.46, -2.55],
    ];
    for (const [mx, my, mz] of multPositions) {
      const g = new THREE.Group();
      g.position.set(mx, my, mz);
      const mMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x06b6d4,
        emissiveIntensity: 0.06,
        roughness: 0.32,
        metalness: 0.25,
      });
      addWithEdges(g, multBoxGeo, mMat);
      const pmt = addWithEdges(g, multPmtGeo, multPmtMat, edgeMatLight);
      pmt.rotation.x = Math.PI / 2;
      pmt.position.z = -0.78;
      root.add(g);
      multUnits.push({ mat: mMat, pos: new THREE.Vector3(mx, my, mz) });
    }

    // 6. 60-Unit Curved Neutron Walls
    const neutronUnits: { mat: THREE.MeshStandardMaterial; pos: THREE.Vector3 }[] = [];
    const nScintGeo = new THREE.BoxGeometry(1.42, 1.42, 1.65);
    const nPmtGeo = new THREE.CylinderGeometry(0.38, 0.38, 1.25, 14);
    const nFrameSideGeo = new THREE.BoxGeometry(0.14, 7.6, 1.9);
    const nFrameTopGeo = new THREE.BoxGeometry(1.75, 0.16, 1.9);
    const nFrameMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48, metalness: 0.3 });
    const nPmtMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.55 });
    const nBaseMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55, metalness: 0.25 });

    const wallConfigs = [
      { azCenter: 38, azStep: 10.5 },
      { azCenter: -38, azStep: 10.5 },
      { azCenter: -96, azStep: 10.5 },
    ];
    const R_NEUTRON = 11.4;
    const nRowYs = [-2.55, -0.85, 0.85, 2.55];

    for (const wall of wallConfigs) {
      for (let col = -2; col <= 2; col++) {
        const az = THREE.MathUtils.degToRad(wall.azCenter + col * wall.azStep);
        const colGroup = new THREE.Group();
        const cx = R_NEUTRON * Math.sin(az);
        const cz = R_NEUTRON * Math.cos(az);
        colGroup.position.set(cx, 0, cz);
        colGroup.lookAt(0, 0, 0);

        const sideL = addWithEdges(colGroup, nFrameSideGeo, nFrameMat, edgeMatLight);
        sideL.position.set(-0.82, 0, -0.2);
        const sideR = addWithEdges(colGroup, nFrameSideGeo, nFrameMat, edgeMatLight);
        sideR.position.set(0.82, 0, -0.2);
        const capTop = addWithEdges(colGroup, nFrameTopGeo, nFrameMat, edgeMatLight);
        capTop.position.set(0, 3.85, -0.2);
        const baseFoot = addWithEdges(colGroup, new THREE.BoxGeometry(2.1, 0.28, 2.6), nBaseMat, edgeMatLight);
        baseFoot.position.set(0, -3.95, -0.2);

        for (let row = 0; row < 4; row++) {
          const uy = nRowYs[row];
          const uGroup = new THREE.Group();
          uGroup.position.set(0, uy, 0);
          uGroup.rotation.x = Math.atan2(uy, R_NEUTRON);
          const scintMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            emissive: 0x10b981,
            emissiveIntensity: 0,
            roughness: 0.4,
            metalness: 0.15,
          });
          addWithEdges(uGroup, nScintGeo, scintMat);
          const pmt = addWithEdges(uGroup, nPmtGeo, nPmtMat, edgeMatLight);
          pmt.rotation.x = Math.PI / 2;
          pmt.position.z = -1.42;
          colGroup.add(uGroup);
          neutronUnits.push({ mat: scintMat, pos: new THREE.Vector3(cx, uy, cz) });
        }
        root.add(colGroup);
      }
    }

    // 7. 4x4 Gamma EM Calorimeter
    const emcGroup = new THREE.Group();
    const emcAz = THREE.MathUtils.degToRad(108);
    const R_EMC = 10.6;
    emcGroup.position.set(R_EMC * Math.sin(emcAz), -1.65, R_EMC * Math.cos(emcAz));
    emcGroup.lookAt(0, 0, 0);
    const emcHousingMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      emissive: 0xf97316,
      emissiveIntensity: 0,
      roughness: 0.42,
      metalness: 0.38,
    });
    addWithEdges(emcGroup, new THREE.BoxGeometry(3.4, 3.4, 3.6), emcHousingMat);
    const emcCells: { mat: THREE.MeshStandardMaterial; pos: THREE.Vector3 }[] = [];
    const emcPmtGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.85, 12);
    const emcFaceGeo = new THREE.BoxGeometry(0.68, 0.68, 0.12);
    emcGroup.updateMatrixWorld(true);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const px = (c - 1.5) * 0.76;
        const py = (r - 1.5) * 0.76;
        const pmt = addWithEdges(emcGroup, emcPmtGeo, nPmtMat, edgeMatLight);
        pmt.rotation.x = Math.PI / 2;
        pmt.position.set(px, py, -2.2);
        const cellMat = new THREE.MeshStandardMaterial({
          color: 0x60a5fa,
          emissive: 0xf97316,
          emissiveIntensity: 0,
          roughness: 0.22,
          metalness: 0.2,
        });
        const face = new THREE.Mesh(emcFaceGeo, cellMat);
        face.position.set(px, py, 1.84);
        emcGroup.add(face);
        emcCells.push({ mat: cellMat, pos: new THREE.Vector3(px, py, 1.84).applyMatrix4(emcGroup.matrixWorld) });
      }
    }
    root.add(emcGroup);

    // 8. Particle Collision FX Engine
    const fxGroup = new THREE.Group();
    root.add(fxGroup);

    const projMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    projMesh.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 14, 14),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55, depthWrite: false })
      )
    );
    projMesh.visible = false;
    fxGroup.add(projMesh);

    const fireballCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })
    );
    fxGroup.add(fireballCore);

    const shockShell = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    fxGroup.add(shockShell);

    const impactLight = new THREE.PointLight(0xfb923c, 0, 22);
    fxGroup.add(impactLight);

    const pHeadGeo = new THREE.SphereGeometry(0.18, 12, 12);

    interface FlyingP {
      mesh: THREE.Mesh;
      line: THREE.Line;
      lineMat: THREE.LineBasicMaterial;
      targetPos: THREE.Vector3;
      speed: number;
      dist: number;
      hitTime: number;
      hitMat: THREE.MeshStandardMaterial;
      hitColor: number;
      hitTriggered: boolean;
    }

    let flying: FlyingP[] = [];
    let evtTime = -1;
    let isPaused = false;
    const BEAM_DUR = 0.45;

    function clearFx() {
      for (const p of flying) {
        fxGroup.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        fxGroup.remove(p.line);
        p.line.geometry.dispose();
        p.lineMat.dispose();
      }
      flying = [];
      neutronUnits.forEach((u) => {
        u.mat.color.setHex(0xf8fafc);
        u.mat.emissiveIntensity = 0;
      });
      ssdtUnits.forEach((u) => {
        u.mat.color.setHex(0xf472b6);
        u.mat.emissiveIntensity = 0.06;
      });
      rccMats.forEach((u) => {
        u.mat.color.setHex(u.baseColor);
        u.mat.emissiveIntensity = 0.08;
      });
      emcCells.forEach((u) => {
        u.mat.color.setHex(0x60a5fa);
        u.mat.emissiveIntensity = 0;
      });
      multUnits.forEach((u) => {
        u.mat.color.setHex(0x38bdf8);
        u.mat.emissiveIntensity = 0.06;
      });
      emcHousingMat.emissiveIntensity = 0;
    }

    function spawnP(
      targetPos: THREE.Vector3,
      colorHex: number,
      speed: number,
      hitMat: THREE.MeshStandardMaterial,
      hitColor: number
    ) {
      const dist = targetPos.length();
      const mesh = new THREE.Mesh(pHeadGeo, new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 }));
      mesh.visible = false;
      fxGroup.add(mesh);

      const posArr = new Float32Array(6);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      const lineMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 });
      const line = new THREE.Line(geo, lineMat);
      line.visible = false;
      fxGroup.add(line);

      flying.push({
        mesh,
        line,
        lineMat,
        targetPos: targetPos.clone(),
        speed,
        dist,
        hitTime: dist / speed,
        hitMat,
        hitColor,
        hitTriggered: false,
      });
    }

    function fireEvent() {
      clearFx();
      evtTime = 0;
      projMesh.visible = true;

      // Pick random hits across subsystems
      const nCount = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < nCount; i++) {
        const nu = neutronUnits[Math.floor(Math.random() * neutronUnits.length)];
        spawnP(nu.pos, 0x34d399, 10.5 + Math.random() * 3, nu.mat, 0x34d399);
      }

      const sCount = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < sCount; i++) {
        const su = ssdtUnits[Math.floor(Math.random() * ssdtUnits.length)];
        spawnP(su.pos, 0xf472b6, 8.2 + Math.random() * 2, su.mat, 0xfbcfe8);
      }

      const rCount = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < rCount; i++) {
        const rc = rccMats[Math.floor(Math.random() * rccMats.length)];
        spawnP(rc.pos, 0x60a5fa, 9.5, rc.mat, 0x93c5fd);
      }

      const emc = emcCells[Math.floor(Math.random() * emcCells.length)];
      spawnP(emc.pos, 0xfb923c, 22.0, emc.mat, 0xfdba74);

      const mu = multUnits[Math.floor(Math.random() * multUnits.length)];
      spawnP(mu.pos, 0x22d3ee, 7.5, mu.mat, 0x67e8f9);

      setReadout(`Event Fired · ${nCount} n (Neutron Wall) · ${sCount} p/d (SSDT) · ${rCount} RCC · 1 γ (EMC)`);
    }

    controlsApiRef.current = {
      fireEvent,
      togglePause: () => {
        isPaused = !isPaused;
        setPaused(isPaused);
      },
      setChamber: (v: boolean) => {
        chamberGroup.visible = v;
        setShowChamber(v);
      },
      topView: () => {
        camera.position.set(0, 32, -2);
        controls.target.set(0, 0, 2);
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

      if (!isPaused && evtTime >= 0) {
        evtTime += dt;
        if (evtTime < BEAM_DUR) {
          const frac = evtTime / BEAM_DUR;
          projMesh.visible = true;
          projMesh.position.set(0, 0, -11.5 * (1 - frac));
        } else {
          projMesh.visible = false;
          const tPost = evtTime - BEAM_DUR;

          // Fireball & Shockwave
          const fbOp = Math.max(0, 1 - tPost * 2.8);
          (fireballCore.material as THREE.MeshBasicMaterial).opacity = fbOp;
          fireballCore.scale.setScalar(1 + tPost * 3.5);

          const swOp = Math.max(0, 0.55 * (1 - tPost * 1.9));
          (shockShell.material as THREE.MeshBasicMaterial).opacity = swOp;
          shockShell.scale.setScalar(0.5 + tPost * 5.2);
          impactLight.intensity = fbOp * 8;

          for (const p of flying) {
            const frac = Math.min(1, tPost / p.hitTime);
            const curPos = p.targetPos.clone().multiplyScalar(frac);
            p.mesh.visible = true;
            p.mesh.position.copy(curPos);
            p.line.visible = true;
            const posAttr = p.line.geometry.getAttribute('position') as THREE.BufferAttribute;
            posAttr.setXYZ(0, 0, 0, 0);
            posAttr.setXYZ(1, curPos.x, curPos.y, curPos.z);
            posAttr.needsUpdate = true;

            if (frac >= 1 && !p.hitTriggered) {
              p.hitTriggered = true;
              p.hitMat.color.setHex(p.hitColor);
              p.hitMat.emissiveIntensity = 1.15;
            }
            if (tPost > p.hitTime + 0.6) {
              const fade = Math.max(0.15, 1 - (tPost - p.hitTime - 0.6) * 0.7);
              p.lineMat.opacity = fade * 0.8;
              (p.mesh.material as THREE.MeshBasicMaterial).opacity = fade;
            }
          }

          if (tPost > 3.6) {
            fireEvent();
          }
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
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className="rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#070d1b] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-700 dark:text-slate-300">
          <Sparkles className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span>{readout}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => controlsApiRef.current?.fireEvent()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#660874] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#52065e] transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t('发射打靶事件', 'Fire Collision')}</span>
          </button>
          <button
            onClick={() => controlsApiRef.current?.togglePause()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{paused ? t('继续', 'Resume') : t('暂停', 'Pause')}</span>
          </button>
          <button
            onClick={() => controlsApiRef.current?.setChamber(!showChamber)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              showChamber
                ? 'border-[#660874] bg-[#660874]/10 text-[#660874] dark:text-purple-300 dark:border-purple-400'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t('真空靶室', 'Chamber')}</span>
          </button>
          <button
            onClick={() => controlsApiRef.current?.topView()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{t('俯视', 'Top')}</span>
          </button>
          <button
            onClick={() => controlsApiRef.current?.resetView()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置', 'Reset')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      <div ref={mountRef} className="h-[460px] flex-1 min-h-[420px] w-full cursor-grab active:cursor-grabbing" />

      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200/70 dark:border-slate-800 px-4 py-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> {t('快中子 → 60单元中子墙 (GNW)', 'Neutron → 60n Walls (GNW)')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-pink-400" /> {t('轻带电粒子 → 12套 SSDT', 'p/d/t → 12 SSDT')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-400" /> {t('前角多重度 → 3圈 RCC', 'Forward Multiplicity → RCC')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-orange-400" /> {t('高能γ → 4×4 HEGA', 'γ → 4×4 HEGA')}</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> {t('起始时间 → 4单元方形 T0', 'Start-Time → 4× Square T0')}</span>
      </div>
    </div>
  );
};
