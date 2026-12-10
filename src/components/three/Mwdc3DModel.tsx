import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Expand, Minimize2, Layers, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FullscreenButton } from '../FullscreenButton';

type MwdcLayerKey = 'window' | 'xPlane' | 'uPlane' | 'vPlane' | 'beamHole' | 'fee';

interface LayerMeta {
  key: MwdcLayerKey;
  color: string;
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  specsZh: string;
  specsEn: string;
}

const MWDC_LAYERS: Record<MwdcLayerKey, LayerMeta> = {
  window: {
    key: 'window',
    color: '#94a3b8',
    nameZh: '铝制精密框架与 Mylar 气密窗',
    nameEn: 'Precision Aluminum Frame & Mylar Gas Window',
    descZh: '构成漂移室高气密工作气室（Ar/CO₂ 混合工作气体），同时极薄 Mylar 膜最大限度降低重离子穿过时的多重库仑散射。',
    descEn: 'Seals the Ar/CO₂ drift gas volume while ultra-thin Mylar windows minimize multiple Coulomb scattering for forward charged tracks.',
    specsZh: '全尺寸规格：MWDC1–3 有效高度 93 / 128 / 176 cm；工作气压 ~1 atm',
    specsEn: 'Full-size stations: MWDC1–3 heights 93 / 128 / 176 cm; Ar/CO₂ gas',
  },
  xPlane: {
    key: 'xPlane',
    color: '#38bdf8',
    nameZh: 'X 阳极丝面（0° 垂直丝层）',
    nameEn: 'X Sense-Wire Plane (0° Vertical)',
    descZh: '沿竖直方向拉制镀金钨丝（阳极丝，直径 20 μm）与铍铜场丝，直接高精度测量带电粒子在磁场偏转平面（X 方向）的漂移时间与水平坐标。',
    descEn: 'Vertical gold-plated tungsten sense wires (20 μm) paired with field wires directly measure horizontal X coordinates in the dipole bending plane.',
    specsZh: '单元尺寸：8×8 / 10×10 / 15×15 mm²；单丝空间分辨 ~200–300 μm',
    specsEn: 'Cell sizes: 8×8 / 10×10 / 15×15 mm²; Spatial resolution ~200–300 μm',
  },
  uPlane: {
    key: 'uPlane',
    color: '#a855f7',
    nameZh: 'U 立体丝面（+30° 倾斜丝层）',
    nameEn: 'U Stereo Wire Plane (+30° Tilt)',
    descZh: '丝向相对竖直方向旋转 +30°，与 X 丝面及 V 丝面联立解算二维命中点（x, y），有效消除高多重度重离子碰撞中的“鬼影点（Ghost Hits）”。',
    descEn: 'Tilted at +30° to combine with X and V planes for unambiguous 2D (x, y) hit reconstruction and ghost-hit suppression in high-multiplicity events.',
    specsZh: '立体倾角：+30°；双层错位排布消除左右模糊（Left-Right Ambiguity）',
    specsEn: 'Stereo angle: +30°; Staggered double layers resolve left-right ambiguity',
  },
  vPlane: {
    key: 'vPlane',
    color: '#f472b6',
    nameZh: 'V 立体丝面（-30° 倾斜丝层）',
    nameEn: 'V Stereo Wire Plane (-30° Tilt)',
    descZh: '丝向旋转 -30°，与 X/U 丝面构成完整 X-U-V 三维径迹约束，配合 266 nm 紫外激光标定的 R-T 关系实现高精度前向动量重建。',
    descEn: 'Tilted at -30°, completing the X-U-V stereo triplet calibrated via 266 nm UV laser R-T curves and Garfield++ drift simulations.',
    specsZh: '立体倾角：-30°；三站联立径迹残差准直（MWDC_alignment）',
    specsEn: 'Stereo angle: -30°; Track-based residual spatial alignment across MWDC1–3',
  },
  beamHole: {
    key: 'beamHole',
    color: '#ef4444',
    nameZh: '中央避束死区（Beam-Avoidance Dead Zone）',
    nameEn: 'Central Beam-Avoidance Dead Zone',
    descZh: 'CEE-MWDC 的标志性设计：在主重离子束流穿行中心预留非灵敏避束通道，避免高流强未反应主束流引起打火、空间电荷饱和与探测器老化。',
    descEn: 'Signature CEE-MWDC architecture: an inactive central beam-avoidance zone lets the high-intensity unreacted primary beam pass without saturating or damaging sense wires.',
    specsZh: '覆盖前向角 θ ≤ 15°；保护周边灵敏漂移单元稳定运行',
    specsEn: 'Covers forward θ ≤ 15° while protecting adjacent active drift cells',
  },
  fee: {
    key: 'fee',
    color: '#10b981',
    nameZh: '前端读出电子学（FEE / SCA & 触发接口）',
    nameEn: 'Front-End Electronics (FEE / SCA Readout)',
    descZh: '安装在框架四周的高密度前端放大、成形与波形采样电路板，实现纳秒级漂移时间（TDC）与电离能损（dE/dx）同步采集。',
    descEn: 'Perimeter high-density preamplifier, shaper, and waveform digitizer boards recording nanosecond drift times and dE/dx signals.',
    specsZh: '数千路读出通道；经批产验收测试接入 CEE 全局触发与 DAQ',
    specsEn: 'Thousands of readout channels integrated into CEE trigger & DAQ',
  },
};

export const Mwdc3DModel: React.FC = () => {
  const { lang, theme, t } = useApp();
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [exploded, setExploded] = useState(true);
  const [activeLayer, setActiveLayer] = useState<MwdcLayerKey>('xPlane');

  const explodedRef = useRef(true);
  const activeRef = useRef<MwdcLayerKey>('xPlane');
  const sceneRef = useRef<THREE.Scene | null>(null);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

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

    const camera = new THREE.PerspectiveCamera(36, mount.clientWidth / mount.clientHeight, 0.1, 160);
    camera.position.set(11.5, 6.2, 13.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 6;
    controls.maxDistance = 32;
    controls.update();

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const dir = new THREE.DirectionalLight(0xffffff, 1.3);
    dir.position.set(10, 14, 12);
    scene.add(dir);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.6);
    rim.position.set(-10, -6, -12);
    scene.add(rim);

    const root = new THREE.Group();
    scene.add(root);

    const W = 7.4;
    const H = 5.6;
    const HOLE_R = 0.72;

    interface LayerObj {
      key: MwdcLayerKey;
      group: THREE.Group;
      baseZ: number;
      explodedZ: number;
    }

    const layers: LayerObj[] = [];

    function makeFrameWithHole(color: number, opacity: number, thickness: number) {
      const shape = new THREE.Shape();
      shape.moveTo(-W / 2, -H / 2);
      shape.lineTo(W / 2, -H / 2);
      shape.lineTo(W / 2, H / 2);
      shape.lineTo(-W / 2, H / 2);
      shape.closePath();

      const innerW = W - 0.65;
      const innerH = H - 0.65;
      const hole = new THREE.Path();
      hole.moveTo(-innerW / 2, -innerH / 2);
      hole.lineTo(innerW / 2, -innerH / 2);
      hole.lineTo(innerW / 2, innerH / 2);
      hole.lineTo(-innerW / 2, innerH / 2);
      hole.closePath();
      shape.holes.push(hole);

      const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
      const mat = new THREE.MeshStandardMaterial({
        color,
        transparent: opacity < 1,
        opacity,
        roughness: 0.35,
        metalness: 0.45,
      });
      return new THREE.Mesh(geo, mat);
    }

    function makeWirePlane(angleDeg: number, wireColor: number, key: MwdcLayerKey) {
      const g = new THREE.Group();
      const frame = makeFrameWithHole(wireColor, 0.85, 0.16);
      frame.userData.layer = key;
      g.add(frame);

      // Subtle gas-cell translucent backdrop
      const planeMat = new THREE.MeshPhysicalMaterial({
        color: wireColor,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const backing = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.7, H - 0.7), planeMat);
      backing.position.z = 0.08;
      backing.userData.layer = key;
      g.add(backing);

      // Sense wires with central beam-hole avoidance
      const rad = THREE.MathUtils.degToRad(angleDeg);
      const dirX = Math.sin(rad);
      const dirY = Math.cos(rad);
      const perpX = Math.cos(rad);
      const perpY = -Math.sin(rad);

      const halfW = (W - 0.75) / 2;
      const halfH = (H - 0.75) / 2;
      const pts: THREE.Vector3[] = [];

      for (let d = -4.2; d <= 4.2; d += 0.34) {
        // Line: (d*perpX + t*dirX, d*perpY + t*dirY)
        const segPts: THREE.Vector3[] = [];
        for (let t = -4.5; t <= 4.5; t += 0.18) {
          const x = d * perpX + t * dirX;
          const y = d * perpY + t * dirY;
          const inBox = Math.abs(x) <= halfW && Math.abs(y) <= halfH;
          const outsideHole = Math.hypot(x, y) >= HOLE_R + 0.06;
          if (inBox && outsideHole) {
            segPts.push(new THREE.Vector3(x, y, 0.08));
          } else if (segPts.length >= 2) {
            pts.push(segPts[0], segPts[segPts.length - 1]);
            segPts.length = 0;
          } else {
            segPts.length = 0;
          }
        }
        if (segPts.length >= 2) {
          pts.push(segPts[0], segPts[segPts.length - 1]);
        }
      }

      const wireGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const wireMat = new THREE.LineBasicMaterial({ color: wireColor, transparent: true, opacity: 0.85 });
      g.add(new THREE.LineSegments(wireGeo, wireMat));

      return g;
    }

    // Layer 1: Front Mylar Window & Outer Al Frame
    const winFront = new THREE.Group();
    const alFrameF = makeFrameWithHole(0x94a3b8, 0.92, 0.2);
    alFrameF.userData.layer = 'window';
    winFront.add(alFrameF);
    const mylarMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.14,
      roughness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const mylarMesh = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.65, H - 0.65), mylarMat);
    mylarMesh.position.z = 0.1;
    mylarMesh.userData.layer = 'window';
    winFront.add(mylarMesh);
    root.add(winFront);
    layers.push({ key: 'window', group: winFront, baseZ: -0.65, explodedZ: -3.2 });

    // Layer 2: X Plane (0 deg)
    const xGroup = makeWirePlane(0, 0x38bdf8, 'xPlane');
    root.add(xGroup);
    layers.push({ key: 'xPlane', group: xGroup, baseZ: -0.25, explodedZ: -1.3 });

    // Layer 3: U Plane (+30 deg)
    const uGroup = makeWirePlane(30, 0xa855f7, 'uPlane');
    root.add(uGroup);
    layers.push({ key: 'uPlane', group: uGroup, baseZ: 0.15, explodedZ: 0.6 });

    // Layer 4: V Plane (-30 deg)
    const vGroup = makeWirePlane(-30, 0xf472b6, 'vPlane');
    root.add(vGroup);
    layers.push({ key: 'vPlane', group: vGroup, baseZ: 0.55, explodedZ: 2.5 });

    // Layer 5: FEE Electronics Perimeter Boards
    const feeGroup = new THREE.Group();
    const feeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.2, roughness: 0.4 });
    for (let i = -3; i <= 3; i++) {
      const bTop = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.14), feeMat);
      bTop.position.set(i * 0.95, H / 2 + 0.32, 0);
      bTop.userData.layer = 'fee';
      feeGroup.add(bTop);

      const bBot = bTop.clone();
      bBot.position.y = -(H / 2 + 0.32);
      bBot.userData.layer = 'fee';
      feeGroup.add(bBot);
    }
    root.add(feeGroup);
    layers.push({ key: 'fee', group: feeGroup, baseZ: 0.1, explodedZ: 3.8 });

    // Central Beam-Avoidance Pipe & Red Halo
    const beamGroup = new THREE.Group();
    const pipe = new THREE.Mesh(
      new THREE.CylinderGeometry(HOLE_R * 0.86, HOLE_R * 0.86, 8.6, 28, 1, true),
      new THREE.MeshPhysicalMaterial({
        color: 0xef4444,
        emissive: 0xdc2626,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.userData.layer = 'beamHole';
    beamGroup.add(pipe);

    const beamArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -4.5), 9.2, 0xef4444, 0.6, 0.28);
    beamGroup.add(beamArrow);
    root.add(beamGroup);

    // Example angled charged track passing through X/U/V with hit points
    const trackPts = [new THREE.Vector3(1.6, -1.2, -4.2), new THREE.Vector3(2.3, 0.8, 4.2)];
    const trackLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(trackPts),
      new THREE.LineBasicMaterial({ color: 0xfacc15 })
    );
    root.add(trackLine);

    // Raycaster for hover/click layer inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      for (const h of hits) {
        const k = h.object.userData.layer as MwdcLayerKey | undefined;
        if (k) {
          setActiveLayer(k);
          break;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    let factor = 1;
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
      const target = explodedRef.current ? 1 : 0;
      factor += (target - factor) * 0.08;

      for (const l of layers) {
        const z = l.baseZ + (l.explodedZ - l.baseZ) * factor;
        l.group.position.z = z;
        const isSel = activeRef.current === l.key;
        const targetScale = isSel ? 1.03 : 1.0;
        l.group.scale.x += (targetScale - l.group.scale.x) * 0.12;
        l.group.scale.y += (targetScale - l.group.scale.y) * 0.12;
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  const meta = MWDC_LAYERS[activeLayer];

  return (
    <div ref={containerRef} className="rounded-2xl glass-panel overflow-hidden shadow-xl bg-white dark:bg-[#070d1b] flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 px-4 py-3 bg-slate-50/70 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-700 dark:text-cyan-300">
          <Layers className="h-4 w-4" />
          <span>
            {t(
              'CEE-MWDC 多丝漂移室三维结构示意图（X / U / V 立体丝面 + 中央避束区）',
              'CEE-MWDC 3D Schematic (X / U / V Stereo Wire Planes + Central Beam-Avoidance Zone)'
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setExploded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-500 transition"
          >
            {exploded ? <Minimize2 className="h-3.5 w-3.5" /> : <Expand className="h-3.5 w-3.5" />}
            <span>{exploded ? t('合拢漂移室', 'Assemble Layers') : t('分层爆炸展开', 'Explode Layers')}</span>
          </button>
          <FullscreenButton targetRef={containerRef} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 relative">
          <div ref={mountRef} className="h-[430px] w-full cursor-grab active:cursor-grabbing" />
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-mono text-amber-300 backdrop-blur">
            {t('黄色斜线：带电粒子径迹穿透 X/U/V 丝面 · 红色通道：中央避束区', 'Yellow: Charged track crossing X/U/V planes · Red: Beam-avoidance hole')}
          </div>
        </div>

        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200/70 dark:border-slate-800 p-5 flex flex-col justify-between bg-white/50 dark:bg-slate-950/50">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: meta.color, boxShadow: `0 0 10px ${meta.color}` }}
              />
              <span className="text-xs font-mono uppercase text-slate-500 dark:text-slate-400">
                {t('MWDC 结构层解析', 'MWDC Layer Inspector')}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'zh' ? meta.nameZh : meta.nameEn}
            </h3>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? meta.descZh : meta.descEn}
            </p>

            <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 p-3 border border-slate-200/70 dark:border-slate-800 text-xs font-mono text-cyan-700 dark:text-cyan-300">
              {lang === 'zh' ? meta.specsZh : meta.specsEn}
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-slate-200/70 dark:border-slate-800">
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mb-2">
              <Info className="h-3 w-3" />
              <span>{t('点击切换查看各结构层：', 'Select MWDC layer:')}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(MWDC_LAYERS) as MwdcLayerKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setActiveLayer(k)}
                  className={`rounded-md px-2 py-1 text-[11px] font-mono transition ${
                    activeLayer === k
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {k === 'window'
                    ? 'Window'
                    : k === 'xPlane'
                    ? 'X (0°)'
                    : k === 'uPlane'
                    ? 'U (+30°)'
                    : k === 'vPlane'
                    ? 'V (-30°)'
                    : k === 'beamHole'
                    ? 'Beam Hole'
                    : 'FEE'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
