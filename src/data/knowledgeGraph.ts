export type KnowledgeCategory =
  | 'quantum'
  | 'scattering'
  | 'structure'
  | 'reaction'
  | 'femtoscopy'
  | 'detector'
  | 'facility'
  | 'paper';

export type KnowledgeTrack =
  | 'fundamental'
  | 'femtoscopy'
  | 'symmetry'
  | 'src'
  | 'detector'
  | 'neutrino';

export interface KnowledgeReference {
  labelZh: string;
  labelEn: string;
  url?: string;
}

export interface KnowledgeNodeData {
  id: string;
  category: KnowledgeCategory;
  track: KnowledgeTrack;
  titleZh: string;
  titleEn: string;
  crownTagZh?: string; // Concise 3-6 char physics topic + journal tag for top crown
  crownTagEn?: string;
  hiddenByDefault?: boolean; // Latent interdisciplinary prerequisite revealed on demand
  shortZh: string;
  shortEn: string;
  summaryZh: string;
  summaryEn: string;
  formula?: string;
  references: KnowledgeReference[];
  paperMeta?: {
    journal: string;
    year: number;
    doi?: string;
  };
}

export interface KnowledgeEdgeData {
  source: string; // Prerequisite (lower in the bottom-to-top tree)
  target: string; // Derived concept / method / paper (higher in the tree)
  weight?: number; // Semantic coupling strength in (0, 1]
  relationZh?: string;
  relationEn?: string;
}

export interface KnowledgeProbePreset {
  id: string;
  queryZh: string;
  queryEn: string;
  seedIds: string[];
}

export const CATEGORY_META: Record<
  KnowledgeCategory,
  { zh: string; en: string; color: string; soft: string }
> = {
  quantum: { zh: '量子力学根基', en: 'Quantum Foundations', color: '#38bdf8', soft: '#bae6fd' },
  scattering: { zh: '散射与衰变', en: 'Scattering & Decay', color: '#2dd4bf', soft: '#99f6e4' },
  structure: { zh: '原子核结构', en: 'Nuclear Structure', color: '#60a5fa', soft: '#bfdbfe' },
  reaction: { zh: '核反应与对称能', en: 'Reactions & Symmetry', color: '#818cf8', soft: '#c7d2fe' },
  femtoscopy: { zh: '关联与反演', en: 'Femtoscopy & Imaging', color: '#a78bfa', soft: '#ddd6fe' },
  detector: { zh: '探测与重建', en: 'Detection & Recon', color: '#fbbf24', soft: '#fde68a' },
  facility: { zh: '实验装置', en: 'Experimental Facilities', color: '#fb923c', soft: '#fed7aa' },
  paper: { zh: 'ENPG 前沿论文', en: 'ENPG Frontier Papers', color: '#d946ef', soft: '#f5d0fe' },
};

export const TRACK_META: Record<KnowledgeTrack, { zh: string; en: string }> = {
  fundamental: { zh: '量子与核基础', en: 'Quantum & Nuclear Basics' },
  femtoscopy: { zh: '关联函数', en: 'Femtoscopy' },
  symmetry: { zh: '核物质对称能', en: 'Symmetry Energy' },
  src: { zh: '短程关联 SRC', en: 'Short-Range Corr.' },
  detector: { zh: '探测器与硬件', en: 'Detectors & Hardware' },
  neutrino: { zh: '海洋中微子', en: 'Neutrino' },
};

export const KNOWLEDGE_PROBES: KnowledgeProbePreset[] = [
  {
    id: 'probe-nn-cf',
    queryZh: '从薛定谔方程到 PRL 2025 中子-中子关联函数',
    queryEn: 'From Schrödinger equation to PRL 2025 nn femtoscopy',
    seedIds: ['paper-prl-2025-nn', 'femtoscopy-cf', 'effective-range', 'schrodinger-eq'],
  },
  {
    id: 'probe-neutron-skin',
    queryZh: '中子皮厚度如何连接核壳层、对称能与 π-π 关联？',
    queryEn: 'How does neutron skin bridge shell structure, E_sym, and pi-pi CF?',
    seedIds: ['paper-prc-2026-pipi', 'neutron-skin', 'symmetry-energy', 'shell-model'],
  },
  {
    id: 'probe-src-gamma',
    queryZh: '为什么张量力导致的短程关联可以用硬韧致辐射光子探测？',
    queryEn: 'Why do hard bremsstrahlung gammas probe tensor-driven SRC?',
    seedIds: ['paper-prr-2025-src', 'src-hmt', 'np-bremsstrahlung', 'strong-force'],
  },
  {
    id: 'probe-mwdc-cee',
    queryZh: '从 Bethe-Bloch 电离能损到 CEE 谱仪 MWDC 径迹重建',
    queryEn: 'From Bethe-Bloch ionization to CEE MWDC tracking',
    seedIds: ['paper-epjc-2026-mwdc', 'cee-spectrometer', 'mwdc-tracking', 'bethe-bloch'],
  },
];

export const knowledgeNodes: KnowledgeNodeData[] = [
  // ===========================================================================
  // 1. 量子力学与基本相互作用根基（树根）
  // ===========================================================================
  {
    id: 'wavefunction-operator',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '波函数与力学量算符',
    titleEn: 'Wave Function & Observables',
    shortZh: '态矢量 · 厄米算符 · 概率幅叠加',
    shortEn: 'State vectors · Hermitian operators',
    summaryZh:
      '微观体系的状态由希尔伯特空间中的波函数描述，可观测量对应厄米算符，其本征值为测量可能结果。叠加原理与概率幅干涉是一切量子散射、HBT 关联与核能级结构的逻辑起点。',
    summaryEn:
      'Quantum states live in Hilbert space and observables are represented by Hermitian operators. Superposition of probability amplitudes underpins all scattering, HBT interference, and nuclear spectroscopy.',
    formula: '\\hat{A}\\psi_n = a_n \\psi_n, \\quad P(\\mathbf{r}, t) = |\\psi(\\mathbf{r}, t)|^2',
    references: [
      { labelZh: '曾谨言《量子力学》卷一，第 2–3 章', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 1' },
    ],
  },
  {
    id: 'schrodinger-eq',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '薛定谔方程',
    titleEn: 'Schrödinger Equation',
    shortZh: '量子态动力学演化与定态本征方程',
    shortEn: 'Quantum dynamics & stationary states',
    summaryZh:
      '非相对论量子力学的核心动力学方程。定态薛定谔方程既决定束缚态核子的壳层能级，也决定连续谱中两核子相对运动的散射波函数。',
    summaryEn:
      'The fundamental equation of non-relativistic quantum mechanics, governing both bound nuclear shell states and continuum two-nucleon scattering wave functions.',
    formula: '\\left(-\\frac{\\hbar^2}{2\\mu}\\nabla^2 + V(\\mathbf{r})\\right)\\psi(\\mathbf{r}) = E\\psi(\\mathbf{r})',
    references: [
      { labelZh: '曾谨言《量子力学》卷一，第 2 章', labelEn: 'D. J. Griffiths, Introduction to Quantum Mechanics, Ch. 2' },
    ],
  },
  {
    id: 'angular-momentum-spin',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '角动量与自旋耦合',
    titleEn: 'Angular Momentum & Spin Coupling',
    shortZh: '轨道角动量 L · 自旋 S · CG 系数',
    shortEn: 'Orbital L · Spin S · Clebsch-Gordan',
    summaryZh:
      '空间旋转对称性给出角动量守恒与球谐函数本征态；自旋是粒子内禀角动量。L-S 与 j-j 耦合直接决定了核壳层幻数、散射分波道以及核力中的张量力项。',
    summaryEn:
      'Rotational invariance yields quantized angular momentum and spherical harmonics. Spin-orbit and L-S coupling govern nuclear magic numbers, partial-wave channels, and tensor nuclear forces.',
    formula: '\\mathbf{J} = \\mathbf{L} + \\mathbf{S}, \\quad [J_i, J_j] = i\\hbar \\varepsilon_{ijk} J_k',
    references: [
      { labelZh: '曾谨言《量子力学》卷一，第 6 章', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 3' },
    ],
  },
  {
    id: 'fermion-pauli',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '费米子与泡利不相容原理',
    titleEn: 'Fermions & Pauli Exclusion Principle',
    shortZh: '半整数自旋 · 交换反对称波函数',
    shortEn: 'Half-integer spin · Antisymmetric',
    summaryZh:
      '质子与中子均为自旋 1/2 的费米子，全同费米子体系总波函数在交换任意两个粒子时必须反对称。这直接导致泡利阻塞、核物质费米动能、对称能动能项以及同种核子关联函数的反聚束效应。',
    summaryEn:
      'Protons and neutrons are spin-1/2 fermions with antisymmetric total wave functions under exchange, driving Pauli blocking, Fermi kinetic energy, kinetic symmetry energy, and fermionic anti-bunching.',
    formula: '\\Psi(\\mathbf{r}_1, s_1; \\mathbf{r}_2, s_2) = -\\Psi(\\mathbf{r}_2, s_2; \\mathbf{r}_1, s_1)',
    references: [
      { labelZh: '曾谨言《量子力学》卷一：全同粒子体系', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 7' },
    ],
  },
  {
    id: 'identical-boson',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '玻色子与交换对称性',
    titleEn: 'Bosons & Exchange Symmetry',
    shortZh: '整数自旋 · 交换对称 · 玻色聚束',
    shortEn: 'Integer spin · Symmetric · Bunching',
    summaryZh:
      '全同玻色子（如光子、π⁺π⁺、π⁻π⁻ 介子）总波函数在交换下对称，使小相对动量处的联合发射概率增强（玻色-爱因斯坦聚束），是 π-π 飞米关联测量源半径的理论根源。',
    summaryEn:
      'Identical bosons (photons, π⁺π⁺, π⁻π⁻) carry symmetric wave functions, enhancing pair emission at small relative momentum (Bose-Einstein bunching).',
    formula: '\\Psi(1, 2) = +\\Psi(2, 1)',
    references: [
      { labelZh: 'R. Hanbury Brown & R. Q. Twiss, Nature 177, 27 (1956)', labelEn: 'R. Hanbury Brown & R. Q. Twiss, Nature 177, 27 (1956)' },
    ],
  },
  {
    id: 'perturbation-golden-rule',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '微扰论与费米黄金定则',
    titleEn: 'Perturbation Theory & Fermi Golden Rule',
    shortZh: '含时微扰 · 跃迁速率与末态态密度',
    shortEn: 'Time-dependent transitions & phase space',
    summaryZh:
      '微弱相互作用诱导量子态之间的跃迁速率正比于跃迁矩阵元的模平方与末态态密度之积。这是理解电磁 γ 跃迁、β 弱衰变以及高能散射玻恩近似的统一框架。',
    summaryEn:
      'Weakly coupled transitions proceed at a rate proportional to the squared transition matrix element times the final density of states, unifying γ decay, β decay, and Born scattering.',
    formula: '\\Gamma_{i\\to f} = \\frac{2\\pi}{\\hbar} |\\langle f | H\' | i \\rangle|^2 \\rho(E_f)',
    references: [
      { labelZh: '曾谨言《量子力学》卷一，第 8 章', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 5' },
    ],
  },
  {
    id: 'quantum-tunneling',
    category: 'quantum',
    track: 'fundamental',
    titleZh: 'WKB 近似与量子隧穿',
    titleEn: 'WKB Approximation & Quantum Tunneling',
    shortZh: '势垒穿透概率 · 伽莫夫因子',
    shortEn: 'Barrier penetration · Gamow factor',
    summaryZh:
      '量子粒子可以有限概率穿透高于自身能量的经典禁区势垒。WKB 近似给出的指数穿透因子成功解释了原子核 α 衰变寿命跨越二十余个数量级的规律以及恒星热核聚变截面。',
    summaryEn:
      'Particles penetrate classically forbidden barriers with an exponential WKB transmission probability, explaining α-decay half-lives and stellar fusion rates.',
    formula: 'T \\approx \\exp\\left(-\\frac{2}{\\hbar}\\int_{r_1}^{r_2} \\sqrt{2\\mu(V(r)-E)}\\,dr\\right)',
    references: [
      { labelZh: '卢希庭《原子核物理》，α 衰变章节', labelEn: 'K. S. Krane, Introductory Nuclear Physics, Ch. 8' },
    ],
  },
  {
    id: 'relativity-kinematics',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '狭义相对论与四动量运动学',
    titleEn: 'Special Relativity & 4-Momentum Kinematics',
    shortZh: '洛伦兹不变质量 · 快度 · 质心系变换',
    shortEn: 'Lorentz invariants · Rapidity · CM frame',
    summaryZh:
      '重离子碰撞与高能中微子探测涉及相对论性粒子，能量-动量四矢量与洛伦兹不变量（如 Mandelstam 变量、不变相对动量 q_inv 与快度 y）是实验重建与理论对照的通用语言。',
    summaryEn:
      'Four-momentum invariants, rapidity, and Lorentz transformations form the kinematic framework of heavy-ion collisions, femtoscopy q_inv, and relativistic neutrino detection.',
    formula: 'E^2 = (pc)^2 + (m_0 c^2)^2, \\quad q_{\\text{inv}} = \\sqrt{-(p_1 - p_2)^2}',
    references: [
      { labelZh: 'PDG Review of Particle Physics: Kinematics', labelEn: 'PDG Review of Particle Physics: Kinematics', url: 'https://pdg.lbl.gov/' },
    ],
  },
  {
    id: 'strong-force',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '强相互作用与核力（介子交换 / 手征 EFT）',
    titleEn: 'Strong Interaction & Nuclear Force',
    shortZh: '短程吸引 · 硬核排斥 · 张量力与自旋轨道力',
    shortEn: 'Short-range attraction · Repulsive core · Tensor force',
    summaryZh:
      '核子间核力是 QCD 强相互作用的剩余力，表现为约 1–2 fm 的强吸引（π/σ/ω 介子交换）、< 0.5 fm 的强排斥硬核以及显著的自旋-轨道耦合与非中心张量力。',
    summaryEn:
      'Residual QCD interaction between nucleons featuring 1–2 fm attraction, a <0.5 fm repulsive core, spin-orbit coupling, and strong non-central tensor forces.',
    formula: 'V_{NN} = V_C(r) + V_\\sigma(r)\\,\\boldsymbol{\\sigma}_1\\!\\cdot\\!\\boldsymbol{\\sigma}_2 + V_T(r)\\,S_{12} + V_{LS}(r)\\,\\mathbf{L}\\!\\cdot\\!\\mathbf{S}',
    references: [
      { labelZh: 'E. Epelbaum et al., Rev. Mod. Phys. 81, 1773 (2009)', labelEn: 'E. Epelbaum et al., Rev. Mod. Phys. 81, 1773 (2009)', url: 'https://doi.org/10.1103/RevModPhys.81.1773' },
    ],
  },
  {
    id: 'coulomb-em',
    category: 'quantum',
    track: 'fundamental',
    titleZh: '电磁相互作用与库仑力',
    titleEn: 'Electromagnetic & Coulomb Interaction',
    shortZh: '长程 1/r 库仑势 · 电磁辐射 · 电离能损',
    shortEn: 'Long-range 1/r · Radiation · Ionization',
    summaryZh:
      '主导带电粒子间的长程排斥、原子核稳定线弯曲、质子-质子小动量关联压低、核子减速韧致辐射以及带电粒子在探测器介质中的电离与切伦科夫辐射。',
    summaryEn:
      'Governs long-range repulsion, valley-of-stability bending, pp low-q suppression, bremsstrahlung radiation, and ionization/Cherenkov signals in detectors.',
    formula: 'V_C(r) = \\frac{Z_1 Z_2 e^2}{4\\pi\\varepsilon_0 r}',
    references: [
      { labelZh: 'J. D. Jackson, Classical Electrodynamics', labelEn: 'J. D. Jackson, Classical Electrodynamics' },
    ],
  },
  {
    id: 'weak-neutrino',
    category: 'quantum',
    track: 'neutrino',
    titleZh: '弱相互作用与中微子物理',
    titleEn: 'Weak Interaction & Neutrino Physics',
    shortZh: '宇称不守恒 · 极小截面 · 味振荡',
    shortEn: 'Parity violation · Tiny cross section · Oscillations',
    summaryZh:
      '弱相互作用主导 β 衰变及中微子与核子的带电流/中性流散射。因截面极小，中微子可无衰减穿透地球与深空尘埃，成为深海切伦科夫望远镜的宇宙信使。',
    summaryEn:
      'Mediates β decay and charged/neutral-current neutrino-nucleon scattering. Its tiny cross section makes neutrinos unique deep-sea astrophysical messengers.',
    formula: '\\nu_\\ell + N \\to \\ell^- + X \\quad (\\text{CC}), \\qquad \\nu_\\ell + N \\to \\nu_\\ell + X \\quad (\\text{NC})',
    references: [
      { labelZh: 'C. Giunti & C. W. Kim, Fundamentals of Neutrino Physics', labelEn: 'C. Giunti & C. W. Kim, Fundamentals of Neutrino Physics' },
    ],
  },

  // ===========================================================================
  // 2. 量子散射理论与核衰变（主干分支一）
  // ===========================================================================
  {
    id: 'scattering-cross-section',
    category: 'scattering',
    track: 'fundamental',
    titleZh: '散射振幅与微分散射截面',
    titleEn: 'Scattering Amplitude & Differential Cross Section',
    shortZh: '入射平面波 + 出射球面波 · 光学定理',
    shortEn: 'Plane + spherical wave · Optical theorem',
    summaryZh:
      '在渐近远处，散射波函数写为入射平面波与出射球面波之叠加，微分散射截面等于散射振幅模平方。光学定理将总截面与前向散射振幅虚部紧密相连。',
    summaryEn:
      'Asymptotically, scattering states superpose an incident plane wave and an outgoing spherical wave with amplitude f(θ); the differential cross section is |f(θ)|².',
    formula: '\\psi(\\mathbf{r}) \\xrightarrow{r\\to\\infty} e^{ikz} + f(\\theta)\\frac{e^{ikr}}{r}, \\quad \\frac{d\\sigma}{d\\Omega} = |f(\\theta)|^2',
    references: [
      { labelZh: '曾谨言《量子力学》卷一，第 11 章：散射理论', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 6' },
    ],
  },
  {
    id: 'partial-wave-phase',
    category: 'scattering',
    track: 'femtoscopy',
    titleZh: '分波法与散射相移',
    titleEn: 'Partial-Wave Expansion & Phase Shifts',
    shortZh: '按角动量 l 分解 · 势场引起径向波相移 δ_l',
    shortEn: 'Angular momentum l decomposition · Phase shift δ_l',
    summaryZh:
      '对中心势散射按角动量 l 分解为分波，短程核势的全部动力学信息浓缩在各分波相移 δ_l(k) 中。低能核子散射由 s 波（l=0）主导，是两核子散射与关联函数计算的基石。',
    summaryEn:
      'Expanding the scattering state in angular momentum channels encodes the entire short-range nuclear potential into partial-wave phase shifts δ_l(k), dominated by s-wave at low energy.',
    formula: 'f(\\theta) = \\frac{1}{k}\\sum_{l=0}^{\\infty} (2l+1) e^{i\\delta_l}\\sin\\delta_l\\, P_l(\\cos\\theta)',
    references: [
      { labelZh: '曾谨言《量子力学》卷一，分波法', labelEn: 'J. R. Taylor, Scattering Theory, Ch. 6' },
    ],
  },
  {
    id: 'effective-range',
    category: 'scattering',
    track: 'femtoscopy',
    titleZh: '散射长度与有效力程展开（ERE）',
    titleEn: 'Scattering Length & Effective Range Expansion',
    shortZh: '低能参数 a_0 与 r_0 · 电荷对称性破缺',
    shortEn: 'Low-energy a_0 & r_0 · Charge symmetry breaking',
    summaryZh:
      '低能 s 波相移满足 k cot δ_0 = -1/a_0 + ½ r_0 k²。中子-中子散射长度 a_nn ≈ -18.9 fm 存在巨大负值，反映 nn 体系接近束缚态；精确测量 a_nn 是检验强力电荷对称性的关键。',
    summaryEn:
      'Low-energy s-wave phase shifts follow k cot δ_0 = -1/a_0 + ½ r_0 k². The large negative nn scattering length a_nn ≈ -18.9 fm reflects a near-bound virtual state.',
    formula: 'k\\cot\\delta_0(k) = -\\frac{1}{a_0} + \\frac{1}{2} r_0 k^2 + O(k^4)',
    references: [
      { labelZh: 'H. A. Bethe, Phys. Rev. 76, 38 (1949)', labelEn: 'H. A. Bethe, Phys. Rev. 76, 38 (1949)' },
    ],
  },
  {
    id: 'born-approximation',
    category: 'scattering',
    track: 'fundamental',
    titleZh: '玻恩近似与核形状因子',
    titleEn: 'Born Approximation & Nuclear Form Factor',
    shortZh: '散射振幅正比于势场的傅里叶变换',
    shortEn: 'Amplitude as Fourier transform of V(r)',
    summaryZh:
      '高能或弱势条件下，一阶玻恩近似将散射振幅直接表示为势场或电荷分布的傅里叶变换。电子弹性散射由此精确测定原子核电荷半径与表面弥散厚度。',
    summaryEn:
      'In the first Born approximation, the scattering amplitude is the Fourier transform of the potential or charge density, enabling electron scattering measurements of nuclear radii.',
    formula: 'f_B(\\mathbf{q}) = -\\frac{\\mu}{2\\pi\\hbar^2}\\int e^{-i\\mathbf{q}\\cdot\\mathbf{r}} V(\\mathbf{r})\\,d^3r',
    references: [
      { labelZh: '杨福家《原子核物理》，核大小与形状因子', labelEn: 'B. Povh et al., Particles and Nuclei, Ch. 5' },
    ],
  },
  {
    id: 'fsi-coulomb',
    category: 'scattering',
    track: 'femtoscopy',
    titleZh: '末态相互作用（强 FSI + 库仑索末菲效应）',
    titleEn: 'Final-State Interaction (Strong + Coulomb)',
    shortZh: 'pp 20 MeV/c 关联峰 · 库仑 q→0 压低',
    shortEn: 'pp 20 MeV/c peak · Coulomb suppression',
    summaryZh:
      '核反应发射出的粒子对在飞向探测器前仍受强相互作用与长程库仑力调制：例如 pp 关联函数在 q ≈ 20 MeV/c 因 ¹S₀ 强吸引出现尖锐关联峰，在 q → 0 因库仑排斥与泡利反对称跌落至零。',
    summaryEn:
      'Emitted pairs experience strong and Coulomb final-state interactions: pp correlations peak sharply near q ≈ 20 MeV/c due to ¹S₀ attraction and vanish as q → 0 from Coulomb repulsion.',
    formula: 'G(\\eta) = \\frac{2\\pi\\eta}{e^{2\\pi\\eta}-1}, \\quad \\eta = \\frac{\\mu Z_1 Z_2 e^2}{\\hbar^2 k}',
    references: [
      { labelZh: 'R. Lednický & V. L. Lyuboshitz, Sov. J. Nucl. Phys. 35, 770 (1982)', labelEn: 'R. Lednický & V. L. Lyuboshitz, Sov. J. Nucl. Phys. 35, 770 (1982)' },
    ],
  },
  {
    id: 'variable-phase-method',
    category: 'scattering',
    track: 'femtoscopy',
    titleZh: '变相法（Variable Phase Method）',
    titleEn: 'Variable Phase Method (VPM)',
    shortZh: '径向薛定谔方程化为一阶非线性相移 ODE',
    shortEn: '1st-order non-linear phase-shift ODE',
    summaryZh:
      '将二阶径向薛定谔方程转化为相移函数 δ(r) 的一阶微分方程，适合高精度数值求解含非中心张量力与耦合道的两体散射波函数，是 ENPG 精确计算关联函数的核心理论工具。',
    summaryEn:
      'Transforms the radial Schrödinger equation into a 1st-order ODE for δ(r), ideally suited for high-precision coupled-channel non-central force correlation calculations.',
    formula: '\\frac{d\\delta_l(r)}{dr} = -\\frac{2\\mu}{\\hbar^2 k} V(r) \\left[\\hat{j}_l(kr)\\cos\\delta_l(r) - \\hat{n}_l(kr)\\sin\\delta_l(r)\\right]^2',
    references: [
      { labelZh: 'F. Calogero, Variable Phase Approach to Potential Scattering (1967)', labelEn: 'F. Calogero, Variable Phase Approach to Potential Scattering (1967)' },
    ],
  },
  {
    id: 'alpha-beta-gamma-decay',
    category: 'scattering',
    track: 'fundamental',
    titleZh: '放射性衰变（α / β / γ）',
    titleEn: 'Radioactive Decays (α / β / γ)',
    shortZh: '势垒隧穿 · 弱作用中微子 · 电磁多极跃迁',
    shortEn: 'Tunneling · Weak neutrino · EM multipoles',
    summaryZh:
      '原子核通过 α 隧穿、β 弱衰变和 γ 电磁跃迁趋向更稳定态。衰变谱学不仅揭示核能级自旋宇称，也为实验探测器的能量刻度（如 ²⁴¹Am/²³⁹Pu α 源、⁶⁰Co/¹³⁷Cs γ 源）提供标准基准。',
    summaryEn:
      'Unstable nuclei relax via α tunneling, weak β decay, and EM γ transitions, revealing nuclear level schemes and providing standard calibration sources for detectors.',
    formula: 'N(t) = N_0 e^{-\\lambda t}, \\quad T_{1/2} = \\frac{\\ln 2}{\\lambda}',
    references: [
      { labelZh: '卢希庭《原子核物理》，第 4–6 章', labelEn: 'K. S. Krane, Introductory Nuclear Physics, Ch. 8–10' },
    ],
  },

  // ===========================================================================
  // 3. 原子核结构与性质（主干分支二）
  // ===========================================================================
  {
    id: 'binding-energy-liquid-drop',
    category: 'structure',
    track: 'symmetry',
    titleZh: '结合能与半经验质量公式（液滴模型）',
    titleEn: 'Binding Energy & Semi-Empirical Mass Formula',
    shortZh: '体积 · 表面 · 库仑 · 对称能 · 对能五项',
    shortEn: 'Volume · Surface · Coulomb · Symmetry · Pairing',
    summaryZh:
      '魏茨泽克半经验质量公式把原子核宏观结合能分解为体积、表面、库仑、同位旋对称能与对能五项，清晰刻画了核力饱和性、β 稳定线弯曲以及裂变/聚变能量释放机制。',
    summaryEn:
      'The Bethe-Weizsäcker formula decomposes nuclear binding energy into volume, surface, Coulomb, symmetry, and pairing terms, explaining saturation and the valley of stability.',
    formula: 'B(Z,A) = a_V A - a_S A^{2/3} - a_C \\frac{Z(Z-1)}{A^{1/3}} - a_A \\frac{(N-Z)^2}{A} + \\delta(A,Z)',
    references: [
      { labelZh: '卢希庭《原子核物理》，第 2 章：原子核的结合能', labelEn: 'K. S. Krane, Introductory Nuclear Physics, Ch. 3' },
    ],
  },
  {
    id: 'isospin-symmetry',
    category: 'structure',
    track: 'symmetry',
    titleZh: '核子同位旋对称性',
    titleEn: 'Nucleon Isospin Symmetry',
    shortZh: '质子/中子作为核子同位旋二重态 t_z = ±1/2',
    shortEn: 'Proton/neutron as isospin doublet t_z = ±1/2',
    summaryZh:
      '由于强相互作用对质子和中子近似电荷无关，海森堡将质子与中子统一视为同位旋 T=1/2 的两种状态。同位旋自由度是核对称能、丰中子核物理与重离子同位旋输运的核心概念。',
    summaryEn:
      'Because the strong force is nearly charge-independent, protons and neutrons form an isospin doublet (T=1/2), central to symmetry energy and isospin transport.',
    formula: '\\delta = \\frac{\\rho_n - \\rho_p}{\\rho_n + \\rho_p}, \\quad T_z = \\frac{1}{2}(N - Z)',
    references: [
      { labelZh: '杨福家《原子核物理》，同位旋章节', labelEn: 'W. Heisenberg, Z. Phys. 77, 1 (1932)' },
    ],
  },
  {
    id: 'shell-model',
    category: 'structure',
    track: 'fundamental',
    titleZh: '核壳层模型与自旋-轨道耦合',
    titleEn: 'Nuclear Shell Model & Spin-Orbit Coupling',
    shortZh: '幻数 2, 8, 20, 28, 50, 82, 126 · 独立粒子平均场',
    shortEn: 'Magic numbers · Mean field + L·S splitting',
    summaryZh:
      '梅耶与延森在中心平均场（如 Woods-Saxon 势）中引入强自旋-轨道耦合项 V_ls(r) L·S，成功解释了全部原子核幻数及基态自旋宇称，构成微观核结构理论的基石。',
    summaryEn:
      'Adding a strong spin-orbit term to the central Woods-Saxon mean field reproduces all nuclear magic numbers (2, 8, 20, 28, 50, 82, 126) and ground-state spins.',
    formula: 'V(r) = \\frac{-V_0}{1 + e^{(r-R)/a}} + V_{ls}(r)\\,\\mathbf{L}\\!\\cdot\\!\\mathbf{S}',
    references: [
      { labelZh: 'M. Goeppert Mayer, Phys. Rev. 75, 1969 (1949)', labelEn: 'M. Goeppert Mayer, Phys. Rev. 75, 1969 (1949)' },
    ],
  },
  {
    id: 'nuclear-radius-density',
    category: 'structure',
    track: 'symmetry',
    titleZh: '核半径与饱和密度 ρ₀',
    titleEn: 'Nuclear Radius & Saturation Density ρ₀',
    shortZh: 'R ≈ r₀ A^(1/3) · ρ₀ ≈ 0.16 fm⁻³',
    shortEn: 'R ≈ r₀ A^(1/3) · ρ₀ ≈ 0.16 fm⁻³',
    summaryZh:
      '电子散射与强子散射表明原子核体积正比于核子数 A，中心核子数密度几乎恒定在饱和密度 ρ₀ ≈ 0.16 fm⁻³，这是核力短程性与硬核排斥共同作用的直接宏观体现。',
    summaryEn:
      'Nuclear volume scales linearly with mass number A at nearly constant central saturation density ρ₀ ≈ 0.16 fm⁻³, reflecting short-range attraction and core repulsion.',
    formula: 'R \\approx r_0 A^{1/3} \\; (r_0 \\approx 1.2\\,\\text{fm}), \\quad \\rho_0 \\approx 0.16\\,\\text{fm}^{-3}',
    references: [
      { labelZh: '卢希庭《原子核物理》，第 1 章：核半径与密度分布', labelEn: 'K. S. Krane, Introductory Nuclear Physics, Ch. 3' },
    ],
  },
  {
    id: 'nuclear-eos',
    category: 'structure',
    track: 'symmetry',
    titleZh: '核物质状态方程（Nuclear EOS）',
    titleEn: 'Nuclear Equation of State (EOS)',
    shortZh: '每核子能量 E(ρ, δ) · 不可压缩系数 K₀ · 中子星结构',
    shortEn: 'Energy per nucleon E(ρ, δ) · K₀ · Neutron stars',
    summaryZh:
      '核物质状态方程描述无限核物质每核子能量随密度 ρ 与同位旋不对称度 δ 的变化，既支配重离子碰撞的压缩与膨胀，也决定中子星最大质量、半径与潮汐形变。',
    summaryEn:
      'The nuclear EOS specifies energy per nucleon as a function of density ρ and isospin asymmetry δ, governing heavy-ion dynamics and neutron-star mass-radius relations.',
    formula: 'E(\\rho, \\delta) = E_0(\\rho) + E_{\\text{sym}}(\\rho)\\,\\delta^2 + \\mathcal{O}(\\delta^4)',
    references: [
      { labelZh: 'B.-A. Li, L.-W. Chen, C. M. Ko, Phys. Rep. 464, 113 (2008)', labelEn: 'B.-A. Li, L.-W. Chen, C. M. Ko, Phys. Rep. 464, 113 (2008)', url: 'https://doi.org/10.1016/j.physrep.2008.04.005' },
    ],
  },
  {
    id: 'symmetry-energy',
    category: 'reaction',
    track: 'symmetry',
    titleZh: '核物质对称能 E_sym(ρ) 与斜率 L',
    titleEn: 'Nuclear Symmetry Energy E_sym(ρ) & Slope L',
    shortZh: 'ENPG 核心方向 · 同位旋压力 · 中子星半径',
    shortEn: 'ENPG core theme · Isospin pressure · Slope L',
    summaryZh:
      '对称能衡量纯中子物质与对称核物质的能量差，其饱和密度处斜率参数 L 直接给出丰中子物质压力。在次饱和与超饱和密区精确约束 E_sym(ρ) 是 ENPG 与国际核物理界的核心攻坚目标。',
    summaryEn:
      'Quantifies the energy cost of neutron-proton asymmetry. Its density slope L controls neutron pressure in nuclei and neutron stars—a central research focus of ENPG.',
    formula: 'E_{\\text{sym}}(\\rho) = E_{\\text{sym}}(\\rho_0) + \\frac{L}{3}\\left(\\frac{\\rho-\\rho_0}{\\rho_0}\\right) + \\frac{K_{\\text{sym}}}{18}\\left(\\frac{\\rho-\\rho_0}{\\rho_0}\\right)^2',
    references: [
      { labelZh: 'Z. G. Xiao et al., Phys. Rev. Lett. 102, 062502 (2009)', labelEn: 'Z. G. Xiao et al., Phys. Rev. Lett. 102, 062502 (2009)', url: 'https://doi.org/10.1103/PhysRevLett.102.062502' },
    ],
  },
  {
    id: 'neutron-skin',
    category: 'structure',
    track: 'symmetry',
    titleZh: '重核中子皮（Neutron Skin）',
    titleEn: 'Neutron Skin Thickness',
    shortZh: 'Δr_np = R_n - R_p · 对称能斜率 L 的精密放大器',
    shortEn: 'Δr_np = R_n - R_p · Direct probe of slope L',
    summaryZh:
      '在 ²⁰⁸Pb、⁴⁸Ca、¹³²Sn 等丰中子重核表面，中子均方根半径超出质子半径形成“中子皮”。中子皮厚度 Δr_np 与饱和密度附近对称能斜率 L 存在极强线性相关。',
    summaryEn:
      'In neutron-rich heavy nuclei (²⁰⁸Pb, ⁴⁸Ca, ¹³²Sn), the excess neutron rms radius forms a neutron skin Δr_np linearly correlated with the symmetry energy slope L.',
    formula: '\\Delta r_{np} = \\langle r_n^2 \\rangle^{1/2} - \\langle r_p^2 \\rangle^{1/2}',
    references: [
      { labelZh: 'PREX-II Collaboration, Phys. Rev. Lett. 126, 172502 (2021)', labelEn: 'PREX-II Collaboration, Phys. Rev. Lett. 126, 172502 (2021)', url: 'https://doi.org/10.1103/PhysRevLett.126.172502' },
    ],
  },
  {
    id: 'effective-mass',
    category: 'structure',
    track: 'symmetry',
    titleZh: '中子-质子有效质量劈裂',
    titleEn: 'Nucleon Effective Mass Splitting',
    shortZh: '动量依赖平均场 · m*_n − m*_p 符号与大小',
    shortEn: 'Momentum-dependent mean field · m*_n − m*_p',
    summaryZh:
      '核介质中核子受动量依赖平均场作用表现为有效质量 m*。丰中子介质中中子与质子有效质量劈裂的符号决定高动量核子受势场排斥还是吸引，显著影响重离子碰撞高能核子产额比。',
    summaryEn:
      'Momentum-dependent mean fields modify nucleon inertia to an effective mass m*. The sign of m*_n − m*_p strongly impacts high-momentum nucleon observables in HICs.',
    formula: '\\frac{m_\\tau^*}{m} = \\left[1 + \\frac{m}{p}\\frac{\\partial U_\\tau(\\rho, \\delta, p)}{\\partial p}\\right]^{-1}',
    references: [
      { labelZh: 'B.-A. Li et al., Prog. Part. Nucl. Phys. 99, 29 (2018)', labelEn: 'B.-A. Li et al., Prog. Part. Nucl. Phys. 99, 29 (2018)', url: 'https://doi.org/10.1016/j.ppnp.2018.01.001' },
    ],
  },
  {
    id: 'src-hmt',
    category: 'structure',
    track: 'src',
    titleZh: '核子短程关联（SRC）与高动量尾（HMT）',
    titleEn: 'Short-Range Correlations & High-Momentum Tail',
    shortZh: '超越平均场 · 短程张量 np 对 · k > k_F 动量尾',
    shortEn: 'Beyond mean field · Tensor np pairs · k > k_F tail',
    summaryZh:
      '尽管壳层平均场描述了约 80% 核子行为，约 20% 核子在短程张量力作用下配对形成高相对动量、低质心动量的 np 短程关联对，使核子动量分布超出费米动量形成高动量尾（HMT），并显著修正对称能动能项。',
    summaryEn:
      'Beyond the shell model, ~20% of nucleons form short-range tensor-correlated np pairs populating a high-momentum tail (k > k_F) that strongly modifies kinetic symmetry energy.',
    formula: 'n(k) \\propto C / k^4 \\quad (k_F < k \\lesssim 2 k_F)',
    references: [
      { labelZh: 'O. Hen et al., Rev. Mod. Phys. 89, 045002 (2017)', labelEn: 'O. Hen et al., Rev. Mod. Phys. 89, 045002 (2017)', url: 'https://doi.org/10.1103/RevModPhys.89.045002' },
    ],
  },

  // ===========================================================================
  // 4. 核反应、输运与韧致辐射（主干分支三）
  // ===========================================================================
  {
    id: 'nuclear-reaction-mechanism',
    category: 'reaction',
    track: 'fundamental',
    titleZh: '核反应机制（直接反应与复合核）',
    titleEn: 'Nuclear Reaction Mechanisms',
    shortZh: '反应 Q 值 · 周边直接反应 · 中心复合核蒸发',
    shortEn: 'Q-value · Direct reactions · Compound nucleus',
    summaryZh:
      '核反应按相互作用时间尺度分为极快的直接反应（如削裂、拾取）和经充分热化的复合核蒸发。碰撞参数 b 决定重离子反应从周边深非弹到中心多碎裂的连续过渡。',
    summaryEn:
      'Nuclear reactions span fast direct processes and equilibrated compound-nucleus evaporation; impact parameter b controls the transition from peripheral to central multifragmentation.',
    formula: 'Q = (m_a + m_A - m_b - m_B) c^2',
    references: [
      { labelZh: '卢希庭《原子核物理》，第 8 章：核反应', labelEn: 'G. R. Satchler, Introduction to Nuclear Reactions' },
    ],
  },
  {
    id: 'hic-transport',
    category: 'reaction',
    track: 'symmetry',
    titleZh: '重离子碰撞与量子输运模型（ImQMD / IBUU / UrQMD）',
    titleEn: 'Heavy-Ion Collisions & Transport Models',
    shortZh: '实验创造非平衡高密/次饱和核物质 · 平均场 + 两体碰撞',
    shortEn: 'Laboratory dense matter · Mean field + NN collisions',
    summaryZh:
      '重离子碰撞是地面实验室唯一能主动压缩与加热核物质的途径。微观输运模型（如 ImQMD、IBUU、UrQMD）追踪核子在平均场演化与泡利阻塞两体碰撞中的相空间轨迹，连接微观核势与末态观测量。',
    summaryEn:
      'Heavy-ion collisions create compressed/heated nuclear matter in the lab. Transport models (ImQMD, IBUU, UrQMD) bridge microscopic potentials to final-state observables.',
    formula: '\\frac{\\partial f}{\\partial t} + \\frac{\\mathbf{p}}{m}\\cdot\\nabla_{\\mathbf{r}} f - \\nabla_{\\mathbf{r}} U \\cdot \\nabla_{\\mathbf{p}} f = I_{\\text{coll}}[f]',
    references: [
      { labelZh: 'H. Wolter et al. (TMEP), Prog. Part. Nucl. Phys. 125, 103962 (2022)', labelEn: 'H. Wolter et al. (TMEP), Prog. Part. Nucl. Phys. 125, 103962 (2022)', url: 'https://doi.org/10.1016/j.ppnp.2022.103962' },
    ],
  },
  {
    id: 'isospin-drift-ratio',
    category: 'reaction',
    track: 'symmetry',
    titleZh: '同位旋漂移、扩散与同位素双比',
    titleEn: 'Isospin Drift, Diffusion & Double Ratios',
    shortZh: '丰中子颈部发射 · n/p 与 π⁻/π⁺ 敏感探针',
    shortEn: 'Neutron-rich neck emission · n/p & π⁻/π⁺ probes',
    summaryZh:
      '半中心重离子碰撞中，低密颈部区与高密弹靶核间的密度梯度驱动中子向颈部迁移（同位旋漂移），而弹靶 N/Z 差异驱动同位旋扩散。轻粒子同位素双比、t/³He 及 π⁻/π⁺ 产额比是约束对称能的经典实验探针。',
    summaryEn:
      'Density gradients drive neutrons toward the low-density neck (isospin drift), while N/Z gradients drive diffusion. Light-isotope double ratios and π⁻/π⁺ ratios sensitively probe E_sym(ρ).',
    formula: 'DR(n/p) = \\frac{Y_A(n)/Y_A(p)}{Y_B(n)/Y_B(p)}',
    references: [
      { labelZh: 'M. B. Tsang et al., Phys. Rev. Lett. 102, 122701 (2009)', labelEn: 'M. B. Tsang et al., Phys. Rev. Lett. 102, 122701 (2009)', url: 'https://doi.org/10.1103/PhysRevLett.102.122701' },
    ],
  },
  {
    id: 'np-bremsstrahlung',
    category: 'reaction',
    track: 'src',
    titleZh: '核子-核子硬韧致辐射光子',
    titleEn: 'Nucleon-Nucleon Hard Bremsstrahlung',
    shortZh: '不受强末态作用干扰 · 穿透核介质的洁净电磁探针',
    shortEn: 'Clean EM probe immune to strong FSI',
    summaryZh:
      '中能重离子碰撞中，首次剧烈 np 散射因质子加速辐射高能韧致辐射 γ 光子（E_γ > 35 MeV）。光子不参与强相互作用，能够无畸变地穿出反应区，直接携带碰撞初态核子高动量尾（HMT）信息。',
    summaryEn:
      'First-chance np collisions radiate hard bremsstrahlung photons (E_γ > 35 MeV) that escape the reaction zone without strong FSI, cleanly probing the initial nucleon high-momentum tail.',
    formula: '\\frac{d^2\\sigma_\\gamma}{dE_\\gamma d\\Omega_\\gamma} \\propto \\int f_n(\\mathbf{p}_1) f_p(\\mathbf{p}_2) \\frac{d^2\\sigma_{np\\to np\\gamma}}{dE_\\gamma d\\Omega_\\gamma}\\,d^3p_1 d^3p_2',
    references: [
      { labelZh: 'H. Xue, C. Xu, G. C. Yong, Z. G. Xiao, Phys. Lett. B 755, 486 (2016)', labelEn: 'H. Xue, C. Xu, G. C. Yong, Z. G. Xiao, Phys. Lett. B 755, 486 (2016)', url: 'https://doi.org/10.1016/j.physletb.2016.02.044' },
    ],
  },

  // ===========================================================================
  // 5. 飞米关联函数与源重建（主干分支四）
  // ===========================================================================
  {
    id: 'hbt-quantum-stat',
    category: 'femtoscopy',
    track: 'femtoscopy',
    titleZh: 'HBT 强度干涉与量子统计关联',
    titleEn: 'HBT Intensity Interferometry & Quantum Statistics',
    shortZh: '从恒星角直径到飞米尺度核发射源',
    shortEn: 'From stellar diameters to femtometer sources',
    summaryZh:
      'Hanbury Brown 与 Twiss 发现两全同粒子在小相对动量处的强度关联对发射源的时空尺度敏感。核物理将此原理推广至 10⁻¹⁵ m 飞米尺度，开创了重离子碰撞时空演化成像的飞米学（Femtoscopy）。',
    summaryEn:
      'Intensity interferometry links two-particle momentum correlations to the space-time extent of the emitter, scaled down to 10⁻¹⁵ m in nuclear femtoscopy.',
    formula: 'C(\\mathbf{q}) = 1 \\pm |\\tilde{\\rho}(\\mathbf{q})|^2 \\quad (+\\text{Boson},\\; -\\text{Fermion})',
    references: [
      { labelZh: 'M. Lisa et al., Annu. Rev. Nucl. Part. Sci. 55, 357 (2005)', labelEn: 'M. Lisa et al., Annu. Rev. Nucl. Part. Sci. 55, 357 (2005)', url: 'https://doi.org/10.1146/annurev.nucl.55.090704.151533' },
    ],
  },
  {
    id: 'femtoscopy-cf',
    category: 'femtoscopy',
    track: 'femtoscopy',
    titleZh: '飞米关联函数（Koonin-Pratt 方程）',
    titleEn: 'Femtoscopic Correlation Function (Koonin-Pratt)',
    shortZh: 'ENPG 核心探针 · 发射源 S(r) 与双粒子散射波函数卷积',
    shortEn: 'ENPG core probe · Convolution of source S(r) & |Ψ|²',
    summaryZh:
      '实验关联函数 C(q) 通过同事件关联对与混合事件非关联对之比构建；理论上由 Koonin-Pratt 方程表示为相对发射源函数 S(r) 与双粒子相对散射波函数模平方的积分卷积，既可测飞米源尺寸，也可反演未知强相互作用。',
    summaryEn:
      'Constructed via same-event over mixed-event pair ratios and modeled by the Koonin-Pratt integral of emission source S(r) against |Ψ(q, r)|², probing both source geometry and unknown FSI.',
    formula: 'C(\\mathbf{q}) = \\int d^3\\mathbf{r}\\, S(\\mathbf{r})\\, |\\Psi_{\\mathbf{q}}(\\mathbf{r})|^2',
    references: [
      { labelZh: 'S. E. Koonin, Phys. Lett. B 70, 43 (1977)', labelEn: 'S. E. Koonin, Phys. Lett. B 70, 43 (1977)', url: 'https://doi.org/10.1016/0370-2693(77)90340-9' },
    ],
  },
  {
    id: 'rl-source-imaging',
    category: 'femtoscopy',
    track: 'femtoscopy',
    titleZh: 'Richardson-Lucy（RL）源成像反演',
    titleEn: 'Richardson-Lucy Source Imaging',
    shortZh: '非负迭代去卷积 · 无参数假设直接重建 S(r)',
    shortEn: 'Non-negative iterative deconvolution of S(r)',
    summaryZh:
      '传统高斯源拟合会丢失非高斯长尾（如长寿命共振衰变或蒸发发射）信息。Richardson-Lucy 贝叶斯迭代算法可在保证非负性的前提下，直接从实验 C(q) 反演高保真发射源分布 S(r)。',
    summaryEn:
      'Model-independent Bayesian iterative deconvolution that reconstructs non-Gaussian emission source distributions S(r) directly from measured C(q) while enforcing positivity.',
    formula: 'S^{(n+1)}(r) = S^{(n)}(r) \\frac{\\int dq\\, K(q,r) \\frac{C_{\\text{exp}}(q)}{C^{(n)}(q)}}{\\int dq\\, K(q,r)}',
    references: [
      { labelZh: 'D. A. Brown & P. Danielewicz, Phys. Lett. B 398, 252 (1997)', labelEn: 'D. A. Brown & P. Danielewicz, Phys. Lett. B 398, 252 (1997)' },
    ],
  },

  // ===========================================================================
  // 6. 辐射探测物理与重建算法（主干分支五）
  // ===========================================================================
  {
    id: 'bethe-bloch',
    category: 'detector',
    track: 'detector',
    titleZh: 'Bethe-Bloch 带电粒子电离能损',
    titleEn: 'Bethe-Bloch Energy Loss',
    shortZh: '-dE/dx ∝ Z²/β² · 粒子鉴别与气体径迹探测基石',
    shortEn: '-dE/dx ∝ Z²/β² · Foundation of PID & tracking',
    summaryZh:
      '带电重粒子穿过物质时通过库仑碰撞使介质原子电离激发，单位路程平均能量损失由 Bethe-Bloch 公式描述，正比于 Z²/β²。这是硅条 ΔE-E 鉴别与气体漂移室 MWDC/TPC 工作的核心物理原理。',
    summaryEn:
      'Charged particles lose energy via electromagnetic ionization proportional to Z²/β², underlying both silicon ΔE-E isotope identification and gas tracking detectors.',
    formula: '-\\left\\langle \\frac{dE}{dx} \\right\\rangle \\propto \\frac{z^2}{\\beta^2}\\left[\\ln\\frac{2m_e c^2 \\beta^2 \\gamma^2}{I} - \\beta^2\\right]',
    references: [
      { labelZh: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 2', labelEn: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 2' },
    ],
  },
  {
    id: 'semiconductor-silicon',
    category: 'detector',
    track: 'detector',
    titleZh: '半导体探测物理与双面硅微条（DSSD）',
    titleEn: 'Semiconductor Physics & DSSD',
    shortZh: 'PN 结耗尽层 · ~3.6 eV/对高能分辨 · 毫米级位置分辨',
    shortEn: 'PN depletion zone · High E & spatial resolution',
    summaryZh:
      '在反偏 PN 结耗尽层中，入射粒子仅需 ~3.6 eV 即可产生一对电子-空穴，因此硅探测器兼具极高能量分辨与快收集速度。正背面正交微条（DSSD）可同时给出亚毫米二维击中坐标。',
    summaryEn:
      'Reverse-biased silicon PN junctions require only ~3.6 eV per e-h pair, offering superior energy resolution; orthogonal strips (DSSD) deliver sub-mm 2D hit localization.',
    formula: 'N_{e-h} = \\frac{\\Delta E}{w_{\\text{Si}}}, \\quad w_{\\text{Si}} \\approx 3.62\\,\\text{eV}',
    references: [
      { labelZh: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 11', labelEn: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 11' },
    ],
  },
  {
    id: 'scintillation-photons',
    category: 'detector',
    track: 'detector',
    titleZh: '闪烁体发光与光电读出（PMT / SiPM）',
    titleEn: 'Scintillation & Photodetection (PMT / SiPM)',
    shortZh: '有机塑闪快定时 · 无机 CsI(Tl) 高光产额量能',
    shortEn: 'Fast organic timing · High-yield CsI(Tl) calorimetry',
    summaryZh:
      '有机塑料闪烁体具有纳秒级快发光衰减，适用于中子飞行时间与触发定时；无机 CsI(Tl) 晶体密度高、阻止本领强，配合光电二极管或 PMT 构成高能 γ 与轻粒子总能量量能器。',
    summaryEn:
      'Fast plastic scintillators enable sub-ns neutron ToF timing, while high-Z CsI(Tl) crystals coupled to photodiodes or PMTs provide compact calorimetry for light ions and hard γ rays.',
    references: [
      { labelZh: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 8–9', labelEn: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 8–9' },
    ],
  },
  {
    id: 'cherenkov-radiation',
    category: 'detector',
    track: 'neutrino',
    titleZh: '切伦科夫辐射（Cherenkov Radiation）',
    titleEn: 'Cherenkov Radiation',
    shortZh: 'v > c/n 电磁激波光锥 · 深海定向中微子探测机理',
    shortEn: 'v > c/n optical shock cone · Deep-sea neutrino physics',
    summaryZh:
      '当相对论带电粒子在透明介质（如深海海水，n ≈ 1.33）中速度超过介质光速 c/n 时，沿半顶角 cos θ_c = 1/(nβ) 发射相干蓝光锥。通过水下光学球阵列记录光锥到达时间与光强，即可反演高能中微子方向与能量。',
    summaryEn:
      'Charged particles exceeding c/n in seawater emit coherent blue light at angle cos θ_c = 1/(nβ), enabling deep-sea optical arrays to reconstruct neutrino direction and energy.',
    formula: '\\cos\\theta_c = \\frac{1}{n\\beta} \\quad (\\theta_c \\approx 41^\\circ \\text{ in water})',
    references: [
      { labelZh: 'P. A. Cherenkov, Dokl. Akad. Nauk SSSR 2, 451 (1934)', labelEn: 'P. A. Cherenkov, Dokl. Akad. Nauk SSSR 2, 451 (1934)' },
    ],
  },
  {
    id: 'de-e-pid',
    category: 'detector',
    track: 'detector',
    titleZh: 'ΔE-E 望远镜粒子鉴别（PID）',
    titleEn: 'ΔE-E Telescope Particle Identification',
    shortZh: 'ΔE·E ∝ A Z² · 清晰分离 p/d/t/³He/⁴He 同位素带',
    shortEn: 'ΔE·E ∝ A Z² · Clean isotope band separation',
    summaryZh:
      '薄硅层测能损 ΔE、厚硅或 CsI(Tl) 测剩余能量 E，在 ΔE-E 二维散点图上不同电荷数 Z 与质量数 A 的粒子形成彼此分离的双曲线带，是中能重离子实验轻带电粒子鉴别黄金标准。',
    summaryEn:
      'Combining thin-layer ΔE with stopping-layer E separates isotopes along distinct ΔE·E ∝ A Z² hyperbolae—the gold standard for light charged-particle PID.',
    formula: '\\Delta E \\cdot E \\propto A Z^2',
    references: [
      { labelZh: 'Y. J. Wang et al., Nucl. Sci. Tech. 32, 4 (2021)', labelEn: 'Y. J. Wang et al., Nucl. Sci. Tech. 32, 4 (2021)', url: 'https://doi.org/10.1007/s41365-020-00842-2' },
    ],
  },
  {
    id: 'neutron-tof',
    category: 'detector',
    track: 'detector',
    titleZh: '中子飞行时间法（ToF）与 n-γ 甄别',
    titleEn: 'Neutron Time-of-Flight (ToF) & n-γ Discrimination',
    shortZh: 'T0 起始时间 · 塑闪反冲质子 · 动量与散射分辨',
    shortEn: 'T0 start time · Recoil protons · Momentum recon',
    summaryZh:
      '中子不带电，需通过与塑闪中氢核弹性散射产生反冲质子探测；结合靶旁 T0 探测器给出起始时刻，利用飞行距离 L 与飞行时间 t 精确反演中子动量，并剔除 γ 本底与邻近串扰（cross-talk）。',
    summaryEn:
      'Neutrons are detected via recoil protons in plastic scintillators; combining flight path L with T0 start time reconstructs neutron momentum while rejecting γ background and cross-talk.',
    formula: 'v_n = \\frac{L}{t_{\\text{ToF}}}, \\quad E_n = (\\gamma - 1) m_n c^2',
    references: [
      { labelZh: 'CSHINE 大面积中子墙与 T0 系统设计', labelEn: 'CSHINE Neutron Wall & T0 System', url: '#/cshine' },
    ],
  },
  {
    id: 'mwdc-tracking',
    category: 'detector',
    track: 'detector',
    titleZh: '多丝漂移室（MWDC）与磁场径迹重建',
    titleEn: 'MWDC Gas Tracking & Magnetic Rigidity',
    shortZh: '漂移时间-距离关系 · 磁场偏转测动量 · 卡尔曼滤波',
    shortEn: 'Drift x-t relation · Magnetic rigidity · Track fitting',
    summaryZh:
      '带电粒子穿过工作气体产生原初电离电子，沿电场漂移至阳极丝附近雪崩放大。利用高精度 x-t 漂移关系确定亚毫米级空间点，并在二极磁场中拟合径迹曲率精确测量粒子磁刚度与动量。',
    summaryEn:
      'Ionization electrons drift to anode wires for avalanche amplification; sub-mm hits reconstructed via x-t relations are fitted inside a dipole magnetic field to measure momentum.',
    formula: 'p = 0.3\\, q\\, B\\, \\rho \\quad [\\text{GeV}/c,\\, \\text{T},\\, \\text{m}]',
    references: [
      { labelZh: 'F. Sauli, Gaseous Radiation Detectors (Cambridge, 2014)', labelEn: 'F. Sauli, Gaseous Radiation Detectors (Cambridge, 2014)' },
    ],
  },
  {
    id: 'gnn-reconstruction',
    category: 'detector',
    track: 'neutrino',
    titleZh: '图神经网络（GNN）物理重建',
    titleEn: 'Graph Neural Networks for Physics Reconstruction',
    shortZh: '非规则探测器命中图 · 端到端方向与能量反演',
    shortEn: 'Irregular hit graphs · End-to-end reconstruction',
    summaryZh:
      '针对深海光学球阵列与复杂径迹探测器中的稀疏、非规则时空命中点，构建图结构并利用消息传递神经网络（GNN）聚合局部与全局特征，显著提升低信噪比下的定向与径迹重建精度。',
    summaryEn:
      'Represents sparse, irregular detector hits as graphs and applies message-passing GNNs to boost directional and track reconstruction accuracy under high noise.',
    references: [
      { labelZh: 'ENPG 海洋中微子与智能重建方向', labelEn: 'ENPG Neutrino & AI Reconstruction', url: '#/neutrino' },
    ],
  },
  {
    id: 'nuclear-fission-dynamics',
    category: 'reaction',
    track: 'symmetry',
    titleZh: '重核裂变动力学与裂变平面重建',
    titleEn: 'Heavy-Ion Fission Dynamics & Plane Reconstruction',
    shortZh: 'PPAC 裂变碎片角关联 · 平面外丰中子发射',
    shortEn: 'PPAC fission-fragment angles · Out-of-plane emission',
    summaryZh:
      '在费米能区重离子反应中，利用双裂变碎片折叠角与并行板雪崩计数器（PPAC）重建裂变反应平面，通过对比裂变平面内与平面外轻粒子产额，敏锐探测高角动量下同位旋自由度的动力学发射特征。',
    summaryEn:
      'Reconstructing the fission plane via fission-fragment folding angles (PPAC) enables comparison of in-plane vs. out-of-plane light-particle emission to probe isospin dynamics at high angular momentum.',
    references: [
      { labelZh: 'X. Y. Diao et al., Nucl. Sci. Tech. 33, 40 (2022)', labelEn: 'X. Y. Diao et al., Nucl. Sci. Tech. 33, 40 (2022)', url: 'https://doi.org/10.1007/s41365-022-01024-y' },
    ],
  },
  {
    id: 'collective-flow',
    category: 'reaction',
    track: 'symmetry',
    titleZh: '重离子碰撞集体流（v₁ / v₂）',
    titleEn: 'Collective Flow (v₁ / v₂) in Heavy-Ion Collisions',
    shortZh: '定向流 v₁ · 椭圆流 v₂ · 高密核物质压力探针',
    shortEn: 'Directed flow v₁ · Elliptic flow v₂ · Dense matter pressure',
    summaryZh:
      '非中心重离子碰撞形成的非对称压缩核物质在压力梯度驱动下产生各向异性膨胀，按方位角傅里叶展开得到定向流 v₁ 与椭圆流 v₂，是约束高密核物质状态方程与核子有效质量的关键观测量。',
    summaryEn:
      'Pressure gradients in non-central heavy-ion collisions drive anisotropic expansion quantified by Fourier harmonics v₁ (directed) and v₂ (elliptic flow), constraining the dense nuclear EOS and effective mass.',
    formula: '\\frac{dN}{d\\phi} \\propto 1 + 2v_1\\cos(\\phi-\\Psi_{\\text{RP}}) + 2v_2\\cos[2(\\phi-\\Psi_{\\text{RP}})]',
    references: [
      { labelZh: 'P. Danielewicz, R. Lacey, W. G. Lynch, Science 298, 1592 (2002)', labelEn: 'P. Danielewicz, R. Lacey, W. G. Lynch, Science 298, 1592 (2002)' },
    ],
  },
  {
    id: 'fpga-trigger-daq',
    category: 'detector',
    track: 'detector',
    titleZh: 'FPGA 硬件触发与数据获取（DAQ）',
    titleEn: 'FPGA Hardware Trigger & DAQ Architecture',
    shortZh: '纳秒级多重度符合逻辑 · 高计数率在线甄别',
    shortEn: 'Nanosecond coincidence logic · High-rate readout',
    summaryZh:
      '大型多子系统核物理谱仪面临海量本底计数，需通过 FPGA 实现亚微秒级的多重度触发、裂变-轻粒子符合逻辑与死时间控制，确保高统计、低畸变地记录稀有物理事例。',
    summaryEn:
      'Multi-subsystem nuclear spectrometers rely on FPGA-based nanosecond coincidence logic and multiplicity triggers to selectively record rare physics events at high beam rates.',
    references: [
      { labelZh: 'D. Guo et al., Nucl. Sci. Tech. 33, 162 (2022)', labelEn: 'D. Guo et al., Nucl. Sci. Tech. 33, 162 (2022)', url: 'https://doi.org/10.1007/s41365-022-01149-0' },
    ],
  },

  // ===========================================================================
  // 7. 实验装置与合作平台（主枝顶端）
  // ===========================================================================
  {
    id: 'cshine-ssdt',
    category: 'facility',
    track: 'symmetry',
    titleZh: 'CSHINE 硅条望远镜阵列（SSDT）',
    titleEn: 'CSHINE Silicon-Strip Detector Telescopes',
    shortZh: '三层硅 + CsI(Tl) · 高分辨轻带电粒子关联与同位素',
    shortEn: '3-layer Si + CsI(Tl) · Light-particle PID & CF',
    summaryZh:
      '清华大学 ENPG 自主研制的紧凑型重离子实验谱仪核心子系统，集成单面/双面硅微条与 CsI(Tl) 量能器，具备极高角分辨与同位素分辨能力，支撑 pp/dd 关联与同位旋动力学测量。',
    summaryEn:
      'Core subsystem of Tsinghua ENPG’s CSHINE spectrometer integrating SSD/DSSD + CsI(Tl) arrays for high-granularity light-ion femtoscopy and isotope-ratio measurements.',
    references: [
      { labelZh: '查看 CSHINE 3D 探测器与 SSD 分层结构', labelEn: 'Explore CSHINE 3D & SSD Schematic', url: '#/cshine' },
    ],
  },
  {
    id: 'cshine-gnw-t0',
    category: 'facility',
    track: 'femtoscopy',
    titleZh: 'CSHINE 大面积中子墙与 T0（GNW + T0）',
    titleEn: 'CSHINE Neutron Wall & T0 Array',
    shortZh: '20 单元塑闪阵列 · 靶旁 4 单元 T0 · 专攻 nn 关联',
    shortEn: '20-unit plastic scintillator wall · 4-unit T0 · nn CF',
    summaryZh:
      'CSHINE 面向小动量差中子-中子关联函数研制的大面积位置灵敏中子墙与高精度 T0 起始时间阵列，成功实现中能重离子碰撞中子-中子关联函数的高统计测量。',
    summaryEn:
      'Large-area position-sensitive neutron wall paired with a 4-unit T0 timing array in CSHINE, enabling high-statistics measurements of low-q nn correlation functions.',
    references: [
      { labelZh: '查看 CSHINE 探测器介绍', labelEn: 'Explore CSHINE Spectrometer', url: '#/cshine' },
    ],
  },
  {
    id: 'cshine-hega',
    category: 'facility',
    track: 'src',
    titleZh: 'CSHINE 高能 γ 探测阵列（HEGA）',
    titleEn: 'CSHINE High-Energy Gamma Array',
    shortZh: 'CsI(Tl) 高能量能阵列 · 捕获 >35 MeV 硬韧致辐射',
    shortEn: 'CsI(Tl) calorimeter · Captures >35 MeV hard γ',
    summaryZh:
      '专为测量重离子碰撞高能韧致辐射光子（35–100 MeV）设计的高密度 CsI(Tl) 阵列，结合反符合屏蔽压低宇宙线本底，直接探测核子短程关联高动量尾。',
    summaryEn:
      'High-density CsI(Tl) calorimeter with cosmic-ray veto dedicated to 35–100 MeV hard bremsstrahlung photons from heavy-ion collisions.',
    references: [
      { labelZh: '查看 CSHINE 探测器介绍', labelEn: 'Explore CSHINE Spectrometer', url: '#/cshine' },
    ],
  },
  {
    id: 'cee-spectrometer',
    category: 'facility',
    track: 'detector',
    titleZh: 'CEE 低温高密核物质测量谱仪',
    titleEn: 'CEE Spectrometer at HIRFL-CSR',
    shortZh: '国家重大科研仪器 · ENPG 承担前角 MWDC 研发与重建',
    shortEn: 'Major national facility · ENPG leads forward MWDC',
    summaryZh:
      '依托兰州重离子加速器（HIRFL-CSR）建造的大型通用谱仪，聚焦 1–2 倍饱和密度核物质状态方程与 QCD 相图探索。ENPG 负责核心前角大面积 MWDC 研制、刻度与径迹重建。',
    summaryEn:
      'Large-acceptance spectrometer at HIRFL-CSR probing 1–2 ρ₀ nuclear EOS and the QCD phase diagram. ENPG leads the forward MWDC development, calibration, and tracking.',
    references: [
      { labelZh: '查看 CEE 谱仪与 MWDC 3D 示意', labelEn: 'Explore CEE & MWDC 3D', url: '#/cee' },
    ],
  },
  {
    id: 'riken-samurai',
    category: 'facility',
    track: 'symmetry',
    titleZh: 'RIKEN SAMURAI / SπRIT 国际合作',
    titleEn: 'RIKEN SAMURAI / SπRIT Collaboration',
    shortZh: '日本理化所放射性丰中子束 · 对称能与 π 介子探针',
    shortEn: 'RIKEN RI-beam facility · Symmetry energy & pion probes',
    summaryZh:
      'ENPG 深度参与日本理化所（RIKEN）RIBF 的 SAMURAI 与 SπRIT 国际合作实验，利用高强度丰中子放射性束流（如 ¹³²Sn + ¹²⁴Sn）精确约束高密核物质对称能与有效质量劈裂。',
    summaryEn:
      'ENPG collaborates on SAMURAI and SπRIT experiments at RIKEN RIBF using neutron-rich RI beams (¹³²Sn + ¹²⁴Sn) to constrain nuclear symmetry energy.',
    references: [
      { labelZh: '查看 SAMURAI / STAR 国际合作', labelEn: 'Explore Collaborations', url: '#/collaborations' },
    ],
  },
  {
    id: 'rhic-star',
    category: 'facility',
    track: 'femtoscopy',
    titleZh: 'RHIC-STAR 相对论重离子合作',
    titleEn: 'RHIC-STAR Collaboration',
    shortZh: '相对论重离子碰撞 · 超子-核子关联与超核力',
    shortEn: 'Relativistic HICs · Hyperon-nucleon femtoscopy',
    summaryZh:
      'ENPG 成员参与美国布鲁克海文国家实验室（BNL）RHIC-STAR 国际合作，利用高统计量相对论重离子碰撞数据开展 d-Λ 等超子-核子飞米关联测量，约束强子间超核相互作用。',
    summaryEn:
      'ENPG participates in RHIC-STAR at BNL, measuring hyperon-nucleon correlations such as d-Λ to constrain hypernuclear interactions.',
    references: [
      { labelZh: '查看 SAMURAI / STAR 国际合作', labelEn: 'Explore Collaborations', url: '#/collaborations' },
    ],
  },
  {
    id: 'trident-neutrino',
    category: 'facility',
    track: 'neutrino',
    titleZh: '海洋中微子望远镜（海铃计划 TRIDENT）',
    titleEn: 'Deep-Sea Neutrino Telescope (TRIDENT)',
    shortZh: '南海深海切伦科夫阵列 · 光学模块研发与 GNN 重建',
    shortEn: 'Deep-sea Cherenkov array · Optical modules & GNN',
    summaryZh:
      'ENPG 参与面向南海深海的下一代大型中微子望远镜（海铃计划 TRIDENT），开展深海切伦科夫探测器研发、太阳/大气中微子定向模拟及图神经网络重建算法研究。',
    summaryEn:
      'ENPG contributes to deep-sea neutrino telescope R&D (TRIDENT), covering Cherenkov optical modules, directional sensitivity simulations, and GNN reconstruction.',
    references: [
      { labelZh: '查看海洋中微子研究页', labelEn: 'Explore Neutrino Research', url: '#/neutrino' },
    ],
  },

  // ===========================================================================
  // 8. ENPG 前沿论文（树冠果实，全部核实 DOI）
  // ===========================================================================
  {
    id: 'paper-prl-2009-esym',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'PRL 2009 · 高密核物质对称能软化经典证据',
    titleEn: 'PRL 2009 · Soft Symmetry Energy at Suprasaturation',
    crownTagZh: '高密对称能 · PRL\'09',
    crownTagEn: 'Dense E_sym · PRL\'09',
    shortZh: '肖志刚等经典里程碑 · π⁻/π⁺ 产额比约束高密对称能',
    shortEn: 'Landmark Xiao et al. · Pion ratio probes dense E_sym',
    summaryZh:
      '肖志刚教授等利用 FOPI 重离子碰撞 π⁻/π⁺ 产额比数据与同位旋输运模型对比，首次提出超饱和密区核物质对称能偏软的经典物理证据，成为国际核对称能研究领域被广泛引用的里程碑工作。',
    summaryEn:
      'Landmark study by Zhigang Xiao et al. comparing FOPI π⁻/π⁺ ratios with isospin transport simulations, presenting influential evidence for a soft nuclear symmetry energy at suprasaturation densities.',
    paperMeta: {
      journal: 'Phys. Rev. Lett. 102, 062502 (2009)',
      year: 2009,
      doi: '10.1103/PhysRevLett.102.062502',
    },
    references: [
      {
        labelZh: 'Z. G. Xiao, B.-A. Li, L.-W. Chen, G.-C. Yong, M. Zhang, PRL 102, 062502 (2009)',
        labelEn: 'Z. G. Xiao, B.-A. Li, L.-W. Chen, G.-C. Yong, M. Zhang, PRL 102, 062502 (2009)',
        url: 'https://doi.org/10.1103/PhysRevLett.102.062502',
      },
    ],
  },
  {
    id: 'paper-scpma-2017-cee',
    category: 'paper',
    track: 'detector',
    titleZh: 'SCPMA 2017 · CEE 外靶实验谱仪概念设计',
    titleEn: 'SCPMA 2017 · Conceptual Design of CEE Spectrometer',
    crownTagZh: 'CEE 概念设计 · SCPMA\'17',
    crownTagEn: 'CEE Blueprint · SCPMA\'17',
    shortZh: 'HIRFL-CSR 大型外靶谱仪总体物理目标与探测器架构',
    shortEn: 'HIRFL-CSR external-target spectrometer blueprint',
    summaryZh:
      '系统阐述依托兰州重离子加速器（HIRFL-CSR）建造低温高密核物质测量谱仪（CEE）的物理目标、二极磁体与 TPC/MWDC/TOF 总体概念设计，奠定国家重大科研仪器工程蓝图。',
    summaryEn:
      'Establishes the physics program and conceptual detector architecture (dipole magnet, TPC, forward MWDC, TOF) for the HIRFL-CSR External-target Experiment (CEE).',
    paperMeta: {
      journal: 'Sci. China Phys. Mech. Astron. 60, 012021 (2017)',
      year: 2017,
      doi: '10.1007/s11433-016-0342-x',
    },
    references: [
      {
        labelZh: 'LiMing Lv, Han Yi, ZhiGang Xiao et al., SCPMA 60, 012021 (2017)',
        labelEn: 'LiMing Lv, Han Yi, ZhiGang Xiao et al., SCPMA 60, 012021 (2017)',
        url: 'https://doi.org/10.1007/s11433-016-0342-x',
      },
    ],
  },
  {
    id: 'paper-nima-2021-cshine',
    category: 'paper',
    track: 'detector',
    titleZh: 'NIMA 2021 · CSHINE 紧凑型重离子谱仪研制',
    titleEn: 'NIMA 2021 · Compact Spectrometer CSHINE Construction',
    crownTagZh: 'CSHINE 一期 · NIMA\'21',
    crownTagEn: 'CSHINE I · NIMA\'21',
    shortZh: '费米能区 CSHINE 谱仪一期总体设计、刻度与束流测试',
    shortEn: 'CSHINE Phase-I spectrometer design & performance',
    summaryZh:
      '全面报告清华大学 ENPG 自主研制的费米能区紧凑型重离子实验谱仪（CSHINE）总体结构、硅条望远镜与裂变探测器性能及首轮束流实验结果，标志 CSHINE 平台正式建成投运。',
    summaryEn:
      'Comprehensive report on the design, calibration, and first beam performance of Tsinghua ENPG’s Compact Spectrometer for Heavy Ion Experiments (CSHINE) in the Fermi-energy regime.',
    paperMeta: {
      journal: 'Nucl. Instrum. Meth. A 1011, 165592 (2021)',
      year: 2021,
      doi: '10.1016/j.nima.2021.165592',
    },
    references: [
      {
        labelZh: 'Fenhai Guan*, Xinyue Diao, Yijie Wang, ..., Zhigang Xiao*, NIMA 1011, 165592 (2021)',
        labelEn: 'Fenhai Guan*, Xinyue Diao, Yijie Wang, ..., Zhigang Xiao*, NIMA 1011, 165592 (2021)',
        url: 'https://doi.org/10.1016/j.nima.2021.165592',
      },
    ],
  },
  {
    id: 'paper-nima-2022-track',
    category: 'paper',
    track: 'detector',
    titleZh: 'NIMA 2022 · 硅条 ΔE-E 望远镜径迹识别算法',
    titleEn: 'NIMA 2022 · Track Recognition for SSD ΔE-E Telescopes',
    crownTagZh: '硅条径迹识别 · NIMA\'22',
    crownTagEn: 'SSD Track ID · NIMA\'22',
    shortZh: '高多重度重离子事例双面硅微条去鬼点与径迹匹配',
    shortEn: 'Multi-hit de-ghosting & track matching in DSSD',
    summaryZh:
      '针对重离子碰撞高多重度下双面硅条望远镜的信号匹配与“鬼点”歧义难题，建立高精度电荷关联径迹识别算法，显著提升多粒子关联测量的纯净度与效率。',
    summaryEn:
      'Develops high-accuracy charge-correlation track recognition for multi-hit DSSD ΔE-E telescopes, resolving ghost-hit ambiguities for precision multi-particle femtoscopy.',
    paperMeta: {
      journal: 'Nucl. Instrum. Meth. A 1029, 166461 (2022)',
      year: 2022,
      doi: '10.1016/j.nima.2022.166461',
    },
    references: [
      {
        labelZh: 'Fenhai Guan, Yijie Wang, ..., Zhigang Xiao*, NIMA 1029, 166461 (2022)',
        labelEn: 'Fenhai Guan, Yijie Wang, ..., Zhigang Xiao*, NIMA 1029, 166461 (2022)',
        url: 'https://doi.org/10.1016/j.nima.2022.166461',
      },
    ],
  },
  {
    id: 'paper-nst-2022-fission',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'NST 2022 · CSHINE 重离子裂变事例重建',
    titleEn: 'NST 2022 · Fission Event Reconstruction in CSHINE',
    crownTagZh: '裂变事例重建 · NST\'22',
    crownTagEn: 'Fission Recon · NST\'22',
    shortZh: '基于 PPAC 阵列的裂变折叠角与反应平面精确重建',
    shortEn: 'PPAC fission folding-angle & plane reconstruction',
    summaryZh:
      '利用 CSHINE 裂变碎片并行板雪崩计数器（PPAC）阵列实现费米能区重离子裂变碎片飞行轨迹与折叠角重建，为裂变关联与平面外丰中子发射研究提供反应平面基准。',
    summaryEn:
      'Reconstructs heavy-ion fission fragment trajectories and folding angles using CSHINE’s PPAC array, establishing reaction-plane geometry for out-of-plane emission studies.',
    paperMeta: {
      journal: 'Nucl. Sci. Tech. 33, 40 (2022)',
      year: 2022,
      doi: '10.1007/s41365-022-01024-y',
    },
    references: [
      {
        labelZh: 'Xin-Yue Diao, Fen-Hai Guan, Yi-Jie Wang, ..., Zhi-Gang Xiao, NST 33, 40 (2022)',
        labelEn: 'Xin-Yue Diao, Fen-Hai Guan, Yi-Jie Wang, ..., Zhi-Gang Xiao, NST 33, 40 (2022)',
        url: 'https://doi.org/10.1007/s41365-022-01024-y',
      },
    ],
  },
  {
    id: 'paper-nst-2022-fpga',
    category: 'paper',
    track: 'detector',
    titleZh: 'NST 2022 · CSHINE FPGA 硬件触发系统',
    titleEn: 'NST 2022 · FPGA-Based Trigger System for CSHINE',
    crownTagZh: 'FPGA 触发 · NST\'22',
    crownTagEn: 'FPGA Trigger · NST\'22',
    shortZh: '可编程多子系统符合触发 · 支撑高统计关联测量',
    shortEn: 'Programmable multi-subsystem coincidence trigger',
    summaryZh:
      '为 CSHINE 谱仪研制基于 FPGA 的灵活可编程硬件触发系统，实现硅条望远镜、裂变 PPAC 与中子墙等多子系统的低延迟逻辑符合与在线降频触发。',
    summaryEn:
      'Implements a flexible FPGA-based hardware trigger system for CSHINE, enabling low-latency coincidence logic across SSD telescopes, PPACs, and neutron arrays.',
    paperMeta: {
      journal: 'Nucl. Sci. Tech. 33, 162 (2022)',
      year: 2022,
      doi: '10.1007/s41365-022-01149-0',
    },
    references: [
      {
        labelZh: 'Dong Guo, Yu Hao Qin, Sheng Xiao, ..., Zhi Gang Xiao, NST 33, 162 (2022)',
        labelEn: 'Dong Guo, Yu Hao Qin, Sheng Xiao, ..., Zhi Gang Xiao, NST 33, 162 (2022)',
        url: 'https://doi.org/10.1007/s41365-022-01149-0',
      },
    ],
  },
  {
    id: 'paper-plb-2024-hmt',
    category: 'paper',
    track: 'src',
    titleZh: 'PLB 2024 · 重离子硬韧致辐射探测高动量尾',
    titleEn: 'PLB 2024 · Probing HMT via np Bremsstrahlung γ',
    crownTagZh: '硬γ首测 HMT · PLB\'24',
    crownTagEn: 'Hard-γ HMT · PLB\'24',
    shortZh: 'CSHINE 首次在低能重离子碰撞观测到 SRC 高动量尾信号',
    shortEn: 'First CSHINE hard-γ observation of nucleon HMT',
    summaryZh:
      '在 25 MeV/u ⁸⁶Kr + ¹²⁴Sn 反应中测量高能 np 韧致辐射光子能谱并与 IBUU 输运模拟对比，独立提取原子核内核子高动量尾比例，开辟重离子电磁探测短程关联新路径。',
    summaryEn:
      'Measures hard np bremsstrahlung γ spectra in 25 MeV/u ⁸⁶Kr + ¹²⁴Sn and compares with IBUU transport simulations, extracting the nucleon high-momentum tail fraction.',
    paperMeta: {
      journal: 'Phys. Lett. B 850, 138514 (2024)',
      year: 2024,
      doi: '10.1016/j.physletb.2024.138514',
    },
    references: [
      {
        labelZh: 'Yuhao Qin, Qinglin Niu, ..., Chang Xu, Zhigang Xiao*, PLB 850, 138514 (2024)',
        labelEn: 'Yuhao Qin, Qinglin Niu, ..., Chang Xu, Zhigang Xiao*, PLB 850, 138514 (2024)',
        url: 'https://doi.org/10.1016/j.physletb.2024.138514',
      },
    ],
  },
  {
    id: 'paper-plb-2024-rlgamma',
    category: 'paper',
    track: 'src',
    titleZh: 'PLB 2024 · RL 反演重建韧致辐射 γ 能谱',
    titleEn: 'PLB 2024 · RL Unfolding of Bremsstrahlung γ Spectra',
    crownTagZh: 'RL 重建 γ 谱 · PLB\'24',
    crownTagEn: 'RL γ Spectrum · PLB\'24',
    shortZh: '去卷积消除探测器响应畸变 · 高精度还原硬光子谱',
    shortEn: 'Deconvolving CsI(Tl) response for hard-γ spectra',
    summaryZh:
      '将 Richardson-Lucy 迭代反演算法引入高能韧致辐射光子能谱重建，有效扣除 CsI(Tl) 阵列能量漏失与响应矩阵畸变，大幅提升提取核子高动量尾比例的可靠性。',
    summaryEn:
      'Applies Richardson-Lucy deconvolution to unfold detector response distortions in CsI(Tl) hard bremsstrahlung γ spectra, improving HMT extraction fidelity.',
    paperMeta: {
      journal: 'Phys. Lett. B 857, 139009 (2024)',
      year: 2024,
      doi: '10.1016/j.physletb.2024.139009',
    },
    references: [
      {
        labelZh: 'Junhuai Xu, Yuhao Qin, Zhi Qin*, ..., Zhigang Xiao*, PLB 857, 139009 (2024)',
        labelEn: 'Junhuai Xu, Yuhao Qin, Zhi Qin*, ..., Zhigang Xiao*, PLB 857, 139009 (2024)',
        url: 'https://doi.org/10.1016/j.physletb.2024.139009',
      },
    ],
  },
  {
    id: 'paper-plb-2024-spirit-mstar',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'PLB 2024 · SπRIT 集体流约束核子有效质量',
    titleEn: 'PLB 2024 · SπRIT Flow Constrains Effective Masses',
    crownTagZh: '有效质量 m* · PLB\'24',
    crownTagEn: 'Effective m* · PLB\'24',
    shortZh: 'RIKEN 丰中子束流集体流与阻止度联合标定 m*',
    shortEn: 'RI-beam collective flow & stopping constrain m*',
    summaryZh:
      'SπRIT 国际合作组结合 Sn+Sn 丰中子碰撞中的集体流与核阻止度观测量，系统约束了核介质中核子有效质量与同位旋有效质量劈裂。',
    summaryEn:
      'SπRIT Collaboration combines collective flow and nuclear stopping observables in Sn+Sn collisions to constrain nucleon effective masses and isovector splitting.',
    paperMeta: {
      journal: 'Phys. Lett. B 853, 138661 (2024)',
      year: 2024,
      doi: '10.1016/j.physletb.2024.138661',
    },
    references: [
      {
        labelZh: 'C. Y. Tsang* et al. (SπRIT Collaboration), PLB 853, 138661 (2024)',
        labelEn: 'C. Y. Tsang* et al. (SπRIT Collaboration), PLB 853, 138661 (2024)',
        url: 'https://doi.org/10.1016/j.physletb.2024.138661',
      },
    ],
  },
  {
    id: 'paper-epja-2024-cee-eos',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'EPJA 2024 · CEE 核物质状态方程物理模拟',
    titleEn: 'EPJA 2024 · Nuclear EOS Physics Studies for CEE',
    crownTagZh: 'CEE 高密 EOS · EPJA\'24',
    crownTagEn: 'CEE EOS · EPJA\'24',
    shortZh: '评估 CEE 谱仪在 0.5–1 GeV/u 对高密 EOS 的约束能力',
    shortEn: 'Sensitivity of CEE observables to dense nuclear EOS',
    summaryZh:
      '系统开展 CEE 外靶实验物理模拟，定量评估轻核产额、集体流与 π 介子观测量对 1–2 倍饱和密度高密核物质状态方程及对称能的灵敏约束能力。',
    summaryEn:
      'Quantifies the sensitivity of light-cluster yields, collective flows, and pion observables at CEE to the nuclear equation of state at 1–2 ρ₀.',
    paperMeta: {
      journal: 'Eur. Phys. J. A 60, 36 (2024)',
      year: 2024,
      doi: '10.1140/epja/s10050-024-01245-2',
    },
    references: [
      {
        labelZh: 'Dong Guo, Xionghong He, ..., Qingfeng Li, Zhigang Xiao*, EPJA 60, 36 (2024)',
        labelEn: 'Dong Guo, Xionghong He, ..., Qingfeng Li, Zhigang Xiao*, EPJA 60, 36 (2024)',
        url: 'https://doi.org/10.1140/epja/s10050-024-01245-2',
      },
    ],
  },
  {
    id: 'paper-plb-2025-pion-hbt',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'PLB 2025 · 双 π HBT 关联解码初始中子密度',
    titleEn: 'PLB 2025 · Initial Neutron Density via Two-Pion HBT',
    crownTagZh: '双π测中子密度 · PLB\'25',
    crownTagEn: '2π Density · PLB\'25',
    shortZh: '双 π 飞米关联对丰中子核初始表面中子分布高度敏感',
    shortEn: 'Two-pion HBT unlocks initial neutron density profile',
    summaryZh:
      '系统揭示重离子碰撞中双 π 介子 HBT 关联函数与碰撞核初始中子密度分布之间的灵敏对应关系，为在 RIKEN SAMURAI 等装置上利用 π 介子关联约束中子皮奠定理论基础。',
    summaryEn:
      'Demonstrates how two-pion HBT correlation functions in heavy-ion collisions encode the initial neutron density profile of colliding neutron-rich nuclei.',
    paperMeta: {
      journal: 'Phys. Lett. B 870, 139963 (2025)',
      year: 2025,
      doi: '10.1016/j.physletb.2025.139963',
    },
    references: [
      {
        labelZh: 'Pengcheng Li, ..., Haojie Zhang, Junhuai Xu, ..., Zhigang Xiao*, Qingfeng Li*, PLB 870, 139963 (2025)',
        labelEn: 'Pengcheng Li, ..., Haojie Zhang, Junhuai Xu, ..., Zhigang Xiao*, Qingfeng Li*, PLB 870, 139963 (2025)',
        url: 'https://doi.org/10.1016/j.physletb.2025.139963',
      },
    ],
  },
  {
    id: 'paper-nst-2025-cshineroot',
    category: 'paper',
    track: 'detector',
    titleZh: 'NST 2025 · CSHINE 硅条望远镜数据分析框架',
    titleEn: 'NST 2025 · CSHINE SSD Data Analysis Framework',
    crownTagZh: 'SSD 分析框架 · NST\'25',
    crownTagEn: 'CSHINEroot · NST\'25',
    shortZh: 'CSHINEroot 刻度、粒子鉴别与多粒子关联全流程软件',
    shortEn: 'End-to-end SSD calibration, PID & analysis framework',
    summaryZh:
      '系统介绍 CSHINE 硅条望远镜的标准化数据分析框架，整合解码、刻度、多命中去鬼点、ΔE-E 粒子鉴别与关联分析全链路流程，大幅提升组内实验数据处理效率与可复现性。',
    summaryEn:
      'Presents the standardized software framework for CSHINE silicon-strip detectors covering decoding, calibration, de-ghosting, ΔE-E PID, and correlation analysis.',
    paperMeta: {
      journal: 'Nucl. Sci. Tech. 36, 132 (2025)',
      year: 2025,
      doi: '10.1007/s41365-025-01743-y',
    },
    references: [
      {
        labelZh: 'Xiao Bao Wei, Yu Hao Qin, ..., Yi Jie Wang*, Zhi Gang Xiao*, NST 36, 132 (2025)',
        labelEn: 'Xiao Bao Wei, Yu Hao Qin, ..., Yi Jie Wang*, Zhi Gang Xiao*, NST 36, 132 (2025)',
        url: 'https://doi.org/10.1007/s41365-025-01743-y',
      },
    ],
  },
  {
    id: 'paper-nst-2025-outplane',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'NST 2025 · 裂变平面外丰中子粒子发射增强',
    titleEn: 'NST 2025 · Out-of-Fission-Plane Neutron-Rich Emission',
    crownTagZh: '裂变面外发射 · NST\'25',
    crownTagEn: 'Out-of-Plane · NST\'25',
    shortZh: 'CSHINE 裂变符合测量 · 揭示角动量与同位旋耦合效应',
    shortEn: 'CSHINE fission-coincidence probes isospin-spin coupling',
    summaryZh:
      '利用 CSHINE 裂变探测器与硅条望远镜符合测量，在费米能区重离子反应中清晰观测到垂直裂变平面方向的丰中子轻粒子发射增强现象，揭示高角动量体系同位旋动力学特征。',
    summaryEn:
      'CSHINE fission-coincidence measurements observe enhanced emission of neutron-rich light particles out of the fission plane in Fermi-energy heavy-ion reactions.',
    paperMeta: {
      journal: 'Nucl. Sci. Tech. 36, 155 (2025)',
      year: 2025,
      doi: '10.1007/s41365-025-01742-z',
    },
    references: [
      {
        labelZh: 'Yijie Wang*, Sheng Xiao, ..., Li Ou*, Zhigang Xiao*, NST 36, 155 (2025)',
        labelEn: 'Yijie Wang*, Sheng Xiao, ..., Li Ou*, Zhigang Xiao*, NST 36, 155 (2025)',
        url: 'https://doi.org/10.1007/s41365-025-01742-z',
      },
    ],
  },
  {
    id: 'paper-rdtm-2026-deuteron',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'RDTM 2026 · 氘核重靶散射同位旋重取向效应',
    titleEn: 'RDTM 2026 · Isovector Reorientation in Deuteron Scattering',
    crownTagZh: '氘核重取向 · RDTM\'26',
    crownTagEn: 'Deuteron Reor. · RDTM\'26',
    shortZh: '面向 RIKEN SAMURAI · 极化氘核探针约束对称能',
    shortEn: 'Polarized deuteron scattering probe for SAMURAI',
    summaryZh:
      '系统模拟极化氘核在重靶核库仑与核势场中的同位旋重取向效应及实验探测响应，为在 RIKEN SAMURAI 开展对称能新型极化束探针实验提供定量设计依据。',
    summaryEn:
      'Simulates the isovector reorientation effect in polarized deuteron scattering on heavy targets, guiding new symmetry-energy experiments at RIKEN SAMURAI.',
    paperMeta: {
      journal: 'Radiat. Detect. Technol. Methods 10, 432 (2026)',
      year: 2026,
      doi: '10.1007/s41605-025-00608-7',
    },
    references: [
      {
        labelZh: 'Baiting Tian, Boyuan Zhang, ..., Zhigang Xiao, RDTM 10, 432 (2026)',
        labelEn: 'Baiting Tian, Boyuan Zhang, ..., Zhigang Xiao, RDTM 10, 432 (2026)',
        url: 'https://doi.org/10.1007/s41605-025-00608-7',
      },
    ],
  },
  {
    id: 'paper-plb-2026-flow',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'PLB 2026 · 同位素核反应中轻核团簇集体流',
    titleEn: 'PLB 2026 · Collective Flows of Clusters in Isotopic Reactions',
    crownTagZh: '团簇集体流 · PLB\'26',
    crownTagEn: 'Cluster Flow · PLB\'26',
    shortZh: '动力学输运框架解析轻核团簇 v₁/v₂ 同位旋效应',
    shortEn: 'Kinetic study of cluster collective flows',
    summaryZh:
      '在微观动力学输运框架下系统研究同位素核反应中轻核团簇（d、t、³He、α）的集体流演化规律，厘清团簇形成机制与核物质对称能之间的耦合。',
    summaryEn:
      'Investigates collective flows of light nuclear clusters in isotopic heavy-ion reactions within a kinetic transport approach, clarifying cluster formation and isospin effects.',
    paperMeta: {
      journal: 'Phys. Lett. B 879, 140633 (2026)',
      year: 2026,
      doi: '10.1016/j.physletb.2026.140633',
    },
    references: [
      {
        labelZh: 'Yuan-Qing Guo, ..., Zhi-Gang Xiao, Zhao-Qing Feng*, PLB 879, 140633 (2026)',
        labelEn: 'Yuan-Qing Guo, ..., Zhi-Gang Xiao, Zhao-Qing Feng*, PLB 879, 140633 (2026)',
        url: 'https://doi.org/10.1016/j.physletb.2026.140633',
      },
    ],
  },
  {
    id: 'paper-aps-2026-antineutrino',
    category: 'paper',
    track: 'neutrino',
    titleZh: '物理学报 2026 · 深海反中微子源定向探测模拟',
    titleEn: 'Acta Phys. Sin. 2026 · Deep-Sea Antineutrino Directivity',
    crownTagZh: '深海反中微子 · APS\'26',
    crownTagEn: 'Sea Anti-ν · APS\'26',
    shortZh: '深海切伦科夫介质反中微子定向分辨与探测灵敏度',
    shortEn: 'Directional detection of deep-sea antineutrino sources',
    summaryZh:
      '系统开展深海水体中反中微子源的定向探测与切伦科夫信号重建模拟研究，评估不同探测距离与水体光学参数下的角分辨与信噪比性能。',
    summaryEn:
      'Simulates directional detection and Cherenkov signal reconstruction of deep-sea antineutrino sources across water optical conditions and baselines.',
    paperMeta: {
      journal: 'Acta Physica Sinica 75, 130102 (2026)',
      year: 2026,
      doi: '10.7498/aps.75.20260136',
    },
    references: [
      {
        labelZh: '周研*, 司大伟, 许俊怀, 陈鑫, 肖志刚*, 物理学报 75, 130102 (2026)',
        labelEn: 'ZHOU Yan*, SI Dawei, XU Junhuai, CHEN Xin, XIAO Zhigang*, APS 75, 130102 (2026)',
        url: 'https://doi.org/10.7498/aps.75.20260136',
      },
    ],
  },
  {
    id: 'paper-prl-2025-nn',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'PRL 2025 · 中子-中子关联函数测量',
    titleEn: 'PRL 2025 · Neutron-Neutron Correlation Function',
    crownTagZh: 'nn 关联测量 · PRL\'25',
    crownTagEn: 'nn Femtoscopy · PRL\'25',
    shortZh: '25 MeV/u Kr+Pb · CSHINE 提取 nn 强作用与中子发射动力学',
    shortEn: '25 MeV/u Kr+Pb · CSHINE nn interaction & dynamics',
    summaryZh:
      '利用 CSHINE 大面积中子墙与 T0 阵列，在 25 MeV/u ⁸⁶Kr + ²⁰⁸Pb 反应中测得高精度中子-中子小动量关联函数，提取了中子-中子相互作用强度与中子发射的时空动力学特征。',
    summaryEn:
      'High-precision measurement of nn correlation functions in 25 MeV/u ⁸⁶Kr + ²⁰⁸Pb with CSHINE, extracting neutron-neutron interaction strength and spatiotemporal neutron emission dynamics.',
    paperMeta: {
      journal: 'Phys. Rev. Lett. 134, 222301 (2025)',
      year: 2025,
      doi: '10.1103/physrevlett.134.222301',
    },
    references: [
      {
        labelZh: 'Dawei Si*, Sheng Xiao, ..., Yijie Wang*, ..., Zhigang Xiao*, PRL 134, 222301 (2025)',
        labelEn: 'Dawei Si*, Sheng Xiao, ..., Yijie Wang*, ..., Zhigang Xiao*, PRL 134, 222301 (2025)',
        url: 'https://doi.org/10.1103/physrevlett.134.222301',
      },
    ],
  },
  {
    id: 'paper-plb-2022-hbt',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'PLB 2022 · 氢同位素发射时序与 HBT 关联',
    titleEn: 'PLB 2022 · Hydrogen Isotope Emission Chronology',
    crownTagZh: '氢同位素时序 · PLB\'22',
    crownTagEn: 'H-Iso Order · PLB\'22',
    shortZh: 'CSHINE SSDT · 30 MeV/u Ar+Au p/d/t 关联揭示发射顺序',
    shortEn: 'CSHINE SSDT · 30 MeV/u Ar+Au p/d/t chronology',
    summaryZh:
      '基于 CSHINE 硅条望远镜测量 30 MeV/u Ar + Au 反应中氢同位素（p、d、t）关联函数，清晰揭示了不同轻核发射时间顺序与发射源尺寸的演化规律。',
    summaryEn:
      'CSHINE SSD telescope measurements of hydrogen isotope correlation functions in 30 MeV/u Ar + Au revealing emission chronology and source evolution.',
    paperMeta: {
      journal: 'Phys. Lett. B 825, 136856 (2022)',
      year: 2022,
      doi: '10.1016/j.physletb.2021.136856',
    },
    references: [
      {
        labelZh: 'Yijie Wang, Fenhai Guan, ..., Zhigang Xiao*, PLB 825, 136856 (2022)',
        labelEn: 'Yijie Wang, Fenhai Guan, ..., Zhigang Xiao*, PLB 825, 136856 (2022)',
        url: 'https://doi.org/10.1016/j.physletb.2021.136856',
      },
    ],
  },
  {
    id: 'paper-prc-2026-pipi',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'PRC 2026 · π-π 关联探测三维源与中子皮',
    titleEn: 'PRC 2026 · 3D Source & Neutron Skin via π-π CF',
    crownTagZh: 'ππ 测中子皮 · PRC\'26',
    crownTagEn: 'ππ Skin · PRC\'26',
    shortZh: 'π⁺π⁺ 与 π⁻π⁻ 三维源半径对中子皮厚度的灵敏约束',
    shortEn: '3D π⁺π⁺ vs π⁻π⁻ source radii probe neutron skin',
    summaryZh:
      '系统研究重离子碰撞中 π⁺π⁺ 与 π⁻π⁻ 三维关联函数提取的发射源半径差异，证明其对丰中子重核中子皮厚度与核物质对称能斜率具有显著灵敏度。',
    summaryEn:
      'Demonstrates that 3D source radii extracted from π⁺π⁺ and π⁻π⁻ femtoscopy in heavy-ion collisions sensitively probe neutron skin thickness and symmetry energy slope.',
    paperMeta: {
      journal: 'Phys. Rev. C 113, 034904 (2026)',
      year: 2026,
      doi: '10.1103/jdsn-p3v4',
    },
    references: [
      {
        labelZh: 'Haojie Zhang*, Junhuai Xu, ..., Qingfeng Li*, Zhigang Xiao*, PRC 113, 034904 (2026)',
        labelEn: 'Haojie Zhang*, Junhuai Xu, ..., Qingfeng Li*, Zhigang Xiao*, PRC 113, 034904 (2026)',
        url: 'https://doi.org/10.1103/jdsn-p3v4',
      },
    ],
  },
  {
    id: 'paper-prc-2026-vpm',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'PRC 2026 · 自旋 1/2 扩展变相法关联函数计算',
    titleEn: 'PRC 2026 · Extended VPM for Spin-1/2 Correlations',
    crownTagZh: '扩展变相法 · PRC\'26',
    crownTagEn: 'Extended VPM · PRC\'26',
    shortZh: '含非中心力与耦合道的高精度飞米关联理论框架',
    shortEn: 'Extended VPM with non-central & coupled channels',
    summaryZh:
      '发展适用于自旋 1/2 粒子对（含非中心张量力与耦合道）的扩展变相法（VPM）数值求解框架，用于精确计算核子及强子间飞米关联函数。',
    summaryEn:
      'Develops an extended Variable Phase Method framework for spin-1/2 particle pairs including non-central forces and coupled channels for high-precision femtoscopy.',
    paperMeta: {
      journal: 'Phys. Rev. C 114, 014003 (2026)',
      year: 2026,
      doi: '10.1103/kxrh-dmyy',
    },
    references: [
      {
        labelZh: 'Renjie Zou*, Sheng Xiao, Zhi Qin, Zhigang Xiao, PRC 114, 014003 (2026)',
        labelEn: 'Renjie Zou*, Sheng Xiao, Zhi Qin, Zhigang Xiao, PRC 114, 014003 (2026)',
        url: 'https://doi.org/10.1103/kxrh-dmyy',
      },
    ],
  },
  {
    id: 'paper-cpl-2025-rl',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'CPL 2025 · RL 成像冻结源与强相互作用提取',
    titleEn: 'CPL 2025 · Imaging Freeze-out Sources & Strong FSI',
    crownTagZh: 'RL 源成像 · CPL\'25',
    crownTagEn: 'RL Imaging · CPL\'25',
    shortZh: 'Express Letter · 相对论重离子冻结源无参数反演',
    shortEn: 'Express Letter · Model-independent freeze-out imaging',
    summaryZh:
      '将 Richardson-Lucy 反演成像应用于相对论重离子碰撞两粒子关联函数，实现冻结发射源分布的无参数高保真重建与强相互作用参数同步提取。',
    summaryEn:
      'Applies Richardson-Lucy imaging to relativistic heavy-ion correlation functions to reconstruct freeze-out sources model-independently and extract strong interaction parameters.',
    paperMeta: {
      journal: 'Chin. Phys. Lett. (Express) 42, 031401 (2025)',
      year: 2025,
      doi: '10.1088/0256-307x/42/3/031401',
    },
    references: [
      {
        labelZh: 'Junhuai Xu, Zhi Qin*, Renjie Zou, ..., Yijie Wang*, Zhigang Xiao*, CPL 42, 031401 (2025)',
        labelEn: 'Junhuai Xu, Zhi Qin*, Renjie Zou, ..., Yijie Wang*, Zhigang Xiao*, CPL 42, 031401 (2025)',
        url: 'https://doi.org/10.1088/0256-307x/42/3/031401',
      },
    ],
  },
  {
    id: 'paper-prl-2026-star',
    category: 'paper',
    track: 'femtoscopy',
    titleZh: 'PRL 2026 · STAR 首测 d-Λ 关联函数',
    titleEn: 'PRL 2026 · First d-Λ Femtoscopy at RHIC-STAR',
    crownTagZh: 'STAR d-Λ 关联 · PRL\'26',
    crownTagEn: 'STAR d-Λ · PRL\'26',
    shortZh: '相对论重离子碰撞约束超核三体/超子-核子力',
    shortEn: 'Constrains hyperon-deuteron strong interaction',
    summaryZh:
      'STAR 国际合作组首次在相对论金-金碰撞中测量氘核-Λ 超子（d-Λ）关联函数，提取了自旋相关的 d-Λ 散射参数，为超氚结构与中子星内部超子谜题提供关键实验约束。',
    summaryEn:
      'First measurement of d-Λ correlation functions in relativistic Au+Au collisions by STAR, constraining spin-dependent d-Λ scattering parameters relevant to hypertriton and neutron stars.',
    paperMeta: {
      journal: 'Phys. Rev. Lett. 136, 242303 (2026)',
      year: 2026,
      doi: '10.1103/3m26-5y83',
    },
    references: [
      {
        labelZh: 'B. E. Aboona et al. (STAR Collaboration), PRL 136, 242303 (2026)',
        labelEn: 'B. E. Aboona et al. (STAR Collaboration), PRL 136, 242303 (2026)',
        url: 'https://doi.org/10.1103/3m26-5y83',
      },
    ],
  },
  {
    id: 'paper-prc-2017-drift',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'PRC 2017 · 重离子碰撞同位旋漂移观测',
    titleEn: 'PRC 2017 · Observation of Isospin Drift',
    crownTagZh: '同位旋漂移 · PRC\'17',
    crownTagEn: 'Isospin Drift · PRC\'17',
    shortZh: '丰中子颈部轻核发射揭示次饱和对称能梯度',
    shortEn: 'Neck light-ion emission probes sub-saturation E_sym',
    summaryZh:
      '通过实验测量半中心重离子碰撞中轻粒子产额与同位旋分布，清晰观测到丰中子物质向低密颈部迁移的同位旋漂移效应，为次饱和密区核对称能提供关键实验依据。',
    summaryEn:
      'Experimental observation of neutron enrichment in the neck region of semi-peripheral HICs, providing direct evidence for isospin drift driven by sub-saturation symmetry energy.',
    paperMeta: {
      journal: 'Phys. Rev. C 95, 041602(R) (2017)',
      year: 2017,
      doi: '10.1103/physrevc.95.041602',
    },
    references: [
      {
        labelZh: 'Yan Zhang, Junlong Tian*, ..., Zhigang Xiao*, PRC 95, 041602(R) (2017)',
        labelEn: 'Yan Zhang, Junlong Tian*, ..., Zhigang Xiao*, PRC 95, 041602(R) (2017)',
        url: 'https://doi.org/10.1103/physrevc.95.041602',
      },
    ],
  },
  {
    id: 'paper-prc-2023-pingpong',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'PRC 2023 · 同位旋平衡“乒乓”动力学',
    titleEn: 'PRC 2023 · Isospin Equilibration Ping-Pong',
    crownTagZh: '同位旋乒乓 · PRC\'23',
    crownTagEn: 'Isospin Ping-Pong · PRC\'23',
    shortZh: 'CSHINE SSDT · 揭示中能重离子同位旋输运振荡',
    shortEn: 'CSHINE SSDT · Isospin transport dynamics',
    summaryZh:
      '基于 CSHINE 硅条望远镜测量丰中子反应体系轻核同位旋分辨产额，结合输运模型揭示弹靶间同位旋交换的“乒乓”动力学机制及其对核对称能软硬程度的敏感性。',
    summaryEn:
      'CSHINE measurements of isospin-resolved light-fragment yields unveiling isospin equilibration "ping-pong" dynamics sensitive to symmetry-energy stiffness.',
    paperMeta: {
      journal: 'Phys. Rev. C 107, L041601 (2023)',
      year: 2023,
      doi: '10.1103/physrevc.107.l041601',
    },
    references: [
      {
        labelZh: 'Yijie Wang, Fenhai Guan, ..., Zhigang Xiao*, PRC 107, L041601 (2023)',
        labelEn: 'Yijie Wang, Fenhai Guan, ..., Zhigang Xiao*, PRC 107, L041601 (2023)',
        url: 'https://doi.org/10.1103/physrevc.107.l041601',
      },
    ],
  },
  {
    id: 'paper-prl-2021-spirit',
    category: 'paper',
    track: 'symmetry',
    titleZh: 'PRL 2021 · SπRIT 约束核物质对称能斜率 L',
    titleEn: 'PRL 2021 · SπRIT Constraint on Symmetry Slope L',
    crownTagZh: 'SπRIT 对称能 L · PRL\'21',
    crownTagEn: 'SπRIT Slope L · PRL\'21',
    shortZh: 'RIKEN ¹³²Sn+¹²⁴Sn 丰中子束 · π⁻/π⁺ 比高精度标定',
    shortEn: 'RIKEN ¹³²Sn+¹²⁴Sn · Charged pion ratio probes L',
    summaryZh:
      'SπRIT 国际合作组利用 RIKEN 放射性束流测得 ¹³²Sn + ¹²⁴Sn 等体系的高精度 π⁻/π⁺ 谱比，与输运模型联合分析得出 42 < L < 117 MeV 的重要核对称能斜率约束。',
    summaryEn:
      'SπRIT Collaboration measurement of charged pion spectral ratios in Sn+Sn collisions at RIKEN, constraining the symmetry energy slope to 42 < L < 117 MeV.',
    paperMeta: {
      journal: 'Phys. Rev. Lett. 126, 162701 (2021)',
      year: 2021,
      doi: '10.1103/physrevlett.126.162701',
    },
    references: [
      {
        labelZh: 'J. Estee et al. (SπRIT Collaboration), PRL 126, 162701 (2021)',
        labelEn: 'J. Estee et al. (SπRIT Collaboration), PRL 126, 162701 (2021)',
        url: 'https://doi.org/10.1103/physrevlett.126.162701',
      },
    ],
  },
  {
    id: 'paper-prr-2025-src',
    category: 'paper',
    track: 'src',
    titleZh: 'PRR 2025 · 重离子韧致辐射精确测量短程关联',
    titleEn: 'PRR 2025 · Precise SRC Measurement via Hard γ',
    crownTagZh: '硬γ精测 SRC · PRR\'25',
    crownTagEn: 'Hard-γ SRC · PRR\'25',
    shortZh: 'CSHINE HEGA · 高精度硬 γ 能谱标定核子高动量尾',
    shortEn: 'CSHINE HEGA · Precision hard-γ SRC measurement',
    summaryZh:
      '利用 CSHINE 高能 γ 阵列在低能重离子碰撞中实现高统计硬韧致辐射光子能谱测量，高精度标定了原子核内短程关联（SRC）引起的高动量尾比例。',
    summaryEn:
      'High-precision measurement of hard bremsstrahlung γ-ray emission in low-energy heavy-ion collisions with CSHINE HEGA, pinning down the nucleon SRC high-momentum tail.',
    paperMeta: {
      journal: 'Phys. Rev. Research 7, 043174 (2025)',
      year: 2025,
      doi: '10.1103/jw1p-36pb',
    },
    references: [
      {
        labelZh: 'Junhuai Xu*, Qinglin Niu, ..., Chang Xu*, Zhigang Xiao*, PRR 7, 043174 (2025)',
        labelEn: 'Junhuai Xu*, Qinglin Niu, ..., Chang Xu*, Zhigang Xiao*, PRR 7, 043174 (2025)',
        url: 'https://doi.org/10.1103/jw1p-36pb',
      },
    ],
  },
  {
    id: 'paper-epjc-2026-mwdc',
    category: 'paper',
    track: 'detector',
    titleZh: 'EPJC 2026 · CEE-MWDC 原型机束流性能研究',
    titleEn: 'EPJC 2026 · CEE-MWDC Prototype Beam Performance',
    crownTagZh: 'CEE-MWDC 原型 · EPJC\'26',
    crownTagEn: 'CEE-MWDC · EPJC\'26',
    shortZh: '大面积多丝漂移室亚毫米空间分辨与高探测效率',
    shortEn: 'Sub-mm spatial resolution & high efficiency',
    summaryZh:
      '系统报告 CEE 谱仪前角大面积多丝漂移室（MWDC）原型机的束流测试、时间-距离刻度与径迹重建性能，验证了其在高计数率重离子环境下的 sub-mm 空间分辨与稳定运行能力。',
    summaryEn:
      'Reports beam-test performance, x-t calibration, and sub-mm tracking resolution of the forward MWDC prototype for the CEE spectrometer.',
    paperMeta: {
      journal: 'Eur. Phys. J. C 86, 423 (2026)',
      year: 2026,
      doi: '10.1140/epjc/s10052-026-15627-x',
    },
    references: [
      {
        labelZh: 'Zhoubo He*, Zhi Qin*, ..., Zhigang Xiao, Limin Duan*, EPJC 86, 423 (2026)',
        labelEn: 'Zhoubo He*, Zhi Qin*, ..., Zhigang Xiao, Limin Duan*, EPJC 86, 423 (2026)',
        url: 'https://doi.org/10.1140/epjc/s10052-026-15627-x',
      },
    ],
  },
  {
    id: 'paper-nst-2026-neutrino',
    category: 'paper',
    track: 'neutrino',
    titleZh: 'NST 2026 · 深海水体中微子定向探测模拟',
    titleEn: 'NST 2026 · Deep-Seawater Neutrino Directivity',
    crownTagZh: '深海太阳中微子 · NST\'26',
    crownTagEn: 'Sea Solar ν · NST\'26',
    shortZh: '深海切伦科夫光锥定向重建与灵敏度研究',
    shortEn: 'Deep-sea Cherenkov directional sensitivity',
    summaryZh:
      '系统模拟深海切伦科夫介质中太阳与海洋中微子的定向探测能力，量化角分辨与本底压低策略，为海铃计划（TRIDENT）等深海中微子望远镜物理目标提供重要模拟支撑。',
    summaryEn:
      'Simulates directional sensitivity of solar and deep-sea neutrino detection in deep seawater Cherenkov arrays, quantifying angular resolution and background rejection.',
    paperMeta: {
      journal: 'Nucl. Sci. Tech. 37, 121 (2026)',
      year: 2026,
      doi: '10.1007/s41365-026-01930-5',
    },
    references: [
      {
        labelZh: 'Yan Zhou*, ..., Zhi-Gang Xiao*, NST 37, 121 (2026)',
        labelEn: 'Yan Zhou*, ..., Zhi-Gang Xiao*, NST 37, 121 (2026)',
        url: 'https://doi.org/10.1007/s41365-026-01930-5',
      },
    ],
  },

  // ===========================================================================
  // 9. 隐藏拓展前置节点（平时全景隐身，点击对应父/目标节点时自动浮现）
  // ===========================================================================
  {
    id: 'nn-backprop',
    category: 'detector',
    track: 'neutrino',
    hiddenByDefault: true,
    titleZh: '人工神经网络与反向传播',
    titleEn: 'Neural Networks & Backpropagation',
    shortZh: '多层感知机 · 链式法则梯度下降 · 通用逼近',
    shortEn: 'MLP · Chain-rule gradient descent · Loss optimization',
    summaryZh:
      '深度学习的核心基石：通过多层非线性激活函数拟合复杂物理映射，并利用链式法则（反向传播）计算损失函数对各层权重的梯度，实现端到端参数优化。',
    summaryEn:
      'Foundation of deep learning: stacked nonlinear layers learn complex mappings via chain-rule backpropagation and stochastic gradient optimization.',
    formula: '\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)',
    references: [
      { labelZh: 'I. Goodfellow, Y. Bengio, A. Courville, Deep Learning (MIT Press)', labelEn: 'I. Goodfellow et al., Deep Learning (MIT Press)' },
    ],
  },
  {
    id: 'graph-mpnn',
    category: 'detector',
    track: 'neutrino',
    hiddenByDefault: true,
    titleZh: '图结构与消息传递机制（MPNN）',
    titleEn: 'Graph Topology & Message Passing (MPNN)',
    shortZh: '节点/边特征 · 邻域聚合 · 置换不变性',
    shortEn: 'Node/edge features · Neighborhood aggregation',
    summaryZh:
      '将不规则几何分布的探测器击中点建模为图 G=(V,E)，节点通过逐层聚合邻居消息更新自身隐状态，天然满足粒子/光子命中集合的置换不变性，是 GNN 重建的核心数学机制。',
    summaryEn:
      'Models irregular detector hits as graphs G=(V,E) where nodes iteratively aggregate neighbor messages, preserving permutation invariance.',
    formula: 'h_v^{(l+1)} = \\text{UPDATE}\\Big(h_v^{(l)},\\; \\bigoplus_{u \\in \\mathcal{N}(v)} \\text{MSG}(h_v^{(l)}, h_u^{(l)}, e_{uv})\\Big)',
    references: [
      { labelZh: 'J. Gilmer et al., Neural Message Passing for Quantum Chemistry (ICML 2017)', labelEn: 'J. Gilmer et al., Neural Message Passing (ICML 2017)' },
    ],
  },
  {
    id: 'bayes-mle',
    category: 'femtoscopy',
    track: 'femtoscopy',
    hiddenByDefault: true,
    titleZh: '贝叶斯定理与最大似然估计',
    titleEn: 'Bayes Theorem & Maximum Likelihood',
    shortZh: '后验概率更新 · 泊松计数统计似然函数',
    shortEn: 'Posterior inference · Poisson likelihood',
    summaryZh:
      '给定实验观测数据与物理正向模型，贝叶斯定理给出未知物理分布的后验概率更新准则；在泊松计数统计下最大化似然函数，直接导出 Richardson-Lucy 迭代反演公式。',
    summaryEn:
      'Updates posterior belief given experimental counts; maximizing Poisson likelihood directly yields the Richardson-Lucy iterative deconvolution algorithm.',
    formula: 'P(S\\,|\\,C) = \\frac{P(C\\,|\\,S)\\,P(S)}{P(C)}',
    references: [
      { labelZh: 'G. Cowan, Statistical Data Analysis (Oxford)', labelEn: 'G. Cowan, Statistical Data Analysis (Oxford)' },
    ],
  },
  {
    id: 'fredholm-inverse',
    category: 'femtoscopy',
    track: 'femtoscopy',
    hiddenByDefault: true,
    titleZh: '第一类 Fredholm 积分方程（病态反演）',
    titleEn: 'Fredholm Integral Equation of the 1st Kind',
    shortZh: '积分核平滑效应 · 噪声放大与正则化去卷积',
    shortEn: 'Ill-posed deconvolution & regularization',
    summaryZh:
      '关联函数源成像与 γ 谱响应去卷积本质上均属于第一类 Fredholm 积分方程求解，微小实验涨落会在直接求逆中被剧烈放大，因此需要 RL 迭代或正则化约束保证物理解稳定非负。',
    summaryEn:
      'Source imaging and detector response unfolding are ill-posed 1st-kind Fredholm equations requiring iterative or regularized inversion to suppress noise amplification.',
    formula: 'g(q) = \\int K(q, r)\\, f(r)\\, dr',
    references: [
      { labelZh: 'W. H. Richardson, J. Opt. Soc. Am. 62, 55 (1972)', labelEn: 'W. H. Richardson, J. Opt. Soc. Am. 62, 55 (1972)' },
    ],
  },
  {
    id: 'verilog-digital-logic',
    category: 'detector',
    track: 'detector',
    hiddenByDefault: true,
    titleZh: '数字逻辑与硬件描述语言（Verilog）',
    titleEn: 'Digital Logic & Verilog HDL',
    shortZh: '时序状态机 · 流水线并行符合逻辑',
    shortEn: 'Synchronous FSM · Pipelined coincidence logic',
    summaryZh:
      '通过 Verilog/VHDL 描述同步时钟域下的组合与时序逻辑电路，在 FPGA 芯片内部以纳秒级并行流水线实现多通道脉冲展宽、多重度求和与触发判选。',
    summaryEn:
      'Describes synchronous pipelined logic in Verilog/VHDL to execute nanosecond multi-channel coincidence and multiplicity triggers on FPGA hardware.',
    references: [
      { labelZh: 'S. Palnitkar, Verilog HDL: A Guide to Digital Design and Synthesis', labelEn: 'S. Palnitkar, Verilog HDL' },
    ],
  },
  {
    id: 'tdc-timing',
    category: 'detector',
    track: 'detector',
    hiddenByDefault: true,
    titleZh: 'TDC 精密时间测量与前沿甄别',
    titleEn: 'Precision TDC & Timing Discrimination',
    shortZh: '恒比定时（CFD）消除幅度游走 · 皮秒级时间分辨',
    shortEn: 'CFD walk elimination · Picosecond TDC binning',
    summaryZh:
      '核物理飞行时间（ToF）与漂移室径迹依赖数十皮秒级定时精度。通过恒比定时甄别（CFD）消除信号幅度大小引起的时间游走（time walk），再经高精度 TDC 数字化。',
    summaryEn:
      'Eliminates amplitude-dependent time walk via Constant Fraction Discrimination (CFD) and digitizes arrival times to tens-of-picosecond precision via TDCs.',
    references: [
      { labelZh: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 17', labelEn: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 17' },
    ],
  },
  {
    id: 'ode-runge-kutta',
    category: 'scattering',
    track: 'femtoscopy',
    hiddenByDefault: true,
    titleZh: '常微分方程数值积分（Runge-Kutta）',
    titleEn: 'Numerical ODE Integration (Runge-Kutta)',
    shortZh: '四阶龙格-库塔法 · 自适应步长高精度求解',
    shortEn: 'RK4 & adaptive step-size integration',
    summaryZh:
      '变相法（VPM）将径向散射问题转化为非线性一阶微分方程组后，借助高阶龙格-库塔法（RK4/RK45）从 r=0 积分至渐近区，即可高精度提取相移与散射波函数。',
    summaryEn:
      'Integrates the nonlinear 1st-order Variable Phase Method ODEs from r=0 to the asymptotic region with controlled local truncation error.',
    references: [
      { labelZh: 'W. H. Press et al., Numerical Recipes, Ch. 17', labelEn: 'W. H. Press et al., Numerical Recipes, Ch. 17' },
    ],
  },
  {
    id: 'chiral-eft',
    category: 'quantum',
    track: 'fundamental',
    hiddenByDefault: true,
    titleZh: 'QCD 与手征有效场论（Chiral EFT）',
    titleEn: 'QCD & Chiral Effective Field Theory',
    shortZh: '低能对称性幂次展开 · 两体与三体核力系统构造',
    shortEn: 'Low-energy power counting · 2N & 3N forces',
    summaryZh:
      '在低能核物理标度下，将基本强相互作用 QCD 按手征对称性破缺与动量幂次系统展开，以核子和 π 介子为有效自由度，自洽地导出两体与三体核力势。',
    summaryEn:
      'Systematically expands low-energy QCD in powers of momentum using nucleon and pion degrees of freedom to derive consistent two- and three-nucleon forces.',
    references: [
      { labelZh: 'R. Machleidt & D. R. Entem, Phys. Rep. 503, 1 (2011)', labelEn: 'R. Machleidt & D. R. Entem, Phys. Rep. 503, 1 (2011)', url: 'https://doi.org/10.1016/j.physrep.2011.02.001' },
    ],
  },
];

// =============================================================================
// Organic Multi-Depth Tree Edges (source = prerequisite -> target = derived)
// =============================================================================
export const knowledgeEdges: KnowledgeEdgeData[] = [
  // Root Quantum Mechanics -> Core QM & Symmetry
  { source: 'wavefunction-operator', target: 'schrodinger-eq', weight: 0.96, relationZh: '含时/定态动力学演化', relationEn: 'Governs quantum evolution' },
  { source: 'wavefunction-operator', target: 'angular-momentum-spin', weight: 0.92, relationZh: '旋转群生成元与本征态', relationEn: 'Rotation generators & eigenstates' },
  { source: 'wavefunction-operator', target: 'fermion-pauli', weight: 0.94, relationZh: '全同粒子交换反对称', relationEn: 'Exchange antisymmetry' },
  { source: 'wavefunction-operator', target: 'identical-boson', weight: 0.92, relationZh: '全同粒子交换对称', relationEn: 'Exchange symmetry' },
  { source: 'schrodinger-eq', target: 'perturbation-golden-rule', weight: 0.90, relationZh: '含时微扰展开求跃迁率', relationEn: 'Time-dependent perturbation' },
  { source: 'schrodinger-eq', target: 'quantum-tunneling', weight: 0.91, relationZh: '准经典势垒穿透解', relationEn: 'WKB barrier penetration' },
  { source: 'schrodinger-eq', target: 'scattering-cross-section', weight: 0.96, relationZh: '连续谱渐近边界条件', relationEn: 'Continuum asymptotic boundary' },
  { source: 'schrodinger-eq', target: 'shell-model', weight: 0.93, relationZh: '中心平均场单粒子能级', relationEn: 'Single-particle mean-field levels' },
  { source: 'angular-momentum-spin', target: 'partial-wave-phase', weight: 0.95, relationZh: '球谐函数分波展开', relationEn: 'Spherical harmonic partial waves' },
  { source: 'angular-momentum-spin', target: 'shell-model', weight: 0.96, relationZh: '自旋-轨道耦合劈裂出幻数', relationEn: 'L·S splitting yields magic numbers' },
  { source: 'angular-momentum-spin', target: 'fermion-pauli', weight: 0.90, relationZh: '自旋-统计定理（半整数自旋）', relationEn: 'Spin-statistics theorem' },
  { source: 'angular-momentum-spin', target: 'identical-boson', weight: 0.88, relationZh: '自旋-统计定理（整数自旋）', relationEn: 'Integer-spin statistics' },

  // Scattering Theory Branch (Multi-level progression)
  { source: 'scattering-cross-section', target: 'partial-wave-phase', weight: 0.96, relationZh: '按角动量分解散射振幅', relationEn: 'Partial-wave amplitude expansion' },
  { source: 'scattering-cross-section', target: 'born-approximation', weight: 0.92, relationZh: '势场傅里叶变换近似', relationEn: 'Fourier-transform potential approx' },
  { source: 'perturbation-golden-rule', target: 'born-approximation', weight: 0.88, relationZh: '一阶跃迁矩阵元对应玻恩项', relationEn: '1st-order matrix element' },
  { source: 'strong-force', target: 'partial-wave-phase', weight: 0.95, relationZh: '短程核势决定分波相移 δ_l', relationEn: 'Short-range force sets δ_l' },
  { source: 'partial-wave-phase', target: 'effective-range', weight: 0.96, relationZh: '低能 s 波展开提取 a₀ 与 r₀', relationEn: 'Low-energy s-wave a₀ & r₀' },
  { source: 'partial-wave-phase', target: 'variable-phase-method', weight: 0.95, relationZh: '相移方程化为一阶 ODE', relationEn: 'Phase shift as 1st-order ODE' },
  { source: 'partial-wave-phase', target: 'fsi-coulomb', weight: 0.93, relationZh: '强散射相移塑造末态波函数', relationEn: 'Strong phase shifts shape FSI' },
  { source: 'coulomb-em', target: 'fsi-coulomb', weight: 0.94, relationZh: '长程库仑排斥与索末菲因子', relationEn: 'Long-range Coulomb & Gamow' },
  { source: 'strong-force', target: 'fsi-coulomb', weight: 0.92, relationZh: '¹S₀ 强吸引产生低 q 峰', relationEn: '¹S₀ attraction creates low-q peak' },
  { source: 'fsi-coulomb', target: 'variable-phase-method', weight: 0.89, relationZh: '耦合道含非中心力数值求解', relationEn: 'Coupled non-central FSI solver' },

  // Decay & Nuclear Structure Branch
  { source: 'quantum-tunneling', target: 'alpha-beta-gamma-decay', weight: 0.94, relationZh: '伽莫夫隧穿解释 α 衰变', relationEn: 'Gamow tunneling explains α decay' },
  { source: 'perturbation-golden-rule', target: 'alpha-beta-gamma-decay', weight: 0.93, relationZh: '决定 β 与 γ 跃迁速率', relationEn: 'Governs β & γ transition rates' },
  { source: 'weak-neutrino', target: 'alpha-beta-gamma-decay', weight: 0.91, relationZh: '弱作用主导 β 衰变', relationEn: 'Weak force mediates β decay' },
  { source: 'born-approximation', target: 'nuclear-radius-density', weight: 0.93, relationZh: '电子散射形状因子测定核半径', relationEn: 'Form factor measures nuclear radius' },
  { source: 'strong-force', target: 'nuclear-radius-density', weight: 0.92, relationZh: '短程吸引与硬核决定饱和密度', relationEn: 'Sets saturation density ρ₀' },
  { source: 'strong-force', target: 'binding-energy-liquid-drop', weight: 0.94, relationZh: '体积与表面结合能项来源', relationEn: 'Volume & surface binding terms' },
  { source: 'coulomb-em', target: 'binding-energy-liquid-drop', weight: 0.90, relationZh: '质子库仑排斥项弯曲稳定线', relationEn: 'Coulomb term bends stability line' },
  { source: 'fermion-pauli', target: 'binding-energy-liquid-drop', weight: 0.89, relationZh: '泡利能贡献宏观对称能项', relationEn: 'Pauli exclusion drives symmetry term' },
  { source: 'strong-force', target: 'isospin-symmetry', weight: 0.94, relationZh: '核力电荷无关性建立同位旋', relationEn: 'Charge independence yields isospin' },
  { source: 'strong-force', target: 'shell-model', weight: 0.93, relationZh: '提供有效平均场与自旋轨道势', relationEn: 'Effective mean field & L·S force' },
  { source: 'fermion-pauli', target: 'shell-model', weight: 0.95, relationZh: '核子逐级填充壳层能级', relationEn: 'Nucleons fill shell orbitals' },
  { source: 'binding-energy-liquid-drop', target: 'nuclear-eos', weight: 0.94, relationZh: '宏观结合能推广至无限核物质', relationEn: 'Extends binding to infinite matter' },
  { source: 'nuclear-radius-density', target: 'nuclear-eos', weight: 0.91, relationZh: '标定饱和点 ρ₀ ≈ 0.16 fm⁻³', relationEn: 'Anchors saturation point ρ₀' },
  { source: 'nuclear-eos', target: 'symmetry-energy', weight: 0.97, relationZh: '同位旋不对称展开二阶系数', relationEn: 'Quadratic isospin EOS term' },
  { source: 'isospin-symmetry', target: 'symmetry-energy', weight: 0.95, relationZh: '同位旋矢量相互作用核心观测量', relationEn: 'Core isovector observable' },
  { source: 'symmetry-energy', target: 'neutron-skin', weight: 0.97, relationZh: '斜率 L 决定重核中子皮厚度', relationEn: 'Slope L drives neutron skin' },
  { source: 'shell-model', target: 'neutron-skin', weight: 0.86, relationZh: '价中子轨道波函数决定表面弥散', relationEn: 'Valence neutron orbitals' },
  { source: 'coulomb-em', target: 'neutron-skin', weight: 0.80, relationZh: '库仑排斥与对称能压力平衡', relationEn: 'Balances symmetry pressure' },
  { source: 'strong-force', target: 'effective-mass', weight: 0.91, relationZh: '动量依赖平均场修正惯性质量', relationEn: 'Momentum-dependent mean field' },
  { source: 'isospin-symmetry', target: 'effective-mass', weight: 0.89, relationZh: '产生中子-质子有效质量劈裂', relationEn: 'Generates n-p m* splitting' },
  { source: 'strong-force', target: 'src-hmt', weight: 0.96, relationZh: '短程张量力主导 np 关联对', relationEn: 'Tensor force forms np SRC pairs' },
  { source: 'shell-model', target: 'src-hmt', weight: 0.88, relationZh: '超越独立粒子平均场的 20% 修正', relationEn: '20% correction beyond shell model' },
  { source: 'src-hmt', target: 'symmetry-energy', weight: 0.90, relationZh: '显著压低对称能动能项比例', relationEn: 'Modifies kinetic/potential E_sym' },

  // Nuclear Reactions & Transport Branch
  { source: 'binding-energy-liquid-drop', target: 'nuclear-reaction-mechanism', weight: 0.90, relationZh: '反应 Q 值与裂变/碎裂能量学', relationEn: 'Reaction Q-value & energetics' },
  { source: 'relativity-kinematics', target: 'nuclear-reaction-mechanism', weight: 0.88, relationZh: '质心系与实验室系运动学变换', relationEn: 'CM-to-lab frame kinematics' },
  { source: 'nuclear-reaction-mechanism', target: 'hic-transport', weight: 0.94, relationZh: '从单步反应推广至多体非平衡输运', relationEn: 'Multi-body non-equilibrium transport' },
  { source: 'symmetry-energy', target: 'hic-transport', weight: 0.95, relationZh: '输入输运方程同位旋势场', relationEn: 'Isovector potential in transport' },
  { source: 'effective-mass', target: 'hic-transport', weight: 0.89, relationZh: '调制高动量核子输运加速度', relationEn: 'Shapes high-p nucleon transport' },
  { source: 'symmetry-energy', target: 'isospin-drift-ratio', weight: 0.96, relationZh: '密度梯度驱动同位旋漂移', relationEn: 'Density gradient drives isospin drift' },
  { source: 'hic-transport', target: 'isospin-drift-ratio', weight: 0.94, relationZh: '定量标定同位素双比与 π⁻/π⁺', relationEn: 'Calibrates isotope & pion ratios' },
  { source: 'coulomb-em', target: 'np-bremsstrahlung', weight: 0.93, relationZh: '质子急剧减速辐射硬光子', relationEn: 'EM radiation from np deceleration' },
  { source: 'hic-transport', target: 'np-bremsstrahlung', weight: 0.89, relationZh: '首次 np 碰撞产生 >35 MeV γ', relationEn: 'First-chance np hard γ emission' },
  { source: 'src-hmt', target: 'np-bremsstrahlung', weight: 0.96, relationZh: '高动量尾显著抬高硬光子产额', relationEn: 'HMT boosts hard bremsstrahlung yield' },

  // Femtoscopy & Source Imaging Branch
  { source: 'fermion-pauli', target: 'hbt-quantum-stat', weight: 0.95, relationZh: '全同费米子反聚束基线', relationEn: 'Fermionic anti-bunching baseline' },
  { source: 'identical-boson', target: 'hbt-quantum-stat', weight: 0.95, relationZh: '全同玻色子聚束干涉', relationEn: 'Bosonic bunching interference' },
  { source: 'hbt-quantum-stat', target: 'femtoscopy-cf', weight: 0.94, relationZh: '量子统计对称化波函数', relationEn: 'Symmetrized pair wave function' },
  { source: 'effective-range', target: 'femtoscopy-cf', weight: 0.95, relationZh: '散射长度 a₀ 决定低 q 关联幅度', relationEn: 'Scattering length sets low-q peak' },
  { source: 'fsi-coulomb', target: 'femtoscopy-cf', weight: 0.96, relationZh: '强 FSI 与库仑共同塑造 C(q)', relationEn: 'Strong + Coulomb FSI shapes C(q)' },
  { source: 'variable-phase-method', target: 'femtoscopy-cf', weight: 0.92, relationZh: '精确计算非中心力关联核', relationEn: 'High-precision correlation kernel' },
  { source: 'hic-transport', target: 'femtoscopy-cf', weight: 0.87, relationZh: '预测重离子时空发射源 S(r)', relationEn: 'Predicts emission source S(r)' },
  { source: 'neutron-skin', target: 'femtoscopy-cf', weight: 0.92, relationZh: '影响周边碰撞 π-π 源半径差', relationEn: 'Shifts peripheral π-π source radius' },
  { source: 'femtoscopy-cf', target: 'rl-source-imaging', weight: 0.95, relationZh: '积分核非负迭代反演 S(r)', relationEn: 'Non-negative kernel inversion' },

  // Detector Physics & Reconstruction Branch
  { source: 'coulomb-em', target: 'bethe-bloch', weight: 0.96, relationZh: '带电粒子电磁电离能损', relationEn: 'EM ionization energy loss' },
  { source: 'relativity-kinematics', target: 'bethe-bloch', weight: 0.86, relationZh: '相对论速度 βγ 决定最小电离', relationEn: 'Relativistic βγ scaling' },
  { source: 'bethe-bloch', target: 'semiconductor-silicon', weight: 0.94, relationZh: '硅耗尽层电离产生电子-空穴对', relationEn: 'Ionization creates e-h pairs in Si' },
  { source: 'alpha-beta-gamma-decay', target: 'semiconductor-silicon', weight: 0.84, relationZh: '标准 α/γ 放射源能量刻度', relationEn: 'Standard α/γ energy calibration' },
  { source: 'coulomb-em', target: 'scintillation-photons', weight: 0.90, relationZh: '退激发射可见/紫外闪烁光', relationEn: 'De-excitation scintillation light' },
  { source: 'coulomb-em', target: 'cherenkov-radiation', weight: 0.95, relationZh: '介质极化辐射相干蓝光锥', relationEn: 'Medium polarization optical cone' },
  { source: 'relativity-kinematics', target: 'cherenkov-radiation', weight: 0.93, relationZh: '超介质光速阈值 β > 1/n', relationEn: 'Superluminal β > 1/n threshold' },
  { source: 'weak-neutrino', target: 'cherenkov-radiation', weight: 0.88, relationZh: '弱散射产生次级相对论轻子', relationEn: 'Produces relativistic leptons' },
  { source: 'semiconductor-silicon', target: 'de-e-pid', weight: 0.96, relationZh: '薄硅 ΔE 测量电离能损', relationEn: 'Thin Si measures ΔE' },
  { source: 'scintillation-photons', target: 'de-e-pid', weight: 0.90, relationZh: 'CsI(Tl) 阻止层测剩余能量 E', relationEn: 'CsI(Tl) measures residual E' },
  { source: 'scintillation-photons', target: 'neutron-tof', weight: 0.94, relationZh: '快塑闪反冲质子亚纳秒定时', relationEn: 'Fast scintillator sub-ns timing' },
  { source: 'relativity-kinematics', target: 'neutron-tof', weight: 0.89, relationZh: '飞行时间精确反演中子动量', relationEn: 'ToF-to-momentum inversion' },
  { source: 'bethe-bloch', target: 'mwdc-tracking', weight: 0.94, relationZh: '工作气体原初电离与漂移雪崩', relationEn: 'Gas ionization & drift avalanche' },
  { source: 'cherenkov-radiation', target: 'gnn-reconstruction', weight: 0.92, relationZh: '光子命中时空图输入图神经网络', relationEn: 'Hit graphs fed into GNN' },

  // Methods -> Experimental Facilities
  { source: 'de-e-pid', target: 'cshine-ssdt', weight: 0.97, relationZh: '三层硅+CsI 望远镜核心鉴别法', relationEn: 'Core PID in Si+CsI telescopes' },
  { source: 'femtoscopy-cf', target: 'cshine-ssdt', weight: 0.93, relationZh: '高角分辨测量 pp/dd 关联', relationEn: 'High-granularity pp/dd femtoscopy' },
  { source: 'isospin-drift-ratio', target: 'cshine-ssdt', weight: 0.94, relationZh: '测量轻核同位素产额与双比', relationEn: 'Measures light isotope ratios' },
  { source: 'neutron-tof', target: 'cshine-gnw-t0', weight: 0.97, relationZh: '20 单元大面积中子墙 ToF 阵列', relationEn: '20-unit neutron wall ToF array' },
  { source: 'femtoscopy-cf', target: 'cshine-gnw-t0', weight: 0.95, relationZh: '专攻小动量差 nn 关联测量', relationEn: 'Targets low-q nn correlations' },
  { source: 'scintillation-photons', target: 'cshine-hega', weight: 0.92, relationZh: 'CsI(Tl) 高能量能阵列', relationEn: 'CsI(Tl) high-E γ calorimeter' },
  { source: 'np-bremsstrahlung', target: 'cshine-hega', weight: 0.96, relationZh: '专测 >35 MeV 硬韧致辐射谱', relationEn: 'Dedicated >35 MeV hard-γ array' },
  { source: 'mwdc-tracking', target: 'cee-spectrometer', weight: 0.97, relationZh: '前角大面积 MWDC 径迹重建', relationEn: 'Forward MWDC tracking system' },
  { source: 'nuclear-eos', target: 'cee-spectrometer', weight: 0.93, relationZh: '约束 1–2 倍饱和密度高密 EOS', relationEn: 'Probes 1–2 ρ₀ high-density EOS' },
  { source: 'isospin-drift-ratio', target: 'riken-samurai', weight: 0.95, relationZh: '丰中子束测量 π⁻/π⁺ 与 n/p 比', relationEn: 'RI-beam π⁻/π⁺ & n/p probes' },
  { source: 'effective-mass', target: 'riken-samurai', weight: 0.90, relationZh: '约束中子-质子有效质量劈裂', relationEn: 'Constrains n-p m* splitting' },
  { source: 'femtoscopy-cf', target: 'rhic-star', weight: 0.95, relationZh: '相对论能区超子-核子关联测量', relationEn: 'Hyperon-nucleon femtoscopy' },
  { source: 'gnn-reconstruction', target: 'trident-neutrino', weight: 0.95, relationZh: '复杂深海光命中图方向重建', relationEn: 'Deep-sea hit-graph track recon' },
  { source: 'cherenkov-radiation', target: 'trident-neutrino', weight: 0.96, relationZh: '深海光学球切伦科夫探测阵列', relationEn: 'Deep-sea Cherenkov array' },

  // Facilities & Methods -> ENPG Frontier Papers (Crown)
  { source: 'cshine-gnw-t0', target: 'paper-prl-2025-nn', weight: 0.98, relationZh: '测得 25 MeV/u Kr+Pb nn 对', relationEn: 'Measured 25 MeV/u Kr+Pb nn pairs' },
  { source: 'femtoscopy-cf', target: 'paper-prl-2025-nn', weight: 0.96, relationZh: '提取中子源尺寸与低能散射特征', relationEn: 'Extracts neutron source & FSI' },
  { source: 'cshine-ssdt', target: 'paper-plb-2022-hbt', weight: 0.96, relationZh: 'CSHINE 硅条望远镜测量轻粒子对', relationEn: 'SSD telescope light-particle pairs' },
  { source: 'femtoscopy-cf', target: 'paper-plb-2022-hbt', weight: 0.94, relationZh: '揭示轻粒子发射时序与源演化', relationEn: 'Reveals emission chronology' },
  { source: 'neutron-skin', target: 'paper-prc-2026-pipi', weight: 0.97, relationZh: '提出 π-π 关联约束中子皮新探针', relationEn: 'Proposes π-π probe of neutron skin' },
  { source: 'femtoscopy-cf', target: 'paper-prc-2026-pipi', weight: 0.95, relationZh: 'π⁺π⁺ 与 π⁻π⁻ 源半径差', relationEn: 'π⁺π⁺ vs π⁻π⁻ radius difference' },
  { source: 'riken-samurai', target: 'paper-prc-2026-pipi', weight: 0.86, relationZh: '面向丰中子束重离子碰撞实验', relationEn: 'Targets RI-beam HIC experiments' },
  { source: 'variable-phase-method', target: 'paper-prc-2026-vpm', weight: 0.98, relationZh: '非中心力变相法求解关联函数', relationEn: 'Non-central VPM correlation solver' },
  { source: 'rl-source-imaging', target: 'paper-cpl-2025-rl', weight: 0.97, relationZh: 'RL 反演算法高保真重建发射源', relationEn: 'RL deconvolution of nuclear source' },
  { source: 'rhic-star', target: 'paper-prl-2026-star', weight: 0.97, relationZh: 'STAR 首测 d-Λ 关联约束超核力', relationEn: 'STAR first d-Λ hypernuclear FSI' },
  { source: 'isospin-drift-ratio', target: 'paper-prc-2017-drift', weight: 0.96, relationZh: '实验观测丰中子颈部同位旋漂移', relationEn: 'Observes neck isospin drift' },
  { source: 'cshine-ssdt', target: 'paper-prc-2023-pingpong', weight: 0.95, relationZh: 'CSHINE 测得同位旋分辨轻核产额', relationEn: 'CSHINE isospin-resolved yields' },
  { source: 'isospin-drift-ratio', target: 'paper-prc-2023-pingpong', weight: 0.94, relationZh: '揭示同位旋平衡“乒乓”动力学', relationEn: 'Reveals isospin ping-pong dynamics' },
  { source: 'riken-samurai', target: 'paper-prl-2021-spirit', weight: 0.98, relationZh: 'SπRIT 国际合作约束对称能斜率 L', relationEn: 'SπRIT constrains symmetry slope L' },
  { source: 'cshine-hega', target: 'paper-prr-2025-src', weight: 0.97, relationZh: 'CSHINE 硬 γ 谱测得 HMT 比例', relationEn: 'CSHINE hard-γ extracts HMT ratio' },
  { source: 'src-hmt', target: 'paper-prr-2025-src', weight: 0.96, relationZh: '中能重离子韧致辐射证实 SRC', relationEn: 'Confirms SRC via HIC bremsstrahlung' },
  { source: 'cee-spectrometer', target: 'paper-epjc-2026-mwdc', weight: 0.97, relationZh: 'CEE-MWDC 原型机束流测试与性能', relationEn: 'CEE-MWDC prototype beam test' },
  { source: 'trident-neutrino', target: 'paper-nst-2026-neutrino', weight: 0.97, relationZh: '深海切伦科夫中微子定向灵敏度', relationEn: 'Deep-sea neutrino directivity' },

  // New Core Concepts & 16 Additional ENPG Publications
  { source: 'nuclear-reaction-mechanism', target: 'nuclear-fission-dynamics', weight: 0.93, relationZh: '重核裂变碎片折叠角动力学', relationEn: 'Fission fragment folding kinematics' },
  { source: 'binding-energy-liquid-drop', target: 'nuclear-fission-dynamics', weight: 0.91, relationZh: '裂变势垒与表面/库仑能竞争', relationEn: 'Fission barrier surface vs Coulomb' },
  { source: 'hic-transport', target: 'collective-flow', weight: 0.96, relationZh: '压力梯度驱动各向异性膨胀', relationEn: 'Pressure drives anisotropic flow' },
  { source: 'nuclear-eos', target: 'collective-flow', weight: 0.95, relationZh: '状态方程软硬决定 v₁/v₂ 强度', relationEn: 'EOS stiffness governs v₁ & v₂' },
  { source: 'effective-mass', target: 'collective-flow', weight: 0.91, relationZh: '动量依赖势调制集体流斜率', relationEn: 'Momentum-dependent potential shapes flow' },
  { source: 'de-e-pid', target: 'fpga-trigger-daq', weight: 0.88, relationZh: '硅条阵列快时间多重度触发', relationEn: 'Fast silicon multiplicity trigger' },
  { source: 'neutron-tof', target: 'fpga-trigger-daq', weight: 0.87, relationZh: 'T0 与中子墙纳秒级符合判选', relationEn: 'T0-neutron nanosecond coincidence' },
  { source: 'fpga-trigger-daq', target: 'cshine-ssdt', weight: 0.90, relationZh: '支撑高计数率多子系统采集', relationEn: 'Drives high-rate multi-detector DAQ' },
  { source: 'fpga-trigger-daq', target: 'cee-spectrometer', weight: 0.90, relationZh: '大型外靶谱仪全局硬件触发', relationEn: 'Global hardware trigger for CEE' },

  { source: 'symmetry-energy', target: 'paper-prl-2009-esym', weight: 0.98, relationZh: '超饱和密区对称能软化里程碑', relationEn: 'Landmark soft dense E_sym evidence' },
  { source: 'isospin-drift-ratio', target: 'paper-prl-2009-esym', weight: 0.96, relationZh: 'FOPI π⁻/π⁺ 产额比经典标定', relationEn: 'FOPI π⁻/π⁺ ratio constraint' },
  { source: 'cee-spectrometer', target: 'paper-scpma-2017-cee', weight: 0.97, relationZh: 'CEE 谱仪总体概念设计与蓝图', relationEn: 'CEE overall conceptual blueprint' },
  { source: 'cshine-ssdt', target: 'paper-nima-2021-cshine', weight: 0.98, relationZh: 'CSHINE 一期谱仪建成与束流测试', relationEn: 'CSHINE Phase-I construction paper' },
  { source: 'cshine-ssdt', target: 'paper-nima-2022-track', weight: 0.96, relationZh: '双面硅微条高多重度径迹识别', relationEn: 'DSSD multi-hit track recognition' },
  { source: 'de-e-pid', target: 'paper-nima-2022-track', weight: 0.94, relationZh: '电荷关联算法消除硅条鬼点', relationEn: 'Charge correlation resolves ghosts' },
  { source: 'nuclear-fission-dynamics', target: 'paper-nst-2022-fission', weight: 0.97, relationZh: 'CSHINE PPAC 裂变事例与平面重建', relationEn: 'CSHINE PPAC fission reconstruction' },
  { source: 'cshine-ssdt', target: 'paper-nst-2022-fission', weight: 0.88, relationZh: '与硅条望远镜联测裂变符合事例', relationEn: 'Coincidence with SSD telescopes' },
  { source: 'fpga-trigger-daq', target: 'paper-nst-2022-fpga', weight: 0.98, relationZh: 'CSHINE FPGA 硬件触发架构实现', relationEn: 'CSHINE FPGA trigger implementation' },
  { source: 'cshine-hega', target: 'paper-plb-2024-hmt', weight: 0.96, relationZh: 'CSHINE 首次测得硬 γ 高动量尾', relationEn: 'First CSHINE hard-γ HMT signal' },
  { source: 'np-bremsstrahlung', target: 'paper-plb-2024-hmt', weight: 0.96, relationZh: '25 MeV/u Kr+Sn 韧致辐射谱分析', relationEn: '25 MeV/u Kr+Sn bremsstrahlung analysis' },
  { source: 'rl-source-imaging', target: 'paper-plb-2024-rlgamma', weight: 0.96, relationZh: 'RL 迭代去卷积重建硬光子能谱', relationEn: 'RL unfolding of hard-γ spectrum' },
  { source: 'cshine-hega', target: 'paper-plb-2024-rlgamma', weight: 0.94, relationZh: '扣除 CsI(Tl) 阵列响应矩阵畸变', relationEn: 'Corrects CsI(Tl) response matrix' },
  { source: 'collective-flow', target: 'paper-plb-2024-spirit-mstar', weight: 0.96, relationZh: '集体流与核阻止度约束有效质量', relationEn: 'Flow & stopping constrain m*' },
  { source: 'riken-samurai', target: 'paper-plb-2024-spirit-mstar', weight: 0.95, relationZh: 'SπRIT Sn+Sn 丰中子束实验数据', relationEn: 'SπRIT Sn+Sn RI-beam data' },
  { source: 'cee-spectrometer', target: 'paper-epja-2024-cee-eos', weight: 0.97, relationZh: 'CEE 谱仪核状态方程物理灵敏度', relationEn: 'CEE sensitivity to nuclear EOS' },
  { source: 'collective-flow', target: 'paper-epja-2024-cee-eos', weight: 0.93, relationZh: '评估 CEE 轻核集体流与 π 探针', relationEn: 'Evaluates CEE flow & pion probes' },
  { source: 'neutron-skin', target: 'paper-plb-2025-pion-hbt', weight: 0.96, relationZh: '双 π HBT 解码初始中子密度分布', relationEn: 'Two-pion HBT unlocks neutron density' },
  { source: 'femtoscopy-cf', target: 'paper-plb-2025-pion-hbt', weight: 0.95, relationZh: 'π⁺π⁺/π⁻π⁻ 关联源半径灵敏度', relationEn: 'π⁺π⁺/π⁻π⁻ source sensitivity' },
  { source: 'cshine-ssdt', target: 'paper-nst-2025-cshineroot', weight: 0.97, relationZh: 'CSHINEroot 硅条全流程分析软件', relationEn: 'CSHINEroot SSD analysis pipeline' },
  { source: 'nuclear-fission-dynamics', target: 'paper-nst-2025-outplane', weight: 0.97, relationZh: '裂变平面外丰中子轻粒子发射增强', relationEn: 'Out-of-plane neutron-rich emission' },
  { source: 'isospin-drift-ratio', target: 'paper-nst-2025-outplane', weight: 0.93, relationZh: '高角动量下同位旋自由度动力学', relationEn: 'Isospin dynamics at high spin' },
  { source: 'riken-samurai', target: 'paper-rdtm-2026-deuteron', weight: 0.96, relationZh: '面向 SAMURAI 极化氘核散射模拟', relationEn: 'Polarized deuteron probe for SAMURAI' },
  { source: 'symmetry-energy', target: 'paper-rdtm-2026-deuteron', weight: 0.93, relationZh: '同位旋重取向效应探测对称能', relationEn: 'Isovector reorientation probes E_sym' },
  { source: 'collective-flow', target: 'paper-plb-2026-flow', weight: 0.97, relationZh: '同位素核反应轻核团簇集体流', relationEn: 'Cluster collective flows in HICs' },
  { source: 'symmetry-energy', target: 'paper-plb-2026-flow', weight: 0.92, relationZh: '团簇集体流对对称能同位旋敏感', relationEn: 'Isospin sensitivity of cluster flow' },
  { source: 'trident-neutrino', target: 'paper-aps-2026-antineutrino', weight: 0.97, relationZh: '深海反中微子源定向探测模拟', relationEn: 'Deep-sea antineutrino directivity' },

  // Latent Hidden Prerequisites -> Main Tree Nodes (revealed on demand when target is clicked)
  { source: 'nn-backprop', target: 'graph-mpnn', weight: 0.94, relationZh: '反向传播训练消息传递权重', relationEn: 'Backprop trains MPNN weights' },
  { source: 'nn-backprop', target: 'gnn-reconstruction', weight: 0.92, relationZh: '深度学习端到端梯度优化', relationEn: 'End-to-end deep learning optimization' },
  { source: 'graph-mpnn', target: 'gnn-reconstruction', weight: 0.96, relationZh: '不规则命中图消息传递聚合', relationEn: 'Message passing on irregular hit graphs' },
  { source: 'bayes-mle', target: 'rl-source-imaging', weight: 0.95, relationZh: '泊松最大似然导出 RL 迭代律', relationEn: 'Poisson MLE yields RL iteration' },
  { source: 'fredholm-inverse', target: 'rl-source-imaging', weight: 0.94, relationZh: '正则化求解病态积分反演', relationEn: 'Regularized ill-posed kernel inversion' },
  { source: 'verilog-digital-logic', target: 'fpga-trigger-daq', weight: 0.95, relationZh: '流水线硬件描述实现纳秒触发', relationEn: 'Pipelined HDL trigger synthesis' },
  { source: 'tdc-timing', target: 'fpga-trigger-daq', weight: 0.90, relationZh: '精密定时与符合时间窗标定', relationEn: 'Precision timing & coincidence windows' },
  { source: 'tdc-timing', target: 'neutron-tof', weight: 0.92, relationZh: 'CFD 消游走实现亚纳秒 ToF', relationEn: 'CFD eliminates walk for sub-ns ToF' },
  { source: 'ode-runge-kutta', target: 'variable-phase-method', weight: 0.94, relationZh: '高精度数值积分一阶相移 ODE', relationEn: 'Integrates nonlinear phase-shift ODE' },
  { source: 'chiral-eft', target: 'strong-force', weight: 0.95, relationZh: '从低能 QCD 导出 2N/3N 核力', relationEn: 'Derives 2N/3N forces from low-E QCD' },
];
