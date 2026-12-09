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
    id: 'cshine-prl-layout',
    src: './gallery/cshine-official-1.jpg',
    category: 'CSHINE',
    titleZh: 'CSHINE 谱仪总体布局与中子-中子关联测量（PRL 2025）',
    titleEn: 'CSHINE Spectrometer Layout & Neutron-Neutron Correlation (PRL 2025)',
    captionZh: '来源：清华大学物理系科研进展报道。展示 CSHINE 靶室、硅条望远镜、高能 γ 阵列与中子墙联合捕捉 124Sn+124Sn 碰撞中子关联过程。',
    captionEn: 'Source: Tsinghua Dept. of Physics. Overview of CSHINE target chamber, SSDT, high-energy γ array & neutron wall for 124Sn+124Sn n-n femtoscopy.',
    date: '2025',
  },
  {
    id: 'cshine-gamma-src',
    src: './gallery/cshine-official-2.png',
    category: 'CSHINE',
    titleZh: 'CSHINE 高能韧致辐射 γ 探测器阵列与短程关联测量',
    titleEn: 'CSHINE High-Energy Bremsstrahlung Gamma Array & SRC Measurement',
    captionZh: '来源：清华大学物理系报道《捕捉原子核碰撞反应最初的那束光》。展示 CSHINE CsI(Tl) 阵列探测重离子碰撞高能韧致辐射光子。',
    captionEn: 'Source: Tsinghua Dept. of Physics. CSHINE CsI(Tl) hodoscope capturing high-energy bremsstrahlung gamma-rays to probe nuclear short-range correlations.',
    date: '2024–2025',
  },
  {
    id: 'cshine-neutron-result',
    src: './gallery/cshine-official-3.png',
    category: 'CSHINE',
    titleZh: '中子-中子关联函数与核力参数精密提取',
    titleEn: 'Precision Extraction of n-n Correlation Function & Strong Force Parameters',
    captionZh: '来源：清华大学物理系报道。基于 CSHINE 中子墙数据提取中子-中子散射长度、有效程与发射源时空尺度。',
    captionEn: 'Source: Tsinghua Dept. of Physics. Extracting n-n scattering length, effective range, and spatiotemporal emission dynamics from CSHINE neutron wall data.',
    date: '2025',
  },
  {
    id: 'cee-spectrometer-3d',
    src: './gallery/cee-official-1.png',
    category: 'CEE',
    titleZh: 'HIRFL-CSR 低温高密核物质测量谱仪（CEE）三维结构剖面',
    titleEn: 'HIRFL-CSR External-Target Experiment (CEE) 3D Spectrometer Cutaway',
    captionZh: '来源：清华大学物理系 CEE 重大仪器进展报道。完整标示超导二极磁铁、T0、双箱 TPC、iTOF、前向 MWDC、eTOF 与 ZDC 空间排布。',
    captionEn: 'Source: Tsinghua Dept. of Physics. Cutaway schematic showing the superconducting dipole, T0, TPC, iTOF, forward MWDC array, eTOF wall, and ZDC.',
    date: '2024–2026',
  },
  {
    id: 'cee-trigger-progress',
    src: './gallery/cee-official-2.png',
    category: 'CEE',
    titleZh: 'CEE 国家重大仪器触发系统与分系统阶段性成果',
    titleEn: 'CEE Trigger System & Subsystem Milestones',
    captionZh: '来源：清华大学物理系报道。展示 ENPG 团队参与研制的 CEE 谱仪触发与探测系统关键技术进展。',
    captionEn: 'Source: Tsinghua Dept. of Physics. Key engineering milestones of the CEE spectrometer trigger and tracking subsystems developed with ENPG.',
    date: '2024–2025',
  },
  {
    id: 'trident-array',
    src: './gallery/trident-official-2.png',
    category: 'Neutrino',
    titleZh: '海铃计划（TRIDENT）3500 米深海中微子望远镜彭罗斯阵列',
    titleEn: 'TRIDENT Deep-Sea Neutrino Telescope Penrose Tiling Array (~3500 m)',
    captionZh: '来源：上海交通大学海铃计划（TRIDENT）官方发布。展示布设于南海约 3500 m 深海平原的彭罗斯密铺垂直光学探测串列构型（与东方明珠高度对比）。',
    captionEn: 'Source: SJTU TRIDENT Collaboration. Official Penrose-tiling layout of vertical optical detector strings deployed at ~3500 m depth in the South China Sea.',
    date: '2023–2026',
  },
  {
    id: 'collab-hall',
    src: './gallery/gallery-collab.svg',
    category: 'Collaboration',
    titleZh: '国际大科学装置合作架构（RIKEN SAMURAI & RHIC STAR）',
    titleEn: 'International Collaborations Architecture (RIKEN SAMURAI & RHIC STAR)',
    captionZh: '依托日本理化所 SAMURAI 超导谱仪与美国 BNL RHIC-STAR 开展高密对称能、中子皮与奇异粒子关联前沿合作。',
    captionEn: 'Overview of ENPG collaborations at RIKEN SAMURAI/SπRIT and BNL RHIC-STAR probing nuclear EOS, neutron skin, and hyperon correlations.',
    date: '2021–2026',
  },
  {
    id: 'lab-workbench',
    src: './gallery/gallery-lab.jpg',
    category: 'Lab',
    titleZh: '核物理探测器研发与标定实验室概念图',
    titleEn: 'Nuclear Physics Detector R&D & Calibration Bench',
    captionZh: '硅条探测器模块、闪烁晶体阵列、波形示波器与激光精密标定实验台示意图。',
    captionEn: 'Detector R&D bench featuring silicon-strip modules, scintillation crystals, waveform diagnostics, and laser calibration.',
    date: '2026',
  },
];
