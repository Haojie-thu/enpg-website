export interface NewsItem {
  id: string;
  date: string;
  tagZh: string;
  tagEn: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  link?: string;
  internalPath?: string;
  pinned?: boolean;
}

export const newsData: NewsItem[] = [
  {
    id: 'postdoc-2026',
    date: '2026-11-23',
    tagZh: '招聘公告',
    tagEn: 'Hiring',
    titleZh: 'ENPG 诚聘博士后 1 名（CEE 实验径迹重建与物理分析方向）',
    titleEn: 'Postdoctoral Position Opening in ENPG (CEE Tracking & Physics Analysis)',
    descZh:
      '清华大学物理系粒子物理核物理天体物理研究所 ENPG 公开招聘博士后 1 名，合作导师肖志刚教授，重点参与 HIRFL-CSR CEE 实验径迹重建算法研发与物理分析（联系：魏老师 wxbao@mail.tsinghua.edu.cn）。',
    descEn:
      'One postdoctoral fellow opening at ENPG, Tsinghua University (Supervisor: Prof. Zhigang Xiao), focusing on HIRFL-CSR CEE tracking reconstruction algorithms and physics analysis.',
    link: 'https://www.phys.tsinghua.edu.cn/info/1044/6931.htm',
    internalPath: '/people#join-us',
    pinned: true,
  },
  {
    id: 'xu-defense-2026',
    date: '2026-11-25',
    tagZh: '人才培养',
    tagEn: 'Milestone',
    titleZh: '祝贺许俊怀同学顺利通过清华大学博士学位论文答辩并获 2026 博士国家奖学金',
    titleEn: 'Junhuai Xu Successfully Defended Ph.D. Thesis & Awarded 2026 National Scholarship',
    descZh:
      '许俊怀博士期间围绕 CSHINE 韧致辐射 γ 射线探测核子短程关联、Richardson-Lucy 飞米成像与海铃计划图神经网络重建取得系列高水平成果。',
    descEn:
      'Recognized for outstanding doctoral work on CSHINE bremsstrahlung γ-ray SRC measurements, Richardson-Lucy femtoscopy, and TRIDENT GNN reconstruction.',
    internalPath: '/people',
  },
  {
    id: 'star-prl-2026',
    date: '2026-06',
    tagZh: '科研成果',
    tagEn: 'Paper',
    titleZh: 'STAR 国际合作首次观测到 d-Λ 关联，成果发表于 Physical Review Letters',
    titleEn: 'First Observation of Deuteron-Λ Correlations at RHIC Published in PRL',
    descZh:
      'ENPG 深度参与的 RHIC-STAR 国际合作组首次在相对论重离子碰撞中观测到氘核-超子（d-Λ）飞米关联信号（PRL 136, 242303）。',
    descEn:
      'RHIC-STAR collaboration with ENPG participation reports the first observation of deuteron-Λ femtoscopic correlations in PRL 136, 242303.',
    link: 'https://doi.org/10.1103/3m26-5y83',
  },
  {
    id: 'cee-mwdc-epjc-2026',
    date: '2026-05',
    tagZh: '探测器进展',
    tagEn: 'Detector',
    titleZh: 'CEE 全尺寸多丝漂移室（MWDC）样机成果发表于 EPJC',
    titleEn: 'Full-Size CEE-MWDC Prototype Paper Published in EPJC',
    descZh:
      '课题组联合合作单位完成 CEE 前向全尺寸 MWDC 样机研制与束流测试（EPJC 86, 423），空间分辨与探测效率达到设计指标。',
    descEn:
      'Full-size multi-wire drift chamber prototype for HIRFL-CSR CEE passes beam tests and publishes in EPJC 86, 423.',
    link: 'https://doi.org/10.1140/epjc/s10052-026-15627-x',
  },
  {
    id: 'cshine-prl-2025',
    date: '2025-06',
    tagZh: '科研进展',
    tagEn: 'Research',
    titleZh: 'CSHINE 在丰中子重离子反应中完成中子-中子关联函数实验测量（PRL 2025）',
    titleEn: 'Neutron-Neutron Correlation Function Measured in Heavy-Ion Collisions at CSHINE (PRL)',
    descZh:
      '团队在 124Sn+124Sn 碰撞中利用自主研制中子墙成功提取中子-中子相互作用参数与发射源时空尺度（PRL 134, 222301）。',
    descEn:
      'Extracted neutron-neutron interaction strength and spatiotemporal emission dynamics in 124Sn+124Sn collisions using the CSHINE neutron array.',
    link: 'https://doi.org/10.1103/physrevlett.134.222301',
  },
];

export const postdocRecruitment = {
  date: '2026-11-23',
  officialUrl: 'https://www.phys.tsinghua.edu.cn/info/1044/6931.htm',
  titleZh: '清华大学物理系实验核物理组（ENPG）诚聘博士后 1 名',
  titleEn: 'Postdoctoral Fellow Opening — ENPG, Dept. of Physics, Tsinghua University',
  focusZh: '从事 HIRFL-CSR CEE 实验与数据分析，重点参与径迹重建算法研发及物理分析',
  focusEn: 'HIRFL-CSR CEE experiment & data analysis, focusing on track reconstruction algorithms and physics analysis',
  dutiesZh: [
    '参与 CEE 实验物理分析，开展探测器刻度、本底研究、数据质量监控及物理产额/关联分析；',
    '发展并优化径迹重建算法（径迹寻找、拟合、顶点重建与动量分辨优化），维护离线软件；',
    '参与探测器调试和束流实验，按需赴兰州 HIRFL-CSR 现场工作；',
    '撰写高水平科研论文，参加合作组会议，协助指导研究生。',
  ],
  dutiesEn: [
    'Lead CEE physics analysis, detector calibration, background studies, data QA, and correlation/yield measurements.',
    'Develop and optimize track reconstruction algorithms (tracking, fitting, vertexing, momentum resolution) and offline software.',
    'Participate in detector commissioning and beam campaigns at HIRFL-CSR in Lanzhou.',
    'Publish papers, present at collaboration meetings, and co-mentor graduate students.',
  ],
  requirementsZh: [
    '获博士学位不超过 2 年，或预计 2027 年 6 月前（含）取得博士学位（到岗时间可协商）；',
    '具有核与粒子物理实验数据分析经验，熟练使用 C++ / ROOT / Python；',
    '具备径迹重建、探测器模拟/刻度、Geant4 或机器学习经验者优先；',
    '具备良好英语读写交流能力，符合清华大学博士后进站条件。',
  ],
  requirementsEn: [
    'Ph.D. obtained within 2 years or expected by June 2027 (start date negotiable).',
    'Experience in experimental nuclear/particle physics data analysis; proficient in C++, ROOT, and Python.',
    'Background in track reconstruction, detector simulation/calibration, Geant4, or machine learning preferred.',
    'Strong English communication skills and eligibility for Tsinghua University postdoctoral fellowship.',
  ],
  termsZh: '聘期 2 年（计划 2027 年 3 月 1 日前到岗），薪酬按清华大学博士后规定执行（面议），大力支持申请博士后科学基金、国自然青年项目及学校人才计划。',
  termsEn: '2-year term (target start before March 1, 2027). Competitive Tsinghua postdoc compensation with strong support for NSFC Young Scientists Fund and postdoctoral fellowships.',
  contactNameZh: '魏老师',
  contactNameEn: 'Dr. Xiaobao Wei',
  contactEmail: 'wxbao@mail.tsinghua.edu.cn',
  advisorZh: '肖志刚 教授',
  advisorEn: 'Prof. Zhigang Xiao',
  subjectHint: 'ENPG 博士后申请+姓名',
};
