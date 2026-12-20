import React, { useMemo, useState } from 'react';
import { Info, RotateCcw, Sliders } from 'lucide-react';
import { useApp } from '../context/AppContext';

// 6 staggered sense-wire layers in a 2D cross-section (units in mm)
const LAYER_Z = [30, 52, 74, 96, 118, 140]; // Z depth (mm)
const WIRE_PITCH = 10; // 10 mm cell pitch (±5 mm max drift distance)
const DRIFT_VELOCITY = 0.05; // 50 um/ns = 0.05 mm/ns (typical Ar/CO2 80:20)
const WIRES_PER_LAYER = 11; // centered around x = 0 (-50 to +50 mm)

// Deterministic small measurement noise (in mm) mimicking ~200 um spatial resolution
const LAYER_NOISE = [0.16, -0.21, 0.14, -0.18, 0.22, -0.13];

export const MwdcDriftDemo: React.FC = () => {
  const { t } = useApp();
  const [angleDeg, setAngleDeg] = useState(14); // Track incidence angle in degrees
  const [offsetX, setOffsetX] = useState(-3); // Track x-intercept at midplane (mm)
  const [withNoise, setWithNoise] = useState(true);

  const midZ = (LAYER_Z[0] + LAYER_Z[LAYER_Z.length - 1]) / 2;

  const { hits, fitSlope, fitIntercept, rmsUm } = useMemo(() => {
    const slope = Math.tan((angleDeg * Math.PI) / 180);
    const cosT = Math.cos((angleDeg * Math.PI) / 180);

    const computedHits = LAYER_Z.map((z, idx) => {
      // Stagger odd layers by half-cell (5 mm) to break left-right ambiguity
      const stagger = idx % 2 === 1 ? WIRE_PITCH / 2 : 0;
      const trackX = offsetX + slope * (z - midZ);

      // Nearest anode wire in this layer
      const wireIdx = Math.round((trackX - stagger) / WIRE_PITCH);
      const wireX = wireIdx * WIRE_PITCH + stagger;

      // Exact perpendicular drift distance to the nearest anode wire
      const signedDist = (trackX - wireX) * cosT;
      const trueR = Math.abs(signedDist);
      const measR = Math.max(
        0.15,
        Math.min(WIRE_PITCH / 2, trueR + (withNoise ? LAYER_NOISE[idx] : 0))
      );
      const driftTimeNs = measR / DRIFT_VELOCITY;

      // Tangent contact point on the measured isochrone circle (resolving left-right side)
      const side = signedDist >= 0 ? 1 : -1;
      const hitX = wireX + side * (measR / cosT);
      return {
        layer: idx + 1,
        z,
        wireX,
        trackX,
        trueR,
        measR,
        driftTimeNs,
        hitX,
      };
    });

    // Linear least-squares fit x = a + b*(z - midZ) over the 6 reconstructed hit points
    let sumZ = 0;
    let sumX = 0;
    let sumZZ = 0;
    let sumZX = 0;
    for (const h of computedHits) {
      const dz = h.z - midZ;
      sumZ += dz;
      sumX += h.hitX;
      sumZZ += dz * dz;
      sumZX += dz * h.hitX;
    }
    const n = computedHits.length;
    const denom = n * sumZZ - sumZ * sumZ || 1;
    const b = (n * sumZX - sumZ * sumX) / denom;
    const a = (sumX - b * sumZ) / n;

    // Residual RMS in micrometers
    const sqSum = computedHits.reduce((acc, h) => {
      const fitX = a + b * (h.z - midZ);
      const res = (fitX - h.hitX) * cosT;
      return acc + res * res;
    }, 0);
    const rms = Math.sqrt(sqSum / n) * 1000;

    return {
      hits: computedHits,
      fitSlope: b,
      fitIntercept: a,
      rmsUm: rms,
    };
  }, [angleDeg, midZ, offsetX, withNoise]);

  // World (mm) -> SVG (560 x 280) coordinate mapping
  const toSvgX = (xMm: number) => 280 + xMm * 4.4;
  const toSvgY = (zMm: number) => 24 + (zMm - 16) * 1.65;
  const mmToPx = 4.4;

  const trueSlope = Math.tan((angleDeg * Math.PI) / 180);
  const zTop = 16;
  const zBot = 156;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: 2D MWDC Cross-Section with Isochrone Circles */}
        <div className="lg:col-span-7 bg-[#0b101d] p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <Sliders className="h-3.5 w-3.5 text-sky-400" />
              <span>{t('MWDC 交错阳极丝单元 · 漂移等时圆与径迹拟合', 'Staggered Wire Cells · Isochrone Circles & Track Fit')}</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1 text-sky-300">
                <span className="inline-block w-3 h-0.5 bg-sky-400" />
                {t('真实径迹', 'True Track')}
              </span>
              <span className="inline-flex items-center gap-1 text-purple-300">
                <span className="inline-block w-3 h-0.5 bg-purple-400" />
                {t('拟合径迹', 'Fitted')}
              </span>
            </div>
          </div>

          <svg viewBox="0 0 560 280" className="w-full h-auto select-none">
            {/* Gas chamber frame */}
            <rect
              x="28"
              y="18"
              width="504"
              height="242"
              rx="6"
              fill="#0f172a"
              stroke="#334155"
              strokeWidth="1"
            />

            {/* Staggered anode wire planes */}
            {LAYER_Z.map((z, lIdx) => {
              const y = toSvgY(z);
              const stagger = lIdx % 2 === 1 ? WIRE_PITCH / 2 : 0;
              return (
                <g key={z}>
                  {/* Cathode plane boundary */}
                  <line
                    x1="34"
                    y1={y - 18}
                    x2="526"
                    y2={y - 18}
                    stroke="#1e293b"
                    strokeWidth="0.8"
                    strokeDasharray="3 4"
                  />
                  <text x="42" y={y + 3} fill="#64748b" fontSize="9.5" fontFamily="monospace">
                    L{lIdx + 1}
                  </text>
                  {/* Sense wires */}
                  {Array.from({ length: WIRES_PER_LAYER }, (_, wi) => {
                    const wxMm = (wi - 5) * WIRE_PITCH + stagger;
                    const cx = toSvgX(wxMm);
                    if (cx < 62 || cx > 515) return null;
                    return (
                      <circle
                        key={wi}
                        cx={cx}
                        cy={y}
                        r="2.1"
                        fill="#475569"
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Fired anode wires & Isochrone drift circles */}
            {hits.map((h) => {
              const cx = toSvgX(h.wireX);
              const cy = toSvgY(h.z);
              const rPx = h.measR * mmToPx;
              return (
                <g key={h.layer}>
                  {/* Drift isochrone circle */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={rPx}
                    fill="rgba(56, 189, 248, 0.12)"
                    stroke="#38bdf8"
                    strokeWidth="1.35"
                  />
                  {/* Fired sense wire */}
                  <circle cx={cx} cy={cy} r="3.2" fill="#fbbf24" />
                  {/* Reconstructed tangent hit */}
                  <circle cx={toSvgX(h.hitX)} cy={cy} r="2.6" fill="#e879f9" />
                </g>
              );
            })}

            {/* True incident particle trajectory */}
            <line
              x1={toSvgX(offsetX + trueSlope * (zTop - midZ))}
              y1={toSvgY(zTop)}
              x2={toSvgX(offsetX + trueSlope * (zBot - midZ))}
              y2={toSvgY(zBot)}
              stroke="#38bdf8"
              strokeWidth="1.4"
              strokeDasharray="5 3"
              opacity="0.75"
            />

            {/* Least-squares fitted trajectory */}
            <line
              x1={toSvgX(fitIntercept + fitSlope * (zTop - midZ))}
              y1={toSvgY(zTop)}
              x2={toSvgX(fitIntercept + fitSlope * (zBot - midZ))}
              y2={toSvgY(zBot)}
              stroke="#e879f9"
              strokeWidth="2.1"
            />
          </svg>

          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                '注：教学原理演示（假设 Ar/CO₂ 平均漂移速度 v_d = 50 μm/ns，丝间距 10 mm），非实测束流数据。交错半单元布丝用于消除左右歧义。',
                'Illustrative drift-cell demo (v_d = 50 μm/ns, 10 mm pitch; not measured beam data). Half-cell staggering resolves left-right ambiguity.'
              )}
            </span>
          </div>
        </div>

        {/* Right: Interactive Sliders & Drift Time Table */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {t('粒子径迹参数调节', 'Adjust Track Parameters')}
              </h3>
              <button
                onClick={() => {
                  setAngleDeg(14);
                  setOffsetX(-3);
                  setWithNoise(true);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('重置', 'Reset')}</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-600 dark:text-slate-400">{t('入射角 θ', 'Incidence Angle θ')}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">{angleDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-28}
                  max={28}
                  step={1}
                  value={angleDeg}
                  onChange={(e) => setAngleDeg(Number(e.target.value))}
                  className="w-full accent-[#660874]"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-600 dark:text-slate-400">{t('中心截距 x₀', 'Midplane Offset x₀')}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">{offsetX} mm</span>
                </div>
                <input
                  type="range"
                  min={-22}
                  max={22}
                  step={1}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-[#660874]"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer select-none text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={withNoise}
                  onChange={(e) => setWithNoise(e.target.checked)}
                  className="rounded accent-[#660874]"
                />
                <span>{t('叠加 ~200 μm 电子扩散与时间分辨涨落', 'Include ~200 μm diffusion & timing spread')}</span>
              </label>
            </div>
          </div>

          {/* Per-Layer Readout Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                {t('各丝层漂移读数', 'Per-Layer Drift Readout')}
              </span>
              <span className="font-mono font-semibold text-[#660874] dark:text-purple-300">
                {t('拟合残差 RMS', 'Fit RMS')}: {rmsUm.toFixed(0)} μm
              </span>
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-2.5 py-1.5">{t('丝层', 'Layer')}</th>
                    <th className="px-2.5 py-1.5">{t('击中丝 x', 'Wire x')}</th>
                    <th className="px-2.5 py-1.5">{t('漂移距 d', 'Drift d')}</th>
                    <th className="px-2.5 py-1.5">{t('漂移时间 t', 'Time t')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-900 text-slate-700 dark:text-slate-300">
                  {hits.map((h) => (
                    <tr key={h.layer}>
                      <td className="px-2.5 py-1">L{h.layer}</td>
                      <td className="px-2.5 py-1">{h.wireX.toFixed(1)} mm</td>
                      <td className="px-2.5 py-1">{h.measR.toFixed(2)} mm</td>
                      <td className="px-2.5 py-1 text-sky-600 dark:text-sky-400">{h.driftTimeNs.toFixed(1)} ns</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
