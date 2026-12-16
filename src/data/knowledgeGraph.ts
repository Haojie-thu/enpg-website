export type KnowledgeLayer = 0 | 1 | 2 | 3 | 4;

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
  layer: KnowledgeLayer;
  track: KnowledgeTrack;
  titleZh: string;
  titleEn: string;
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
  source: string; // Lower/prerequisite concept
  target: string; // Higher/derived concept or paper
  weight?: number; // LLM-style attention / dependency strength in (0, 1]
  relationZh?: string;
  relationEn?: string;
}

export interface KnowledgeProbePreset {
  id: string;
  queryZh: string;
  queryEn: string;
  seedIds: string[];
}

export const KNOWLEDGE_PROBES: KnowledgeProbePreset[] = [
  {
    id: 'probe-nn-cf',
    queryZh: '如何用中子-中子关联函数测量核反应发射源尺寸？',
    queryEn: 'How do nn correlations measure the nuclear emission source?',
    seedIds: ['paper-prl-2025-nn', 'femtoscopy-cf', 'cshine-gnw-t0', 'quantum-scattering'],
  },
  {
    id: 'probe-neutron-skin',
    queryZh: '中子皮厚度如何与核物质对称能和 π-π 关联联系起来？',
    queryEn: 'How does neutron skin connect symmetry energy and pi-pi femtoscopy?',
    seedIds: ['paper-prc-2026-pipi', 'neutron-skin', 'symmetry-energy', 'femtoscopy-cf'],
  },
  {
    id: 'probe-src-gamma',
    queryZh: '为什么高能韧致辐射光子能探测核子短程关联（SRC）？',
    queryEn: 'Why do hard bremsstrahlung gammas probe nucleon SRC?',
    seedIds: ['paper-prr-2025-src', 'src-hmt', 'np-bremsstrahlung', 'cshine-hega'],
  },
  {
    id: 'probe-mwdc-cee',
    queryZh: 'CEE 谱仪如何利用 MWDC 重建重离子碰撞带电粒子径迹？',
    queryEn: 'How does CEE reconstruct charged tracks with MWDC?',
    seedIds: ['paper-epjc-2026-mwdc', 'cee-spectrometer', 'mwdc-tracking', 'bethe-bloch'],
  },
];

export const LAYER_META: Record<
  KnowledgeLayer,
  { zh: string; en: string; descZh: string; descEn: string; accent: string }
> = {
  0: {
    zh: 'L0 · 元概念',
    en: 'L0 · Primitives',
    descZh: '量子力学、基本粒子与相互作用公理',
    descEn: 'Quantum mechanics, fundamental particles & interactions',
    accent: '#475569',
  },
  1: {
    zh: 'L1 · 核心理论',
    en: 'L1 · Core Theories',
    descZh: '散射理论、核物质状态方程与辐射机理',
    descEn: 'Scattering theory, nuclear EOS & radiation mechanisms',
    accent: '#0369a1',
  },
  2: {
    zh: 'L2 · 观测量与方法',
    en: 'L2 · Methods & Observables',
    descZh: '关联函数、同位旋探针与探测重建算法',
    descEn: 'Femtoscopy, isospin probes & reconstruction methods',
    accent: '#0f766e',
  },
  3: {
    zh: 'L3 · 实验装置',
    en: 'L3 · Detectors & Facilities',
    descZh: 'CSHINE / CEE / SAMURAI / STAR / TRIDENT',
    descEn: 'CSHINE / CEE / SAMURAI / STAR / TRIDENT',
    accent: '#b45309',
  },
  4: {
    zh: 'L4 · 课题组前沿论文',
    en: 'L4 · ENPG Frontier Papers',
    descZh: 'ENPG 代表性发表成果（直链 DOI 考证）',
    descEn: 'Representative ENPG publications with verified DOIs',
    accent: '#660874',
  },
};

export const TRACK_META: Record<KnowledgeTrack, { zh: string; en: string }> = {
  fundamental: { zh: '基础公理', en: 'Foundations' },
  femtoscopy: { zh: '关联函数', en: 'Femtoscopy' },
  symmetry: { zh: '核物质对称能', en: 'Symmetry Energy' },
  src: { zh: '短程关联 SRC', en: 'Short-Range Corr.' },
  detector: { zh: '探测器与硬件', en: 'Detectors & Hardware' },
  neutrino: { zh: '海洋中微子', en: 'Neutrino' },
};

export const knowledgeNodes: KnowledgeNodeData[] = [
  // ===========================================================================
  // L0 · 元概念（最底层地基）
  // ===========================================================================
  {
    id: 'fermion-pauli',
    layer: 0,
    track: 'fundamental',
    titleZh: '费米子与泡利不相容原理',
    titleEn: 'Fermions & Pauli Exclusion Principle',
    shortZh: '半整数自旋 · 反对称波函数',
    shortEn: 'Half-integer spin · Antisymmetric',
    summaryZh:
      '质子与中子均为自旋 1/2 的费米子，全同费米子体系总波函数在交换任意两个粒子时必须反对称。由此直接导致泡利不相容原理：同一量子态不能容纳两个全同费米子，这是核物质费米动能、对称能动能项以及同种核子关联函数反聚束的共同根源。',
    summaryEn:
      'Protons and neutrons are spin-1/2 fermions whose total wave function is antisymmetric under particle exchange. Pauli exclusion underpins nuclear Fermi kinetic energy, the kinetic symmetry energy, and fermionic anti-bunching in two-nucleon correlations.',
    formula: '\\Psi(\\mathbf{r}_1, s_1; \\mathbf{r}_2, s_2) = -\\Psi(\\mathbf{r}_2, s_2; \\mathbf{r}_1, s_1)',
    references: [
      { labelZh: '曾谨言《量子力学》卷一：全同粒子体系', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 7' },
      { labelZh: 'K. S. Krane, Introductory Nuclear Physics, Ch. 3', labelEn: 'K. S. Krane, Introductory Nuclear Physics, Ch. 3' },
    ],
  },
  {
    id: 'identical-boson',
    layer: 0,
    track: 'fundamental',
    titleZh: '玻色子与交换对称性',
    titleEn: 'Bosons & Exchange Symmetry',
    shortZh: '整数自旋 · 对称波函数',
    shortEn: 'Integer spin · Symmetric',
    summaryZh:
      'π 介子、光子与氘核等整数自旋粒子服从玻色-爱因斯坦统计，交换两个全同玻色子时波函数保持对称。在低相对动量处波函数相长干涉，产生经典的玻色聚束增强峰（HBT 效应）。',
    summaryEn:
      'Integer-spin particles such as pions, photons, and deuterons obey Bose-Einstein statistics with symmetric wave functions, producing constructive interference (bunching) at low relative momentum.',
    formula: '\\Psi(\\mathbf{r}_1, \\mathbf{r}_2) = +\\Psi(\\mathbf{r}_2, \\mathbf{r}_1)',
    references: [
      { labelZh: 'R. Hanbury Brown & R. Q. Twiss, Nature 178, 1046 (1956)', labelEn: 'R. Hanbury Brown & R. Q. Twiss, Nature 178, 1046 (1956)', url: 'https://doi.org/10.1038/1781046a0' },
    ],
  },
  {
    id: 'strong-force',
    layer: 0,
    track: 'fundamental',
    titleZh: '强核力与同位旋',
    titleEn: 'Strong Nuclear Force & Isospin',
    shortZh: '短程吸引 · 排斥芯 · 同位旋依赖',
    shortEn: 'Short-range · Repulsive core · Isospin',
    summaryZh:
      '核子间的剩余强相互作用具有短程性（~1–2 fm）、极短程排斥芯、自旋-轨道耦合及显著的同位旋依赖性（张量力在 np 自旋三重态远强于 nn/pp 单重态）。它是原子核束缚、对称能势能项与核子短程关联（SRC）的物理根源。',
    summaryEn:
      'The residual strong nucleon-nucleon force is short-ranged (~1–2 fm) with a repulsive core and strong isospin/tensor dependence, driving nuclear binding, the potential symmetry energy, and short-range correlations.',
    formula: 'V_{NN}(r) = V_C(r) + V_\\sigma(r)(\\boldsymbol{\\sigma}_1\\cdot\\boldsymbol{\\sigma}_2) + V_T(r) S_{12} + V_{\\tau}(r)(\\boldsymbol{\\tau}_1\\cdot\\boldsymbol{\\tau}_2)',
    references: [
      { labelZh: '卢希庭《原子核物理》：核力与同位旋', labelEn: 'A. Bohr & B. R. Mottelson, Nuclear Structure, Vol. I' },
    ],
  },
  {
    id: 'coulomb-em',
    layer: 0,
    track: 'fundamental',
    titleZh: '库仑与电磁相互作用',
    titleEn: 'Coulomb & Electromagnetic Interaction',
    shortZh: '长程 1/r 排斥 · 加速电荷辐射',
    shortEn: 'Long-range 1/r · Radiation',
    summaryZh:
      '带电粒子间存在长程库仑排斥，在重核中削弱质子束缚并驱动丰中子核形成中子皮；在两质子/双π关联中引起 q→0 处的库仑压低；在核子急剧减速碰撞时则辐射出不受强相互作用畸变的高能电磁光子。',
    summaryEn:
      'Long-range Coulomb repulsion suppresses q→0 charged-particle correlations and drives neutron-rich stability, while electromagnetic radiation from decelerating nucleons escapes nuclear matter cleanly.',
    formula: 'V_{\\mathrm{Coul}}(r) = \\frac{Z_1 Z_2 e^2}{4\\pi\\varepsilon_0 r}',
    references: [
      { labelZh: 'J. D. Jackson, Classical Electrodynamics, Ch. 14–15', labelEn: 'J. D. Jackson, Classical Electrodynamics, Ch. 14–15' },
    ],
  },
  {
    id: 'weak-neutrino',
    layer: 0,
    track: 'neutrino',
    titleZh: '弱相互作用与中微子振荡',
    titleEn: 'Weak Interaction & Neutrino Oscillation',
    shortZh: '极小截面 · 味本征态混合',
    shortEn: 'Tiny cross section · Flavor mixing',
    summaryZh:
      '中微子仅参与弱相互作用与引力，穿透力极强，可在深海天然屏蔽宇宙线环境下作为独特信使。由于质量本征态与味本征态不重合（PMNS 矩阵），中微子在传播过程中发生味振荡。',
    summaryEn:
      'Neutrinos interact only weakly, penetrating vast matter depths. Misalignment between flavor and mass eigenstates (PMNS mixing) gives rise to neutrino oscillations.',
    formula: 'P(\\nu_\\alpha \\to \\nu_\\beta) = \\sin^2(2\\theta)\\,\\sin^2\\!\\left(1.27\\,\\frac{\\Delta m^2\\,L}{E}\\right)',
    references: [
      { labelZh: 'Particle Data Group (PDG): Neutrino Mixing Review', labelEn: 'Particle Data Group (PDG): Neutrino Mixing Review', url: 'https://pdg.lbl.gov/' },
    ],
  },
  {
    id: 'relativity-kinematics',
    layer: 0,
    track: 'fundamental',
    titleZh: '相对论运动学与守恒律',
    titleEn: 'Relativistic Kinematics & Conservation',
    shortZh: '四维动量 · 质心系变换',
    shortEn: '4-momentum · CM frame',
    summaryZh:
      '重离子碰撞实验在实验室系测量粒子的能量、飞行时间与角度，需通过洛伦兹变换转至质心系或粒子对静止系，计算相对动量 q、快度 y 与不变质量。',
    summaryEn:
      'Measured lab energies, TOF, and angles are Lorentz-transformed to the center-of-mass or pair rest frame to evaluate relative momentum q, rapidity y, and invariant mass.',
    formula: 'E^2 = p^2 c^2 + m_0^2 c^4, \\quad q = \\frac{1}{2}\\sqrt{-(p_1 - p_2)^2}',
    references: [
      { labelZh: 'PDG: Kinematics Review', labelEn: 'PDG: Kinematics Review', url: 'https://pdg.lbl.gov/' },
    ],
  },
  {
    id: 'bethe-bloch',
    layer: 0,
    track: 'detector',
    titleZh: '带电粒子电离能损',
    titleEn: 'Charged-Particle Ionization Energy Loss',
    shortZh: 'Bethe-Bloch · dE/dx ∝ Z²/β²',
    shortEn: 'Bethe-Bloch · dE/dx ∝ Z²/β²',
    summaryZh:
      '带电粒子穿过硅半导体或漂移室工作气体时，通过库仑碰撞使介质原子电离，单位路径能损近似正比于 Z²/β²。这是 ΔE–E 硅条望远镜和漂移室/TPC 粒子鉴别的共同物理基础。',
    summaryEn:
      'Charged particles lose energy in silicon and drift gas via atomic ionization at a rate scaling roughly as Z²/β², forming the physical basis of ΔE–E telescopes and TPC/MWDC tracking.',
    formula: '-\\left\\langle\\frac{\\mathrm{d}E}{\\mathrm{d}x}\\right\\rangle \\propto \\frac{Z^2}{\\beta^2}\\left[\\ln\\frac{2 m_e c^2 \\beta^2 \\gamma^2}{I} - \\beta^2\\right]',
    references: [
      { labelZh: 'W. R. Leo, Techniques for Nuclear and Particle Physics Experiments, Ch. 2', labelEn: 'W. R. Leo, Techniques for Nuclear and Particle Physics Experiments, Ch. 2' },
    ],
  },
  {
    id: 'scintillation-photons',
    layer: 0,
    track: 'detector',
    titleZh: '闪烁发光与光电转换',
    titleEn: 'Scintillation & Photodetection',
    shortZh: '塑料闪烁体 / CsI(Tl) · PMT / PD',
    shortEn: 'Plastic / CsI(Tl) · PMT / PD',
    summaryZh:
      '入射辐射在无机晶体（CsI(Tl)）或有机塑料闪烁体中激发退激发射可见光子，经光电倍增管（PMT）、硅光电二极管（PD）或 SiPM 转化为电脉冲信号。',
    summaryEn:
      'Ionizing radiation excites scintillators (CsI(Tl) or plastic) to emit optical photons converted into electrical pulses by PMTs, photodiodes, or SiPMs.',
    formula: 'L(E) = \\int_0^E \\frac{S\\,\\mathrm{d}E}{1 + k_B\\,(\\mathrm{d}E/\\mathrm{d}x)}',
    references: [
      { labelZh: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 8–9', labelEn: 'G. F. Knoll, Radiation Detection and Measurement, Ch. 8–9' },
    ],
  },

  // ===========================================================================
  // L1 · 核心物理理论
  // ===========================================================================
  {
    id: 'quantum-scattering',
    layer: 1,
    track: 'femtoscopy',
    titleZh: '量子散射理论与相移',
    titleEn: 'Quantum Scattering Theory & Phase Shifts',
    shortZh: '分波展开 · 散射长度 a₀ · 有效力程 r₀',
    shortEn: 'Partial waves · Scattering length a₀',
    summaryZh:
      '低能两体核子散射由 s 波相移 δ₀ 主导，可通过有效力程展开由散射长度 a₀ 与有效力程 r₀ 精确刻画。对于中子-中子（nn）散射，a_nn ≈ -18.9 fm 的大负值直接决定了 nn 关联函数在 q < 30 MeV/c 处的尖锐吸引峰。',
    summaryEn:
      'Low-energy two-nucleon scattering is governed by the s-wave phase shift δ₀ parameterized by scattering length a₀ and effective range r₀, directly shaping the low-q femtoscopic correlation peak.',
    formula: 'k\\cot\\delta_0(k) \\approx -\\frac{1}{a_0} + \\frac{1}{2} r_0 k^2',
    references: [
      { labelZh: '曾谨言《量子力学》：散射理论与分波法', labelEn: 'J. J. Sakurai, Modern Quantum Mechanics, Ch. 6' },
      { labelZh: 'R. Lednický & V. L. Lyuboshitz, Sov. J. Nucl. Phys. 35, 770 (1982)', labelEn: 'R. Lednický & V. L. Lyuboshitz, Sov. J. Nucl. Phys. 35, 770 (1982)' },
    ],
  },
  {
    id: 'fsi-coulomb',
    layer: 1,
    track: 'femtoscopy',
    titleZh: '末态相互作用（FSI）',
    titleEn: 'Final-State Interactions (FSI)',
    shortZh: '强核力吸引 + 库仑排斥',
    shortEn: 'Strong FSI + Coulomb repulsion',
    summaryZh:
      '两个粒子从核反应源发射后，在飞向探测器途中仍会经历短程强核力与长程库仑相互作用，改变相对波函数。质子-质子关联在 q ≈ 20 MeV/c 处的特征峰正是强核力吸引与库仑排斥竞争的结果。',
    summaryEn:
      'After emission from the reaction zone, particle pairs undergo strong and Coulomb final-state interactions that distort their relative wave function, creating the characteristic pp peak near q ≈ 20 MeV/c.',
    formula: 'K(\\mathbf{q}, \\mathbf{r}) = \\left|\\psi^{(-)}_{\\mathbf{q}}(\\mathbf{r})\\right|^2 - 1',
    references: [
      { labelZh: 'S. E. Koonin, Phys. Lett. B 70, 43 (1977)', labelEn: 'S. E. Koonin, Phys. Lett. B 70, 43 (1977)', url: 'https://doi.org/10.1016/0370-2693(77)90340-9' },
    ],
  },
  {
    id: 'hbt-quantum-stat',
    layer: 1,
    track: 'femtoscopy',
    titleZh: '量子统计与 HBT 效应',
    titleEn: 'Quantum Statistics & HBT Effect',
    shortZh: '从恒星角直径到飞米级核源尺寸',
    shortEn: 'From stellar interferometry to fm sources',
    summaryZh:
      '原为天文学家 Hanbury Brown 与 Twiss 提出的强度干涉法，引入核物理后利用全同玻色子（如 π–π）的相长干涉或全同费米子（如 n–n, p–p）的泡利反对称性，将动量空间关联映射为飞米（10⁻¹⁵ m）尺度的时空源分布。',
    summaryEn:
      'Originally developed for stellar interferometry, HBT intensity interferometry uses quantum symmetrization of identical bosons or fermions to map momentum correlations onto femtometer-scale space-time sources.',
    formula: 'C(\\mathbf{q}) = 1 \\pm \\left|\\int \\mathrm{d}^3 r\\, S(\\mathbf{r})\\, e^{2i\\mathbf{q}\\cdot\\mathbf{r}}\\right|^2',
    references: [
      { labelZh: 'M. A. Lisa et al., Annu. Rev. Nucl. Part. Sci. 55, 357 (2005)', labelEn: 'M. A. Lisa et al., Annu. Rev. Nucl. Part. Sci. 55, 357 (2005)', url: 'https://doi.org/10.1146/annurev.nucl.55.090704.151533' },
    ],
  },
  {
    id: 'nuclear-eos',
    layer: 1,
    track: 'symmetry',
    titleZh: '核物质状态方程（EOS）',
    titleEn: 'Nuclear Equation of State (EOS)',
    shortZh: '每核子结合能与密度/同位旋依赖',
    shortEn: 'Binding energy vs. density & asymmetry',
    summaryZh:
      '描述无限大核物质每核子能量随重子数密度 ρ 与同位旋不对称度 δ = (ρ_n - ρ_p)/ρ 的函数关系。它既支配实验室重离子碰撞动力学，也直接决定中子星的质量-半径关系与潮汐形变。',
    summaryEn:
      'Relates the energy per nucleon of nuclear matter to baryon density ρ and isospin asymmetry δ = (ρ_n - ρ_p)/ρ, governing both heavy-ion collisions and neutron-star structure.',
    formula: 'E(\\rho, \\delta) = E_0(\\rho) + E_{\\mathrm{sym}}(\\rho)\\,\\delta^2 + \\mathcal{O}(\\delta^4)',
    references: [
      { labelZh: 'B.-A. Li, L.-W. Chen & C. M. Ko, Phys. Rep. 464, 113 (2008)', labelEn: 'B.-A. Li, L.-W. Chen & C. M. Ko, Phys. Rep. 464, 113 (2008)', url: 'https://doi.org/10.1016/j.physrep.2008.04.005' },
    ],
  },
  {
    id: 'symmetry-energy',
    layer: 1,
    track: 'symmetry',
    titleZh: '核物质同位旋对称能 E_sym(ρ)',
    titleEn: 'Nuclear Symmetry Energy E_sym(ρ)',
    shortZh: 'ENPG 核心物理目标 · 斜率参数 L',
    shortEn: 'Core ENPG physics · Slope L',
    summaryZh:
      '对称能刻画中子与质子数目不等时核物质能量的代价，由泡利不相容引起的动能项与强核力同位旋依赖的势能项共同构成。在饱和密度 ρ₀ 附近展开的斜率参数 L 是当前实验核物理与中子星物理最核心的未解参数之一。',
    summaryEn:
      'Quantifies the energy cost of neutron-proton asymmetry, arising from Fermi kinetic energy and isospin-dependent nuclear forces. Its density slope L at saturation ρ₀ is a central open question in nuclear physics.',
    formula: 'E_{\\mathrm{sym}}(\\rho) \\approx S_0 + \\frac{L}{3}\\left(\\frac{\\rho - \\rho_0}{\\rho_0}\\right) + \\frac{K_{\\mathrm{sym}}}{18}\\left(\\frac{\\rho - \\rho_0}{\\rho_0}\\right)^2',
    references: [
      { labelZh: 'Z. G. Xiao et al., Phys. Rev. Lett. 102, 062502 (2009)', labelEn: 'Z. G. Xiao et al., Phys. Rev. Lett. 102, 062502 (2009)', url: 'https://doi.org/10.1103/PhysRevLett.102.062502' },
      { labelZh: 'B.-A. Li et al., Prog. Part. Nucl. Phys. 99, 29 (2018)', labelEn: 'B.-A. Li et al., Prog. Part. Nucl. Phys. 99, 29 (2018)', url: 'https://doi.org/10.1016/j.ppnp.2018.01.001' },
    ],
  },
  {
    id: 'effective-mass',
    layer: 1,
    track: 'symmetry',
    titleZh: '核子有效质量劈裂',
    titleEn: 'Nucleon Effective Mass Splitting',
    shortZh: '动量依赖平均场 · m*_n − m*_p',
    shortEn: 'Momentum-dependent potential · m*_n − m*_p',
    summaryZh:
      '核介质中核子感受的平均场势具有动量依赖性，使得中子与质子的有效质量 m*_n 与 m*_p 在丰中子物质中发生劈裂。它与对称能斜率 L 共同调控高能中子/质子产额比与集体流。',
    summaryEn:
      'Momentum dependence of the nuclear mean field splits neutron and proton effective masses in neutron-rich matter, jointly affecting n/p ratios and collective flows alongside L.',
    formula: '\\frac{m_\\tau^*}{m} = \\left(1 + \\frac{m}{p}\\frac{\\partial U_\\tau}{\\partial p}\\right)^{-1}',
    references: [
      { labelZh: 'C. Y. Tsang et al. (SπRIT), Phys. Lett. B 853, 138661 (2024)', labelEn: 'C. Y. Tsang et al. (SπRIT), Phys. Lett. B 853, 138661 (2024)', url: 'https://doi.org/10.1016/j.physletb.2024.138661' },
    ],
  },
  {
    id: 'neutron-skin',
    layer: 1,
    track: 'symmetry',
    titleZh: '丰中子核中子皮厚度',
    titleEn: 'Neutron Skin Thickness ΔR_np',
    shortZh: 'ΔR_np 与对称能斜率 L 强线性关联',
    shortEn: 'Strongly correlated with slope L',
    summaryZh:
      '在 ²⁰⁸Pb、¹³²Sn 等重丰中子核中，中子均方根半径大于质子半径，表面形成“中子皮”。更硬的对称能（更大的 L）将多余中子推向核表面，因此 ΔR_np 是约束亚饱和密度对称能的关键桥梁。',
    summaryEn:
      'In neutron-rich nuclei like ²⁰⁸Pb and ¹³²Sn, excess neutrons form a surface skin whose thickness ΔR_np correlates tightly with the symmetry energy slope L.',
    formula: '\\Delta R_{np} = \\sqrt{\\langle r_n^2 \\rangle} - \\sqrt{\\langle r_p^2 \\rangle}',
    references: [
      { labelZh: 'X. Roca-Maza et al., Phys. Rev. Lett. 106, 252501 (2011)', labelEn: 'X. Roca-Maza et al., Phys. Rev. Lett. 106, 252501 (2011)', url: 'https://doi.org/10.1103/PhysRevLett.106.252501' },
    ],
  },
  {
    id: 'hic-transport',
    layer: 1,
    track: 'symmetry',
    titleZh: '重离子碰撞与输运模型',
    titleEn: 'Heavy-Ion Collisions & Transport Models',
    shortZh: 'ImQMD / UrQMD + GEMINI 退激',
    shortEn: 'ImQMD / UrQMD + GEMINI decay',
    summaryZh:
      '实验室中唯一能在宽密度区（0.2–3 ρ₀）制造瞬态热密核物质的手段。通过量子分子动力学（ImQMD / UrQMD）结合统计退激（GEMINI++），将实验观测量反演为微观核物质 EOS 参数。',
    summaryEn:
      'Heavy-ion collisions uniquely create transient nuclear matter across 0.2–3 ρ₀ in the lab. Transport codes (ImQMD / UrQMD) coupled with statistical decay (GEMINI) bridge EOS parameters to observables.',
    formula: '\\frac{\\partial f}{\\partial t} + \\frac{\\mathbf{p}}{m}\\cdot\\nabla_r f - \\nabla_r U \\cdot \\nabla_p f = I_{\\mathrm{coll}}[f]',
    references: [
      { labelZh: 'H. Wolter et al. (TMEP), Prog. Part. Nucl. Phys. 125, 103962 (2022)', labelEn: 'H. Wolter et al. (TMEP), Prog. Part. Nucl. Phys. 125, 103962 (2022)', url: 'https://doi.org/10.1016/j.ppnp.2022.103962' },
    ],
  },
  {
    id: 'np-bremsstrahlung',
    layer: 1,
    track: 'src',
    titleZh: '核子-核子韧致辐射',
    titleEn: 'Nucleon-Nucleon Bremsstrahlung',
    shortZh: 'np → npγ · 无强作用畸变的洁净探针',
    shortEn: 'np → npγ · Clean EM probe',
    summaryZh:
      '中能重离子碰撞初期，中子与质子非弹性碰撞辐射高能硬 γ 光子（E_γ > 30 MeV）。由于 γ 光子仅受电磁作用、不受核介质强作用再散射，可直接携带初始碰撞瞬间核子动量分布的高动量尾信息。',
    summaryEn:
      'Hard bremsstrahlung photons (E_γ > 30 MeV) from first-chance np collisions escape nuclear matter without strong final-state distortion, directly probing the initial nucleon high-momentum tail.',
    formula: 'n + p \\longrightarrow n + p + \\gamma \\quad (E_\\gamma \\gtrsim 30\\text{–}100\\,\\mathrm{MeV})',
    references: [
      { labelZh: 'H. Nifenecker & J. A. Pinston, Annu. Rev. Nucl. Part. Sci. 40, 113 (1990)', labelEn: 'H. Nifenecker & J. A. Pinston, Annu. Rev. Nucl. Part. Sci. 40, 113 (1990)' },
    ],
  },
  {
    id: 'cherenkov-radiation',
    layer: 1,
    track: 'neutrino',
    titleZh: '切伦科夫辐射与光锥',
    titleEn: 'Cherenkov Radiation & Light Cone',
    shortZh: 'v > c/n · 定向蓝光光锥',
    shortEn: 'v > c/n · Directional blue cone',
    summaryZh:
      '当高能带电轻子（由中微子与水分子弱作用产生）在深海水中运动速度超过水中光速 c/n 时，沿固定半顶角 θ_C ≈ 41° 发射相干蓝光光锥，利用光学模块阵列到达时间即可重建粒子方向与能量。',
    summaryEn:
      'Relativistic charged leptons moving faster than c/n in seawater emit coherent blue light at θ_C ≈ 41°, allowing optical sensor arrays to reconstruct neutrino direction and energy.',
    formula: '\\cos\\theta_C = \\frac{1}{n\\beta} \\approx \\frac{1}{1.34\\,\\beta}',
    references: [
      { labelZh: 'PDG: Passage of Particles Through Matter (Cherenkov)', labelEn: 'PDG: Passage of Particles Through Matter', url: 'https://pdg.lbl.gov/' },
    ],
  },

  // ===========================================================================
  // L2 · 物理观测量、算法与硬件方法
  // ===========================================================================
  {
    id: 'femtoscopy-cf',
    layer: 2,
    track: 'femtoscopy',
    titleZh: '两粒子飞米关联函数 C(q)',
    titleEn: 'Two-Particle Femtoscopic Correlation C(q)',
    shortZh: 'Koonin-Pratt 方程 · 同事件 / 混合事件',
    shortEn: 'Koonin-Pratt eq. · Same / Mixed events',
    summaryZh:
      '实验上通过同事件与混合事件相对动量谱之比构造 C(q)，理论上由源函数 S(r) 与相对波函数核 K(q,r) 卷积得到。它既可测量飞米级发射源尺寸与发射时间顺序，也可反推难以直接开展散射实验的奇异粒子或 nn 强相互作用参数。',
    summaryEn:
      'Experimentally formed as the ratio of same-event to mixed-event relative-momentum distributions and modeled by the Koonin-Pratt integral, C(q) simultaneously probes fm-scale source geometry and two-body strong interactions.',
    formula: 'C(\\mathbf{q}) = 1 + \\int \\mathrm{d}^3 r\\, S(\\mathbf{r})\\, K(\\mathbf{q}, \\mathbf{r}) = \\mathcal{N}\\frac{A(\\mathbf{q})}{B(\\mathbf{q})}',
    references: [
      { labelZh: 'S. Pratt, Phys. Rev. Lett. 53, 1219 (1984)', labelEn: 'S. Pratt, Phys. Rev. Lett. 53, 1219 (1984)', url: 'https://doi.org/10.1103/PhysRevLett.53.1219' },
      { labelZh: 'Y.-J. Wang et al., NST 32, 4 (2021)', labelEn: 'Y.-J. Wang et al., NST 32, 4 (2021)', url: 'https://doi.org/10.1007/s41365-020-00842-2' },
    ],
  },
  {
    id: 'variable-phase-method',
    layer: 2,
    track: 'femtoscopy',
    titleZh: '扩展变相法（自旋 1/2 关联）',
    titleEn: 'Extended Variable Phase Method',
    shortZh: '精确求解中心力/非中心力相对波函数',
    shortEn: 'Exact wave functions with tensor/spin forces',
    summaryZh:
      'ENPG 发展的扩展变相法直接求解包含中心力、自旋-轨道耦合及非中心张量力的径向薛定谔方程，克服了传统 Lednický-Lyuboshitz 近似在小源尺寸与非中心势下的偏差，高精度计算自旋 1/2 粒子对关联函数。',
    summaryEn:
      'Developed by ENPG to compute exact relative wave functions under realistic central and non-central potentials, overcoming small-source limitations of analytical Lednický-Lyuboshitz approximations.',
    formula: '\\frac{\\mathrm{d}\\delta_\\ell(r)}{\\mathrm{d}r} = -\\frac{2\\mu}{\\hbar^2 k}\\, V(r)\\,[\\hat{j}_\\ell(kr)\\cos\\delta_\\ell - \\hat{n}_\\ell(kr)\\sin\\delta_\\ell]^2',
    references: [
      { labelZh: 'R. Zou et al., Phys. Rev. C 114, 014003 (2026)', labelEn: 'R. Zou et al., Phys. Rev. C 114, 014003 (2026)', url: 'https://doi.org/10.1103/kxrh-dmyy' },
    ],
  },
  {
    id: 'rl-source-imaging',
    layer: 2,
    track: 'femtoscopy',
    titleZh: 'Richardson-Lucy 贝叶斯源重建',
    titleEn: 'Richardson-Lucy Bayesian Source Imaging',
    shortZh: '无模型依赖迭代反卷积 · 源成像与γ谱重建',
    shortEn: 'Model-independent deconvolution',
    summaryZh:
      '从实验测得的 C(q) 反演发射源 S(r)（或从探测器响应矩阵反演真实韧致辐射 γ 能谱）属于第一类 Fredholm 积分病态反问题。Richardson-Lucy 贝叶斯迭代法天然保持非负性与归一性，避免高斯源假设偏差。',
    summaryEn:
      'Inverting S(r) from C(q) (or true γ spectra from detector response) is an ill-posed Fredholm problem. Iterative Bayesian Richardson-Lucy unfolding preserves positivity without assuming Gaussian sources.',
    formula: 'S^{(k+1)}(r) = S^{(k)}(r) \\int \\frac{C_{\\mathrm{exp}}(q)}{C^{(k)}(q)}\\, K(q,r)\\,\\mathrm{d}q',
    references: [
      { labelZh: 'D. A. Brown & P. Danielewicz, Phys. Lett. B 398, 252 (1997)', labelEn: 'D. A. Brown & P. Danielewicz, Phys. Lett. B 398, 252 (1997)', url: 'https://doi.org/10.1016/S0370-2693(97)00251-7' },
      { labelZh: 'J. Xu et al., Phys. Lett. B 857, 139009 (2024)', labelEn: 'J. Xu et al., Phys. Lett. B 857, 139009 (2024)', url: 'https://doi.org/10.1016/j.physletb.2024.139009' },
    ],
  },
  {
    id: 'isospin-drift-ratio',
    layer: 2,
    track: 'symmetry',
    titleZh: '同位旋漂移与轻粒子/π 谱比',
    titleEn: 'Isospin Drift & Cluster / Pion Spectral Ratios',
    shortZh: 't/³He · π⁻/π⁺ · 裂变平面发射',
    shortEn: 't/³He · π⁻/π⁺ · Fission-plane emission',
    summaryZh:
      '密度梯度驱动丰中子核物质中的同位旋迁移（Isospin Drift），在低能区表现为颈部与出裂变平面轻核（t/³He, n/p）丰中子增强与同位旋乒乓模态；在中高能区则通过单/双 π⁻/π⁺ 谱比直接敏感探测超饱和密度（~1.5–2 ρ₀）对称能。',
    summaryEn:
      'Density gradients drive isospin drift toward low-density necks at Fermi energies (t/³He, fission-plane ratios), while spectral π⁻/π⁺ ratios at higher energies probe suprasaturation symmetry energy (~1.5–2 ρ₀).',
    formula: 'R(\\pi^-/\\pi^+) = \\frac{\\mathrm{d}N(\\pi^-)/\\mathrm{d}p_T}{\\mathrm{d}N(\\pi^+)/\\mathrm{d}p_T}, \\quad \\mathrm{DR}(t/{}^3\\mathrm{He})',
    references: [
      { labelZh: 'Y. Zhang et al., Phys. Rev. C 95, 041602(R) (2017)', labelEn: 'Y. Zhang et al., Phys. Rev. C 95, 041602(R) (2017)', url: 'https://doi.org/10.1103/physrevc.95.041602' },
    ],
  },
  {
    id: 'src-hmt',
    layer: 2,
    track: 'src',
    titleZh: '核子短程关联（SRC）与高动量尾',
    titleEn: 'Short-Range Correlations (SRC) & HMT',
    shortZh: 'k > k_F 的 1/k⁴ 高动量尾 · np 主导',
    shortEn: '1/k⁴ high-momentum tail above k_F',
    summaryZh:
      '超越独立粒子壳模型：核内约 20% 的核子因短程张量力瞬间结成紧邻关联对（其中 ~90% 为中子-质子对），在费米动量 k_F 之上形成普适的 ~1/k⁴ 高动量尾（HMT），直接影响核物质对称能的动能项。',
    summaryEn:
      'Beyond the mean-field shell model, ~20% of nucleons form short-range correlated pairs (~90% np due to tensor force), generating a universal ~1/k⁴ high-momentum tail above k_F that reduces kinetic symmetry energy.',
    formula: 'n(k) \\propto \\frac{C_{\\mathrm{SRC}}}{k^4} \\quad (k_F < k \\lesssim 2\\,k_F)',
    references: [
      { labelZh: 'O. Hen et al., Rev. Mod. Phys. 89, 045002 (2017)', labelEn: 'O. Hen et al., Rev. Mod. Phys. 89, 045002 (2017)', url: 'https://doi.org/10.1103/RevModPhys.89.045002' },
    ],
  },
  {
    id: 'de-e-pid',
    layer: 2,
    track: 'detector',
    titleZh: '多级 ΔE–E 硅条粒子鉴别',
    titleEn: 'Multi-Stage ΔE–E Particle Identification',
    shortZh: 'ΔE·E ∝ A·Z² · 轻粒子同位素分辨',
    shortEn: 'ΔE·E ∝ A·Z² · Isotope separation',
    summaryZh:
      '粒子穿过薄硅条（测能损 ΔE）并阻停于后级硅条或 CsI(Tl) 晶体（测残余能量 E_res）时，在二维 ΔE–E 谱上按质量数 A 与电荷数 Z 形成清晰的“香蕉带”，可精确区分 p, d, t, ³He, α 及中等质量碎片。',
    summaryEn:
      'Measuring ΔE in thin silicon strips and residual energy E_res in CsI(Tl) yields distinct hyperbolic bands (ΔE·E ∝ A·Z²) separating p, d, t, ³He, α, and IMFs.',
    formula: '\\Delta E \\cdot E_{\\mathrm{tot}} \\propto A\\,Z^2',
    references: [
      { labelZh: 'F. Guan et al., NIMA 1029, 166461 (2022)', labelEn: 'F. Guan et al., NIMA 1029, 166461 (2022)', url: 'https://doi.org/10.1016/j.nima.2022.166461' },
      { labelZh: 'X. B. Wei et al., NST 36, 132 (2025)', labelEn: 'X. B. Wei et al., NST 36, 132 (2025)', url: 'https://doi.org/10.1007/s41365-025-01743-y' },
    ],
  },
  {
    id: 'neutron-tof',
    layer: 2,
    track: 'detector',
    titleZh: '快中子飞行时间法（TOF）',
    titleEn: 'Fast-Neutron Time-of-Flight (TOF)',
    shortZh: 'T0 起始时间 + 塑料闪烁体 · n–γ 甄别',
    shortEn: 'T0 start-time + Plastic Scintillator',
    summaryZh:
      '中子不带电，需在塑料闪烁体中通过 n–p 弹性散射产生反冲质子发光。结合上游 T0 提供的亚纳秒起始时间，由飞行距离 L 与飞行时间 t 重建快中子动量，并剔除光速飞行的 γ 本底与邻近单元串扰（Cross-talk）。',
    summaryEn:
      'Neutral fast neutrons are detected via recoil protons in plastic scintillators; sub-nanosecond TOF from T0 reconstructs neutron momentum while rejecting prompt γ-rays and cross-talk.',
    formula: 'E_n = (\\gamma - 1) m_n c^2, \\quad \\beta = \\frac{L}{c\\,t_{\\mathrm{TOF}}}',
    references: [
      { labelZh: 'D. Si et al., NIMA 1070, 170055 (2025)', labelEn: 'D. Si et al., NIMA 1070, 170055 (2025)', url: 'https://doi.org/10.1016/j.nima.2024.170055' },
    ],
  },
  {
    id: 'mwdc-tracking',
    layer: 2,
    track: 'detector',
    titleZh: 'MWDC 激光 R-T 标定与径迹准直',
    titleEn: 'MWDC UV-Laser R-T Calibration & Alignment',
    shortZh: 'X/U/V 立体丝面 · 漂移时间 → 空间坐标',
    shortEn: 'X/U/V stereo planes · Drift time to space',
    summaryZh:
      '利用 266 nm 紫外激光电离径迹标定 Ar/CO₂ 气体中的漂移时间-距离关系（R-T 曲线），联立 X(0°)/U(+30°)/V(-30°) 立体丝面实现 200–300 μm 空间分辨，并通过宇宙线与束流残差完成多站几何准直。',
    summaryEn:
      '266 nm UV laser tracks calibrate drift time-to-distance (R-T) relations in Ar/CO₂; X/U/V stereo planes achieve ~200–300 μm spatial resolution refined by track-based alignment.',
    formula: 'r(t_{\\mathrm{drift}}) = \\int_0^{t_{\\mathrm{drift}}} v_d\\big(E(t)\\big)\\,\\mathrm{d}t',
    references: [
      { labelZh: 'Z. Qin et al., NST 36, 67 (2025)', labelEn: 'Z. Qin et al., NST 36, 67 (2025)', url: 'https://doi.org/10.1007/s41365-024-01628-6' },
    ],
  },
  {
    id: 'gnn-reconstruction',
    layer: 2,
    track: 'neutrino',
    titleZh: '图神经网络（GNN）事例重建',
    titleEn: 'Graph Neural Network (GNN) Reconstruction',
    shortZh: '不规则探测器击中点图结构 · 端到端重建',
    shortEn: 'Irregular hit graphs · End-to-end reco',
    summaryZh:
      '将深海光学模块（DOM）或核物理阵列中离散的击中时间与电荷编码为图节点与边特征，通过消息传递神经网络高效重建中微子入射方向、能量或重核素结合能。',
    summaryEn:
      'Encodes discrete detector hit times and charges as graph nodes and edges, enabling message-passing neural networks to reconstruct neutrino directions, energies, or nuclear binding energies.',
    formula: '\\mathbf{h}_i^{(l+1)} = \\phi\\!\\left(\\mathbf{h}_i^{(l)},\\; \\bigoplus_{j \\in \\mathcal{N}(i)} \\psi(\\mathbf{h}_i^{(l)}, \\mathbf{h}_j^{(l)}, \\mathbf{e}_{ij})\\right)',
    references: [
      { labelZh: 'J. Xu et al., TRIDENT GNN Neutrino Reconstruction', labelEn: 'J. Xu et al., TRIDENT GNN Neutrino Reconstruction', url: 'https://junhuaixu.github.io' },
    ],
  },

  // ===========================================================================
  // L3 · 实验装置与探测系统
  // ===========================================================================
  {
    id: 'cshine-ssdt',
    layer: 3,
    track: 'detector',
    titleZh: 'CSHINE 硅条望远镜阵列（SSDT）',
    titleEn: 'CSHINE Silicon-Strip Telescopes (SSDT)',
    shortZh: 'L1 SSSD + L2 DSSD + 3×3 CsI(Tl)',
    shortEn: 'L1 SSSD + L2 DSSD + 3×3 CsI(Tl)',
    summaryZh:
      'ENPG 自主研制的模块化带电粒子望远镜阵列（CSHINE+ 升级至 12 套），配合 RCC 前角多重度计数器与 FPGA 触发系统，高精度测量费米能区轻带电粒子同位素与双粒子角关联。',
    summaryEn:
      'Home-built modular charged-particle telescopes (upgrading to 12 units in CSHINE+) paired with forward RCC multiplicity counters and FPGA trigger for light-particle PID and femtoscopy.',
    references: [
      { labelZh: 'F. Guan et al., NIMA 1011, 165592 (2021)', labelEn: 'F. Guan et al., NIMA 1011, 165592 (2021)', url: 'https://doi.org/10.1016/j.nima.2021.165592' },
      { labelZh: '站内 3D 交互模型：CSHINE 单个 SSD 分层视图', labelEn: 'Interactive 3D Model: CSHINE SSDT Schematic', url: '#/cshine' },
    ],
  },
  {
    id: 'cshine-gnw-t0',
    layer: 3,
    track: 'detector',
    titleZh: 'CSHINE 颗粒型中子墙（GNW）与 T0',
    titleEn: 'CSHINE Granular Neutron Wall & T0',
    shortZh: '60 单元塑料闪烁体 + 4 单元方形 T0',
    shortEn: '60 plastic scintillators + 4× square T0',
    summaryZh:
      '3 组弧形共 60 单元块状塑料闪烁体阵列（经 CSNS Back-n 标定效率）配合靶上游 4 单元方形 T0 起始时间探测器，实现 ~700 ps 级中子 TOF 分辨与低相对动量 n–n 关联测量。',
    summaryEn:
      '60-unit modular curved plastic scintillator neutron walls (calibrated at CSNS Back-n) coupled with a 4-unit square T0 start detector achieving ~700 ps neutron TOF resolution.',
    references: [
      { labelZh: 'D. Si et al., NIMA 1070, 170055 (2025)', labelEn: 'D. Si et al., NIMA 1070, 170055 (2025)', url: 'https://doi.org/10.1016/j.nima.2024.170055' },
    ],
  },
  {
    id: 'cshine-hega',
    layer: 3,
    track: 'src',
    titleZh: 'CSHINE 高能 γ 阵列（HEGA）',
    titleEn: 'CSHINE High-Energy Gamma Array (HEGA)',
    shortZh: '4×4 CsI(Tl) + 反符合塑闪包层',
    shortEn: '4×4 CsI(Tl) + Veto paddles',
    summaryZh:
      '由 16 块大型 CsI(Tl) 晶体与四面塑料闪烁体反符合计数器组成，经上海光源 SLEGS 标定线性响应，专门用于全吸收测量 10–100 MeV 重离子核反应韧致辐射 γ 光子。',
    summaryEn:
      '4×4 matrix of large CsI(Tl) crystals enclosed by plastic veto paddles (calibrated at SLEGS), dedicated to full-energy measurement of 10–100 MeV bremsstrahlung γ-rays.',
    references: [
      { labelZh: 'Y. Qin et al., NIMA 1053, 168330 (2023)', labelEn: 'Y. Qin et al., NIMA 1053, 168330 (2023)', url: 'https://doi.org/10.1016/j.nima.2023.168330' },
      { labelZh: 'J. Xu et al., NIMA 1080, 170787 (2025)', labelEn: 'J. Xu et al., NIMA 1080, 170787 (2025)', url: 'https://doi.org/10.1016/j.nima.2025.170787' },
    ],
  },
  {
    id: 'cee-spectrometer',
    layer: 3,
    track: 'detector',
    titleZh: 'HIRFL-CSR 外靶实验（CEE）',
    titleEn: 'HIRFL-CSR External-Target Experiment (CEE)',
    shortZh: '0.5 T 超导磁铁 + TPC + 前向 MWDC1–3',
    shortEn: '0.5 T Dipole + TPC + Forward MWDC1–3',
    summaryZh:
      '我国自主建造的高重子密度区大型重离子外靶谱仪。ENPG 核心承担三站逐级张开的前向多丝漂移室（MWDC）研制、激光刻度与径迹准直，以及部分 TPC 与触发研发，探索高密核物质 EOS。',
    summaryEn:
      'China’s flagship external-target heavy-ion spectrometer at HIRFL-CSR probing high-baryon-density EOS. ENPG leads forward MWDC1–3 R&D, UV laser calibration, and track alignment.',
    references: [
      { labelZh: 'L. Lv, H. Yi, Z. Xiao et al., SCPMA 60, 012021 (2017)', labelEn: 'L. Lv, H. Yi, Z. Xiao et al., SCPMA 60, 012021 (2017)', url: 'https://doi.org/10.1007/s11433-016-0342-x' },
      { labelZh: '站内 3D 交互模型：CEE 全谱仪与 MWDC', labelEn: 'Interactive 3D Model: CEE & MWDC', url: '#/cee' },
    ],
  },
  {
    id: 'riken-samurai',
    layer: 3,
    track: 'symmetry',
    titleZh: 'RIKEN SAMURAI & SπRIT 谱仪',
    titleEn: 'RIKEN SAMURAI & SπRIT Spectrometer',
    shortZh: '丰中子放射性束流 132Sn + 124Sn',
    shortEn: 'Radioactive beams 132Sn + 124Sn',
    summaryZh:
      '依托日本理化学研究所 RIBF 的大接收度超导二极磁铁与 SπRIT 时间投影室，开展极端丰中子放射性束流重离子碰撞，精密测量 π 谱比、有效质量与双 π 关联。',
    summaryEn:
      'Large-acceptance superconducting dipole and SπRIT TPC at RIKEN RIBF enabling neutron-rich radioactive-beam collisions to measure pion ratios, effective masses, and π–π correlations.',
    references: [
      { labelZh: 'ENPG 国际合作专题页：RIKEN SAMURAI', labelEn: 'ENPG Collaborations: RIKEN SAMURAI', url: '#/collaborations' },
    ],
  },
  {
    id: 'rhic-star',
    layer: 3,
    track: 'femtoscopy',
    titleZh: 'BNL RHIC-STAR 对撞谱仪',
    titleEn: 'BNL RHIC-STAR Collider Spectrometer',
    shortZh: '相对论重离子对撞 · 奇异超子飞米关联',
    shortEn: 'Relativistic collisions · Hyperon femtoscopy',
    summaryZh:
      '美国布鲁克海文国家实验室相对论重离子对撞机（RHIC）的核心大接受度谱仪，能够大量产生 Λ 超子与轻核，支持奇异强子-轻核飞米关联实验观测。',
    summaryEn:
      'Large-acceptance collider spectrometer at BNL RHIC producing abundant hyperons and light nuclei for strangeness femtoscopy.',
    references: [
      { labelZh: 'ENPG 国际合作专题页：RHIC-STAR', labelEn: 'ENPG Collaborations: RHIC-STAR', url: '#/collaborations' },
    ],
  },
  {
    id: 'trident-neutrino',
    layer: 3,
    track: 'neutrino',
    titleZh: '海铃计划（TRIDENT）深海阵列',
    titleEn: 'TRIDENT Deep-Sea Neutrino Telescope',
    shortZh: '-3500 m 深海切伦科夫光学模块阵列',
    shortEn: '-3500 m deep-sea optical module array',
    summaryZh:
      '利用 3500 米深海高透明度天然水体与宇宙线屏蔽，布放数千个数字化光学模块（DOM），开展大气中微子振荡与太阳/深海中微子定向探测研究。',
    summaryEn:
      'Deploys thousands of digital optical modules at -3500 m depth in clear seawater for atmospheric neutrino oscillation and directional solar/deep-sea neutrino studies.',
    references: [
      { labelZh: '站内专题页：大气与海洋中微子探测', labelEn: 'ENPG Neutrino Module', url: '#/neutrino' },
    ],
  },

  // ===========================================================================
  // L4 · ENPG 前沿论文（树冠，最顶层，全部经 publications.ts 核实真实 DOI）
  // ===========================================================================
  {
    id: 'paper-prl-2025-nn',
    layer: 4,
    track: 'femtoscopy',
    titleZh: 'PRL 2025 · CSHINE 中子-中子飞米关联',
    titleEn: 'PRL 2025 · CSHINE n-n Correlation Function',
    shortZh: '提取 n-n 相互作用强度与中子发射时空演化',
    shortEn: 'n-n interaction & neutron emission dynamics',
    summaryZh:
      '依托 CSHINE 颗粒型中子墙与 T0 系统，在费米能区重离子碰撞中高精度测量中子-中子两粒子关联函数，同时提取中子-中子强相互作用散射参数与中子发射时空动力学特征。',
    summaryEn:
      'High-precision measurement of the neutron-neutron correlation function with CSHINE, extracting n-n interaction strength and spatiotemporal dynamics of neutron emission.',
    paperMeta: {
      journal: 'Phys. Rev. Lett. 134, 222301 (2025)',
      year: 2025,
      doi: '10.1103/physrevlett.134.222301',
    },
    references: [
      {
        labelZh: 'Dawei Si, ..., Yijie Wang*, Zhigang Xiao*, PRL 134, 222301 (2025)',
        labelEn: 'Dawei Si, ..., Yijie Wang*, Zhigang Xiao*, PRL 134, 222301 (2025)',
        url: 'https://doi.org/10.1103/physrevlett.134.222301',
      },
    ],
  },
  {
    id: 'paper-plb-2022-hbt',
    layer: 4,
    track: 'femtoscopy',
    titleZh: 'PLB 2022 · 氢同位素关联函数与发射时序',
    titleEn: 'PLB 2022 · H-Isotope Emission Order via HBT',
    shortZh: '30 MeV/u Ar+Au · p/d/t 发射时间顺序',
    shortEn: '30 MeV/u Ar+Au · p/d/t emission order',
    summaryZh:
      '利用 CSHINE 硅条望远镜测量 30 MeV/u Ar+Au 反应中质子、氘核、氚核的两粒子关联函数，揭示氢同位素在费米能区重离子碰撞中的发射时间顺序与源尺寸差异。',
    summaryEn:
      'Measured p, d, t correlation functions in 30 MeV/u Ar+Au collisions with CSHINE SSDTs, resolving the emission chronology of hydrogen isotopes.',
    paperMeta: {
      journal: 'Phys. Lett. B 825, 136856 (2022)',
      year: 2022,
      doi: '10.1016/j.physletb.2021.136856',
    },
    references: [
      {
        labelZh: 'Yijie Wang et al., Phys. Lett. B 825, 136856 (2022)',
        labelEn: 'Yijie Wang et al., Phys. Lett. B 825, 136856 (2022)',
        url: 'https://doi.org/10.1016/j.physletb.2021.136856',
      },
    ],
  },
  {
    id: 'paper-prc-2026-pipi',
    layer: 4,
    track: 'symmetry',
    titleZh: 'PRC 2026 · π–π 关联探测三维源与中子皮',
    titleEn: 'PRC 2026 · Probing Neutron Skin via π-π HBT',
    shortZh: '双 π 飞米关联约束重核初始中子皮分布',
    shortEn: '3D pion source & neutron skin sensitivity',
    summaryZh:
      '系统研究重离子碰撞中三维 π–π 飞米关联函数对初始中子密度分布与中子皮厚度 ΔR_np 的敏感性，提出结合 π⁻π⁻ 与 π⁺π⁺ 源尺寸差异约束核物质对称能斜率 L 的新探针。',
    summaryEn:
      'Demonstrates sensitivity of 3D π–π femtoscopic correlation functions to the initial neutron skin ΔR_np, offering a novel probe of the symmetry energy slope L.',
    paperMeta: {
      journal: 'Phys. Rev. C 113, 034904 (2026)',
      year: 2026,
      doi: '10.1103/jdsn-p3v4',
    },
    references: [
      {
        labelZh: 'Haojie Zhang*, ..., Qingfeng Li*, Zhigang Xiao*, PRC 113, 034904 (2026)',
        labelEn: 'Haojie Zhang*, ..., Qingfeng Li*, Zhigang Xiao*, PRC 113, 034904 (2026)',
        url: 'https://doi.org/10.1103/jdsn-p3v4',
      },
      {
        labelZh: 'P. Li, ..., H. Zhang, ..., Z. Xiao*, Q. Li*, PLB 870, 139963 (2025)',
        labelEn: 'P. Li, ..., H. Zhang, ..., Z. Xiao*, Q. Li*, PLB 870, 139963 (2025)',
        url: 'https://doi.org/10.1016/j.physletb.2025.139963',
      },
    ],
  },
  {
    id: 'paper-prc-2026-vpm',
    layer: 4,
    track: 'femtoscopy',
    titleZh: 'PRC 2026 · 自旋 1/2 关联扩展变相法',
    titleEn: 'PRC 2026 · Extended Variable Phase Method',
    shortZh: '高精度关联函数理论计算新框架',
    shortEn: 'Precision spin-1/2 correlation calculation',
    summaryZh:
      '建立适用于自旋 1/2 粒子对（包含中心力与非中心力耦合）的扩展变相法，为费米能区与相对论重离子碰撞中高精度提取强相互作用参数提供可靠理论计算工具。',
    summaryEn:
      'Establishes an extended variable phase framework for spin-1/2 correlation functions under realistic nuclear potentials for precision strong-interaction extraction.',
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
    layer: 4,
    track: 'femtoscopy',
    titleZh: 'CPL Express 2025 · 冻出源成像与强作用提取',
    titleEn: 'CPL Express 2025 · Freeze-out Source Imaging',
    shortZh: '贝叶斯 RL 源重建与强相互作用参数联合反演',
    shortEn: 'Bayesian RL imaging & strong-force extraction',
    summaryZh:
      '将 Richardson-Lucy 贝叶斯反卷积应用于相对论重离子碰撞两粒子关联函数，无模型依赖地重建冻出源空间分布并同步约束强相互作用散射参数。',
    summaryEn:
      'Applies Bayesian Richardson-Lucy unfolding to relativistic heavy-ion correlation functions to image freeze-out sources and extract strong-interaction parameters simultaneously.',
    paperMeta: {
      journal: 'Chin. Phys. Lett. 42, 031401 (2025)',
      year: 2025,
      doi: '10.1088/0256-307x/42/3/031401',
    },
    references: [
      {
        labelZh: 'Junhuai Xu, Zhi Qin*, ..., Yijie Wang*, Zhigang Xiao*, CPL 42, 031401 (2025)',
        labelEn: 'Junhuai Xu, Zhi Qin*, ..., Yijie Wang*, Zhigang Xiao*, CPL 42, 031401 (2025)',
        url: 'https://doi.org/10.1088/0256-307x/42/3/031401',
      },
    ],
  },
  {
    id: 'paper-prl-2026-star',
    layer: 4,
    track: 'femtoscopy',
    titleZh: 'PRL 2026 · STAR 首次观测 d–Λ 关联',
    titleEn: 'PRL 2026 · First Observation of d-Λ Correlations',
    shortZh: 'RHIC-STAR · 超子-轻核相互作用实验新基准',
    shortEn: 'RHIC-STAR · Hyperon-deuteron femtoscopy',
    summaryZh:
      '在 RHIC-STAR 相对论重离子对撞实验中首次观测到氘核-Λ 超子（d–Λ）飞米关联函数，为研究超核结构及中子星内部“超子疑难（Hyperon Puzzle）”提供关键实验约束。',
    summaryEn:
      'First experimental observation of deuteron-Λ femtoscopic correlations at RHIC-STAR, constraining hyperon-nucleon interactions relevant to hypernuclei and neutron-star cores.',
    paperMeta: {
      journal: 'Phys. Rev. Lett. 136, 242303 (2026)',
      year: 2026,
      doi: '10.1103/3m26-5y83',
    },
    references: [
      {
        labelZh: 'STAR Collaboration, Phys. Rev. Lett. 136, 242303 (2026)',
        labelEn: 'STAR Collaboration, Phys. Rev. Lett. 136, 242303 (2026)',
        url: 'https://doi.org/10.1103/3m26-5y83',
      },
    ],
  },
  {
    id: 'paper-prc-2017-drift',
    layer: 4,
    track: 'symmetry',
    titleZh: 'PRC Rapid 2017 · 同位旋自由度长时漂移',
    titleEn: 'PRC Rapid 2017 · Long-Time Isospin Drift',
    shortZh: '肖志刚课题组亚饱和密度对称能代表性奠基工作',
    shortEn: 'Landmark subsaturation symmetry energy study',
    summaryZh:
      '发现费米能区重离子碰撞动力学裂变过程中同位旋自由度的长时漂移现象，确立了利用裂变碎片与轻粒子同位旋分布约束亚饱和密度核物质对称能的实验路线。',
    summaryEn:
      'Revealed long-time isospin drift in Fermi-energy heavy-ion fission dynamics, establishing a foundational experimental path to constrain subsaturation nuclear symmetry energy.',
    paperMeta: {
      journal: 'Phys. Rev. C 95, 041602(R) (2017)',
      year: 2017,
      doi: '10.1103/physrevc.95.041602',
    },
    references: [
      {
        labelZh: 'Yan Zhang, ..., Betty Tsang, Zhigang Xiao*, PRC 95, 041602(R) (2017)',
        labelEn: 'Yan Zhang, ..., Betty Tsang, Zhigang Xiao*, PRC 95, 041602(R) (2017)',
        url: 'https://doi.org/10.1103/physrevc.95.041602',
      },
    ],
  },
  {
    id: 'paper-prc-2023-pingpong',
    layer: 4,
    track: 'symmetry',
    titleZh: 'PRC Letter 2023 · 团簇发射同位旋乒乓模态',
    titleEn: 'PRC Letter 2023 · Isospin Ping-Pong Modality',
    shortZh: 'CSHINE 观测轻粒子同位旋交替振荡发射',
    shortEn: 'Oscillatory isospin emission in CSHINE',
    summaryZh:
      '基于 CSHINE 实验数据，在费米能区重离子反应的轻团簇发射中观测到独特的同位旋“乒乓”模态，并与输运模型结合深入揭示对称能驱动的动力学核子输运机制。',
    summaryEn:
      'Observed an oscillatory "ping-pong" isospin modality in light-cluster emission with CSHINE, illuminating symmetry-energy-driven nucleon transport in Fermi-energy reactions.',
    paperMeta: {
      journal: 'Phys. Rev. C 107, L041601 (2023)',
      year: 2023,
      doi: '10.1103/physrevc.107.l041601',
    },
    references: [
      {
        labelZh: 'Yijie Wang, ..., Li Ou, Zhigang Xiao*, PRC 107, L041601 (2023)',
        labelEn: 'Yijie Wang, ..., Li Ou, Zhigang Xiao*, PRC 107, L041601 (2023)',
        url: 'https://doi.org/10.1103/physrevc.107.l041601',
      },
    ],
  },
  {
    id: 'paper-prl-2021-spirit',
    layer: 4,
    track: 'symmetry',
    titleZh: 'PRL 2021 · SπRIT π 谱比约束高密对称能',
    titleEn: 'PRL 2021 · Spectral Pion Ratio & Symmetry Energy',
    shortZh: 'RIKEN SAMURAI · 132Sn+124Sn 超饱和密度约束',
    shortEn: 'RIKEN SAMURAI · Suprasaturation constraint',
    summaryZh:
      '利用 RIKEN SAMURAI/SπRIT 装置测量的 132Sn+124Sn 与 108Sn+112Sn 动量分辨 π⁻/π⁺ 谱比，直接给出超饱和密度区（~1.5 ρ₀）核物质对称能斜率参数 L 的重要国际实验约束。',
    summaryEn:
      'Used momentum-dependent spectral π⁻/π⁺ ratios from RIKEN SπRIT Sn+Sn collisions to place stringent international constraints on the symmetry energy slope L above saturation density.',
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
    layer: 4,
    track: 'src',
    titleZh: 'PRR 2025 · 韧致辐射 γ 精确测量核子 SRC',
    titleEn: 'PRR 2025 · Bremsstrahlung γ Measurement of SRC',
    shortZh: 'CSHINE HEGA + RL 反卷积提取高动量尾比例',
    shortEn: 'CSHINE HEGA + RL unfolding of HMT fraction',
    summaryZh:
      '利用 CSHINE HEGA 4×4 CsI(Tl) 阵列测量 25 MeV/u 124Sn+124Sn 韧致辐射高能 γ 能谱，结合 RL 反卷积与输运模拟，精确提取原子核内高动量尾（HMT）占比，为重离子探针测量 SRC 树立实验标杆。',
    summaryEn:
      'Measured hard bremsstrahlung γ spectra in 25 MeV/u 124Sn+124Sn collisions with CSHINE HEGA and RL unfolding to precisely extract the nuclear short-range correlation HMT fraction.',
    paperMeta: {
      journal: 'Phys. Rev. Research 7, 043174 (2025)',
      year: 2025,
      doi: '10.1103/jw1p-36pb',
    },
    references: [
      {
        labelZh: 'Junhuai Xu*, ..., Chang Xu*, Zhigang Xiao*, PRR 7, 043174 (2025)',
        labelEn: 'Junhuai Xu*, ..., Chang Xu*, Zhigang Xiao*, PRR 7, 043174 (2025)',
        url: 'https://doi.org/10.1103/jw1p-36pb',
      },
      {
        labelZh: 'Yuhao Qin, ..., Zhigang Xiao*, Phys. Lett. B 850, 138514 (2024)',
        labelEn: 'Yuhao Qin, ..., Zhigang Xiao*, Phys. Lett. B 850, 138514 (2024)',
        url: 'https://doi.org/10.1016/j.physletb.2024.138514',
      },
    ],
  },
  {
    id: 'paper-epjc-2026-mwdc',
    layer: 4,
    track: 'detector',
    titleZh: 'EPJC 2026 · CEE 全尺寸 MWDC 样机测试',
    titleEn: 'EPJC 2026 · Full-Size CEE-MWDC Prototype',
    shortZh: '全尺寸前向漂移室束流测试与空间分辨验证',
    shortEn: 'Full-size MWDC beam test & spatial resolution',
    summaryZh:
      '报道 CEE 前向多丝漂移室全尺寸样机的研制与束流测试结果，验证了高重子密度重离子外靶实验所需的探测效率、时间分辨与 200–300 μm 级空间分辨指标。',
    summaryEn:
      'Reports construction and beam-test performance of the full-size CEE forward MWDC prototype, validating detection efficiency and ~200–300 μm tracking resolution.',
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
    layer: 4,
    track: 'neutrino',
    titleZh: 'NST 2026 · 深海水体中微子定向探测模拟',
    titleEn: 'NST 2026 · Deep-Seawater Neutrino Directivity',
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
];

// =============================================================================
// Directed Physics Dependency Edges (source = lower prerequisite -> target = higher derived)
// =============================================================================
export const knowledgeEdges: KnowledgeEdgeData[] = [
  // L0 -> L1
  { source: 'fermion-pauli', target: 'hbt-quantum-stat', weight: 0.94, relationZh: '反对称波函数→反聚束', relationEn: 'Antisymmetry → anti-bunching' },
  { source: 'fermion-pauli', target: 'nuclear-eos', weight: 0.88, relationZh: '提供费米简并动能', relationEn: 'Fermi degeneracy pressure' },
  { source: 'fermion-pauli', target: 'symmetry-energy', weight: 0.92, relationZh: '决定动能对称能项', relationEn: 'Kinetic symmetry energy' },
  { source: 'fermion-pauli', target: 'quantum-scattering', weight: 0.82, relationZh: '限制全同核子自旋态', relationEn: 'Restricts spin channels' },
  { source: 'identical-boson', target: 'hbt-quantum-stat', weight: 0.93, relationZh: '对称波函数→玻色聚束', relationEn: 'Symmetry → Bose bunching' },
  { source: 'strong-force', target: 'quantum-scattering', weight: 0.96, relationZh: '决定短程核散射相移', relationEn: 'Governs nuclear phase shifts' },
  { source: 'strong-force', target: 'fsi-coulomb', weight: 0.92, relationZh: '驱动强末态相互作用', relationEn: 'Drives strong FSI' },
  { source: 'strong-force', target: 'nuclear-eos', weight: 0.95, relationZh: '决定核饱和与不可压缩性', relationEn: 'Controls nuclear saturation' },
  { source: 'strong-force', target: 'symmetry-energy', weight: 0.94, relationZh: '产生同位旋矢量势', relationEn: 'Isovector interaction' },
  { source: 'strong-force', target: 'effective-mass', weight: 0.90, relationZh: '动量依赖平均场', relationEn: 'Momentum-dependent mean field' },
  { source: 'strong-force', target: 'np-bremsstrahlung', weight: 0.86, relationZh: '提供剧烈 np 散射碰撞', relationEn: 'Drives hard np collisions' },
  { source: 'coulomb-em', target: 'fsi-coulomb', weight: 0.93, relationZh: '长程库仑排斥压低小 q', relationEn: 'Long-range Coulomb suppression' },
  { source: 'coulomb-em', target: 'neutron-skin', weight: 0.78, relationZh: '质子排斥平衡对称能压', relationEn: 'Balances symmetry pressure' },
  { source: 'coulomb-em', target: 'np-bremsstrahlung', weight: 0.92, relationZh: '质子加速辐射硬光子', relationEn: 'EM radiation from np deceleration' },
  { source: 'coulomb-em', target: 'cherenkov-radiation', weight: 0.94, relationZh: '介质极化辐射蓝光锥', relationEn: 'Medium polarization cone' },
  { source: 'weak-neutrino', target: 'cherenkov-radiation', weight: 0.85, relationZh: '弱作用产生次级相对论轻子', relationEn: 'Produces relativistic leptons' },
  { source: 'relativity-kinematics', target: 'hic-transport', weight: 0.84, relationZh: '相对论碰撞运动学框架', relationEn: 'Relativistic collision frame' },
  { source: 'relativity-kinematics', target: 'cherenkov-radiation', weight: 0.90, relationZh: '超介质光速阈值 β > 1/n', relationEn: 'Superluminal β > 1/n threshold' },
  { source: 'relativity-kinematics', target: 'femtoscopy-cf', weight: 0.76, relationZh: '洛伦兹不变相对动量 q_inv', relationEn: 'Lorentz-invariant q_inv' },
  { source: 'relativity-kinematics', target: 'neutron-tof', weight: 0.86, relationZh: '由飞行时间反演中子动量', relationEn: 'ToF-to-momentum inversion' },

  // L1 -> L1 (tight theoretical couplings)
  { source: 'nuclear-eos', target: 'symmetry-energy', weight: 0.95, relationZh: '同位旋不对称展开二阶项', relationEn: 'Quadratic isospin expansion' },
  { source: 'symmetry-energy', target: 'neutron-skin', weight: 0.96, relationZh: '斜率 L 决定中子皮厚度', relationEn: 'Slope L drives neutron skin' },
  { source: 'symmetry-energy', target: 'hic-transport', weight: 0.93, relationZh: '提供输运模型同位旋势场', relationEn: 'Isovector potential in transport' },
  { source: 'effective-mass', target: 'hic-transport', weight: 0.88, relationZh: '影响高动量核子输运动力学', relationEn: 'Shapes high-p nucleon dynamics' },

  // L1 -> L2 (Theory -> Observables / Methods)
  { source: 'quantum-scattering', target: 'femtoscopy-cf', weight: 0.96, relationZh: '散射波函数构成 KP 积分核', relationEn: 'Scattering wave in KP kernel' },
  { source: 'quantum-scattering', target: 'variable-phase-method', weight: 0.94, relationZh: '径向薛定谔方程化为相移 ODE', relationEn: 'Radial SE → phase-shift ODE' },
  { source: 'fsi-coulomb', target: 'femtoscopy-cf', weight: 0.95, relationZh: '塑造低 q 关联峰与库仑谷', relationEn: 'Shapes low-q peak & Coulomb dip' },
  { source: 'fsi-coulomb', target: 'variable-phase-method', weight: 0.88, relationZh: '数值求解非中心力耦合道', relationEn: 'Solves coupled non-central FSI' },
  { source: 'hbt-quantum-stat', target: 'femtoscopy-cf', weight: 0.93, relationZh: '全同粒子统计干涉基线', relationEn: 'Quantum statistics baseline' },
  { source: 'femtoscopy-cf', target: 'rl-source-imaging', weight: 0.92, relationZh: '积分核反演提取三维源函数', relationEn: 'Kernel inversion for source S(r)' },
  { source: 'variable-phase-method', target: 'femtoscopy-cf', weight: 0.90, relationZh: '高精度计算双粒子关联核', relationEn: 'High-precision correlation kernel' },
  { source: 'symmetry-energy', target: 'isospin-drift-ratio', weight: 0.95, relationZh: '同位旋梯度驱动核子迁移', relationEn: 'Isospin gradient drives drift' },
  { source: 'hic-transport', target: 'isospin-drift-ratio', weight: 0.92, relationZh: '输运模拟定量标定敏感探针', relationEn: 'Transport calibrates sensitivity' },
  { source: 'hic-transport', target: 'femtoscopy-cf', weight: 0.86, relationZh: '预测发射时空源分布', relationEn: 'Predicts emission space-time source' },
  { source: 'neutron-skin', target: 'femtoscopy-cf', weight: 0.91, relationZh: '影响周边碰撞源尺寸与比值', relationEn: 'Alters peripheral source size' },
  { source: 'np-bremsstrahlung', target: 'src-hmt', weight: 0.96, relationZh: '硬光子谱直接映射高动量尾', relationEn: 'Hard gamma probes HMT fraction' },
  { source: 'strong-force', target: 'src-hmt', weight: 0.93, relationZh: '张量力主导短程 np 对关联', relationEn: 'Tensor force drives np SRC pairs' },
  { source: 'src-hmt', target: 'symmetry-energy', weight: 0.88, relationZh: '修正高密对称能动能与势能比', relationEn: 'Modifies kinetic/potential E_sym' },
  { source: 'cherenkov-radiation', target: 'gnn-reconstruction', weight: 0.90, relationZh: '光子命中时空图输入图神经网络', relationEn: 'Photon hit graphs fed to GNN' },

  // L0 -> L2 (Hardware physics -> Detection methods)
  { source: 'bethe-bloch', target: 'de-e-pid', weight: 0.95, relationZh: 'dE/dx ∝ Z²A/E 实现同位素鉴别', relationEn: 'dE/dx ∝ Z²A/E isotope ID' },
  { source: 'bethe-bloch', target: 'mwdc-tracking', weight: 0.91, relationZh: '气体电离漂移形成电子雪崩', relationEn: 'Gas ionization drift avalanche' },
  { source: 'scintillation-photons', target: 'de-e-pid', weight: 0.87, relationZh: 'CsI(Tl) 测量轻粒子剩余能量 E', relationEn: 'CsI(Tl) measures residual E' },
  { source: 'scintillation-photons', target: 'neutron-tof', weight: 0.93, relationZh: '塑闪反冲质子给出亚纳秒定时', relationEn: 'Plastic scintillator sub-ns ToF' },
  { source: 'scintillation-photons', target: 'cshine-hega', weight: 0.92, relationZh: 'CsI(Tl) 阵列量能捕获硬 γ', relationEn: 'CsI(Tl) array captures hard γ' },

  // L2 -> L3 (Methods -> Detectors & Facilities)
  { source: 'de-e-pid', target: 'cshine-ssdt', weight: 0.97, relationZh: '三层硅+CsI 望远镜核心鉴别法', relationEn: 'Core PID in Si+CsI telescopes' },
  { source: 'femtoscopy-cf', target: 'cshine-ssdt', weight: 0.92, relationZh: '高精度角分辨测量 pp/dd 关联', relationEn: 'High-granularity pp/dd femtoscopy' },
  { source: 'isospin-drift-ratio', target: 'cshine-ssdt', weight: 0.94, relationZh: '测量轻核同位素产额与双比', relationEn: 'Measures light isotope ratios' },
  { source: 'neutron-tof', target: 'cshine-gnw-t0', weight: 0.97, relationZh: '20 单元大面积中子墙 ToF 阵列', relationEn: '20-unit neutron wall ToF array' },
  { source: 'femtoscopy-cf', target: 'cshine-gnw-t0', weight: 0.95, relationZh: '专攻小动量差中子-中子关联', relationEn: 'Targets low-q nn correlations' },
  { source: 'src-hmt', target: 'cshine-hega', weight: 0.95, relationZh: '高能 γ 阵列专测 SRC 韧致辐射', relationEn: 'Dedicated hard-γ SRC spectrometer' },
  { source: 'rl-source-imaging', target: 'cshine-hega', weight: 0.78, relationZh: '迭代反演重建硬光子能谱', relationEn: 'Iterative unfolding of γ spectra' },
  { source: 'mwdc-tracking', target: 'cee-spectrometer', weight: 0.96, relationZh: '前角大面积 MWDC 径迹重建', relationEn: 'Forward MWDC tracking system' },
  { source: 'nuclear-eos', target: 'cee-spectrometer', weight: 0.93, relationZh: '约束 1–2 倍饱和密度高密 EOS', relationEn: 'Probes 1–2 ρ0 high-density EOS' },
  { source: 'isospin-drift-ratio', target: 'riken-samurai', weight: 0.94, relationZh: '丰中子束流测量 π-/π+ 与 n/p 比', relationEn: 'RI beam π-/π+ & n/p probes' },
  { source: 'effective-mass', target: 'riken-samurai', weight: 0.90, relationZh: '约束中子-质子有效质量劈裂', relationEn: 'Constrains n-p m* splitting' },
  { source: 'femtoscopy-cf', target: 'rhic-star', weight: 0.95, relationZh: '相对论能区超子-核子关联测量', relationEn: 'Hyperon-nucleon femtoscopy' },
  { source: 'gnn-reconstruction', target: 'trident-neutrino', weight: 0.94, relationZh: '复杂深海光命中图方向重建', relationEn: 'Deep-sea hit-graph track recon' },
  { source: 'cherenkov-radiation', target: 'trident-neutrino', weight: 0.96, relationZh: '万米深海光学球阵列探测机理', relationEn: 'Deep-sea optical module physics' },

  // L2/L3 -> L4 (Experiments & Methods -> Frontier ENPG Papers)
  { source: 'cshine-gnw-t0', target: 'paper-prl-2025-nn', weight: 0.98, relationZh: '实验采集 25 MeV/u Kr+Pb nn 对', relationEn: 'Measured 25 MeV/u Kr+Pb nn pairs' },
  { source: 'femtoscopy-cf', target: 'paper-prl-2025-nn', weight: 0.96, relationZh: '提取中子源尺寸与低能散射特征', relationEn: 'Extracts neutron source & scattering' },
  { source: 'cshine-ssdt', target: 'paper-plb-2022-hbt', weight: 0.96, relationZh: 'CSHINE 硅条望远镜测量轻粒子对', relationEn: 'SSD telescope light-particle pairs' },
  { source: 'femtoscopy-cf', target: 'paper-plb-2022-hbt', weight: 0.94, relationZh: '揭示轻粒子发射时序与源演化', relationEn: 'Reveals emission chronology' },
  { source: 'neutron-skin', target: 'paper-prc-2026-pipi', weight: 0.97, relationZh: '提出 π-π 关联约束中子皮新探针', relationEn: 'Proposes π-π probe of neutron skin' },
  { source: 'femtoscopy-cf', target: 'paper-prc-2026-pipi', weight: 0.95, relationZh: 'π+π+ 与 π-π- 源半径差异', relationEn: 'π+π+ vs π-π- source radius shift' },
  { source: 'riken-samurai', target: 'paper-prc-2026-pipi', weight: 0.86, relationZh: '面向丰中子束重离子碰撞实验', relationEn: 'Targets RI-beam HIC experiments' },
  { source: 'variable-phase-method', target: 'paper-prc-2026-vpm', weight: 0.98, relationZh: '非中心力变相法精确求解关联函数', relationEn: 'Non-central VPM correlation solver' },
  { source: 'rl-source-imaging', target: 'paper-cpl-2025-rl', weight: 0.97, relationZh: 'RL 反演算法高保真重建核发射源', relationEn: 'RL deconvolution of nuclear source' },
  { source: 'rhic-star', target: 'paper-prl-2026-star', weight: 0.97, relationZh: 'STAR 首测 d-Λ 关联约束超核力', relationEn: 'STAR first d-Λ hypernuclear FSI' },
  { source: 'isospin-drift-ratio', target: 'paper-prc-2017-drift', weight: 0.96, relationZh: '实验观测丰中子颈部同位旋漂移', relationEn: 'Observes neck isospin drift' },
  { source: 'cshine-ssdt', target: 'paper-prc-2023-pingpong', weight: 0.95, relationZh: 'CSHINE 测量轻核同位旋分辨产额', relationEn: 'CSHINE isospin-resolved yields' },
  { source: 'isospin-drift-ratio', target: 'paper-prc-2023-pingpong', weight: 0.94, relationZh: '揭示同位旋平衡“乒乓”动力学', relationEn: 'Reveals isospin ping-pong dynamics' },
  { source: 'riken-samurai', target: 'paper-prl-2021-spirit', weight: 0.98, relationZh: 'SπRIT 国际合作约束对称能斜率 L', relationEn: 'SπRIT constrains symmetry slope L' },
  { source: 'cshine-hega', target: 'paper-prr-2025-src', weight: 0.97, relationZh: 'CSHINE 硬 γ 谱测得 HMT 比例', relationEn: 'CSHINE hard-γ extracts HMT ratio' },
  { source: 'src-hmt', target: 'paper-prr-2025-src', weight: 0.96, relationZh: '中能重离子韧致辐射证实 SRC', relationEn: 'Confirms SRC via HIC bremsstrahlung' },
  { source: 'cee-spectrometer', target: 'paper-epjc-2026-mwdc', weight: 0.97, relationZh: 'CEE-MWDC 原型机束流测试与性能', relationEn: 'CEE-MWDC prototype beam test' },
  { source: 'trident-neutrino', target: 'paper-nst-2026-neutrino', weight: 0.97, relationZh: '深海切伦科夫中微子定向灵敏度', relationEn: 'Deep-sea neutrino directivity' },
];
