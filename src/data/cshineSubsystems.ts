export type SubsystemKey = 'gnw' | 'ssdt' | 'rcc' | 'hega' | 't0' | 'target';

export interface SubsystemInfo {
  key: SubsystemKey;
  shortLabel: string;
  color: string;
  nameZh: string;
  nameEn: string;
  specsZh: string;
  specsEn: string;
  funcZh: string;
  funcEn: string;
  physicsZh: string;
  physicsEn: string;
}

export const CSHINE_SUBSYSTEMS: Record<SubsystemKey, SubsystemInfo> = {
  gnw: {
    key: 'gnw',
    shortLabel: 'GNW (60n)',
    color: '#10b981',
    nameZh: '颗粒型中子墙（GNW · 60 单元）',
    nameEn: 'Granular Neutron Wall (GNW · 60 Units)',
    specsZh:
      '3 组弧形墙（每组 5×4=20 单元），共 60 块 12×12×12 cm³ 块状塑料闪烁体 + 后端 PMT 与支撑钢架，相邻单元预留间距以压制串扰。',
    specsEn:
      '3 curved walls (5×4 units each, 60 modular 12×12×12 cm³ plastic-scintillator blocks + rear PMTs & steel frames) spaced to suppress cross-talk.',
    funcZh:
      '探测 10–100 MeV 快中子，通过飞行时间法（TOF）实现 n-γ 甄别与动量重建；配合 T0 起始时间探测器，中子 TOF 分辨接近 700 ps，并经 CSNS Back-n 白光中子源标定效率。',
    funcEn:
      'Measures 10–100 MeV fast neutrons via TOF with n-γ discrimination (~700 ps resolution with T0), calibrated at CSNS Back-n white-neutron facility.',
    physicsZh:
      '测量中子-中子（n-n）与中子-质子（n-p）关联函数（PRL 2025）、n/p 产额比，提取中子发射时空演化与核物质对称能。',
    physicsEn:
      'Measures n-n & n-p correlation functions (PRL 2025) and n/p yield ratios to probe neutron emission dynamics and nuclear symmetry energy.',
  },
  ssdt: {
    key: 'ssdt',
    shortLabel: 'SSDT (12×)',
    color: '#f472b6',
    nameZh: '硅条探测器望远镜阵列（SSDT · 12 套）',
    nameEn: 'Silicon-Strip Detector Telescopes (SSDT · 12 Modules)',
    specsZh:
      '采用 SSD1（一维硅条）+ SSD2（二维硅条）+ 3×3 CsI(Tl) 闪烁晶体模块化构型，硅厚度 300–1000 μm 可按角度与能区置换调整。',
    specsEn:
      'Modular SSD1 (1D strip) + SSD2 (2D strip) + 3×3 CsI(Tl) crystal hodoscope; silicon thickness (300–1000 μm) is interchangeable by angle and kinematics.',
    funcZh:
      '通过多级 ΔE–E 能量损失关联实现轻带电粒子（p, d, t, 3He, α）与中等质量碎片（IMF）的高分辨同位素鉴别，颗粒度满足两体与三体关联事件探测。',
    funcEn:
      'Achieves high-resolution isotope identification for light charged particles and IMFs via multi-stage ΔE–E, with granularity for 2- and 3-body correlations.',
    physicsZh:
      '开展 p-p / d-d / LCP-LCP 飞米关联成像、t/3He 同位旋产额比及出平面丰中子粒子发射动力学研究。',
    physicsEn:
      'Probes p-p/d-d/LCP femtoscopy, t/3He isospin ratios, and out-of-plane neutron-rich cluster emission.',
  },
  rcc: {
    key: 'rcc',
    shortLabel: 'RCC (多重度)',
    color: '#3b82f6',
    nameZh: '反应中心度 / 多重度探测器（RCC · 前角环形阵列）',
    nameEn: 'Reaction Centrality & Multiplicity Counter (RCC)',
    specsZh:
      '位于靶下游前角 5°–20° 区域的 3 圈 48 扇区（升级至 64 路 SiPM 塑料闪烁体）环形多重度阵列，中央预留束流通道，支持与 PPAC 裂变阵列模块化互换。',
    specsEn:
      'Forward 5°–20° annular plastic-scintillator multiplicity array (3 concentric rings / upgraded 64-ch SiPM array) around the beam hole, interchangeable with PPACs.',
    funcZh:
      '高速记录每个核反应事例的前角类弹碎片与带电粒子多重度，为谱仪提供反应中心度（Centrality）标定与硬件触发选择。',
    funcEn:
      'Counts forward projectile-like fragments and charged-particle multiplicity event-by-event for collision centrality determination and fast triggering.',
    physicsZh:
      '按中心/半中心/周边碰撞精细分箱，压低关联函数与对称能测量中的几何混合误差；与 PPAC 互换可兼顾多重碎裂与裂变物理。',
    physicsEn:
      'Provides fine centrality binning to suppress geometric mixing in femtoscopy and EOS observables, switching cleanly between multifragmentation and fission.',
  },
  hega: {
    key: 'hega',
    shortLabel: 'HEGA (4×4 γ)',
    color: '#f97316',
    nameZh: '高能 γ 探测器阵列（HEGA · 4×4 CsI(Tl)）',
    nameEn: 'High-Energy Gamma Array (HEGA · 4×4 CsI(Tl))',
    specsZh:
      '15–16 块 CsI(Tl) 晶体阵列（单元 7×7×25 cm³，1 mm 间隙）+ 后端 PMT，上/左/右三面包围 5 cm 厚塑料闪烁体反符合计数器（顶 34×5×25 cm³、侧 5×21×25 cm³），配前铝屏蔽窗与后 10 cm 铅块。',
    specsEn:
      '15–16 CsI(Tl) crystal matrix (7×7×25 cm³ each, 1 mm gap) with rear PMTs, surrounded on top/left/right by 5 cm PVT plastic-scintillator veto paddles (34×5×25 cm³ top, 5×21×25 cm³ sides), front windowed Al shield, and rear 10 cm Pb backing.',
    funcZh:
      '全吸收测量 10–100 MeV 高能核反应韧致辐射 γ 光子，外围三面塑闪反符合层高效剔除宇宙线、带电粒子本底与侧向簇射泄漏。',
    funcEn:
      'Measures full-energy deposition of 10–100 MeV bremsstrahlung gamma-rays while the 3-sided plastic veto paddles reject cosmic rays, charged-particle background, and lateral shower leakage.',
    physicsZh:
      '国际上独具特色的中能重离子韧致辐射 γ 探测装置，精密提取原子核内高动量尾（HMT）与核子短程关联（SRC）（PRR 2025 / PRC 2026）。',
    physicsEn:
      'Uniquely measures intermediate-energy heavy-ion bremsstrahlung γ spectra to extract nucleon high-momentum tails and Short-Range Correlations (SRC).',
  },
  t0: {
    key: 't0',
    shortLabel: 'T0 (4×方形)',
    color: '#22d3ee',
    nameZh: '起始时间探测器（T0 · 4 单元方形阵列）',
    nameEn: 'Start-Time Detector (T0 · 4-Unit Square Array)',
    specsZh:
      '紧邻束流上游分布的 2×2 共 4 个方形快时间闪烁体探测单元（BaF₂ / 塑闪）+ 光导管与高速光电倍增管（PMT），时间分辨可达 ~150 ps。',
    specsEn:
      'Compact 2×2 array of 4 square fast-timing scintillator modules (BaF₂ / fast plastic) with light guides and high-speed PMTs near the beamline (~150 ps resolution).',
    funcZh:
      '克服加速器高频信号的时间分辨限制，为全谱仪（尤其是 60 单元颗粒型中子墙 GNW 的飞行时间法）提供亚纳秒级高精度碰撞起始时间（t₀）基准。',
    funcEn:
      'Overcomes RF timing limitations by delivering ~150 ps collision start-time (t₀) reference for the entire spectrometer, especially GNW neutron TOF.',
    physicsZh:
      '保障快中子能量与动量的高精度飞行时间重建，直接决定低相对动量区 n-n / n-p 关联函数的动量分辨精度。',
    physicsEn:
      'Directly underpins fast-neutron momentum resolution and low-relative-momentum precision in n-n / n-p femtoscopy.',
  },
  target: {
    key: 'target',
    shortLabel: 'Target 靶室',
    color: '#ef4444',
    nameZh: '高真空靶室与开槽精密底板（Target Chamber）',
    nameEn: 'High-Vacuum Target Chamber & Slotted Baseplate',
    specsZh:
      '高真空圆柱形靶室、上下不锈钢密封法兰环、开槽圆形精密支撑底板及中心固体靶架（如 124Sn / 208Pb 靶）。',
    specsEn:
      'High-vacuum cylindrical chamber with stainless-steel sealing flanges, slotted circular baseplate, and central target ladder (e.g., 124Sn, 208Pb).',
    funcZh:
      '维持高真空环境避免重离子束流与出射轻粒子在空气中发生能损散射，并为靶室内 SSDT、RCC 与 T0 阵列提供微米级机械定位基准。',
    funcEn:
      'Maintains high vacuum to prevent beam/fragment energy straggling and provides precision mechanical registration for inner SSDT, RCC & T0 arrays.',
    physicsZh:
      '承接 HIRFL-RIBLL1 费米能区（25–50 MeV/u）重离子束流轰击，构建高温同位旋非对称瞬态核反应源。',
    physicsEn:
      'Hosts Fermi-energy (25–50 MeV/u) heavy-ion collisions creating transient hot, isospin-asymmetric nuclear emission sources.',
  },
};
