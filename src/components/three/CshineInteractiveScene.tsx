import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Activity,
  Compass,
  Expand,
  Eye,
  Info,
  Layers,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';
import { CSHINE_SUBSYSTEMS, SubsystemKey } from '../../data/cshineSubsystems';
import { buildCshineRig, HitUnit } from './cshineGeometry';
import { disposeObject3D, observeSceneViewport } from './threeUtils';

type SceneMode = 'simulation' | 'exploded';

interface FlyingParticle {
  mesh: THREE.Mesh;
  line: THREE.Line;
  lineMat: THREE.LineBasicMaterial;
  targetPos: THREE.Vector3;
  speed: number;
  hitTime: number;
  unit: HitUnit;
  hitColor: THREE.Color;
  hitTriggered: boolean;
}

export const CshineInteractiveScene: React.FC = () => {
  const { lang, theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<SceneMode>('simulation');
  const [paused, setPaused] = useState(false);
  const [showChamber, setShowChamber] = useState(false);
  const [lockExploded, setLockExploded] = useState(true);
  const [isHoveredCanvas, setIsHoveredCanvas] = useState(false);
  const [activeKey, setActiveKey] = useState<SubsystemKey>('gnw');
  const [readout, setReadout] = useState('Ready · 124Sn + 124Sn @ 25 MeV/u');

  const modeRef = useRef<SceneMode>('simulation');
  const explodedRef = useRef(false);
  const hoveredKeyRef = useRef<SubsystemKey | null>(null);
  const activeKeyRef = useRef<SubsystemKey>('gnw');
  const sceneRef = useRef<THREE.Scene | null>(null);
  const wakeRenderRef = useRef<(() => void) | null>(null);

  const controlsApiRef = useRef<{
    fireEvent: () => void;
    clearFx: () => void;
    togglePause: () => void;
    setChamber: (v: boolean) => void;
    topView: () => void;
    resetView: () => void;
  } | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    if (mode === 'exploded') {
      controlsApiRef.current?.clearFx();
    } else {
      controlsApiRef.current?.fireEvent();
    }
    wakeRenderRef.current?.();
  }, [mode]);

  useEffect(() => {
    explodedRef.current = mode === 'exploded' && (lockExploded || isHoveredCanvas);
    wakeRenderRef.current?.();
  }, [mode, lockExploded, isHoveredCanvas]);

  useEffect(() => {
    activeKeyRef.current = activeKey;
    wakeRenderRef.current?.();
  }, [activeKey]);

  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(theme === 'dark' ? 0x070d1b : 0xf1f5f9);
      wakeRenderRef.current?.();
    }
  }, [theme]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(theme === 'dark' ? 0x070d1b : 0xf1f5f9);

    const camera = new THREE.PerspectiveCamera(
      38,
      Math.max(1, mount.clientWidth) / Math.max(1, mount.clientHeight),
      0.1,
      260
    );
    const defaultCamPos = new THREE.Vector3(-7.5, 19.2, -25.0);
    const defaultTarget = new THREE.Vector3(0.3, 0.2, 1.8);
    camera.position.copy(defaultCamPos);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 66;
    controls.update();

    // 3-point studio lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.3);
    keyLight.position.set(16, 28, -18);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
    rimLight.position.set(-18, 12, 22);
    scene.add(rimLight);
    const backLight = new THREE.DirectionalLight(0xa855f7, 0.35);
    backLight.position.set(8, -10, 18);
    scene.add(backLight);

    const grid = new THREE.GridHelper(40, 40, 0x334155, 0x1e293b);
    grid.position.y = -4.35;
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.3;
    scene.add(grid);

    // Build unified InstancedMesh CSHINE+ spectrometer rig
    const rig = buildCshineRig();
    scene.add(rig.root);

    // Collision FX group
    const fxGroup = new THREE.Group();
    scene.add(fxGroup);

    const projMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 14),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    projMesh.visible = false;
    fxGroup.add(projMesh);

    const fireballCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
    );
    fxGroup.add(fireballCore);

    const shockShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 18, 18),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, wireframe: true })
    );
    fxGroup.add(shockShell);

    const impactLight = new THREE.PointLight(0xfde047, 0, 16);
    fxGroup.add(impactLight);

    const particleGeo = new THREE.SphereGeometry(0.18, 10, 10);
    let flying: FlyingParticle[] = [];
    let evtTime = -1;
    let isPaused = false;
    const BEAM_DUR = 0.42;

    function clearFx() {
      for (const p of flying) {
        fxGroup.remove(p.mesh);
        (p.mesh.material as THREE.Material).dispose();
        fxGroup.remove(p.line);
        p.line.geometry.dispose();
        p.lineMat.dispose();
      }
      flying = [];
      rig.resetHitColors();
      projMesh.visible = false;
      (fireballCore.material as THREE.MeshBasicMaterial).opacity = 0;
      (shockShell.material as THREE.MeshBasicMaterial).opacity = 0;
      impactLight.intensity = 0;
      evtTime = -1;
    }

    function spawnParticle(unit: HitUnit, colorHex: number, speed: number, hitHex: number) {
      const dist = unit.worldPos.length();
      const mesh = new THREE.Mesh(
        particleGeo,
        new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
      );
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
        targetPos: unit.worldPos,
        speed,
        hitTime: dist / speed,
        unit,
        hitColor: new THREE.Color(hitHex),
        hitTriggered: false,
      });
    }

    function fireEvent() {
      clearFx();
      evtTime = 0;
      projMesh.visible = true;

      const nCount = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < nCount; i++) {
        const nu = rig.neutronUnits[Math.floor(Math.random() * rig.neutronUnits.length)];
        spawnParticle(nu, 0x34d399, 10.5 + Math.random() * 3, 0x6ee7b7);
      }

      const sCount = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < sCount; i++) {
        const su = rig.ssdtUnits[Math.floor(Math.random() * rig.ssdtUnits.length)];
        spawnParticle(su, 0xf472b6, 8.2 + Math.random() * 2, 0xfbcfe8);
      }

      const rCount = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < rCount; i++) {
        const rc = rig.rccUnits[Math.floor(Math.random() * rig.rccUnits.length)];
        spawnParticle(rc, 0x60a5fa, 9.5, 0x93c5fd);
      }

      const emc = rig.hegaUnits[Math.floor(Math.random() * rig.hegaUnits.length)];
      spawnParticle(emc, 0xfb923c, 22.0, 0xfdba74);

      const t0u = rig.t0Units[Math.floor(Math.random() * rig.t0Units.length)];
      spawnParticle(t0u, 0x22d3ee, 7.5, 0x67e8f9);

      setReadout(`Event Fired · ${nCount} n (GNW) · ${sCount} p/d (SSDT) · ${rCount} RCC · 1 γ (HEGA)`);
      needsRender = true;
    }

    let needsRender = true;
    wakeRenderRef.current = () => {
      needsRender = true;
    };

    controlsApiRef.current = {
      fireEvent,
      clearFx,
      togglePause: () => {
        isPaused = !isPaused;
        setPaused(isPaused);
        needsRender = true;
      },
      setChamber: (v: boolean) => {
        rig.chamberGroup.visible = v;
        setShowChamber(v);
        needsRender = true;
      },
      topView: () => {
        camera.position.set(0, 32, -2);
        controls.target.set(0, 0, 2);
        controls.update();
        needsRender = true;
      },
      resetView: () => {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        controls.update();
        needsRender = true;
      },
    };

    const onControlChange = () => {
      needsRender = true;
    };
    controls.addEventListener('change', onControlChange);

    // Throttled raycasting for subsystem inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    let lastPickTs = 0;

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastPickTs < 36) return;
      lastPickTs = now;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(rig.allPickMeshes, false);
      const key = hits.length > 0 ? (hits[0].object.userData.subsystem as SubsystemKey | undefined) : undefined;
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

    fireEvent();

    let explodeFactor = 0;
    let animId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    const scratchPos = new THREE.Vector3();

    const stopViewport = observeSceneViewport(mount, camera, renderer, (v) => {
      isVisible = v;
      if (v) {
        lastTime = performance.now();
        needsRender = true;
      }
    });

    const animate = (now: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!isVisible) return;

      let stillAnimating = false;

      // 1. Explode animation + subsystem highlight
      const targetFactor = explodedRef.current ? 1 : 0;
      const factorDiff = targetFactor - explodeFactor;
      if (Math.abs(factorDiff) > 0.0005) {
        explodeFactor += factorDiff * 0.09;
        stillAnimating = true;
      } else {
        explodeFactor = targetFactor;
      }

      const focusKey =
        hoveredKeyRef.current || (modeRef.current === 'exploded' ? activeKeyRef.current : null);

      for (const p of rig.parts) {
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

      // 2. Dynamic collision simulation (only active in simulation mode & unpaused)
      if (modeRef.current === 'simulation' && !isPaused && evtTime >= 0) {
        stillAnimating = true;
        evtTime += dt;
        if (evtTime < BEAM_DUR) {
          const frac = evtTime / BEAM_DUR;
          projMesh.visible = true;
          projMesh.position.set(0, 0, -11.5 * (1 - frac));
        } else {
          projMesh.visible = false;
          const tPost = evtTime - BEAM_DUR;

          const fbOp = Math.max(0, 1 - tPost * 2.8);
          (fireballCore.material as THREE.MeshBasicMaterial).opacity = fbOp;
          fireballCore.scale.setScalar(1 + tPost * 3.5);

          const swOp = Math.max(0, 0.55 * (1 - tPost * 1.9));
          (shockShell.material as THREE.MeshBasicMaterial).opacity = swOp;
          shockShell.scale.setScalar(0.5 + tPost * 5.2);
          impactLight.intensity = fbOp * 8;

          for (const p of flying) {
            const frac = Math.min(1, tPost / p.hitTime);
            scratchPos.copy(p.targetPos).multiplyScalar(frac);
            p.mesh.visible = true;
            p.mesh.position.copy(scratchPos);
            p.line.visible = true;
            const posAttr = p.line.geometry.getAttribute('position') as THREE.BufferAttribute;
            posAttr.setXYZ(0, 0, 0, 0);
            posAttr.setXYZ(1, scratchPos.x, scratchPos.y, scratchPos.z);
            posAttr.needsUpdate = true;

            if (frac >= 1 && !p.hitTriggered) {
              p.hitTriggered = true;
              p.unit.mesh.setColorAt(p.unit.instanceId, p.hitColor);
              if (p.unit.mesh.instanceColor) p.unit.mesh.instanceColor.needsUpdate = true;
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
      clearFx();
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const info = CSHINE_SUBSYSTEMS[activeKey];

  return (
    <div
      ref={containerRef}
      className="enpg-3d-stage rounded-2xl glass-panel overflow-hidden bg-white dark:bg-[#070d1b] flex flex-col"
    >
      {/* Unified Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3 bg-slate-50 dark:bg-slate-900">
        {/* Mode Switcher */}
        <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-1">
          <button
            onClick={() => setMode('simulation')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'simulation'
                ? 'bg-[#660874] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{t('动态打靶模拟', 'Collision Sim')}</span>
          </button>
          <button
            onClick={() => setMode('exploded')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              mode === 'exploded'
                ? 'bg-[#660874] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>{t('爆炸分解视图', 'Exploded Inspector')}</span>
          </button>
        </div>

        {/* Context Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'simulation' ? (
            <>
              <button
                onClick={() => controlsApiRef.current?.fireEvent()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#660874] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#52065e] transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{t('发射打靶', 'Fire')}</span>
              </button>
              <button
                onClick={() => controlsApiRef.current?.togglePause()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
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
            </>
          ) : (
            <button
              onClick={() => setLockExploded((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                lockExploded
                  ? 'bg-[#660874] text-white'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              {lockExploded ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
              <span>{lockExploded ? t('合拢装配', 'Assemble') : t('锁定展开', 'Lock Exploded')}</span>
            </button>
          )}

          <button
            onClick={() => controlsApiRef.current?.topView()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{t('俯视', 'Top')}</span>
          </button>
          <button
            onClick={() => controlsApiRef.current?.resetView()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t('重置', 'Reset')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      {/* Main Split: 3D Canvas + Live Subsystem Inspector */}
      <div className="enpg-3d-grid grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0">
        <div
          className="enpg-3d-viewport lg:col-span-8 relative"
          onMouseEnter={() => setIsHoveredCanvas(true)}
          onMouseLeave={() => setIsHoveredCanvas(false)}
        >
          <div ref={mountRef} className="enpg-3d-canvas h-[480px] sm:h-[520px] w-full cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/88 px-2.5 py-1 text-[11px] font-mono text-slate-200 border border-slate-800">
            {mode === 'simulation'
              ? readout
              : lockExploded || isHoveredCanvas
              ? t('状态：爆炸分解展开（悬停子探测器查看详情）', 'State: Exploded View (Hover any subsystem)')
              : t('状态：完整装配（移入鼠标自动展开）', 'State: Assembled (Hover to explode)')}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="enpg-3d-panel lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: info.color }} />
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {t('子探测器详情（悬停 3D 模型切换）', 'Subsystem Inspector (Hover 3D model)')}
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
                    if (mode === 'exploded') setLockExploded(true);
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

      {/* Bottom Legend */}
      <div className="flex flex-wrap items-center gap-4 border-t border-slate-200/70 dark:border-slate-800 px-4 py-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />{' '}
          {t('快中子 → 60单元中子墙 (GNW)', 'Neutron → 60n Walls (GNW)')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-pink-400" />{' '}
          {t('轻带电粒子 → 12套 SSDT', 'p/d/t → 12 SSDT')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />{' '}
          {t('前角多重度 → 3圈 RCC', 'Forward Multiplicity → RCC')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />{' '}
          {t('高能γ → 4×4 HEGA', 'γ → 4×4 HEGA')}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />{' '}
          {t('起始时间 → 4单元方形 T0', 'Start-Time → 4× Square T0')}
        </span>
      </div>
    </div>
  );
};
