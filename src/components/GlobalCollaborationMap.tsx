import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface CollabSite {
  id: string;
  nameZh: string;
  nameEn: string;
  locationZh: string;
  locationEn: string;
  coordText: string;
  lon360: number; // East longitude in [0, 360) for Pacific-centered map
  lat: number; // Latitude in [-60, 80]
  roleZh: string;
  roleEn: string;
  descZh: string;
  descEn: string;
  color: string;
  route?: string;
  anchorId?: string;
}

const SITES: CollabSite[] = [
  {
    id: 'tsinghua',
    nameZh: '清华大学 ENPG（课题组本部）',
    nameEn: 'Tsinghua University ENPG (Home Lab)',
    locationZh: '中国 · 北京',
    locationEn: 'Beijing, China',
    coordText: '39.9°N, 116.3°E',
    lon360: 116.3,
    lat: 39.9,
    roleZh: '探测器研制 · 数据分析 · 物理模拟',
    roleEn: 'Detector R&D · Analysis · Simulation',
    descZh:
      '实验核物理课题组（ENPG）本部，开展硅条望远镜、中子墙、高能 γ 阵列与 MWDC 探测器研制、激光刻度测试、CSHINEroot 软件开发及核对称能与关联函数研究。',
    descEn:
      'ENPG home laboratory at Tsinghua University for detector R&D (SSD, neutron wall, HEGA, MWDC), laser calibration, software frameworks, and nuclear physics analysis.',
    color: '#9333ea',
    route: '/people',
  },
  {
    id: 'hirfl',
    nameZh: '兰州 HIRFL · CSHINE & CEE',
    nameEn: 'Lanzhou HIRFL · CSHINE & CEE',
    locationZh: '中国 · 甘肃兰州（中科院近物所）',
    locationEn: 'Lanzhou, China (IMP, CAS)',
    coordText: '36.1°N, 103.8°E',
    lon360: 103.8,
    lat: 36.1,
    roleZh: 'CSHINE 束流实验 · CEE-MWDC 外靶谱仪',
    roleEn: 'CSHINE Beam Runs · CEE-MWDC Spectrometer',
    descZh:
      '依托兰州重离子研究装置（HIRFL-RIBLL1 与 HIRFL-CSR），部署运行 ENPG 研制的 CSHINE 谱仪，并深度参与国家重大科研仪器 CEE 前向 MWDC 研制与束流实验。',
    descEn:
      'Hosts ENPG’s CSHINE spectrometer at HIRFL-RIBLL1 and the CEE external-target spectrometer at HIRFL-CSR where ENPG leads forward MWDC development.',
    color: '#0284c7',
    route: '/cshine',
  },
  {
    id: 'trident',
    nameZh: '南海深海 · 海洋中微子（TRIDENT）',
    nameEn: 'South China Sea · TRIDENT Neutrino',
    locationZh: '中国 · 南海深海选址海域',
    locationEn: 'South China Sea (~3.5 km depth)',
    coordText: '17.4°N, 114.0°E',
    lon360: 114.0,
    lat: 17.4,
    roleZh: '深海切伦科夫模拟 · GNN 重建',
    roleEn: 'Deep-Sea Cherenkov Sim · GNN Recon',
    descZh:
      '依托深海天然透明水体，开展大气中微子振荡灵敏度、太阳与反中微子定向探测模拟及图神经网络重建研究。',
    descEn:
      'Leverages deep seawater as a Cherenkov medium for atmospheric neutrino oscillation studies, directional solar/antineutrino simulations, and GNN event reconstruction.',
    color: '#0ea5e9',
    route: '/neutrino',
  },
  {
    id: 'samurai',
    nameZh: '日本理化所 RIKEN · SAMURAI / SπRIT',
    nameEn: 'RIKEN RIBF · SAMURAI & SπRIT',
    locationZh: '日本 · 埼玉县和光市',
    locationEn: 'Wako, Saitama, Japan',
    coordText: '35.8°N, 139.6°E',
    lon360: 139.6,
    lat: 35.8,
    roleZh: '丰中子束对称能 · 有效质量 · 双 π HBT',
    roleEn: 'RI-Beam E_sym · Effective Mass · 2π HBT',
    descZh:
      '依托 RIKEN RIBF 放射性束流工厂的 SAMURAI 超导磁铁与 SπRIT 时间投影室，开展丰中子 Sn+Sn 碰撞 π 谱比（PRL 2021）、集体流有效质量（PLB 2024）与双 π 关联合作研究。',
    descEn:
      'Collaborates at RIKEN RIBF with SAMURAI and SπRIT TPC on neutron-rich Sn+Sn collisions, probing symmetry energy (PRL 2021), effective masses (PLB 2024), and two-pion HBT (PLB 2025).',
    color: '#0d9488',
    anchorId: 'samurai',
  },
  {
    id: 'star',
    nameZh: '美国布鲁克海文 BNL · RHIC-STAR',
    nameEn: 'BNL · RHIC-STAR Collaboration',
    locationZh: '美国 · 纽约长岛',
    locationEn: 'Upton, New York, USA',
    coordText: '40.9°N, 72.9°W',
    lon360: 287.1,
    lat: 40.9,
    roleZh: '相对论重离子碰撞 · d-Λ 超核关联',
    roleEn: 'Relativistic HICs · d-Λ Hyperon Femtoscopy',
    descZh:
      '参与美国布鲁克海文国家实验室（BNL）RHIC-STAR 国际合作组，开展相对论金-金碰撞中轻核与超子的飞米关联测量（合作发表 PRL 2026 d-Λ 关联观测）。',
    descEn:
      'Member of the RHIC-STAR Collaboration at BNL, focusing on hyperon–light-nucleus femtoscopy including the d-Λ correlation observation in PRL 2026.',
    color: '#d97706',
    anchorId: 'star',
  },
];

// Map Pacific-centered (lon in [55, 325], lat in [-45, 72]) onto 760x360 SVG
function project(lon360: number, lat: number): { x: number; y: number } {
  const minLon = 55;
  const maxLon = 325;
  const minLat = -42;
  const maxLat = 70;
  const x = 32 + ((lon360 - minLon) / (maxLon - minLon)) * 696;
  const y = 330 - ((lat - minLat) / (maxLat - minLat)) * 300;
  return { x, y };
}

// Simplified clean continental outlines (Pacific-centered East Asia -> Australia -> Americas)
const LAND_POLYGONS: Array<Array<[number, number]>> = [
  // East & Central Asia + Siberia
  [
    [60, 66], [95, 70], [135, 68], [172, 65], [162, 58], [142, 53], [136, 44],
    [129, 36], [122, 39], [120, 32], [121, 24], [114, 22], [108, 20], [105, 11],
    [98, 16], [90, 22], [78, 9], [70, 22], [60, 26], [56, 42], [60, 66],
  ],
  // Japan Archipelago (schematic)
  [
    [131, 32], [136, 34], [141, 36], [145, 44], [141, 45], [138, 39], [133, 35], [131, 32],
  ],
  // Taiwan & Philippines
  [[120.2, 22.0], [121.8, 22.2], [121.9, 25.1], [120.4, 24.8], [120.2, 22.0]],
  [[120, 18], [126, 12], [125, 6], [120, 11], [120, 18]],
  // Indonesia / Maritime Continent
  [[96, 5], [106, -6], [116, -8], [132, -5], [141, -4], [140, -1], [124, 1], [110, 1], [96, 5]],
  // Australia
  [
    [114, -22], [128, -14], [142, -12], [153, -27], [148, -38], [136, -35],
    [115, -34], [114, -22],
  ],
  // North America
  [
    [194, 66], [218, 69], [250, 68], [282, 62], [295, 52], [292, 44], [284, 38],
    [279, 26], [272, 29], [262, 26], [260, 19], [276, 9], [268, 14], [252, 20],
    [243, 32], [236, 42], [230, 52], [210, 60], [194, 66],
  ],
  // Northern South America
  [
    [280, 10], [298, 10], [318, -5], [322, -18], [308, -36], [290, -38],
    [282, -18], [280, 10],
  ],
];

function polyToPath(coords: Array<[number, number]>): string {
  return (
    coords
      .map(([lon, lat], i) => {
        const { x, y } = project(lon, lat);
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ') + ' Z'
  );
}

export const GlobalCollaborationMap: React.FC = () => {
  const { lang, t } = useApp();
  const [selectedId, setSelectedId] = useState<string>('samurai');

  const home = SITES[0];
  const homePt = project(home.lon360, home.lat);
  const selected = SITES.find((s) => s.id === selectedId) || SITES[0];

  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Pacific-Centered Interactive Map */}
        <div className="lg:col-span-8 bg-[#0b101d] p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-300">
              <Globe2 className="h-3.5 w-3.5 text-purple-400" />
              <span>{t('ENPG 国内外合作实验装置分布图', 'ENPG Global Experimental Network')}</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500">
              {t('点击站点查看合作内容', 'Click station to inspect')}
            </span>
          </div>

          <svg viewBox="0 0 760 360" className="w-full h-auto select-none">
            {/* Subtle graticule lines */}
            {[0, 30, 60, -30].map((lat) => {
              const { y } = project(180, lat);
              return (
                <line
                  key={lat}
                  x1="32"
                  y1={y}
                  x2="728"
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="0.7"
                  strokeDasharray="3 5"
                />
              );
            })}
            {[90, 150, 210, 270].map((lon) => {
              const { x } = project(lon, 0);
              return (
                <line
                  key={lon}
                  x1={x}
                  y1="30"
                  x2={x}
                  y2="330"
                  stroke="#1e293b"
                  strokeWidth="0.7"
                  strokeDasharray="3 5"
                />
              );
            })}

            {/* Landmasses */}
            {LAND_POLYGONS.map((poly, i) => (
              <path
                key={i}
                d={polyToPath(poly)}
                fill="#162033"
                stroke="#293548"
                strokeWidth="1"
              />
            ))}

            {/* Curved collaboration arcs from Tsinghua ENPG to each facility */}
            {SITES.slice(1).map((site) => {
              const pt = project(site.lon360, site.lat);
              const midX = (homePt.x + pt.x) / 2;
              const dist = Math.hypot(pt.x - homePt.x, pt.y - homePt.y);
              const midY = (homePt.y + pt.y) / 2 - Math.min(72, dist * 0.22);
              const isSel = site.id === selectedId;
              return (
                <path
                  key={`arc-${site.id}`}
                  d={`M ${homePt.x} ${homePt.y} Q ${midX} ${midY} ${pt.x} ${pt.y}`}
                  fill="none"
                  stroke={isSel ? site.color : '#64748b'}
                  strokeWidth={isSel ? 2.1 : 1.1}
                  strokeDasharray={isSel ? undefined : '4 4'}
                  opacity={isSel ? 0.95 : 0.48}
                />
              );
            })}

            {/* Station Pins */}
            {SITES.map((site) => {
              const pt = project(site.lon360, site.lat);
              const isSel = site.id === selectedId;
              const labelOffset =
                site.id === 'hirfl'
                  ? { dx: -10, dy: 16, anchor: 'end' as const }
                  : site.id === 'tsinghua'
                  ? { dx: 0, dy: -13, anchor: 'middle' as const }
                  : site.id === 'trident'
                  ? { dx: 12, dy: 14, anchor: 'start' as const }
                  : site.id === 'samurai'
                  ? { dx: 12, dy: -8, anchor: 'start' as const }
                  : { dx: -12, dy: -10, anchor: 'end' as const };

              return (
                <g
                  key={site.id}
                  onClick={() => setSelectedId(site.id)}
                  className="cursor-pointer"
                >
                  {isSel && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="12"
                      fill={site.color}
                      fillOpacity="0.22"
                      stroke={site.color}
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSel ? 6 : 4.5}
                    fill={site.color}
                    stroke="#f8fafc"
                    strokeWidth={isSel ? 1.8 : 1.1}
                  />
                  <text
                    x={pt.x + labelOffset.dx}
                    y={pt.y + labelOffset.dy}
                    textAnchor={labelOffset.anchor}
                    fill={isSel ? '#ffffff' : '#cbd5e1'}
                    fontSize={isSel ? '11.5' : '10.5'}
                    fontWeight={isSel ? '700' : '500'}
                    fontFamily="ui-sans-serif, system-ui, sans-serif"
                  >
                    {site.id === 'tsinghua'
                      ? t('清华 ENPG', 'Tsinghua ENPG')
                      : site.id === 'hirfl'
                      ? 'HIRFL (CSHINE / CEE)'
                      : site.id === 'trident'
                      ? 'TRIDENT'
                      : site.id === 'samurai'
                      ? 'RIKEN SAMURAI'
                      : 'BNL RHIC-STAR'}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Right: Station Selector & Details */}
        <div className="lg:col-span-4 p-5 sm:p-6 flex flex-col justify-between divide-y divide-slate-200 dark:divide-slate-800">
          <div className="pb-4 space-y-2">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('实验据点速览', 'Experimental Sites')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SITES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedId(s.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                    s.id === selectedId
                      ? 'bg-[#660874] text-white'
                      : 'border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {s.id === 'tsinghua'
                    ? t('北京·清华', 'Beijing')
                    : s.id === 'hirfl'
                    ? t('兰州·HIRFL', 'Lanzhou')
                    : s.id === 'trident'
                    ? t('南海·TRIDENT', 'TRIDENT')
                    : s.id === 'samurai'
                    ? 'SAMURAI'
                    : 'RHIC-STAR'}
                </button>
              ))}
            </div>
          </div>

          <div className="py-4 space-y-3 flex-1">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {lang === 'zh' ? selected.nameZh : selected.nameEn}
              </h3>
              <div className="mt-1 flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {lang === 'zh' ? selected.locationZh : selected.locationEn} · {selected.coordText}
                </span>
              </div>
            </div>

            <div className="text-xs font-mono text-[#660874] dark:text-purple-300">
              {lang === 'zh' ? selected.roleZh : selected.roleEn}
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? selected.descZh : selected.descEn}
            </p>
          </div>

          <div className="pt-4">
            {selected.route ? (
              <Link
                to={selected.route}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#660874] dark:text-purple-300 hover:underline"
              >
                <span>{t('查看对应板块详情', 'Explore Section')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : selected.anchorId ? (
              <button
                onClick={() => scrollToAnchor(selected.anchorId!)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#660874] dark:text-purple-300 hover:underline"
              >
                <span>{t('跳转至下方合作介绍与论文', 'Jump to Details & Publications')}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
