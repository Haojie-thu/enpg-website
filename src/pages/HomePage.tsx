import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Globe2,
  Layers,
  Users,
  Waves,
  FileText,
  Camera,
  ExternalLink,
  Award,
  Mail,
  MapPin,
  Bell,
  Briefcase,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { advisorData } from '../data/advisor';
import { publicationsData } from '../data/publications';
import { galleryData } from '../data/gallery';
import { newsData } from '../data/news';

export const HomePage: React.FC = () => {
  const { lang, theme, t } = useApp();

  const mainModules = [
    {
      id: 'cshine',
      path: '/cshine',
      tag: 'HIRFL-RIBLL1 · 25–50 MeV/u',
      titleZh: 'CSHINE / CSHINE+ 紧凑型重离子谱仪',
      titleEn: 'CSHINE / CSHINE+ Heavy-Ion Spectrometer',
      descZh:
        '自主研制的费米能区多探测器谱仪：集成 60 单元颗粒型中子墙、12 套硅条望远镜（SSDT）、4×4 高能 γ 阵列、前角 RCC 与 T0 起始时间阵列，开展 n-n/p-p 关联、短程关联与对称能实验研究。',
      descEn:
        'Home-built Fermi-energy multi-detector spectrometer integrating 60 neutron units, 12 SSDT telescopes, 4×4 γ array, forward RCC & T0 start-time array for femtoscopy, SRC & symmetry energy.',
      badgeZh: '3D 模拟与爆炸分解视图',
      badgeEn: '3D Simulation & Exploded View',
      icon: Atom,
    },
    {
      id: 'cee',
      path: '/cee',
      tag: 'HIRFL-CSR · 0.5–1.0 GeV/u',
      titleZh: 'CEE 低温高密核物质外靶实验 & MWDC',
      titleEn: 'CEE External-Target Experiment & MWDC',
      descZh:
        '依托兰州 HIRFL-CSR 建造的大型外靶谱仪。课题组承担前向多丝漂移室（MWDC）样机研制、266 nm 紫外激光标定、Garfield++ 模拟、径迹空间准直与触发分系统验收。',
      descEn:
        'External-target spectrometer at HIRFL-CSR probing high-baryon-density nuclear EOS. ENPG leads forward Multi-Wire Drift Chamber (MWDC) R&D, UV laser calibration, tracking alignment & trigger testing.',
      badgeZh: 'CEE 谱仪与 MWDC 3D 示意',
      badgeEn: 'CEE & MWDC 3D Models',
      icon: Layers,
    },
    {
      id: 'neutrino',
      path: '/neutrino',
      tag: 'Deep-Sea Cherenkov',
      titleZh: '大气与海洋中微子探测研究',
      titleEn: 'Atmospheric & Deep-Sea Neutrino Detection',
      descZh:
        '围绕大气中微子与海洋中微子方向性探测开展模拟与重建研究，依托深海水体切伦科夫辐射及海铃计划（TRIDENT）构型，研究太阳中微子与大气中微子振荡灵敏度及图神经网络事件重建。',
      descEn:
        'Simulation and reconstruction studies on atmospheric and deep-sea neutrinos via deep-seawater Cherenkov radiation, exploring solar neutrino directivity and atmospheric neutrino oscillation sensitivity.',
      badgeZh: '深海切伦科夫动态模拟',
      badgeEn: 'Cherenkov Cone Simulation',
      icon: Waves,
    },
  ];

  const intlSubmodules = [
    {
      id: 'samurai',
      path: '/collaborations#samurai',
      facility: 'RIKEN RIBF · Japan',
      titleZh: '日本理化学研究所 SAMURAI 国际合作',
      titleEn: 'RIKEN SAMURAI Collaboration (Japan)',
      descZh:
        '依托日本理研超导大接收度谱仪 SAMURAI 与 SπRIT TPC，开展丰中子核碰撞、双 π 关联中子皮探测（PLB 2025）及氘核重取向效应模拟研究（RDTM 2026）。',
      descEn:
        'Collaborating at RIKEN RIBF with the superconducting SAMURAI spectrometer and SπRIT TPC on neutron-rich heavy-ion collisions, two-pion HBT neutron skin probes (PLB 2025), and deuteron isovector reorientation.',
    },
    {
      id: 'star',
      path: '/collaborations#star',
      facility: 'BNL RHIC · USA',
      titleZh: '美国布鲁克海文 RHIC-STAR 国际合作',
      titleEn: 'BNL RHIC-STAR Collaboration (USA)',
      descZh:
        '参与美国 RHIC 相对论重离子对撞机 STAR 国际合作组，围绕奇异粒子与轻核飞米关联成像开展研究，合作发表 RHIC 首次 d-Λ 关联实验观测工作（PRL 2026）。',
      descEn:
        'Member of the RHIC-STAR Collaboration at BNL, focusing on hyperon–light-nucleus femtoscopy and the first observation of deuteron-Λ correlations at RHIC (PRL 2026).',
    },
  ];

  const featuredPubs = publicationsData.filter((p) => p.highlight).slice(0, 4);

  return (
    <div className="relative">
      {/* HERO SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-12 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-sm font-medium text-[#660874] dark:text-slate-300">
              {t('清华大学物理系 · 实验核物理课题组（ENPG）', 'Department of Physics, Tsinghua University · ENPG')}
            </p>

            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl leading-[1.15]">
              {t('飞米尺度的核物质与强相互作用实验研究', 'Experimental Studies of Nuclear Matter & Strong Interaction')}
            </h1>

            <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              {t(
                '立足清华大学物理系，结合自主研制的重离子实验谱仪与国内外大科学装置合作，开展重离子碰撞动力学、飞米尺度关联成像、高密核物质状态方程与大气/海洋中微子探测研究。',
                'Based at Tsinghua University, ENPG combines home-built heavy-ion spectrometers with international facilities to study heavy-ion collision dynamics, femtoscopy, dense nuclear EOS, and atmospheric/deep-sea neutrino detection.'
              )}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/cshine"
                className="inline-flex items-center gap-2 rounded-lg bg-[#660874] hover:bg-[#52065d] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white px-5 py-2.5 text-sm font-medium text-white transition-colors"
              >
                <Atom className="h-4 w-4" />
                <span>{t('查看 CSHINE 谱仪', 'View CSHINE')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cee"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Layers className="h-4 w-4" />
                <span>{t('查看 CEE 与 MWDC', 'View CEE & MWDC')}</span>
              </Link>
              <Link
                to="/knowledge"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <BookOpen className="h-4 w-4" />
                <span>{t('打开知识库', 'Open Knowledge Base')}</span>
              </Link>
            </div>
          </div>

          {/* Clean Single-Layer Emblem + Tsinghua Affiliation Block */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl glass-panel p-6 space-y-5">
              <div className="flex h-48 sm:h-52 w-full items-center justify-center py-2">
                <img
                  src={theme === 'dark' ? './logo-enpg-hd.png' : './logo-enpg-tech.svg'}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = './logo-enpg-tech.svg';
                  }}
                  alt="ENPG Emblem"
                  className="h-full w-full object-contain rounded-lg"
                />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="https://www.tsinghua.edu.cn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] flex items-center justify-center rounded-lg bg-[#660874] px-4 py-2 hover:bg-[#52065d] transition-colors"
                  title="清华大学 / Tsinghua University"
                >
                  <img
                    src="./logos/thu-logo.png"
                    alt="清华大学 Tsinghua University Logo"
                    className="h-7 w-auto object-contain"
                  />
                </a>
                <a
                  href="https://www.phys.tsinghua.edu.cn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[165px] flex items-center justify-center rounded-lg bg-[#660874] px-4 py-2 hover:bg-[#52065d] transition-colors"
                  title="清华大学物理系 / Department of Physics, Tsinghua University"
                >
                  <img
                    src="./logos/thu-phy-logo.png"
                    alt="清华大学物理系 Department of Physics Logo"
                    className="h-7 w-auto object-contain"
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRINCIPAL INVESTIGATOR (ADVISOR) SECTION */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-3 flex flex-col items-center lg:items-start text-center lg:text-left">
            <img
              src="./photos/xiao-zhigang.jpg"
              alt="肖志刚教授 / Prof. Zhigang Xiao"
              className="h-40 w-40 rounded-xl object-cover object-top border border-slate-200 dark:border-slate-800"
            />
            <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'zh' ? advisorData.nameZh : advisorData.nameEn}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {lang === 'zh' ? advisorData.titleZh : advisorData.titleEn}
            </p>
          </div>

          <div className="lg:col-span-9 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {t('课题组负责人', 'Principal Investigator')}
              </h3>
              <div className="flex flex-wrap gap-2">
                <a
                  href={advisorData.thuPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <span>{t('清华物理系主页', 'Tsinghua Page')}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <Link
                  to="/people"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#660874] dark:bg-slate-100 dark:text-slate-900 px-3 py-1 text-xs font-medium text-white hover:opacity-90 transition-opacity"
                >
                  <span>{t('查看履历与团队', 'View CV & Team')}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? advisorData.bioZh : advisorData.bioEn}
            </p>

            <div className="flex flex-wrap gap-2">
              {(lang === 'zh' ? advisorData.researchInterestsZh : advisorData.researchInterestsEn).map((r) => (
                <span
                  key={r}
                  className="rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300"
                >
                  {r}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" />
                <span>{t('2019 吴有训物理奖 · 2013 清华大学学术新人奖', '2019 Wu Youxun Physics Prize · Tsinghua Academic Award')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Mail className="h-3.5 w-3.5" />
                <a href={`mailto:${advisorData.email}`} className="hover:text-slate-900 dark:hover:text-white">
                  {advisorData.email}
                </a>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>{t('清华大学物理楼 W257', 'Room W257, Physics Bldg, Tsinghua')}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* NEWS & POSTDOC HIRING HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-slate-700 dark:text-slate-300" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('最新动态与招聘公告', 'News & Openings')}
            </h2>
          </div>
          <Link
            to="/people"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#660874] dark:text-slate-300 hover:underline"
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>{t('查看博士后招聘详情', 'Postdoc Opening Details')}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl glass-panel">
          {newsData.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{item.date}</span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      item.pinned
                        ? 'bg-[#660874] text-white dark:bg-slate-100 dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'zh' ? item.tagZh : item.tagEn}
                  </span>
                </div>
                <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                  {lang === 'zh' ? item.titleZh : item.titleEn}
                </h3>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
                  {lang === 'zh' ? item.descZh : item.descEn}
                </p>
              </div>

              <div className="flex sm:flex-col items-start sm:items-end gap-2 shrink-0 text-xs font-mono pt-1">
                {item.internalPath && (
                  <Link
                    to={item.internalPath.split('#')[0]}
                    className="inline-flex items-center gap-1 text-[#660874] dark:text-slate-200 hover:underline font-medium"
                  >
                    <span>{t('查看详情', 'Details')}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
                {item.link && (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:underline"
                  >
                    <span>{item.pinned ? t('官方公告', 'Notice') : 'DOI'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* THREE CORE RESEARCH MODULES */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('实验主线与国际合作', 'Experiments & Collaborations')}
          </h2>
          <Link
            to="/publications"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#660874] dark:text-slate-300 hover:underline"
          >
            <span>{t('查看发表论文', 'View Publications')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {mainModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.id}
                to={m.path}
                className="group flex h-full flex-col justify-between rounded-xl glass-panel p-6 hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                    <Icon className="h-5 w-5 text-slate-800 dark:text-slate-200" />
                    <span className="text-[11px] font-mono">{m.tag}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#660874] dark:group-hover:text-slate-200 transition-colors">
                    {lang === 'zh' ? m.titleZh : m.titleEn}
                  </h3>

                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {lang === 'zh' ? m.descZh : m.descEn}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-mono">{lang === 'zh' ? m.badgeZh : m.badgeEn}</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* INTERNATIONAL COLLABORATION SUB-MODULES (SAMURAI & STAR) */}
        <div className="mt-8">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
            <Globe2 className="h-4 w-4" />
            <span>{t('国际合作实验', 'International Collaborations')}</span>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {intlSubmodules.map((sub) => (
              <Link
                key={sub.id}
                to={sub.path}
                className="group rounded-xl glass-panel p-5 hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{sub.facility}</span>
                    <ArrowRight className="h-4 w-4 text-slate-500 group-hover:translate-x-1 transition-transform" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#660874] dark:group-hover:text-slate-200 transition-colors">
                    {lang === 'zh' ? sub.titleZh : sub.titleEn}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lang === 'zh' ? sub.descZh : sub.descEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* RECENT PUBLICATIONS + KNOWLEDGE & PEOPLE */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-slate-700 dark:text-slate-300" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {t('近期代表论文（2025–2026）', 'Selected Publications (2025–2026)')}
                </h2>
              </div>
              <Link to="/publications" className="text-xs font-mono text-[#660874] dark:text-slate-300 hover:underline">
                {t('查看全部 →', 'View all →')}
              </Link>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl glass-panel">
              {featuredPubs.map((pub) => (
                <div key={pub.id} className="p-4">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    {pub.badge && (
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-800 dark:text-slate-200">
                        {pub.badge}
                      </span>
                    )}
                    <span className="text-[11px] font-mono text-slate-500">{pub.category}</span>
                    <span className="text-xs font-mono text-slate-400">{pub.year}</span>
                  </div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                    {pub.title}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {pub.authors}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
                    <span>{pub.journal}</span>
                    {pub.doi && (
                      <a
                        href={`https://doi.org/${pub.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#660874] dark:text-slate-200 hover:underline"
                      >
                        <span>DOI</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-5">
            <Link
              to="/knowledge"
              className="group rounded-xl glass-panel p-6 hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 text-xs font-medium">
                  <BookOpen className="h-4 w-4" />
                  <span>{t('核物理知识库', 'Knowledge Base')}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {t('经典教材、导师课件与组会报告', 'Textbooks, Lecture Slides & Reports')}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(
                    '汇集肖志刚教授《核与粒子物理》课程讲义、Knoll/Krane 经典教材导读、CSHINE/CEE-MWDC 技术报告及 CeeRoot / UrQMD / ImQMD 工具文档。',
                    'Curated nuclear physics textbooks, Prof. Xiao’s course lecture notes, CSHINE/CEE technical reports, and CeeRoot/UrQMD simulation guides.'
                  )}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#660874] dark:text-slate-200">
                <span>{t('打开知识库', 'Open Knowledge Base')}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              to="/people"
              className="group rounded-xl glass-panel p-6 hover:border-slate-400 dark:hover:border-slate-600 transition-colors flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 text-xs font-medium">
                  <Users className="h-4 w-4" />
                  <span>{t('课题组团队', 'People')}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {t('肖志刚教授与课题组成员', 'Prof. Zhigang Xiao & ENPG Members')}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(
                    '查看导师履历、教学课程与荣誉，以及课题组博士后、在读研究生、毕业校友与最新博士后招聘信息。',
                    'View PI biography, courses, postdocs, graduate students, alumni, and current postdoctoral openings.'
                  )}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#660874] dark:text-slate-200">
                <span>{t('查看团队成员', 'View Team')}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* PHOTO GALLERY PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-slate-700 dark:text-slate-300" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {t('实验与装置图集', 'Photo Gallery')}
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#660874] dark:text-slate-300 hover:underline"
          >
            <span>{t('查看全部图片', 'View All Photos')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[galleryData[0], galleryData[3], galleryData[5], galleryData[7]].map((item) => (
            <Link
              key={item.id}
              to="/gallery"
              className="group rounded-xl glass-panel overflow-hidden hover:border-slate-400 dark:hover:border-slate-600 transition-colors"
            >
              <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <img
                  src={item.src}
                  alt={item.titleEn}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="text-[11px] font-mono text-slate-500">{item.category}</div>
                <div className="mt-0.5 text-xs font-semibold text-slate-900 dark:text-white line-clamp-1">
                  {lang === 'zh' ? item.titleZh : item.titleEn}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
