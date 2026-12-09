export interface TimelineItem {
  phase: string;
  date: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  status: 'completed' | 'active' | 'upcoming';
  milestonesZh: string[];
  milestonesEn: string[];
}

export const cshineTimeline: TimelineItem[] = [
  {
    phase: 'Phase I',
    date: '2016 – 2021',
    titleZh: 'CSHINE 一期建成与费米能区首轮实验',
    titleEn: 'CSHINE Phase-I Construction & Initial Campaigns',
    descZh: '依托兰州 HIRFL-RIBLL1 建成费米能区紧凑型重离子谱仪（CSHINE），部署 SSDT 硅条望远镜与 PPAC 裂变碎片探测器，完成首轮重离子碰撞同位旋漂移与轻粒子关联测量。',
    descEn: 'Built the Compact Spectrometer for Heavy Ion Experiments (CSHINE) at HIRFL-RIBLL1 with SSDT telescopes and PPACs, completing initial campaigns on isospin drift and light-particle HBT correlations.',
    status: 'completed',
    milestonesZh: ['CSHINE 谱仪总体建成（NIMA 2021）', 'SSDT 径迹重建与 HBT 方法建立', '氢同位素发射时序测量（PLB 2022）'],
    milestonesEn: ['Spectrometer Commissioning (NIMA 2021)', 'SSDT Tracking & HBT Pipeline', 'Hydrogen Isotope Emission Order (PLB 2022)'],
  },
  {
    phase: 'Phase II',
    date: '2022 – 2025',
    titleZh: '中子阵列与高能 γ 拓展及重大物理突破',
    titleEn: 'Neutron Array & Gamma Hodoscope Breakthroughs',
    descZh: '建成 20 单元塑料闪烁体中子阵列、CsI(Tl) 韧致辐射 γ 探测器及 FPGA 触发系统。在 124Sn+124Sn 实验中取得 n-n 关联函数（PRL 2025）与核子短程关联（PLB 2024 / PRR 2025 / PRC 2026）系列突破。',
    descEn: 'Integrated the 20-unit neutron array, CsI(Tl) bremsstrahlung gamma hodoscope, and FPGA trigger. Delivered breakthroughs in n-n femtoscopy (PRL 2025) and nucleon short-range correlations (PLB 2024 / PRR 2025 / PRC 2026).',
    status: 'completed',
    milestonesZh: ['n-n 关联函数与强作用提取（PRL 2025）', '韧致辐射 γ 精密探测 SRC（PRR 2025）', '中子阵列与 CsI(Tl) 仪器标定（NIMA）'],
    milestonesEn: ['n-n Correlation Function (PRL 2025)', 'Bremsstrahlung γ & SRC (PRR 2025)', 'Neutron & CsI(Tl) Calibration (NIMA)'],
  },
  {
    phase: 'Phase III · CSHINE+',
    date: '2026 – 2028',
    titleZh: 'CSHINE+ 组合式谱仪全面设计、组装与测试',
    titleEn: 'CSHINE+ Modular Spectrometer Design, Assembly & Testing',
    descZh: '推进新一代模块化组合式重离子谱仪 CSHINE+ 研制：完成 Geant4 几何优化与机械设计，开展 60 单元颗粒型中子墙（GNW）、4×4 高能 γ 阵列（HEGA）、12 套 SSDT、RCC、T0 与 SiPM 多重度阵列的组装测试及国际合作拓展。',
    descEn: 'Developing next-generation modular CSHINE+: Geant4 geometry optimization, full mechanical design, assembly and testing of 60-unit GNW, 4×4 HEGA, 12× SSDT, RCC, BaF₂ T0 & SiPM multiplicity array, plus CSNS Back-n calibration.',
    status: 'active',
    milestonesZh: ['2026–2027：Geant4 优化、机械设计与 Back-n 标定', '2028：全分系统探测器组装与联合测试', '推进 CSHINE+ 国际合作组与束流申请'],
    milestonesEn: ['2026–2027: Geant4 Optimization & Back-n Calibration', '2028: Full Subsystem Assembly & Commissioning', 'Beam Proposal & International Collaboration'],
  },
  {
    phase: 'Phase IV',
    date: '2029 – 2030+',
    titleZh: 'CSHINE+ 束流大实验与多信使核反应物理',
    titleEn: 'CSHINE+ Beam Campaigns & Multi-Messenger Nuclear Physics',
    descZh: '开展 CSHINE+ 束流实验，依次完成 GNW、HEGA 与 SSDT 全谱仪刻度重建，系统推进 10–100 MeV 高能韧致辐射 γ、n-n/n-p/p-p/LCP 多粒子关联及中能区同位旋动力学前沿物理产出。',
    descEn: 'Execute full CSHINE+ beam experiments, complete GNW/HEGA/SSDT calibration and reconstruction, and deliver precision measurements of bremsstrahlung γ-rays, multi-particle femtoscopy, and isospin dynamics.',
    status: 'upcoming',
    milestonesZh: ['2029：束流实验及 GNW / HEGA 刻度重建', '2030：SSDT 刻度重建与带电粒子物理分析', '构建全球独具特色的中能韧致辐射与中子多探针平台'],
    milestonesEn: ['2029: Beam Run & GNW / HEGA Calibration', '2030: SSDT Reconstruction & Physics Analysis', 'Unique Global Platform for Bremsstrahlung γ & Neutrons'],
  },
];
