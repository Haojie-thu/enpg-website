import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Play, Pause, RotateCcw, Sparkles, Layers, Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CeeSpectrometerScene: React.FC = () => {
  const { theme, t } = useApp();
  const mountRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [yokeMode, setYokeMode] = useState(1); // 0 hidden, 1 translucent, 2 solid
  const [readout, setReadout] = useState('HIRFL-CSR CEE · 0.5 T Dipole · U+U / Au+Au @ 0.5 GeV/u');

  const sceneRef = useRef<THREE.Scene | null>(null);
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

    const edgeDark = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.6 });
    const edgeBlue = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.78 });

    function addBox(parent: THREE.Object3D, w: number, h: number, d: number, mat: THREE.Material, eMat = edgeDark) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), eMat));
      parent.add(mesh);
      return mesh;
    }

    // 1. Beam Axis, BM, T0, Target
    const beamZStart = zToWorld(-140);
    const beamZEnd = zToWorld(325);
    const beamAxis = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, beamZEnd - beamZStart, 10),
      new THREE.MeshBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.55 })
    );
    beamAxis.rotation.x = Math.PI / 2;
    beamAxis.position.z = (beamZStart + beamZEnd) / 2;
    root.add(beamAxis);
    root.add(new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, zToWorld(-138)), 2.2, 0xef4444, 0.55, 0.28));

    const bmMesh = addBox(root, 1.1, 1.1, 0.55, new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.3 }));
    bmMesh.position.z = zToWorld(-110);
    const t0Mesh = addBox(root, 20 * S, 10 * S, 0.16, new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.25 }));
    t0Mesh.position.z = zToWorld(-72.5);

    const targetZWorld = zToWorld(-35);
    const targetDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.6 })
    );
    targetDot.position.z = targetZWorld;
    root.add(targetDot);

    // 2. 0.5 T Superconducting Dipole Magnet
    const magnetGroup = new THREE.Group();
    magnetGroup.position.z = zToWorld(0);
    const yokeMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.26,
      roughness: 0.45,
      metalness: 0.55,
      depthWrite: false,
    });
    const yokeTop = addBox(magnetGroup, 10.2, 1.1, 6.0, yokeMat); yokeTop.position.y = 3.25;
    const yokeBot = addBox(magnetGroup, 10.2, 1.1, 6.0, yokeMat); yokeBot.position.y = -3.25;
    const yokeL = addBox(magnetGroup, 1.2, 5.4, 6.0, yokeMat); yokeL.position.x = 4.5;
    const yokeR = addBox(magnetGroup, 1.2, 5.4, 6.0, yokeMat); yokeR.position.x = -4.5;

    const coilMat = new THREE.MeshStandardMaterial({ color: 0xd97706, transparent: true, opacity: 0.55, roughness: 0.35, metalness: 0.65 });
    const coilTop = addBox(magnetGroup, 7.2, 0.52, 5.2, coilMat); coilTop.position.y = 2.4;
    const coilBot = addBox(magnetGroup, 7.2, 0.52, 5.2, coilMat); coilBot.position.y = -2.4;
    for (const bx of [-1.8, 1.8]) {
      magnetGroup.add(new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(bx, -1.6, 0), 3.2, 0x2563eb, 0.45, 0.22));
    }
    root.add(magnetGroup);

    // 3. Dual-Box TPC
    const tpcMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.08, transparent: true, opacity: 0.24, roughness: 0.15, depthWrite: false });
    const tpcL = addBox(root, 2.2, 3.6, 4.4, tpcMat, edgeBlue);
    tpcL.position.set(1.55, 0, zToWorld(0));
    const tpcR = addBox(root, 2.2, 3.6, 4.4, tpcMat.clone(), edgeBlue);
    tpcR.position.set(-1.55, 0, zToWorld(0));

    // 4. iTOF Walls
    const itofPanels: { mat: THREE.MeshStandardMaterial; baseColor: number }[] = [];
    const itofSpecs: { pos: [number, number, number]; size: [number, number, number] }[] = [
      { pos: [2.95, 0, zToWorld(0)], size: [0.16, 3.8, 4.6] },
      { pos: [-2.95, 0, zToWorld(0)], size: [0.16, 3.8, 4.6] },
      { pos: [0, -2.02, zToWorld(0)], size: [5.6, 0.16, 4.6] },
    ];
    for (const sp of itofSpecs) {
      const mat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x22d3ee, emissiveIntensity: 0.08, transparent: true, opacity: 0.62 });
      const m = addBox(root, sp.size[0], sp.size[1], sp.size[2], mat);
      m.position.set(...sp.pos);
      itofPanels.push({ mat, baseColor: 0x06b6d4 });
    }

    // 5. MWDC1–3 Stations
    const mwdcSpecs = [
      { name: 'MWDC1', zCm: 80, wCm: 118, hCm: 93 },
      { name: 'MWDC2', zCm: 115, wCm: 164, hCm: 128 },
      { name: 'MWDC3', zCm: 195, wCm: 230, hCm: 176 },
    ];
    const mwdcStations: { name: string; zWorld: number; halfW: number; halfH: number; mat: THREE.MeshPhysicalMaterial }[] = [];
    for (const st of mwdcSpecs) {
      const g = new THREE.Group();
      const zw = zToWorld(st.zCm);
      g.position.z = zw;
      const w = st.wCm * S, h = st.hCm * S, d = 0.42;
      const frameMat = new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        emissive: 0x2563eb,
        emissiveIntensity: 0.08,
        transparent: true,
        opacity: 0.24,
        roughness: 0.15,
        depthWrite: false,
      });
      addBox(g, w, h, d, frameMat, edgeBlue);
      const wirePts: THREE.Vector3[] = [];
      for (let i = -3; i <= 3; i++) {
        const x = (i / 4) * w;
        wirePts.push(new THREE.Vector3(x, -h / 2, 0), new THREE.Vector3(x, h / 2, 0));
      }
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(wirePts), new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.35 })));
      const holeRing = new THREE.Mesh(
        new THREE.RingGeometry(0.32, 0.44, 24),
        new THREE.MeshBasicMaterial({ color: 0x475569, side: THREE.DoubleSide })
      );
      holeRing.position.set(-0.35 * (st.zCm / 195), 0, d / 2 + 0.01);
      g.add(holeRing);
      root.add(g);
      mwdcStations.push({ name: st.name, zWorld: zw, halfW: w / 2, halfH: h / 2, mat: frameMat });
    }

    // 6. eTOF MRPC Wall
    const etofZWorld = zToWorld(234);
    const etofCells: { mat: THREE.MeshStandardMaterial; pos: THREE.Vector3; baseColor: number }[] = [];
    const cellW = 1.95, cellH = 1.38;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const x = (c - 2.5) * (cellW + 0.08);
        const y = (r - 2.5) * (cellH + 0.08);
        if (Math.abs(x + 0.8) < 1.1 && Math.abs(y) < 0.9) continue;
        const mat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.06, transparent: true, opacity: 0.72 });
        const m = addBox(root, cellW, cellH, 0.28, mat);
        m.position.set(x, y, etofZWorld);
        etofCells.push({ mat, pos: new THREE.Vector3(x, y, etofZWorld), baseColor: 0xf59e0b });
      }
    }

    // 7. ZDC Zero Degree Calorimeter
    const zdcZWorld = zToWorld(297);
    const zdcXWorld = -23.06 * S;
    const zdcGroup = new THREE.Group();
    zdcGroup.position.set(zdcXWorld, 0, zdcZWorld);
    const zdcCells: { mat: THREE.MeshStandardMaterial; baseColor: number; worldPos: THREE.Vector3 }[] = [];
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
        const baseCol = ri % 2 === 0 ? 0x10b981 : 0x059669;
        const mat = new THREE.MeshStandardMaterial({ color: baseCol, emissive: 0x34d399, emissiveIntensity: 0.05 });
        const mesh = new THREE.Mesh(geo, mat);
        zdcGroup.add(mesh);
        const rm = (r0 + r1) / 2, am = (a0 + a1) / 2;
        zdcCells.push({ mat, baseColor: baseCol, worldPos: new THREE.Vector3(zdcXWorld + Math.cos(am) * rm, Math.sin(am) * rm, zdcZWorld) });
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
      mwdcStations.forEach((m) => (m.mat.emissiveIntensity = 0.08));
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

      // Positive protons / fragments curving toward -X
      for (let i = 0; i < 6; i++) {
        traceTrack(
          (Math.random() - 0.35) * 0.45,
          (Math.random() - 0.5) * 0.32,
          1.0,
          0.07 + Math.random() * 0.08,
          etofZWorld,
          0x38bdf8,
          15 + Math.random() * 4
        );
      }
      // Negative pions curving toward +X
      for (let i = 0; i < 3; i++) {
        traceTrack(
          (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.3,
          1.0,
          -(0.09 + Math.random() * 0.08),
          etofZWorld,
          0xf472b6,
          16 + Math.random() * 4
        );
      }
      // Spectator fragments hitting ZDC
      for (let i = 0; i < 2; i++) {
        traceTrack(
          (Math.random() - 0.5) * 0.06,
          (Math.random() - 0.5) * 0.06,
          1.0,
          0.045,
          zdcZWorld,
          0x34d399,
          19
        );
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
        yokeMat.opacity = curYokeMode === 2 ? 0.78 : 0.26;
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

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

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
          }

          if (tPost > 0.6 && tPost < 2.2) {
            mwdcStations.forEach((m) => (m.mat.emissiveIntensity = 0.25));
          } else {
            mwdcStations.forEach((m) => (m.mat.emissiveIntensity = 0.08));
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
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="rounded-2xl glass-panel overflow-hidden shadow-xl">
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
            onClick={() => apiRef.current?.resetView()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置', 'Reset')}</span>
          </button>
        </div>
      </div>

      <div ref={mountRef} className="h-[460px] w-full cursor-grab active:cursor-grabbing" />

      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200/70 dark:border-slate-800 px-4 py-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> T0 &amp; Target</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Dual-Box TPC &amp; iTOF (0.5 T)</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> MWDC 1–3 (z = 80/115/195 cm)</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> eTOF MRPC Wall</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> ZDC (8×24)</span>
      </div>
    </div>
  );
};
