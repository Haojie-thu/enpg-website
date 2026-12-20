import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface FacilityPhaseInfo {
  id: string;
  nameZh: string;
  nameEn: string;
  labZh: string;
  labEn: string;
  energy: string;
  muBRange: string;
  tempRange: string;
  density: string;
  enpgRole: boolean;
  route?: string;
  // Physical coordinates: mu_B (MeV) in [0, 1600], T (MeV) in [0, 200]
  muBCenter: number;
  tCenter: number;
  rxMu: number;
  ryT: number;
  rotDeg?: number;
  color: string;
  descZh: string;
  descEn: string;
}

// Coordinate projection: mu_B in [0, 1600] MeV -> x in [68, 608], T in [0, 200] MeV -> y in [314, 28]
const MU_MAX = 1600;
const T_MAX = 200;
const X0 = 68;
const X1 = 608;
const Y0 = 314; // T = 0
const Y1 = 28; // T = 200 MeV

const toX = (muB: number) => X0 + (muB / MU_MAX) * (X1 - X0);
const toY = (T: number) => Y0 - (T / T_MAX) * (Y0 - Y1);
const dX = (dMu: number) => (dMu / MU_MAX) * (X1 - X0);
const dY = (dT: number) => (dT / T_MAX) * (Y0 - Y1);

const FACILITIES: FacilityPhaseInfo[] = [
  {
    id: 'cee',
    nameZh: 'HIRFL-CSR · CEE（本专题）',
    nameEn: 'HIRFL-CSR · CEE (Featured)',
    labZh: '中科院近物所 · 兰州',
    labEn: 'IMP, Lanzhou, China',
    energy: '0.3 – 1.1 GeV/u（√s_NN ≈ 2.0–2.4 GeV）',
    muBRange: '~760 – 900 MeV',
    tempRange: '~38 – 72 MeV',
    density: '1 – 2.5 ρ₀',
    enpgRole: true,
    muBCenter: 830,
    tCenter: 56,
    rxMu: 85,
    ryT: 17,
    rotDeg: 18,
    color: '#9333ea',
    descZh:
      '运行于高重子化学势低温区（√s_NN ≈ 2.0–2.4 GeV，重子密度 1–2.5 ρ₀），研究高密核物质状态方程（EOS）、核对称能与轻核团簇产生；ENPG 承担前向多丝漂移室（MWDC）研制、刻度与径迹重建。',
    descEn:
      'Operates in the high-μ_B, low-T regime (√s_NN ≈ 2.0–2.4 GeV, 1–2.5 ρ₀) to study dense nuclear EOS, symmetry energy, and light clusters. ENPG leads forward MWDC R&D, calibration, and tracking.',
  },
  {
    id: 'cshine',
    nameZh: 'HIRFL-RIBLL1 · CSHINE',
    nameEn: 'HIRFL-RIBLL1 · CSHINE',
    labZh: '清华大学 ENPG · 兰州',
    labEn: 'Tsinghua ENPG at HIRFL-RIBLL1',
    energy: '25 – 50 MeV/u（费米能区）',
    muBRange: '~890 – 945 MeV',
    tempRange: '~5 – 18 MeV',
    density: '0.2 – 1.2 ρ₀',
    enpgRole: true,
    route: '/cshine',
    muBCenter: 918,
    tCenter: 12,
    rxMu: 58,
    ryT: 9.5,
    rotDeg: 6,
    color: '#0284c7',
    descZh:
      '位于费米能区核液-气相变临界点（μ_B ≈ 923 MeV, T_c ≈ 15–20 MeV）附近，研究次饱和密度核对称能、轻粒子与快中子飞米关联函数及硬韧致辐射短程关联（SRC）。',
    descEn:
      'Operates near the nuclear liquid-gas phase transition (μ_B ≈ 923 MeV, T_c ≈ 15–20 MeV), studying sub-saturation symmetry energy, nn/pp femtoscopy, and SRC via hard γ.',
  },
  {
    id: 'samurai',
    nameZh: 'RIKEN RIBF · SAMURAI',
    nameEn: 'RIKEN RIBF · SAMURAI',
    labZh: '日本理化学研究所 · 和光',
    labEn: 'RIKEN Nishina Center, Japan',
    energy: '200 – 350 MeV/u（放射性束）',
    muBRange: '~855 – 930 MeV',
    tempRange: '~20 – 42 MeV',
    density: '1 – 1.8 ρ₀',
    enpgRole: true,
    route: '/collaborations',
    muBCenter: 892,
    tCenter: 31,
    rxMu: 62,
    ryT: 12,
    rotDeg: 14,
    color: '#0d9488',
    descZh:
      '依托日本理化学研究所放射性同位素束流工厂（RIBF）的 SAMURAI 大接收度超导谱仪，开展丰中子束与极化氘核重靶散射同位旋重取向效应（RDTM 2026）等合作研究。',
    descEn:
      'Uses the SAMURAI large-acceptance superconducting dipole at RIKEN RIBF; ENPG collaborates on deuteron isovector reorientation scattering studies (RDTM 2026).',
  },
  {
    id: 'cbm',
    nameZh: 'FAIR · CBM / NICA · MPD',
    nameEn: 'FAIR · CBM & NICA · MPD',
    labZh: '德国 GSI / 俄罗斯 JINR',
    labEn: 'GSI Germany / JINR Russia',
    energy: '√s_NN = 2.5 – 11 GeV',
    muBRange: '~360 – 780 MeV',
    tempRange: '~70 – 148 MeV',
    density: '2 – 6 ρ₀',
    enpgRole: false,
    muBCenter: 590,
    tCenter: 108,
    rxMu: 165,
    ryT: 23,
    rotDeg: 22,
    color: '#64748b',
    descZh:
      '国际新一代高重子密度重离子实验装置，在温度与重子化学势覆盖上紧接 CEE 高能端，面向强相互作用一阶相变边界与临界终点（CEP）探索。',
    descEn:
      'Next-generation high-baryon-density facilities extending immediately above CEE in energy, probing the putative QCD first-order phase boundary and critical end point.',
  },
  {
    id: 'star',
    nameZh: 'BNL · RHIC-STAR（BES & FXT）',
    nameEn: 'BNL · RHIC-STAR (BES & FXT)',
    labZh: '美国布鲁克海文实验室',
    labEn: 'BNL, Upton, NY, USA',
    energy: '√s_NN = 3 – 200 GeV',
    muBRange: '~20 – 750 MeV',
    tempRange: '~78 – 165 MeV',
    density: 'QGP 至高密固定靶',
    enpgRole: true,
    route: '/collaborations',
    muBCenter: 340,
    tCenter: 145,
    rxMu: 295,
    ryT: 18,
    rotDeg: 11,
    color: '#d97706',
    descZh:
      '能量扫描（BES）与固定靶（FXT）模式覆盖从低 μ_B 夸克-胶子等离子体到 μ_B ≈ 750 MeV 的广阔区段；ENPG 参与 STAR 奇异粒子关联研究（合作发表 PRL 2026 d-Λ 关联）。',
    descEn:
      'BES and fixed-target (FXT) modes span from low-μ_B QGP up to μ_B ≈ 750 MeV; ENPG participates in hyperon femtoscopy (d-Λ correlation in PRL 2026).',
  },
];

export const CeePhaseDiagram: React.FC = () => {
  const { lang, t } = useApp();
  const [activeId, setActiveId] = useState<string>('cee');

  const active = FACILITIES.find((f) => f.id === activeId) || FACILITIES[0];

  // Key physical landmarks in (mu_B, T)
  const cepX = toX(560);
  const cepY = toY(122);
  const lgX = toX(923); // Nuclear ground state mu_B ≈ m_N - B/A ≈ 923 MeV
  const lgTopY = toY(18); // Nuclear liquid-gas T_c ≈ 15-20 MeV

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Scientifically Calibrated (T, mu_B) QCD Phase Diagram */}
        <div className="lg:col-span-7 bg-[#0b101d] p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <Compass className="h-3.5 w-3.5 text-purple-400" />
              <span>{t('核物质 QCD 相图 (T - μ_B) 与装置覆盖区段', 'QCD Phase Diagram (T vs. μ_B) & Facility Coverage')}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              {t('点击椭圆查看装置详情', 'Click region to inspect')}
            </span>
          </div>

          <svg
            viewBox="0 0 640 365"
            className="w-full h-auto select-none"
            role="img"
            aria-label="QCD Phase Diagram (T vs baryon chemical potential)"
          >
            <defs>
              <linearGradient id="qgpBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#0b101d" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Plot area */}
            <rect x={X0} y={Y1} width={X1 - X0} height={Y0 - Y1} fill="url(#qgpBg)" rx="3" />

            {/* Subtle horizontal & vertical reference grid */}
            {[50, 100, 156].map((tv) => (
              <line
                key={`gt-${tv}`}
                x1={X0}
                y1={toY(tv)}
                x2={X1}
                y2={toY(tv)}
                stroke="#1e293b"
                strokeWidth="0.7"
                strokeDasharray="3 4"
              />
            ))}
            {[400, 923, 1200].map((mv) => (
              <line
                key={`gm-${mv}`}
                x1={toX(mv)}
                y1={Y1}
                x2={toX(mv)}
                y2={Y0}
                stroke={mv === 923 ? '#334155' : '#1e293b'}
                strokeWidth={mv === 923 ? '0.9' : '0.7'}
                strokeDasharray="3 4"
              />
            ))}

            {/* Axes */}
            <line x1={X0} y1={Y0} x2={X1 + 10} y2={Y0} stroke="#475569" strokeWidth="1.4" />
            <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 8} stroke="#475569" strokeWidth="1.4" />
            <polygon points={`${X1 + 10},${Y0} ${X1 + 2},${Y0 - 4} ${X1 + 2},${Y0 + 4}`} fill="#475569" />
            <polygon points={`${X0},${Y1 - 8} ${X0 - 4},${Y1} ${X0 + 4},${Y1}`} fill="#475569" />

            {/* Y-axis ticks (Temperature T in MeV) */}
            <text x={X0 - 8} y={Y1 - 2} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              T (MeV)
            </text>
            {[
              { t: 0, label: '0' },
              { t: 50, label: '50' },
              { t: 100, label: '100' },
              { t: 156, label: '156' },
            ].map((tk) => (
              <text
                key={tk.t}
                x={X0 - 8}
                y={toY(tk.t) + 3}
                textAnchor="end"
                fill={tk.t === 156 ? '#cbd5e1' : '#64748b'}
                fontSize="9.5"
                fontFamily="monospace"
              >
                {tk.label}
              </text>
            ))}

            {/* X-axis ticks (Baryon chemical potential mu_B in MeV) */}
            <text x={(X0 + X1) / 2} y="352" textAnchor="middle" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              {t('重子化学势 μ_B (MeV)', 'Baryon Chemical Potential μ_B (MeV)')}
            </text>
            {[
              { m: 0, label: '0' },
              { m: 400, label: '400' },
              { m: 923, label: '923 (ρ₀)' },
              { m: 1200, label: '1200' },
              { m: 1500, label: '1500' },
            ].map((tk) => (
              <text
                key={tk.m}
                x={toX(tk.m)}
                y={Y0 + 16}
                textAnchor="middle"
                fill={tk.m === 923 ? '#7dd3fc' : '#64748b'}
                fontSize="9.5"
                fontFamily="monospace"
              >
                {tk.label}
              </text>
            ))}

            {/* 1. Lattice QCD Smooth Crossover: (mu_B = 0, T_c ≈ 156 MeV) -> putative CEP */}
            <path
              d={`M ${toX(0)} ${toY(156)} Q ${toX(290)} ${toY(152)} ${cepX} ${cepY}`}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            <text x={toX(210)} y={toY(164)} fill="#64748b" fontSize="9.5" fontFamily="monospace">
              {t('平滑过渡 (Crossover)', 'Crossover')}
            </text>

            {/* 2. Putative QCD First-Order Phase Transition: CEP -> T=0 at mu_B ≈ 1320 MeV (> 923 MeV!) */}
            <path
              d={`M ${cepX} ${cepY} Q ${toX(1020)} ${toY(82)} ${toX(1320)} ${toY(0)}`}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="1.8"
            />
            <text
              x={toX(1105)}
              y={toY(64)}
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
              transform={`rotate(24 ${toX(1105)} ${toY(64)})`}
            >
              {t('一阶相变?', '1st-order?')}
            </text>

            {/* Putative Critical End Point (CEP) with theoretical uncertainty halo */}
            <circle cx={cepX} cy={cepY} r="14" fill="rgba(168, 85, 247, 0.14)" stroke="rgba(168, 85, 247, 0.4)" strokeDasharray="2 2" />
            <circle cx={cepX} cy={cepY} r="4" fill="#f8fafc" stroke="#9333ea" strokeWidth="1.8" />
            <text x={cepX + 12} y={cepY - 8} fill="#e2e8f0" fontSize="10" fontFamily="monospace">
              CEP?
            </text>

            {/* 3. Nuclear Liquid-Gas Phase Transition strictly at mu_B ≈ 923 MeV, T <= 18 MeV */}
            <line
              x1={lgX}
              y1={Y0}
              x2={lgX}
              y2={lgTopY}
              stroke="#38bdf8"
              strokeWidth="2.2"
            />
            <circle cx={lgX} cy={lgTopY} r="3.2" fill="#38bdf8" />
            <text x={lgX + 8} y={lgTopY - 2} fill="#7dd3fc" fontSize="9" fontFamily="monospace">
              {t('核液-气相变', 'Liquid-Gas')}
            </text>

            {/* 4. Neutron Star / Cold Dense Matter band at T ≈ 0, mu_B ≈ 950–1550 MeV */}
            <rect
              x={toX(960)}
              y={Y0 - 11}
              width={dX(580)}
              height="10"
              rx="3"
              fill="rgba(148, 163, 184, 0.18)"
              stroke="rgba(148, 163, 184, 0.45)"
              strokeWidth="0.9"
            />
            <text x={toX(1250)} y={Y0 - 16} textAnchor="middle" fill="#94a3b8" fontSize="9.5">
              {t('中子星 / 冷致密核物质', 'Neutron Stars / Cold Dense Matter')}
            </text>

            {/* Phase Region Labels */}
            <text x={toX(1060)} y={toY(172)} textAnchor="middle" fill="#94a3b8" fontSize="11.5" fontWeight="600">
              {t('夸克-胶子等离子体 (QGP)', 'Quark-Gluon Plasma (QGP)')}
            </text>
            <text x={toX(320)} y={toY(58)} textAnchor="middle" fill="#64748b" fontSize="11">
              {t('强子气体 (Hadron Gas)', 'Hadron Gas')}
            </text>

            {/* Interactive Facility Coverage Ellipses along the Heavy-Ion Evolution Band */}
            {FACILITIES.map((f) => {
              const isSel = f.id === activeId;
              const cx = toX(f.muBCenter);
              const cy = toY(f.tCenter);
              const rx = dX(f.rxMu);
              const ry = dY(f.ryT);
              return (
                <g
                  key={f.id}
                  transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${f.rotDeg || 0})`}
                  onClick={() => setActiveId(f.id)}
                  className="cursor-pointer"
                >
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={rx}
                    ry={ry}
                    fill={f.color}
                    fillOpacity={isSel ? 0.36 : 0.15}
                    stroke={f.color}
                    strokeWidth={isSel ? 2.2 : 1.15}
                  />
                  <text
                    x={0}
                    y={3.5}
                    textAnchor="middle"
                    transform={`rotate(${-(f.rotDeg || 0)})`}
                    fill={isSel ? '#ffffff' : '#cbd5e1'}
                    fontSize={f.id === 'cee' ? '11.5' : '9.8'}
                    fontWeight={isSel || f.id === 'cee' ? '700' : '500'}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {f.id === 'cee'
                      ? 'CEE'
                      : f.id === 'cshine'
                      ? 'CSHINE'
                      : f.id === 'samurai'
                      ? 'SAMURAI'
                      : f.id === 'star'
                      ? 'RHIC-STAR'
                      : 'CBM / MPD'}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-2 flex items-start gap-1.5 text-[11px] text-slate-500 leading-relaxed">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              {t(
                '注：教学示意图。格点 QCD 给出 μ_B = 0 处 T_c ≈ 156 MeV；核基态位于 μ_B ≈ 923 MeV（T_c ≈ 15–20 MeV 为核液-气相变）；CEP 与高密一阶相变线位置目前仍属理论预言与实验搜寻前沿。',
                'Schematic diagram: Lattice QCD gives T_c ≈ 156 MeV at μ_B = 0; nuclear ground state lies at μ_B ≈ 923 MeV (liquid-gas T_c ≈ 15–20 MeV); CEP and 1st-order transition locations remain under active investigation.'
              )}
            </span>
          </div>
        </div>

        {/* Right: Facility Selector & Physics Details */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800">
          <div className="pb-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('选择装置对比相图定位', 'Select Facility to Compare')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FACILITIES.map((f) => {
                const isSel = f.id === activeId;
                return (
                  <button
                    key={f.id}
                    onClick={() => setActiveId(f.id)}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition ${
                      isSel
                        ? 'bg-[#660874] text-white'
                        : 'border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    {f.id === 'cee'
                      ? 'CEE'
                      : f.id === 'cshine'
                      ? 'CSHINE'
                      : f.id === 'samurai'
                      ? 'SAMURAI'
                      : f.id === 'star'
                      ? 'RHIC-STAR'
                      : 'CBM / MPD'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="py-4 space-y-3 flex-1">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'zh' ? active.nameZh : active.nameEn}
                </h3>
                {active.enpgRole && (
                  <span className="shrink-0 text-[10px] font-mono font-semibold text-[#660874] dark:text-purple-300">
                    ENPG
                  </span>
                )}
              </div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'zh' ? active.labZh : active.labEn}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 py-2.5 border-y border-slate-100 dark:border-slate-900 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">{t('束流能区', 'Beam Energy')}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.energy}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">{t('重子密度', 'Baryon Density')}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.density}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">{t('典型 μ_B 区段', 'Typical μ_B')}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.muBRange}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">{t('典型温度 T', 'Typical T')}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.tempRange}
                </div>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? active.descZh : active.descEn}
            </p>
          </div>

          {active.route && (
            <div className="pt-4">
              <Link
                to={active.route}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#660874] dark:text-purple-300 hover:underline"
              >
                <span>{t('前往该实验专题页', 'Open Experiment Page')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
