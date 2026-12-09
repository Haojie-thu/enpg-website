export type GalleryCategory = 'CSHINE' | 'CEE' | 'Neutrino' | 'Collaboration' | 'Lab';

export interface GalleryItem {
  id: string;
  src: string;
  category: GalleryCategory;
  titleZh: string;
  titleEn: string;
  captionZh: string;
  captionEn: string;
  date?: string;
}

export const galleryData: GalleryItem[] = [
  {
    id: 'cshine-daq',
    src: './gallery/cshine-daq.jpg',
    category: 'CSHINE',
    titleZh: 'CSHINE 多机箱 VME/NIM 数据获取与电子学系统',
    titleEn: 'CSHINE Multi-Crate VME/NIM Electronics & DAQ',
    captionZh: 'CSHINE 谱仪现场实拍：多机箱 VME/NIM 触发与波形数字化采集架构，保障重离子束流实验高速稳定取数。',
    captionEn: 'On-site view of the CSHINE multi-crate VME/NIM trigger and waveform digitization DAQ system.',
    date: '2024–2026',
  },
  {
    id: 'cshine-backn',
    src: './gallery/cshine-backn.svg',
    category: 'CSHINE',
    titleZh: 'CSNS Back-n 76 m 飞行路径白光中子效率标定',
    titleEn: 'CSNS Back-n 76 m TOF White-Neutron Efficiency Calibration',
    captionZh: '面向 CSHINE+ 60 单元颗粒型中子墙（GNW），在中国散裂中子源 Back-n ES#2 开展 10–100 MeV 快中子探测效率标定方案。',
    captionEn: 'Efficiency calibration setup for the CSHINE+ 60-unit Granular Neutron Wall at CSNS Back-n ES#2 (~76 m TOF path).',
    date: '2026',
  },
  {
    id: 'cshine-sipm',
    src: './gallery/cshine-sipm.svg',
    category: 'CSHINE',
    titleZh: 'CSHINE+ 64 路 SiPM 塑料闪烁体多重度（RCC）升级',
    titleEn: 'CSHINE+ 64-Channel SiPM Plastic-Scintillator Multiplicity Array',
    captionZh: '升级传统 CsI 阵列为 64 路紧凑型 SiPM 塑料闪烁体多重度阵列，实现高精度反应中心度标定与快速触发。',
    captionEn: 'Upgraded 64-channel SiPM plastic-scintillator multiplicity array for precision centrality selection and fast triggering.',
    date: '2026–2027',
  },
  {
    id: 'cee-mwdc-align',
    src: './gallery/cee-mwdc-align.svg',
    category: 'CEE',
    titleZh: 'CEE-MWDC 三站立体丝面径迹残差空间准直',
    titleEn: 'CEE-MWDC 3-Station Track-Based Spatial Alignment',
    captionZh: '基于 X/U/V 立体丝面联立重建与径迹残差迭代优化，实现 CEE 前向三站多丝漂移室亚毫米级空间准直。',
    captionEn: 'Track-residual spatial alignment across MWDC1–3 stations using X/U/V stereo wire plane reconstruction.',
    date: '2025–2026',
  },
  {
    id: 'cee-mwdc-laser',
    src: './gallery/cee-mwdc-laser.svg',
    category: 'CEE',
    titleZh: '266 nm 紫外激光 MWDC 漂移单元扫描与 R–T 曲线标定',
    titleEn: '266 nm UV Laser MWDC Cell Scan & R–T Curve Calibration',
    captionZh: '利用 266 nm 脉冲紫外激光精确扫描漂移单元电场响应，结合 Garfield++ 模拟标定漂移时间-空间关系（R–T 曲线）。',
    captionEn: 'Precision 266 nm pulsed UV laser scan of MWDC drift cells paired with Garfield++ space-time (R–T) calibration.',
    date: '2025–2026',
  },
  {
    id: 'neutrino-deepsea',
    src: './gallery/gallery-neutrino-hd.jpg',
    category: 'Neutrino',
    titleZh: '深海切伦科夫中微子探测阵列概念图',
    titleEn: 'Deep-Sea Cherenkov Neutrino Detector Array Concept',
    captionZh: '深海光学探测模块（DOM）阵列捕捉中微子相互作用产生的切伦科夫光锥，开展太阳中微子与深海反中微子方向性探测模拟。',
    captionEn: 'Concept of deep-sea optical modules capturing Cherenkov light cones for directional solar & antineutrino studies.',
    date: '2026',
  },
  {
    id: 'collab-hall',
    src: './gallery/gallery-collab.svg',
    category: 'Collaboration',
    titleZh: '国际大科学装置超导重离子谱仪实验大厅（SAMURAI / STAR 示意）',
    titleEn: 'Superconducting Heavy-Ion Spectrometer Hall (SAMURAI / STAR)',
    captionZh: '依托日本理化所 RIKEN SAMURAI 与美国 BNL RHIC-STAR 等大型超导谱仪，开展高密对称能、中子皮与奇异粒子关联前沿合作。',
    captionEn: 'Large-scale superconducting dipole spectrometer environment representing our RIKEN SAMURAI & RHIC-STAR collaborations.',
    date: '2021–2026',
  },
  {
    id: 'lab-workbench',
    src: './gallery/gallery-lab.jpg',
    category: 'Lab',
    titleZh: 'ENPG 核物理探测器研发与标定实验室',
    titleEn: 'ENPG Nuclear Detector R&D & Calibration Laboratory',
    captionZh: '清华大学物理系实验核物理实验室：硅条探测器、闪烁晶体阵列、波形示波器联调与紫外激光精密测试平台。',
    captionEn: 'Detector R&D bench featuring silicon-strip modules, scintillation crystals, waveform diagnostics, and laser calibration.',
    date: '2026',
  },
];
