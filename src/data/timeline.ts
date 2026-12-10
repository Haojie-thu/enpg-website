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
    date: '2014 – 2021',
    titleZh: 'CSHINE 奠基与一期建成（张嫣、王轶杰等）',
    titleEn: 'CSHINE Foundation & Phase-I Commissioning (Y. Zhang, Y. J. Wang et al.)',
    descZh: '最早追溯至 2014 年（张嫣等开展中能重离子反应同位旋效应与长时漂移研究，PRC Rapid 2017）；随后依托 HIRFL-RIBLL1 建成紧凑型重离子谱仪 CSHINE 一期（SSDT + PPAC），王轶杰、关分海、刁昕玥等系统推进同位旋依赖轻粒子发射时标与裂变符合关联研究。',
    descEn: 'Traced back to 2014 with Yan Zhang’s isospin drift studies (PRC Rapid 2017), followed by CSHINE Phase-I commissioning (SSDT + PPAC) at HIRFL-RIBLL1 by Yijie Wang, Fenhai Guan, and Xinyue Diao on light-particle emission chronology and fission-coincident correlations.',
    status: 'completed',
    milestonesZh: [
      '2014–2017：同位旋长时漂移早期实验（张嫣，PRC Rapid 2017）',
      '2018–2021：CSHINE 一期建成与 SSDT/PPAC 联调（NIMA / NST 2021）',
      '同位旋依赖轻粒子发射时标与氢同位素关联（王轶杰，PLB 2022）',
    ],
    milestonesEn: [
      '2014–2017: Early isospin drift experiments (Y. Zhang, PRC Rapid 2017)',
      '2018–2021: CSHINE Phase-I SSDT/PPAC commissioning (NIMA / NST 2021)',
      'Light-particle emission chronology & H-isotope HBT (Y. J. Wang, PLB 2022)',
    ],
  },
  {
    phase: 'Phase II',
    date: '2022 – 2025',
    titleZh: '中子墙、高能 γ 阵列拓展与多探针实验（王轶杰、司大伟等）',
    titleEn: 'Neutron Wall, High-Energy γ Array & Multi-Probe Campaigns',
    descZh: '拓展集成 20 单元塑料闪烁体中子阵列、CsI(Tl) 韧致辐射 γ 量能器与 FPGA 触发系统。王轶杰、秦雨浩、郭栋、司大伟、许俊怀等在 124Sn+124Sn 等实验中完成同位旋乒乓效应、韧致辐射光子短程关联及 n-n / p-p 关联函数实验测量。',
    descEn: 'Expanded with a 20-unit plastic-scintillator neutron array, CsI(Tl) bremsstrahlung gamma hodoscope, and FPGA trigger. Yijie Wang, Yuhao Qin, Dong Guo, Dawei Si, and Junhuai Xu carried out isospin ping-pong, bremsstrahlung SRC, and n-n/p-p correlation measurements.',
    status: 'completed',
    milestonesZh: [
      '同位旋乒乓效应与出平面轻粒子发射（王轶杰，PRC Letter 2023 / NST 2025）',
      '韧致辐射 γ 能谱与短程关联测量（秦雨浩 / 许俊怀，PLB 2024 / PRR 2025）',
      '124Sn+124Sn 反应 n-n 与 p-p 关联函数研究（司大伟，NIMA / PRL 2025）',
    ],
    milestonesEn: [
      'Isospin ping-pong & out-of-plane emission (Y. J. Wang, PRC Letter 2023)',
      'Bremsstrahlung γ spectra & SRC (Y. H. Qin / J. H. Xu, PLB 2024 / PRR 2025)',
      '124Sn+124Sn n-n & p-p correlation functions (D. W. Si, NIMA / PRL 2025)',
    ],
  },
  {
    phase: 'Phase III · CSHINE+',
    date: '2026 – 2028',
    titleZh: 'CSHINE+ 组合式谱仪全面设计、组装与测试',
    titleEn: 'CSHINE+ Modular Spectrometer Design, Assembly & Testing',
    descZh: '推进新一代模块化组合式重离子谱仪 CSHINE+ 研制：完成 Geant4 几何优化与机械设计，开展 60 单元颗粒型中子墙（GNW）、4×4 高能 γ 阵列（HEGA）、12 套 SSDT、RCC、T0 阵列的组装测试与标定。',
    descEn: 'Developing next-generation modular CSHINE+: Geant4 geometry optimization, mechanical design, assembly, and calibration of 60-unit GNW, 4×4 HEGA, 12× SSDT, RCC, and T0 arrays.',
    status: 'active',
    milestonesZh: ['2026–2027：Geant4 优化、机械设计与标定测试', '2028：全分系统探测器组装与联合测试', '推进 CSHINE+ 国际合作组与束流申请'],
    milestonesEn: ['2026–2027: Geant4 Optimization & Calibration Tests', '2028: Full Subsystem Assembly & Commissioning', 'Beam Proposal & International Collaboration'],
  },
  {
    phase: 'Phase IV',
    date: '2029 – 2030+',
    titleZh: 'CSHINE+ 束流实验与多探针核反应物理',
    titleEn: 'CSHINE+ Beam Campaigns & Multi-Probe Nuclear Physics',
    descZh: '开展 CSHINE+ 束流实验，依次完成 GNW、HEGA 与 SSDT 全谱仪刻度重建，系统推进 10–100 MeV 高能韧致辐射 γ、n-n/n-p/p-p/LCP 多粒子关联及中能区同位旋动力学实验研究。',
    descEn: 'Execute full CSHINE+ beam experiments, complete GNW/HEGA/SSDT calibration and reconstruction, and advance measurements of bremsstrahlung γ-rays, multi-particle femtoscopy, and isospin dynamics.',
    status: 'upcoming',
    milestonesZh: ['2029：束流实验及 GNW / HEGA 刻度重建', '2030：SSDT 刻度重建与带电粒子物理分析', '中能区韧致辐射与中子多探针实验平台运行'],
    milestonesEn: ['2029: Beam Run & GNW / HEGA Calibration', '2030: SSDT Reconstruction & Physics Analysis', 'Multi-Probe Bremsstrahlung γ & Neutron Platform'],
  },
];
