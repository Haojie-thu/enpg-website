export interface AdvisorInfo {
  nameZh: string;
  nameEn: string;
  titleZh: string;
  titleEn: string;
  affiliationZh: string;
  affiliationEn: string;
  office: string;
  phone: string;
  email: string;
  thuPageUrl: string;
  bioZh: string;
  bioEn: string;
  researchInterestsZh: string[];
  researchInterestsEn: string[];
  education: { period: string; zh: string; en: string }[];
  experience: { period: string; zh: string; en: string }[];
  awards: { year: string; zh: string; en: string }[];
  courses: { zh: string; en: string; period: string }[];
}

export const advisorData: AdvisorInfo = {
  nameZh: '肖志刚',
  nameEn: 'Prof. Zhigang Xiao',
  titleZh: '清华大学物理系 教授、博士生导师',
  titleEn: 'Professor & Ph.D. Supervisor, Dept. of Physics, Tsinghua University',
  affiliationZh: '清华大学物理系 实验核物理课题组（ENPG）负责人',
  affiliationEn: 'Principal Investigator, Experimental Nuclear Physics Group (ENPG)',
  office: '清华大学物理楼 W257 / Room W257, Physics Building, Beijing 100084',
  phone: '+86-10-62786629',
  email: 'xiaozg@tsinghua.edu.cn',
  thuPageUrl: 'https://www.phys.tsinghua.edu.cn/info/1101/4265.htm',
  bioZh:
    '原子核是由中子和质子通过强相互作用束缚在约 10 fm 空间内的相对论性量子多体系统。课题组长期致力于重离子核反应动力学实验与唯象研究、飞米尺度动态成像技术（HBT 关联函数）、高密/同位旋非对称核物质状态方程（EOS）实验测量，以及先进核物理谱仪与探测技术（CSHINE、CEE-MWDC、深海切伦科夫中微子探测等）的自主研发。',
  bioEn:
    'The atomic nucleus is a relativistic quantum many-body system bound by the strong interaction within ~10 fm. Our group focuses on experimental and phenomenological studies of heavy-ion collision dynamics, femtoscopy (HBT intensity interferometry), nuclear equation of state (EOS) and symmetry energy, as well as R&D of advanced spectrometers and detectors including CSHINE, CEE-MWDC, and deep-sea neutrino detection.',
  researchInterestsZh: [
    '重离子核反应动力学实验和唯象研究',
    '飞米尺度下的动态成像技术（关联函数）',
    '核物质状态方程（EOS）与对称能实验测量',
    '先进核物理探测器与电子学研发（CSHINE / CEE-MWDC / 深海中微子）',
  ],
  researchInterestsEn: [
    'Heavy-ion nuclear reaction dynamics (experimental & phenomenological)',
    'Femtoscopy & spatiotemporal imaging of nuclear emission sources',
    'Nuclear equation of state (EOS) & isospin symmetry energy',
    'Advanced detector & electronics R&D (CSHINE / CEE-MWDC / Deep-sea Neutrino)',
  ],
  education: [
    {
      period: '1995.09 – 2001.02',
      zh: '中国科学院近代物理研究所，粒子物理与核物理，理学博士',
      en: 'Ph.D. in Particle & Nuclear Physics, Institute of Modern Physics (IMP), CAS',
    },
    {
      period: '1991.09 – 1995.07',
      zh: '北京师范大学物理系，物理学，理学学士',
      en: 'B.S. in Physics, Department of Physics, Beijing Normal University',
    },
  ],
  experience: [
    { period: '2017.08 – 至今', zh: '清华大学物理系 教授（2009年起任博士生导师）', en: 'Professor, Dept. of Physics, Tsinghua University (Ph.D. Advisor since 2009)' },
    { period: '2012.12 – 2017.07', zh: '清华大学物理系 副教授', en: 'Associate Professor, Dept. of Physics, Tsinghua University' },
    { period: '2007.11 – 2012.12', zh: '清华大学物理系 助理教授（Tenure-Track）', en: 'Tenure-Track Assistant Professor, Tsinghua University' },
    { period: '2006.12 – 2007.11', zh: '德国海德堡大学物理研究所 Research Fellow', en: 'Research Fellow, Physikalisches Institut, Heidelberg University' },
    { period: '2004.09 – 2006.11', zh: '中科院近代物理研究所 副研究员', en: 'Associate Professor, IMP, CAS' },
    { period: '2002.07 – 2004.12', zh: '德国重离子研究中心（GSI）访问学者', en: 'Visiting Scholar, GSI Helmholtzzentrum für Schwerionenforschung' },
    { period: '2001.04 – 2002.06', zh: '中科院近代物理研究所 助理研究员', en: 'Assistant Professor, IMP, CAS' },
  ],
  awards: [
    { year: '2019', zh: '吴有训物理奖', en: 'Wu Youxun Physics Prize' },
    { year: '2018', zh: '广西科学技术（自然科学类）二等奖', en: 'Second Prize of Guangxi Natural Science Award' },
    { year: '2013', zh: '清华大学学术新人奖', en: 'Tsinghua University Young Faculty Academic Award' },
    { year: '2010', zh: '教育部新世纪优秀人才支持计划', en: 'MOE New Century Excellent Talents Program' },
    { year: '2001', zh: '中国科学院院长奖学金', en: 'CAS President Scholarship' },
  ],
  courses: [
    { zh: '核与粒子物理（本科生核心课程）', en: 'Nuclear and Particle Physics (Undergraduate)', period: '至今 / Present' },
    { zh: '基础物理实验 A1–A3', en: 'Fundamental Physics Laboratory A1–A3', period: '至今 / Present' },
    { zh: '大学物理实验', en: 'College Physics Experiment', period: '至 2010' },
    { zh: '大学物理', en: 'General Physics', period: '至 2009' },
  ],
};
