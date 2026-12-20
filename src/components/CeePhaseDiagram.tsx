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
  density: string;
  enpgRole: boolean;
  route?: string;
  // SVG coordinates on the 640x360 T vs mu_B schematic
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  rot?: number;
  color: string;
  descZh: string;
  descEn: string;
}

const FACILITIES: FacilityPhaseInfo[] = [
  {
    id: 'cee',
    nameZh: 'HIRFL-CSR · CEE（本专题）',
    nameEn: 'HIRFL-CSR · CEE (Featured)',
    labZh: '中科院近物所 · 兰州',
    labEn: 'IMP, Lanzhou, China',
    energy: '0.3 – 1.1 GeV/u（固定靶）',
    density: '1 – 2.5 ρ₀',
    enpgRole: true,
    cx: 410,
    cy: 235,
    rx: 56,
    ry: 32,
    rot: -14,
    color: '#9333ea',
    descZh:
      '聚焦低温高重子密度核物质状态方程（EOS）、高密核对称能与轻核团簇产生；清华大学 ENPG 承担前向多丝漂移室（MWDC）研制、刻度与径迹重建。',
    descEn:
      'Probes high-baryon-density nuclear EOS, symmetry energy, and light-cluster production at 1–2.5 ρ₀. ENPG leads forward MWDC R&D, calibration, and tracking.',
  },
  {
    id: 'cshine',
    nameZh: 'HIRFL-RIBLL1 · CSHINE',
    nameEn: 'HIRFL-RIBLL1 · CSHINE',
    labZh: '清华大学 ENPG · 兰州',
    labEn: 'Tsinghua ENPG at HIRFL-RIBLL1',
    energy: '25 – 50 MeV/u（费米能区）',
    density: '0.2 – 1.2 ρ₀',
    enpgRole: true,
    route: '/cshine',
    cx: 486,
    cy: 294,
    rx: 44,
    ry: 21,
    rot: -6,
    color: '#0284c7',
    descZh:
      '聚焦费米能区核液-气相变附近与次饱和密度核对称能、轻粒子与快中子飞米关联函数及硬韧致辐射短程关联（SRC）实验研究。',
    descEn:
      'Operates in the Fermi-energy regime near the nuclear liquid-gas phase transition, studying sub-saturation symmetry energy, nn/pp femtoscopy, and SRC via hard γ.',
  },
  {
    id: 'samurai',
    nameZh: 'RIKEN RIBF · SAMURAI / SπRIT',
    nameEn: 'RIKEN RIBF · SAMURAI / SπRIT',
    labZh: '日本理化学研究所 · 和光',
    labEn: 'RIKEN Nishina Center, Japan',
    energy: '200 – 350 MeV/u（放射性束）',
    density: '1 – 2 ρ₀',
    enpgRole: true,
    route: '/collaborations',
    cx: 454,
    cy: 266,
    rx: 46,
    ry: 24,
    rot: -10,
    color: '#0d9488',
    descZh:
      '利用高强度丰中子放射性束流（如 ¹³²Sn + ¹²⁴Sn）测量 π⁻/π⁺ 谱比、集体流与有效质量劈裂，ENPG 深度参与 SπRIT 与 SAMURAI 合作分析。',
    descEn:
      'Uses neutron-rich radioactive beams (e.g., ¹³²Sn + ¹²⁴Sn) to constrain symmetry energy slope L and nucleon effective masses; ENPG actively collaborates on SπRIT/SAMURAI.',
  },
  {
    id: 'star',
    nameZh: 'BNL · RHIC-STAR（能量扫描）',
    nameEn: 'BNL · RHIC-STAR (BES & FXT)',
    labZh: '美国布鲁克海文实验室',
    labEn: 'BNL, Upton, NY, USA',
    energy: '√s_NN = 3 – 200 GeV',
    density: '高 T / 跨临界区',
    enpgRole: true,
    route: '/collaborations',
    cx: 248,
    cy: 132,
    rx: 108,
    ry: 32,
    rot: 16,
    color: '#d97706',
    descZh:
      '覆盖高温度夸克-胶子等离子体（QGP）至固定靶高重子密度区间，搜寻 QCD 临界终点（CEP）并测量超子-核子关联（ENPG 参与 d-Λ 关联研究）。',
    descEn:
      'Spans high-temperature QGP to fixed-target high-μ_B regimes, searching for the QCD critical point and measuring hyperon-nucleon correlations (including d-Λ).',
  },
  {
    id: 'cbm',
    nameZh: 'FAIR · CBM / NICA · MPD',
    nameEn: 'FAIR · CBM & NICA · MPD',
    labZh: '德国 GSI / 俄罗斯 JINR',
    labEn: 'GSI Germany / JINR Russia',
    energy: '√s_NN = 2.5 – 11 GeV',
    density: '2 – 6 ρ₀',
    enpgRole: false,
    cx: 356,
    cy: 184,
    rx: 66,
    ry: 30,
    rot: -18,
    color: '#64748b',
    descZh:
      '国际新一代高重子密度重离子实验装置，与 CEE 在能区和重子密度覆盖上紧密衔接，共同探索强相互作用相变边界与致密核物质性质。',
    descEn:
      'Next-generation high-baryon-density heavy-ion facilities complementary to CEE in energy and density coverage along the QCD phase boundary.',
  },
];

export const CeePhaseDiagram: React.FC = () => {
  const { lang, t } = useApp();
  const [activeId, setActiveId] = useState<string>('cee');

  const active = FACILITIES.find((f) => f.id === activeId) || FACILITIES[0];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Interactive QCD Phase Diagram SVG */}
        <div className="lg:col-span-7 bg-[#0b101d] p-4 sm:p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <Compass className="h-3.5 w-3.5 text-purple-400" />
              <span>{t('核物质 QCD 相图与装置能区定位', 'Nuclear Matter Phase Diagram & Facility Map')}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              {t('点击椭圆查看装置详情', 'Click region to inspect')}
            </span>
          </div>

          <svg
            viewBox="0 0 640 360"
            className="w-full h-auto select-none"
            role="img"
            aria-label="QCD Phase Diagram Schematic"
          >
            {/* Subtle background regions */}
            <defs>
              <linearGradient id="qgpBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#0b101d" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect x="64" y="24" width="548" height="292" fill="url(#qgpBg)" rx="4" />

            {/* Axes */}
            <line x1="64" y1="316" x2="612" y2="316" stroke="#475569" strokeWidth="1.4" />
            <line x1="64" y1="316" x2="64" y2="24" stroke="#475569" strokeWidth="1.4" />
            {/* Axis arrowheads */}
            <polygon points="612,316 604,312 604,320" fill="#475569" />
            <polygon points="64,24 60,32 68,32" fill="#475569" />

            {/* Axis labels */}
            <text x="58" y="34" textAnchor="end" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              T (MeV)
            </text>
            <text x="56" y="102" textAnchor="end" fill="#64748b" fontSize="10" fontFamily="monospace">
              160
            </text>
            <text x="56" y="210" textAnchor="end" fill="#64748b" fontSize="10" fontFamily="monospace">
              80
            </text>
            <text x="56" y="318" textAnchor="end" fill="#64748b" fontSize="10" fontFamily="monospace">
              0
            </text>

            <text x="340" y="348" textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">
              {t('重子化学势 μ_B / 重子密度 ρ', 'Baryon Chemical Potential μ_B / Density ρ')}
            </text>
            <text x="64" y="332" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
              0
            </text>
            <text x="275" y="332" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
              ~400 MeV
            </text>
            <text x="480" y="332" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="monospace">
              ρ₀ (938 MeV)
            </text>

            {/* Phase Boundaries */}
            {/* Smooth crossover (dashed) */}
            <path
              d="M 64 102 Q 190 105 282 146"
              fill="none"
              stroke="#64748b"
              strokeWidth="1.6"
              strokeDasharray="5 4"
            />
            {/* First-order phase transition (solid) */}
            <path
              d="M 282 146 Q 385 198 446 316"
              fill="none"
              stroke="#94a3b8"
              strokeWidth="1.8"
            />
            {/* Critical End Point (CEP) */}
            <circle cx="282" cy="146" r="4.5" fill="#f8fafc" stroke="#9333ea" strokeWidth="2" />
            <text x="292" y="138" fill="#cbd5e1" fontSize="10" fontFamily="monospace">
              CEP?
            </text>

            {/* Nuclear Liquid-Gas transition curve */}
            <path
              d="M 482 316 Q 486 286 472 278"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <circle cx="472" cy="278" r="3" fill="#38bdf8" />

            {/* Region Annotations */}
            <text x="155" y="64" fill="#94a3b8" fontSize="12" fontWeight="600">
              {t('夸克-胶子等离子体 (QGP)', 'Quark-Gluon Plasma (QGP)')}
            </text>
            <text x="130" y="254" fill="#64748b" fontSize="11">
              {t('强子气体 (Hadron Gas)', 'Hadron Gas')}
            </text>
            <text x="530" y="294" textAnchor="middle" fill="#64748b" fontSize="10">
              {t('中子星 / 冷核物质', 'Neutron Stars')}
            </text>
            <text x="530" y="308" textAnchor="middle" fill="#475569" fontSize="9.5" fontFamily="monospace">
              (2–6 ρ₀)
            </text>

            {/* Interactive Facility Coverage Ellipses */}
            {FACILITIES.map((f) => {
              const isSel = f.id === activeId;
              return (
                <g
                  key={f.id}
                  transform={`translate(${f.cx}, ${f.cy}) rotate(${f.rot || 0})`}
                  onClick={() => setActiveId(f.id)}
                  className="cursor-pointer"
                >
                  <ellipse
                    cx={0}
                    cy={0}
                    rx={f.rx}
                    ry={f.ry}
                    fill={f.color}
                    fillOpacity={isSel ? 0.34 : 0.14}
                    stroke={f.color}
                    strokeWidth={isSel ? 2.2 : 1.1}
                  />
                  <text
                    x={0}
                    y={3}
                    textAnchor="middle"
                    transform={`rotate(${-(f.rot || 0)})`}
                    fill={isSel ? '#ffffff' : '#cbd5e1'}
                    fontSize={f.id === 'cee' ? '11.5' : '10'}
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

          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t(
                '注：本图为核物质相图教学示意图，各装置覆盖区段按束流能量与重子密度定性标绘。',
                'Schematic phase diagram illustrating qualitative beam-energy and baryon-density coverage of major facilities.'
              )}
            </span>
          </div>
        </div>

        {/* Right: Facility Selector & Physics Details */}
        <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800">
          <div className="pb-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('选择装置对比能区定位', 'Select Facility to Compare')}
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

            <div className="grid grid-cols-2 gap-3 py-2 border-y border-slate-100 dark:border-slate-900 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">{t('束流能区', 'Beam Energy')}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.energy}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">{t('探测重子密度', 'Baryon Density')}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {active.density}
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
