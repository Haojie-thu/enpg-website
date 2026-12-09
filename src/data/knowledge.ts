export type ResourceType = 'textbook' | 'lecture' | 'seminar' | 'software';

export interface KnowledgeItem {
  id: string;
  type: ResourceType;
  titleZh: string;
  titleEn: string;
  author: string;
  descZh: string;
  descEn: string;
  tags: string[];
  link?: string;
  year?: string;
}

export const knowledgeData: KnowledgeItem[] = [
  // Textbooks
  {
    id: 'tb-krane',
    type: 'textbook',
    titleZh: 'Introductory Nuclear Physics（经典核物理入门教材）',
    titleEn: 'Introductory Nuclear Physics',
    author: 'Kenneth S. Krane',
    descZh: '核物理最经典的入门教科书，系统覆盖原子核性质、核力、核模型、放射性衰变与核反应动力学。',
    descEn: 'Classic undergraduate/graduate textbook covering nuclear properties, forces, models, decay, and reactions.',
    tags: ['Nuclear Structure', 'Reactions', 'Classic'],
  },
  {
    id: 'tb-knoll',
    type: 'textbook',
    titleZh: 'Radiation Detection and Measurement（核辐射探测圣经）',
    titleEn: 'Radiation Detection and Measurement (4th Ed.)',
    author: 'Glenn F. Knoll',
    descZh: '实验核物理必备工具书：详述气体探测器（MWDC/TPC）、半导体探测器（SSDT）、闪烁体（塑料/CsI/LYSO）与脉冲电子学原理。',
    descEn: 'The essential handbook for experimental nuclear physics: gas detectors, silicon strips, scintillators, and signal processing.',
    tags: ['Detectors', 'Scintillator', 'MWDC', 'Electronics'],
  },
  {
    id: 'tb-leo',
    type: 'textbook',
    titleZh: 'Techniques for Nuclear and Particle Physics Experiments',
    titleEn: 'Techniques for Nuclear and Particle Physics Experiments',
    author: 'William R. Leo',
    descZh: '面向实验研究生的实操指南，深入讲解粒子与物质相互作用、Bethe-Bloch 公式、NIM/VME 触发逻辑与统计分析。',
    descEn: 'Hands-on guide to particle-matter interactions, Bethe-Bloch energy loss, NIM/VME trigger logic, and statistics.',
    tags: ['Experimental', 'Trigger', 'DAQ'],
  },
  {
    id: 'tb-wong',
    type: 'textbook',
    titleZh: 'Introductory Nuclear Physics / 核反应动力学专题',
    titleEn: 'Introductory Nuclear Physics (S. S. M. Wong)',
    author: 'Samuel S. M. Wong',
    descZh: '偏重理论推导与量子散射、重离子输运方程及对称能基础。',
    descEn: 'Rigorous theoretical foundation for nuclear scattering, transport models, and symmetry energy.',
    tags: ['Theory', 'Scattering'],
  },
  // Advisor Lectures
  {
    id: 'lec-npp',
    type: 'lecture',
    titleZh: '《核与粒子物理》本科生核心课程讲义',
    titleEn: 'Nuclear and Particle Physics — Course Lecture Notes',
    author: '肖志刚 教授 (Prof. Zhigang Xiao)',
    descZh: '清华大学物理系核心专业课课件：涵盖强相互作用、核结构、重离子碰撞动力学、粒子鉴别与现代大型核物理谱仪。',
    descEn: 'Tsinghua Dept. of Physics core course slides covering strong interaction, nuclear structure, HIC dynamics, and modern spectrometers.',
    tags: ['Tsinghua Course', 'Lecture Slides', 'Core'],
    year: '2024–2026',
  },
  {
    id: 'lec-femto',
    type: 'lecture',
    titleZh: '飞米尺度关联函数（HBT Femtoscopy）专题讲义',
    titleEn: 'Femtoscopy & Two-Particle Correlation Functions',
    author: 'ENPG 课题组讲义',
    descZh: '从 Koonin-Pratt 方程、Lednický-Lyuboshitz 解析模型到神经网络/强化学习源重建方法的系统导引。',
    descEn: 'From Koonin-Pratt equation and Lednický-Lyuboshitz analytical model to modern ML/RL source imaging.',
    tags: ['Femtoscopy', 'Koonin-Pratt', 'HBT'],
    year: '2025',
  },
  {
    id: 'lec-eos',
    type: 'lecture',
    titleZh: '核物质状态方程（EOS）与对称能实验探针',
    titleEn: 'Nuclear Equation of State & Symmetry Energy Probes',
    author: '肖志刚 教授 (Prof. Zhigang Xiao)',
    descZh: '系统介绍中子星致密物质、重离子碰撞中 n/p 比、π-/π+ 比、集体流与短程关联（SRC）等敏感观测量。',
    descEn: 'Comprehensive overview of dense nuclear matter, neutron stars, n/p & pion ratios, collective flow, and SRC observables.',
    tags: ['EOS', 'Symmetry Energy', 'SRC'],
    year: '2025',
  },
  // Seminars & Reports
  {
    id: 'sem-cshine-nnpp',
    type: 'seminar',
    titleZh: 'CSHINE 2024/2027 nn/pp 关联函数与 Back-n 中子标定组会报告',
    titleEn: 'CSHINE nn/pp Correlations & CSNS Back-n Neutron Calibration Report',
    author: 'ENPG CSHINE 小组',
    descZh: '介绍 CSHINE 谱仪双粒子筛选、混合事件构建、同输入 ON/OFF 对照分析及 Back-n 白光中子效率标定方案。',
    descEn: 'Detailed presentation on pair selection, mixed-event background, ON/OFF correlation analysis, and Back-n efficiency calibration.',
    tags: ['CSHINE', 'Group Seminar', 'Back-n'],
    year: '2026',
  },
  {
    id: 'sem-cee-mwdc',
    type: 'seminar',
    titleZh: 'CEE-MWDC 266 nm 激光 R-T 标定与径迹空间准直技术报告',
    titleEn: 'CEE-MWDC 266 nm UV Laser R-T Calibration & Spatial Alignment',
    author: 'ENPG CEE-MWDC 小组',
    descZh: '涵盖 Garfield++ 气体漂移模拟、全尺寸样机束流测试（EPJC 2026）及三层 MWDC 径迹残差迭代准直算法。',
    descEn: 'Covers Garfield++ drift simulation, full-size prototype beam tests (EPJC 2026), and 3-station track-residual alignment.',
    tags: ['CEE', 'MWDC', 'Garfield++'],
    year: '2026',
  },
  // Software & Frameworks
  {
    id: 'sw-ceeroot',
    type: 'software',
    titleZh: 'CeeRoot 离线模拟与重建软件框架（官方代码库）',
    titleEn: 'CeeRoot Simulation & Reconstruction Framework',
    author: 'CEE Collaboration (Gitee: CEESM/CeeRoot)',
    descZh: '基于 FairRoot 构建的 CEE 实验全套 Geant4 几何定义、数字化响应、TPC/MWDC 径迹重建与物理分析框架。',
    descEn: 'Official FairRoot-based framework for CEE Geant4 geometry, digitization, TPC/MWDC tracking, and physics analysis.',
    tags: ['CeeRoot', 'FairRoot', 'Geant4'],
    link: 'https://gitee.com/CEESM/CeeRoot',
  },
  {
    id: 'sw-urqmd-imqmd',
    type: 'software',
    titleZh: '核反应输运模型工具集（UrQMD / ImQMD / GEMINI++）',
    titleEn: 'Heavy-Ion Transport & Statistical Decay Toolkit',
    author: 'ENPG Simulation Workflow',
    descZh: '用于费米能区至相对论能区重离子碰撞微观输运模拟、统计退激发及关联函数后处理（CRAB / Lednický）。',
    descEn: 'Microscopic transport models (UrQMD, ImQMD), statistical decay (GEMINI++), and correlation afterburners.',
    tags: ['UrQMD', 'ImQMD', 'GEMINI++'],
  },
];
