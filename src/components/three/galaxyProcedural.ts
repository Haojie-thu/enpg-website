import * as THREE from 'three';

export type AlumniBodyKind = 'whiteDwarf' | 'pulsar' | 'nebula' | 'starship' | 'station' | 'comet';

export const ALUMNI_BODY_MAP: Record<string, AlumniBodyKind> = {
  'wang-yijie': 'whiteDwarf',
  'si-dawei': 'pulsar',
  'zhang-boyuan': 'nebula',
  'zheng-kun': 'station',
  'cheng-wenjing': 'whiteDwarf',
  'qin-yuhao': 'station',
  'guo-dong': 'starship',
  'diao-xinyue': 'nebula',
  'guan-fenhai': 'station',
  'wu-qianghua': 'comet',
  'zhang-yan': 'whiteDwarf',
  'lv-liming': 'starship',
  'yan-weihua': 'comet',
};

export const ALUMNI_KIND_LABEL: Record<AlumniBodyKind, { zh: string; en: string }> = {
  whiteDwarf: { zh: '白矮星 · 已毕业校友', en: 'White Dwarf · Alumni' },
  pulsar: { zh: '脉冲星 · 已毕业校友', en: 'Pulsar · Alumni' },
  nebula: { zh: '蟹状星云 · 已毕业校友', en: 'Crab Nebula · Alumni' },
  starship: { zh: '深空探索飞船 · 已毕业校友', en: 'Deep-Space Probe · Alumni' },
  station: { zh: '轨道空间站 · 已毕业校友', en: 'Orbital Station · Alumni' },
  comet: { zh: '深空彗星 · 已毕业校友', en: 'Deep-Space Comet · Alumni' },
};

// Fast pure-integer 2D hash (avoids slow Math.sin per octave/pixel)
function hash2d(x: number, y: number, seed: number): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h = h ^ (h >>> 16);
  return (h >>> 0) / 4294967296;
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2d(ix, iy, seed);
  const b = hash2d(ix + 1, iy, seed);
  const c = hash2d(ix, iy + 1, seed);
  const d = hash2d(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, seed: number, octaves = 5): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * smoothNoise(x * freq, y * freq, seed + i * 19.3);
    freq *= 2.04;
    amp *= 0.5;
  }
  return val;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function createGlowSpriteTexture(
  innerHex: string,
  midHex: string,
  outerHex: string
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerHex);
  grad.addColorStop(0.22, midHex);
  grad.addColorStop(0.55, outerHex);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCosmicBackdropTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#02040e');
  base.addColorStop(0.5, '#060c1f');
  base.addColorStop(1, '#02040c');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  const clouds = [
    { x: 0.22, y: 0.42, rx: 0.28, c1: 'rgba(37, 99, 235, 0.20)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.48, y: 0.52, rx: 0.34, c1: 'rgba(109, 40, 217, 0.18)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.74, y: 0.44, rx: 0.28, c1: 'rgba(14, 165, 233, 0.16)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.36, y: 0.62, rx: 0.24, c1: 'rgba(219, 39, 119, 0.13)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.64, y: 0.36, rx: 0.22, c1: 'rgba(217, 119, 6, 0.11)', c2: 'rgba(15, 23, 42, 0)' },
    { x: 0.88, y: 0.58, rx: 0.24, c1: 'rgba(99, 102, 241, 0.16)', c2: 'rgba(15, 23, 42, 0)' },
  ];
  for (const cl of clouds) {
    const cx = cl.x * w;
    const cy = cl.y * h;
    const r = cl.rx * w;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    grad.addColorStop(0, cl.c1);
    grad.addColorStop(1, cl.c2);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * w;
    const bandCenter = h * (0.48 + 0.14 * Math.sin((x / w) * Math.PI * 2));
    const spread = (Math.random() - 0.5) * (Math.random() < 0.7 ? h * 0.24 : h * 0.85);
    const y = Math.max(0, Math.min(h - 1, bandCenter + spread));
    const r = Math.random() * 1.05;
    const alpha = 0.14 + Math.random() * 0.42;
    ctx.fillStyle = `rgba(226, 238, 255, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFlareTexture(tint: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;

  const core = ctx.createRadialGradient(half, half, 0, half, half, half * 0.42);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.35, tint);
  core.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  const hGrad = ctx.createLinearGradient(0, half, size, half);
  hGrad.addColorStop(0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.5, 'rgba(255,255,255,0.92)');
  hGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, half - 1.5, size, 3);

  const vGrad = ctx.createLinearGradient(half, 0, half, size);
  vGrad.addColorStop(0, 'rgba(255,255,255,0)');
  vGrad.addColorStop(0.5, 'rgba(255,255,255,0.92)');
  vGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(half - 1.5, 0, 3, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRealisticPlanetMaps(
  kind: 'gas' | 'terrestrial' | 'ice' | 'desert',
  palette: [string, string, string, string],
  seed: number
): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const w = 256;
  const h = 128;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = w;
  albedoCanvas.height = h;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(w, h);
  const aData = aImg.data;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;
  const bImg = bCtx.createImageData(w, h);
  const bData = bImg.data;

  const c0 = hexToRgb(palette[0]);
  const c1 = hexToRgb(palette[1]);
  const c2 = hexToRgb(palette[2]);
  const c3 = hexToRgb(palette[3]);

  // Precompute longitude trig once (eliminates 65k Math.cos/Math.sin calls per planet)
  const cosTable = new Float32Array(w);
  const sinTable = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const u = (x / w) * Math.PI * 2;
    cosTable[x] = Math.cos(u) * 2.1;
    sinTable[x] = Math.sin(u) * 2.1;
  }

  for (let y = 0; y < h; y++) {
    const v = y / h;
    const lat = Math.abs(v - 0.5) * 2;
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const cx = cosTable[x];
      const sx = sinTable[x];
      let val = 0.5;
      let elev = 0.5;

      if (kind === 'gas') {
        const warp = fbm(cx * 1.1 + 3.1, sx * 1.1 + v * 7.2, seed, 3);
        const micro = fbm(cx * 3.4 + 9.2, sx * 3.4 + v * 16.0, seed + 41, 2);
        const jet = Math.sin((v * 14 + warp * 1.8) * Math.PI) * 0.5 + 0.5;
        val = jet * 0.65 + warp * 0.22 + micro * 0.13;
        elev = val * 0.4 + 0.3;
      } else if (kind === 'terrestrial') {
        const cont = fbm(cx * 1.3 + 2.0, sx * 1.3 + v * 4.4, seed, 3);
        const detail = fbm(cx * 4.5 + 7.4, sx * 4.5 + v * 11.0, seed + 29, 2);
        const hVal = cont * 0.78 + detail * 0.22;
        if (lat > 0.84 + (detail - 0.5) * 0.12) {
          val = 0.96;
          elev = 0.72;
        } else {
          val = hVal;
          elev = hVal > 0.48 ? 0.5 + (hVal - 0.48) * 1.4 : 0.25;
        }
      } else if (kind === 'ice') {
        const ridge = Math.abs(fbm(cx * 2.0 + 4.3, sx * 2.0 + v * 6.2, seed, 3) - 0.5) * 2;
        const frost = fbm(cx * 4.2 + 12.1, sx * 4.2 + v * 10.4, seed + 57, 2);
        val = (1 - ridge) * 0.65 + frost * 0.35;
        elev = ridge * 0.8 + frost * 0.2;
      } else {
        const base = fbm(cx * 1.8 + 5.1, sx * 1.8 + v * 5.2, seed, 3);
        const crater = fbm(cx * 5.6 + 13.7, sx * 5.6 + v * 13.0, seed + 73, 2);
        val = base * 0.7 + crater * 0.3;
        elev = Math.min(1, Math.max(0, base * 0.55 + crater * 0.45));
      }

      // Inline color lerp (zero per-pixel array allocations)
      let pA = c0;
      let pB = c1;
      let k = 0;
      if (val < 0.33) {
        pA = c0;
        pB = c1;
        k = val <= 0 ? 0 : val / 0.33;
      } else if (val < 0.66) {
        pA = c1;
        pB = c2;
        k = (val - 0.33) / 0.33;
      } else {
        pA = c2;
        pB = c3;
        k = val >= 1 ? 1 : (val - 0.66) / 0.34;
      }

      const idx = (rowOff + x) * 4;
      aData[idx] = (pA[0] + (pB[0] - pA[0]) * k + 0.5) | 0;
      aData[idx + 1] = (pA[1] + (pB[1] - pA[1]) * k + 0.5) | 0;
      aData[idx + 2] = (pA[2] + (pB[2] - pA[2]) * k + 0.5) | 0;
      aData[idx + 3] = 255;

      const bByte = elev <= 0 ? 0 : elev >= 1 ? 255 : (elev * 255 + 0.5) | 0;
      bData[idx] = bByte;
      bData[idx + 1] = bByte;
      bData[idx + 2] = bByte;
      bData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

export function createRingTexture(tintHex: string): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  const [r, g, b] = hexToRgb(tintHex);
  for (let x = 0; x < size; x++) {
    const t = x / size;
    const edge = Math.pow(Math.sin(t * Math.PI), 0.6);
    const cassini = t > 0.57 && t < 0.63 ? 0.08 : 1;
    const encke = t > 0.82 && t < 0.84 ? 0.15 : 1;
    const ringlets = 0.5 + 0.35 * Math.sin(t * 140) + 0.15 * Math.cos(t * 37);
    const alpha = Math.max(0, Math.min(0.84, edge * cassini * encke * ringlets * 0.78));
    ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
    ctx.fillRect(x, 0, 1, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAccretionDiskTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size / 2;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const cHot = hexToRgb('#fffbeb');
  const cGold = hexToRgb('#fb923c');
  const cDeep = hexToRgb('#7c2d12');

  for (let y = 0; y < size; y++) {
    const dy = (y - half) / half;
    const rowOff = y * size;
    for (let x = 0; x < size; x++) {
      const dx = (x - half) / half;
      const distSq = dx * dx + dy * dy;
      const idx = (rowOff + x) * 4;
      if (distSq < 0.1089 || distSq > 0.9604) {
        data[idx + 3] = 0;
        continue;
      }
      const dist = Math.sqrt(distSq);
      const norm = (dist - 0.33) / 0.65;
      const angle = Math.atan2(dy, dx);
      const swirl1 = Math.sin(angle * 4 + dist * 26) * 0.5 + 0.5;
      const swirl2 = Math.sin(angle * 11 - dist * 42) * 0.5 + 0.5;
      const intensity = (1 - norm) * (0.6 + swirl1 * 0.25 + swirl2 * 0.2);
      const pA = norm < 0.32 ? cHot : cGold;
      const pB = norm < 0.32 ? cGold : cDeep;
      const k = norm < 0.32 ? norm / 0.32 : (norm - 0.32) / 0.68;
      const alpha = Math.pow(Math.sin(norm * Math.PI), 0.7) * Math.min(1, intensity * 1.4);
      data[idx] = (pA[0] + (pB[0] - pA[0]) * k + 0.5) | 0;
      data[idx + 1] = (pA[1] + (pB[1] - pA[1]) * k + 0.5) | 0;
      data[idx + 2] = (pA[2] + (pB[2] - pA[2]) * k + 0.5) | 0;
      data[idx + 3] = alpha <= 0 ? 0 : alpha >= 1 ? 255 : (alpha * 255 + 0.5) | 0;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStarPhotosphereMaterial(
  coreHex: string,
  midHex: string,
  darkHex: string,
  seed: number
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: seed },
      uOpacity: { value: 1.0 },
      uCore: { value: new THREE.Color(coreHex) },
      uMid: { value: new THREE.Color(midHex) },
      uDark: { value: new THREE.Color(darkHex) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewDir;
      void main() {
        vPos = position;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uSeed;
      uniform float uOpacity;
      uniform vec3 uCore;
      uniform vec3 uMid;
      uniform vec3 uDark;
      varying vec3 vNormal;
      varying vec3 vPos;
      varying vec3 vViewDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float noise3d(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }
      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise3d(p);
          p = p * 2.05 + vec3(1.7, -1.2, 0.9);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 p = normalize(vPos) * 2.8 + vec3(uSeed * 0.31);
        float n1 = fbm3(p + vec3(uTime * 0.12, -uTime * 0.08, uTime * 0.06));
        float n2 = fbm3(p * 2.2 - vec3(uTime * 0.18, uTime * 0.1, -uTime * 0.14));
        float plasma = clamp(n1 * 0.62 + n2 * 0.45, 0.0, 1.0);
        float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
        float limb = pow(1.0 - ndotv, 2.2);

        vec3 col = mix(uDark, uMid, smoothstep(0.18, 0.68, plasma));
        col = mix(col, uCore, smoothstep(0.55, 0.92, plasma) * 0.92);
        col += uCore * limb * 0.42;
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
  });
}

export function createAtmosphereMaterial(colorHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: 0.72 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float rim = pow(clamp(0.65 - dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0), 2.6);
        gl_FragColor = vec4(uColor, rim * uIntensity);
      }
    `,
  });
}

export function buildAlumniCelestialBody(
  kind: AlumniBodyKind,
  memberId: string,
  softDotTex: THREE.CanvasTexture,
  flareTex: THREE.CanvasTexture
): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
  spinTarget?: THREE.Object3D;
  nebulaMat?: THREE.PointsMaterial;
  alignToVelocity?: boolean;
} {
  const group = new THREE.Group();
  let spinTarget: THREE.Object3D | undefined;
  let nebulaMat: THREE.PointsMaterial | undefined;
  let alignToVelocity = false;

  if (kind === 'whiteDwarf') {
    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xf0f9ff })
    );
    group.add(core);
    const flare = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    flare.scale.set(2.4, 2.4, 1);
    group.add(flare);
  } else if (kind === 'pulsar') {
    const pivot = new THREE.Group();
    pivot.rotation.z = 0.55;
    group.add(pivot);
    spinTarget = pivot;

    pivot.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 20, 20),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      )
    );

    const jetMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const jetTop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.2, 12, 1, true), jetMat);
    jetTop.position.y = 1.1;
    jetTop.rotation.x = Math.PI;
    pivot.add(jetTop);

    const jetBot = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.2, 12, 1, true), jetMat);
    jetBot.position.y = -1.1;
    pivot.add(jetBot);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.025, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);
  } else if (kind === 'nebula') {
    const count = 150;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cInner = new THREE.Color('#67e8f9');
    const cMid = new THREE.Color('#c084fc');
    const cOuter = new THREE.Color('#fb7185');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.75) * 1.15;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const fil = 1 + 0.25 * Math.sin(th * 3 + ph * 2);
      pos[i * 3] = r * fil * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * 0.75 * Math.cos(ph);
      pos[i * 3 + 2] = r * fil * Math.sin(ph) * Math.sin(th);

      const t = r / 1.15;
      if (t < 0.45) tmp.copy(cInner).lerp(cMid, t / 0.45);
      else tmp.copy(cMid).lerp(cOuter, (t - 0.45) / 0.55);
      col[i * 3] = tmp.r;
      col[i * 3 + 1] = tmp.g;
      col[i * 3 + 2] = tmp.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    nebulaMat = new THREE.PointsMaterial({
      size: 0.34,
      map: softDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pts = new THREE.Points(geo, nebulaMat);
    group.add(pts);
    spinTarget = pts;

    group.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 12),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      )
    );
  } else if (kind === 'starship') {
    alignToVelocity = true;
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.78,
      roughness: 0.28,
      emissive: 0x1e293b,
      emissiveIntensity: 0.35,
    });
    const panelMat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.55,
      roughness: 0.25,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.45,
    });

    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.05, 12), hullMat);
    fuselage.rotation.x = Math.PI / 2;
    group.add(fuselage);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 12), hullMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.z = 0.7;
    group.add(nose);

    const dish = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.04, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, metalness: 0.8, roughness: 0.25 })
    );
    dish.position.set(0, 0.24, 0.15);
    dish.rotation.x = 0.4;
    group.add(dish);

    const wings = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.03, 0.36), panelMat);
    wings.position.z = -0.05;
    group.add(wings);

    const engine = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    engine.position.z = -0.58;
    group.add(engine);
  } else if (kind === 'station') {
    const pivot = new THREE.Group();
    pivot.rotation.x = 0.5;
    group.add(pivot);
    spinTarget = pivot;

    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.72,
      roughness: 0.32,
      emissive: 0x334155,
      emissiveIntensity: 0.35,
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 32), metalMat);
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);

    pivot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.78, 12), metalMat));
    pivot.add(new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.05), metalMat));
    pivot.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.22), metalMat));

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfde68a })
    );
    beacon.position.y = 0.42;
    pivot.add(beacon);
  } else {
    alignToVelocity = true;
    group.add(
      new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.32, 1),
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          roughness: 0.8,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.35,
        })
      )
    );

    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(0.3, 2.1, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    tail.rotation.x = Math.PI / 2;
    tail.position.z = -1.1;
    group.add(tail);
  }

  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 14, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.userData.target = { type: 'planet', id: memberId };
  group.add(hitMesh);

  return { group, hitMesh, spinTarget, nebulaMat, alignToVelocity };
}

/** Recursively dispose all WebGL geometries, materials, and textures in a Three.js scene */
export function disposeSceneResources(root: THREE.Object3D): void {
  const textures = new Set<THREE.Texture>();
  root.traverse((obj) => {
    const meshLike = obj as THREE.Mesh | THREE.Line | THREE.Points | THREE.Sprite;
    if ('geometry' in meshLike && meshLike.geometry) {
      meshLike.geometry.dispose();
    }
    if ('material' in meshLike && meshLike.material) {
      const mats = Array.isArray(meshLike.material) ? meshLike.material : [meshLike.material];
      mats.forEach((mat) => {
        Object.values(mat).forEach((val) => {
          if (val instanceof THREE.Texture) textures.add(val);
        });
        mat.dispose();
      });
    }
  });
  textures.forEach((tex) => tex.dispose());
}
