import * as THREE from 'three';
import { SubsystemKey } from '../../data/cshineSubsystems';

export interface HitUnit {
  mesh: THREE.InstancedMesh;
  instanceId: number;
  baseColor: THREE.Color;
  worldPos: THREE.Vector3;
}

export interface ExplodableSubsystem {
  key: SubsystemKey;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  highlightMats: { mat: THREE.MeshStandardMaterial; baseEmissive: number }[];
  pickMeshes: THREE.Object3D[];
  guideLine: THREE.Line;
  guideMat: THREE.LineDashedMaterial;
}

export interface CshineRig {
  root: THREE.Group;
  chamberGroup: THREE.Group;
  parts: ExplodableSubsystem[];
  allPickMeshes: THREE.Object3D[];
  neutronUnits: HitUnit[];
  ssdtUnits: HitUnit[];
  rccUnits: HitUnit[];
  hegaUnits: HitUnit[];
  t0Units: HitUnit[];
  resetHitColors: () => void;
}

const dummy = new THREE.Object3D();

/**
 * Builds the CSHINE+ multi-detector spectrometer using InstancedMesh for all
 * repeated detector units (60 GNW blocks + 60 PMTs, 12 SSDTs, 48 RCC sectors,
 * 16 HEGA crystals + 16 PMTs, 4 T0 modules), cutting draw calls from ~480 to ~25.
 */
export function buildCshineRig(): CshineRig {
  const root = new THREE.Group();
  const parts: ExplodableSubsystem[] = [];

  const neutronUnits: HitUnit[] = [];
  const ssdtUnits: HitUnit[] = [];
  const rccUnits: HitUnit[] = [];
  const hegaUnits: HitUnit[] = [];
  const t0Units: HitUnit[] = [];

  function registerPart(
    key: SubsystemKey,
    group: THREE.Group,
    explodeOffset: THREE.Vector3,
    anchorLocal: THREE.Vector3,
    colorHex: number
  ) {
    const pickMeshes: THREE.Object3D[] = [];
    const highlightMats: { mat: THREE.MeshStandardMaterial; baseEmissive: number }[] = [];
    const seenMats = new Set<THREE.Material>();

    group.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.userData.subsystem = key;
        pickMeshes.push(m);
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && 'emissiveIntensity' in mat && !seenMats.has(mat)) {
          seenMats.add(mat);
          highlightMats.push({ mat, baseEmissive: mat.emissiveIntensity });
        }
      }
    });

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
      pickMeshes,
      guideLine,
      guideMat,
    });
  }

  // Beamline & Beam Direction Arrow (stationary reference)
  const beamLine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 22, 10),
    new THREE.MeshBasicMaterial({ color: 0x64748b })
  );
  beamLine.rotation.x = Math.PI / 2;
  beamLine.position.z = 1.5;
  root.add(beamLine);

  root.add(
    new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, -10.2),
      2.4,
      0xef4444,
      0.65,
      0.32
    )
  );

  // =========================================================
  // 1. TARGET & HIGH-VACUUM CHAMBER
  // =========================================================
  const targetGroup = new THREE.Group();
  root.add(targetGroup);

  const targetSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 18),
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.5,
      roughness: 0.3,
    })
  );
  targetGroup.add(targetSphere);

  // Slotted Baseplate
  const plateShape = new THREE.Shape();
  const plateR = 5.4;
  const slitHalf = 0.42;
  const slitAngle = Math.asin(slitHalf / plateR);
  plateShape.absarc(0, 0, plateR, -Math.PI / 2 + slitAngle, Math.PI * 1.5 - slitAngle, false);
  plateShape.lineTo(-slitHalf, -1.35);
  plateShape.absarc(0, 0, 1.4, -Math.PI / 2 - 0.3, Math.PI * 1.5 + 0.3, true);
  const basePlateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 32,
  });
  basePlateGeo.rotateX(Math.PI / 2);
  const basePlate = new THREE.Mesh(
    basePlateGeo,
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      emissive: 0x334155,
      emissiveIntensity: 0.05,
      roughness: 0.5,
      metalness: 0.4,
    })
  );
  basePlate.position.y = -2.25;
  targetGroup.add(basePlate);

  // Vacuum Chamber Shell (toggleable)
  const chamberGroup = new THREE.Group();
  chamberGroup.visible = false;
  chamberGroup.add(
    new THREE.Mesh(
      new THREE.CylinderGeometry(5.65, 5.65, 5.2, 40, 1, true),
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
  const ringGeo = new THREE.TorusGeometry(5.65, 0.06, 10, 48);
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5, roughness: 0.4 });
  const topRing = new THREE.Mesh(ringGeo, ringMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 2.6;
  chamberGroup.add(topRing);
  const botRing = topRing.clone();
  botRing.position.y = -2.6;
  chamberGroup.add(botRing);
  chamberGroup.position.y = 0.25;
  targetGroup.add(chamberGroup);

  registerPart('target', targetGroup, new THREE.Vector3(0, -3.2, 0), new THREE.Vector3(0, -2.2, 0), 0xef4444);

  // =========================================================
  // 2. FORWARD 3-RING RCC (48 sectors -> 3 InstancedMeshes)
  // =========================================================
  const rccGroup = new THREE.Group();
  rccGroup.position.set(0, 0, 3.65);
  root.add(rccGroup);

  const rccMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.1,
    roughness: 0.35,
    metalness: 0.3,
  });
  const rccRings = [
    { rIn: 0.56, rOut: 1.02, segs: 16, col: 0x1d4ed8 },
    { rIn: 1.06, rOut: 1.54, segs: 16, col: 0x2563eb },
    { rIn: 1.58, rOut: 2.08, segs: 16, col: 0x1e40af },
  ];

  for (const ring of rccRings) {
    const dPhi = (Math.PI * 2) / ring.segs;
    const segShape = new THREE.Shape();
    segShape.absarc(0, 0, ring.rOut, 0.025, dPhi - 0.025, false);
    segShape.absarc(0, 0, ring.rIn, dPhi - 0.025, 0.025, true);
    segShape.closePath();
    const segGeo = new THREE.ExtrudeGeometry(segShape, { depth: 0.28, bevelEnabled: false, curveSegments: 5 });
    const inst = new THREE.InstancedMesh(segGeo, rccMat, ring.segs);
    const baseCol = new THREE.Color(ring.col);
    const rMid = (ring.rIn + ring.rOut) / 2;

    for (let i = 0; i < ring.segs; i++) {
      const rotZ = i * dPhi;
      dummy.position.set(0, 0, 0);
      dummy.rotation.set(0, 0, rotZ);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      inst.setColorAt(i, baseCol);

      const midAngle = rotZ + dPhi / 2;
      rccUnits.push({
        mesh: inst,
        instanceId: i,
        baseColor: baseCol.clone(),
        worldPos: new THREE.Vector3(Math.cos(midAngle) * rMid, Math.sin(midAngle) * rMid, 3.65),
      });
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    rccGroup.add(inst);
  }
  registerPart('rcc', rccGroup, new THREE.Vector3(0, 0.6, 5.2), new THREE.Vector3(0, 0, 0), 0x3b82f6);

  // =========================================================
  // 3. 12 SSDT SILICON-STRIP TELESCOPES (2 InstancedMeshes)
  // =========================================================
  const ssdtGroup = new THREE.Group();
  root.add(ssdtGroup);

  const ssdtAzimuthsDeg = [34, 58, 82, -34, -58, -82];
  const ssdtElevsDeg = [-13, 18];
  const ssdtCount = ssdtAzimuthsDeg.length * ssdtElevsDeg.length;
  const R_SSDT = 3.55;

  const ssdtBodyGeo = new THREE.BoxGeometry(1.18, 1.18, 1.48);
  const ssdtBodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xdb2777,
    emissiveIntensity: 0.08,
    roughness: 0.36,
    metalness: 0.2,
  });
  const ssdtBodyInst = new THREE.InstancedMesh(ssdtBodyGeo, ssdtBodyMat, ssdtCount);

  const ssdtWinGeo = new THREE.BoxGeometry(0.92, 0.92, 0.08);
  const ssdtWinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.6 });
  const ssdtWinInst = new THREE.InstancedMesh(ssdtWinGeo, ssdtWinMat, ssdtCount);

  const ssdtBaseCol = new THREE.Color(0xf472b6);
  const winOffset = new THREE.Vector3(0, 0, 0.75);
  let sIdx = 0;

  for (const azDeg of ssdtAzimuthsDeg) {
    for (const elDeg of ssdtElevsDeg) {
      const az = THREE.MathUtils.degToRad(azDeg);
      const el = THREE.MathUtils.degToRad(elDeg);
      const pos = new THREE.Vector3(
        R_SSDT * Math.cos(el) * Math.sin(az),
        R_SSDT * Math.sin(el),
        R_SSDT * Math.cos(el) * Math.cos(az)
      );
      dummy.position.copy(pos);
      dummy.lookAt(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ssdtBodyInst.setMatrixAt(sIdx, dummy.matrix);
      ssdtBodyInst.setColorAt(sIdx, ssdtBaseCol);

      // Front window offset along local +Z
      const wPos = winOffset.clone().applyQuaternion(dummy.quaternion).add(pos);
      dummy.position.copy(wPos);
      dummy.updateMatrix();
      ssdtWinInst.setMatrixAt(sIdx, dummy.matrix);

      ssdtUnits.push({
        mesh: ssdtBodyInst,
        instanceId: sIdx,
        baseColor: ssdtBaseCol.clone(),
        worldPos: pos.clone(),
      });
      sIdx++;
    }
  }
  ssdtBodyInst.instanceMatrix.needsUpdate = true;
  if (ssdtBodyInst.instanceColor) ssdtBodyInst.instanceColor.needsUpdate = true;
  ssdtWinInst.instanceMatrix.needsUpdate = true;
  ssdtGroup.add(ssdtBodyInst, ssdtWinInst);

  registerPart('ssdt', ssdtGroup, new THREE.Vector3(0, 3.6, 0.6), new THREE.Vector3(0, 0.4, 2.2), 0xf472b6);

  // =========================================================
  // 4. T0 4-UNIT START-TIME ARRAY (2 InstancedMeshes)
  // =========================================================
  const t0Group = new THREE.Group();
  root.add(t0Group);

  const t0Positions: [number, number, number][] = [
    [-0.96, -0.58, -2.55],
    [-0.96, 0.46, -2.55],
    [0.96, -0.58, -2.55],
    [0.96, 0.46, -2.55],
  ];
  const t0BoxGeo = new THREE.BoxGeometry(0.92, 0.92, 0.96);
  const t0BoxMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.08,
    roughness: 0.32,
    metalness: 0.25,
  });
  const t0BoxInst = new THREE.InstancedMesh(t0BoxGeo, t0BoxMat, t0Positions.length);

  const t0PmtGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.65, 14);
  const t0PmtMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.35, metalness: 0.45 });
  const t0PmtInst = new THREE.InstancedMesh(t0PmtGeo, t0PmtMat, t0Positions.length);

  const t0BaseCol = new THREE.Color(0x38bdf8);
  t0Positions.forEach(([mx, my, mz], i) => {
    dummy.position.set(mx, my, mz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    t0BoxInst.setMatrixAt(i, dummy.matrix);
    t0BoxInst.setColorAt(i, t0BaseCol);

    dummy.position.set(mx, my, mz - 0.78);
    dummy.rotation.set(Math.PI / 2, 0, 0);
    dummy.updateMatrix();
    t0PmtInst.setMatrixAt(i, dummy.matrix);

    t0Units.push({
      mesh: t0BoxInst,
      instanceId: i,
      baseColor: t0BaseCol.clone(),
      worldPos: new THREE.Vector3(mx, my, mz),
    });
  });
  t0BoxInst.instanceMatrix.needsUpdate = true;
  if (t0BoxInst.instanceColor) t0BoxInst.instanceColor.needsUpdate = true;
  t0PmtInst.instanceMatrix.needsUpdate = true;
  t0Group.add(t0BoxInst, t0PmtInst);

  registerPart('t0', t0Group, new THREE.Vector3(0, 1.4, -4.4), new THREE.Vector3(0, 0, -2.6), 0x22d3ee);

  // =========================================================
  // 5. 60-UNIT GRANULAR NEUTRON WALL (GNW: 2 InstancedMeshes!)
  // =========================================================
  const gnwGroup = new THREE.Group();
  root.add(gnwGroup);

  const wallConfigs = [
    { azDeg: -42, dist: 12.6, yCenter: 0.35 },
    { azDeg: -70, dist: 12.6, yCenter: 0.35 },
    { azDeg: -102, dist: 12.6, yCenter: 0.35 },
  ];
  const cols = 5;
  const rows = 4;
  const pitch = 1.12;
  const totalNeutrons = wallConfigs.length * cols * rows;

  const nBlockGeo = new THREE.BoxGeometry(0.96, 0.96, 0.96);
  const nBlockMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x059669,
    emissiveIntensity: 0.08,
    roughness: 0.36,
    metalness: 0.22,
  });
  const nBlockInst = new THREE.InstancedMesh(nBlockGeo, nBlockMat, totalNeutrons);

  const nPmtGeo = new THREE.CylinderGeometry(0.28, 0.28, 1.05, 12);
  const nPmtMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.55 });
  const nPmtInst = new THREE.InstancedMesh(nPmtGeo, nPmtMat, totalNeutrons);

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.6 });
  const legGeo = new THREE.BoxGeometry(0.18, 5.2, 0.18);
  const barGeo = new THREE.BoxGeometry(5.85, 0.16, 0.18);
  const nBaseCol = new THREE.Color(0x10b981);

  const wallParent = new THREE.Object3D();
  const localPos = new THREE.Vector3();
  const localPmt = new THREE.Vector3();
  const pmtRotQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  let nIdx = 0;

  for (const wc of wallConfigs) {
    const az = THREE.MathUtils.degToRad(wc.azDeg);
    wallParent.position.set(Math.sin(az) * wc.dist, wc.yCenter, Math.cos(az) * wc.dist);
    wallParent.lookAt(0, wc.yCenter, 0);
    wallParent.updateMatrixWorld(true);

    // Lightweight steel frame per wall (4 meshes)
    const frameGrp = new THREE.Group();
    frameGrp.position.copy(wallParent.position);
    frameGrp.quaternion.copy(wallParent.quaternion);
    const legL = new THREE.Mesh(legGeo, frameMat);
    legL.position.set(-2.95, -2.0, -0.75);
    const legR = new THREE.Mesh(legGeo, frameMat);
    legR.position.set(2.95, -2.0, -0.75);
    const topBar = new THREE.Mesh(barGeo, frameMat);
    topBar.position.set(0, 2.35, -0.75);
    const botBar = new THREE.Mesh(barGeo, frameMat);
    botBar.position.set(0, -2.35, -0.75);
    frameGrp.add(legL, legR, topBar, botBar);
    gnwGroup.add(frameGrp);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lx = (c - (cols - 1) / 2) * pitch;
        const ly = (r - (rows - 1) / 2) * pitch;

        localPos.set(lx, ly, 0).applyMatrix4(wallParent.matrixWorld);
        dummy.position.copy(localPos);
        dummy.quaternion.copy(wallParent.quaternion);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        nBlockInst.setMatrixAt(nIdx, dummy.matrix);
        nBlockInst.setColorAt(nIdx, nBaseCol);

        localPmt.set(lx, ly, -0.95).applyMatrix4(wallParent.matrixWorld);
        dummy.position.copy(localPmt);
        dummy.quaternion.copy(wallParent.quaternion).multiply(pmtRotQ);
        dummy.updateMatrix();
        nPmtInst.setMatrixAt(nIdx, dummy.matrix);

        neutronUnits.push({
          mesh: nBlockInst,
          instanceId: nIdx,
          baseColor: nBaseCol.clone(),
          worldPos: localPos.clone(),
        });
        nIdx++;
      }
    }
  }
  nBlockInst.instanceMatrix.needsUpdate = true;
  if (nBlockInst.instanceColor) nBlockInst.instanceColor.needsUpdate = true;
  nPmtInst.instanceMatrix.needsUpdate = true;
  gnwGroup.add(nBlockInst, nPmtInst);

  registerPart('gnw', gnwGroup, new THREE.Vector3(-4.8, 0.8, 1.8), new THREE.Vector3(-10.5, 0.35, 3.2), 0x10b981);

  // =========================================================
  // 6. 4×4 HEGA HIGH-ENERGY GAMMA ARRAY (CsI(Tl) 7×7×25 cm³ + 3 Veto + Front Al Shield + Rear Pb)
  //    Scale: 1 scene unit = 10 cm (local +Z faces target, -Z faces rear)
  // =========================================================
  const hegaGroup = new THREE.Group();
  const hegaAz = THREE.MathUtils.degToRad(62);
  const hegaR = 9.8;
  hegaGroup.position.set(Math.sin(hegaAz) * hegaR, 0.15, Math.cos(hegaAz) * hegaR);
  hegaGroup.lookAt(0, 0.15, 0);
  hegaGroup.updateMatrixWorld(true);
  root.add(hegaGroup);

  const hegaFrameMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0x1e293b,
    emissiveIntensity: 0.08,
    roughness: 0.5,
    metalness: 0.55,
  });
  const hegaCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xea580c,
    emissiveIntensity: 0.14,
    roughness: 0.24,
    metalness: 0.25,
  });
  const hegaVetoMat = new THREE.MeshPhysicalMaterial({
    color: 0xf87171,
    emissive: 0xdc2626,
    emissiveIntensity: 0.12,
    transparent: true,
    opacity: 0.42,
    roughness: 0.18,
    metalness: 0.08,
    depthWrite: false,
  });
  const hegaAlShieldMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    emissive: 0x475569,
    emissiveIntensity: 0.06,
    roughness: 0.38,
    metalness: 0.65,
  });
  const hegaAlWinMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.16,
    roughness: 0.15,
    metalness: 0.4,
    depthWrite: false,
  });
  const hegaPbMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x0f172a,
    emissiveIntensity: 0.06,
    roughness: 0.62,
    metalness: 0.72,
  });

  // 4×4 CsI(Tl) crystal block housing: 28.3 × 28.3 × 25.0 cm³ -> 2.86 × 2.86 × 2.50 units
  hegaGroup.add(new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.86, 2.5), hegaFrameMat));

  const crysGeo = new THREE.BoxGeometry(0.68, 0.68, 0.22);
  const hPmtGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.82, 12);
  const crysInst = new THREE.InstancedMesh(crysGeo, hegaCrystalMat, 16);
  const hPmtInst = new THREE.InstancedMesh(hPmtGeo, nPmtMat, 16);
  const hegaBaseCol = new THREE.Color(0xf97316);

  let hIdx = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const px = (c - 1.5) * 0.71;
      const py = (r - 1.5) * 0.71;
      dummy.position.set(px, py, 1.2);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      crysInst.setMatrixAt(hIdx, dummy.matrix);
      crysInst.setColorAt(hIdx, hegaBaseCol);

      dummy.position.set(px, py, -1.68);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      hPmtInst.setMatrixAt(hIdx, dummy.matrix);

      const worldP = new THREE.Vector3(px, py, 1.2).applyMatrix4(hegaGroup.matrixWorld);
      hegaUnits.push({
        mesh: crysInst,
        instanceId: hIdx,
        baseColor: hegaBaseCol.clone(),
        worldPos: worldP,
      });
      hIdx++;
    }
  }
  crysInst.instanceMatrix.needsUpdate = true;
  if (crysInst.instanceColor) crysInst.instanceColor.needsUpdate = true;
  hPmtInst.instanceMatrix.needsUpdate = true;
  hegaGroup.add(crysInst, hPmtInst);

  // 3-sided PVT plastic-scintillator anti-coincidence veto paddles (5 cm thick × 25 cm deep; bottom open)
  //   Top (+Y): 34×5×25 cm³; Left/Right (±X): 5×21×25 cm³
  const vetoTopGeo = new THREE.BoxGeometry(3.4, 0.5, 2.5);
  const vetoSideGeo = new THREE.BoxGeometry(0.5, 2.1, 2.5);
  const vTop = new THREE.Mesh(vetoTopGeo, hegaVetoMat);
  vTop.position.set(0.355, 1.7, 0);
  const vRight = new THREE.Mesh(vetoSideGeo, hegaVetoMat);
  vRight.position.set(1.7, -0.355, 0);
  const vLeft = new THREE.Mesh(vetoSideGeo, hegaVetoMat);
  vLeft.position.set(-1.7, -0.61, 0);
  hegaGroup.add(vTop, vLeft, vRight);

  // Front Al collimator shield (40×40×1.5 cm³) with recessed 21×21 cm² thin (1 mm) Al window
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(-2.0, -2.0);
  shieldShape.lineTo(2.0, -2.0);
  shieldShape.lineTo(2.0, 2.0);
  shieldShape.lineTo(-2.0, 2.0);
  shieldShape.closePath();
  const winHole = new THREE.Path();
  winHole.moveTo(-1.05, -1.05);
  winHole.lineTo(-1.05, 1.05);
  winHole.lineTo(1.05, 1.05);
  winHole.lineTo(1.05, -1.05);
  winHole.closePath();
  shieldShape.holes.push(winHole);
  const frontShieldGeo = new THREE.ExtrudeGeometry(shieldShape, { depth: 0.15, bevelEnabled: false });
  const frontShield = new THREE.Mesh(frontShieldGeo, hegaAlShieldMat);
  frontShield.position.set(0, 0, 1.36);
  const frontWin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 0.025), hegaAlWinMat);
  frontWin.position.set(0, 0, 1.38);
  hegaGroup.add(frontShield, frontWin);

  // Rear 10 cm Pb backing block (28.3×28.3×10 cm³) behind rear PMTs
  const rearPb = new THREE.Mesh(new THREE.BoxGeometry(2.86, 2.86, 1.0), hegaPbMat);
  rearPb.position.set(0, 0, -2.65);
  hegaGroup.add(rearPb);

  registerPart('hega', hegaGroup, new THREE.Vector3(5.2, 1.8, -1.8), new THREE.Vector3(0, 0, 0), 0xf97316);

  const allHitUnits = [...neutronUnits, ...ssdtUnits, ...rccUnits, ...hegaUnits, ...t0Units];
  const uniqueHitMeshes = Array.from(new Set(allHitUnits.map((u) => u.mesh)));

  const resetHitColors = () => {
    for (const u of allHitUnits) {
      u.mesh.setColorAt(u.instanceId, u.baseColor);
    }
    for (const m of uniqueHitMeshes) {
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  };

  return {
    root,
    chamberGroup,
    parts,
    allPickMeshes: parts.flatMap((p) => p.pickMeshes),
    neutronUnits,
    ssdtUnits,
    rccUnits,
    hegaUnits,
    t0Units,
    resetHitColors,
  };
}
