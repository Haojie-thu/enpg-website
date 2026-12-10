import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Atom,
  BookOpen,
  Compass,
  Cpu,
  Globe2,
  Layers,
  Sparkles,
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
        '自主研制的费米能区多探测器谱仪：集成 60 单元弧形中子墙、12 套硅条望远镜（SSDT）、4×4 γ 电磁量能器、前角 RCC 与 64 路 SiPM 多重度阵列，探索 n-n/p-p 关联、核子短程关联与对称能。',
      descEn:
        'Home-built Fermi-energy multi-detector spectrometer integrating 60 neutron units, 12 SSDT telescopes, 4×4 γ EMC, forward RCC & 64-ch SiPM multiplicity array for femtoscopy, SRC & symmetry energy.',
      badgeZh: '含 3D 打靶模拟 & 爆炸分解视图',
      badgeEn: '3D Collision Sim & Exploded View',
      icon: Atom,
      gradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
      borderHover: 'hover:border-cyan-400/60',
      accentText: 'text-cyan-500 dark:text-cyan-400',
    },
    {
      id: 'cee',
      path: '/cee',
      tag: 'HIRFL-CSR · 0.5–1.0 GeV/u',
      titleZh: 'CEE 低温高密核物质外靶实验 & MWDC',
      titleEn: 'CEE External-Target Experiment & MWDC',
      descZh:
        '国家重大科学装置 HIRFL-CSR 上的大型外靶谱仪。课题组核心承担前向多丝漂移室（MWDC）样机研制、266 nm 紫外激光标定、Garfield++ 模拟、径迹空间准直与触发分系统验收。',
      descEn:
        'Flagship spectrometer at HIRFL-CSR probing high-baryon-density nuclear EOS. ENPG leads forward Multi-Wire Drift Chamber (MWDC) R&D, UV laser calibration, tracking alignment & trigger testing.',
      badgeZh: '含 CEE 3D 动画 & MWDC 分层 3D 模型',
      badgeEn: '3D Spectrometer & MWDC 3D Model',
      icon: Layers,
      gradient: 'from-indigo-500/20 via-purple-500/10 to-transparent',
      borderHover: 'hover:border-indigo-400/60',
      accentText: 'text-indigo-500 dark:text-indigo-400',
    },
    {
      id: 'neutrino',
      path: '/neutrino',
      tag: 'Deep-Sea Cherenkov · Frontier',
      titleZh: '大气与海洋中微子探测研究',
      titleEn: 'Atmospheric & Deep-Sea Neutrino Detection',
      descZh:
        '围绕大气中微子与海洋中微子方向性探测开展模拟与重建研究，依托深海水体切伦科夫辐射及海铃计划（TRIDENT）背景，探索太阳中微子与大气中微子振荡参数的灵敏度与图神经网络事件重建。',
      descEn:
        'Simulation and reconstruction studies on atmospheric and deep-sea neutrinos via deep-seawater Cherenkov radiation, exploring solar neutrino directivity and atmospheric neutrino oscillation sensitivity.',
      badgeZh: '前沿预研模块（持续拓展中）',
      badgeEn: 'Frontier Module (Expanding)',
      icon: Waves,
      gradient: 'from-teal-500/20 via-emerald-500/10 to-transparent',
      borderHover: 'hover:border-teal-400/60',
      accentText: 'text-teal-500 dark:text-teal-400',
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
        '依托日本理研超导大接收度谱仪 SAMURAI 与 SπRIT TPC，开展高同位旋不对称丰中子核碰撞、双 π 关联中子皮探测（PLB 2025）及氘核重取向效应研究（RDTM 2026）。',
      descEn:
        'Collaborating at RIKEN RIBF with the superconducting SAMURAI spectrometer and SπRIT TPC on neutron-rich heavy-ion collisions, two-pion HBT neutron skin probes (PLB 2025), and deuteron isovector reorientation.',
      accent: 'text-rose-500 dark:text-rose-400',
      dot: 'bg-rose-500',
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
      accent: 'text-amber-500 dark:text-amber-400',
      dot: 'bg-amber-500',
    },
  ];

  const featuredPubs = publicationsData.filter((p) => p.highlight).slice(0, 4);

  return (
    <div className="relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[480px] w-[820px] rounded-full bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-purple-500/15 blur-3xl dark:from-cyan-500/20 dark:via-blue-600/15 dark:to-purple-600/20" />

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-mono text-cyan-700 dark:text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {t(
                  '清华大学物理系 · 实验核物理课题组（ENPG）',
                  'Department of Physics, Tsinghua University · ENPG'
                )}
              </span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.35rem] leading-[1.12]">
              {t('探索飞米尺度的', 'Probing the ')}
              <span className="text-gradient-tech">
                {t('核物质与强相互作用', 'Femto-Scale Nuclear Matter')}
              </span>
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-2xl">
              {t(
                '立足清华大学物理系，融合自主研制的先进核物理谱仪与国际大科学装置合作，围绕重离子碰撞动力学、飞米尺度关联成像、高密核物质状态方程与深海中微子探测开展前沿实验研究。',
                'Based at Tsinghua University, ENPG combines home-built advanced nuclear spectrometers with flagship international facilities to investigate heavy-ion collision dynamics, femtoscopy, dense nuclear EOS, and deep-sea neutrino detection.'
              )}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/cshine"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 transition"
              >
                <Atom className="h-4 w-4" />
                <span>{t('进入 CSHINE 3D 谱仪', 'Explore CSHINE 3D')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cee"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-cyan-500/50 transition"
              >
                <Layers className="h-4 w-4 text-indigo-500" />
                <span>{t('CEE & MWDC 交互模型', 'CEE & MWDC 3D')}</span>
              </Link>
              <Link
                to="/knowledge"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-purple-500/50 transition"
              >
                <BookOpen className="h-4 w-4 text-purple-500" />
                <span>{t('核物理知识库', 'Knowledge Base')}</span>
              </Link>
            </div>
          </motion.div>

          {/* Upgraded Tech Emblem Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-3xl glass-panel p-6 sm:p-8 shadow-2xl shadow-cyan-950/20 overflow-hidden group">
              <div className="pointer-events-none absolute -inset-px rounded-3xl bg-gradient-to-br from-cyan-500/20 via-transparent to-purple-500/20 opacity-70" />
              <div className="relative flex flex-col items-center">
                <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mb-4">
                  <span>ENPG · EMBLEM v2.0</span>
                  <span className="flex items-center gap-1.5 text-emerald-500">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    HIRFL / RHIC / RIBF
                  </span>
                </div>

                {/* Adaptive ENPG Logo: translucent bright vector on Light Mode, luminous HD dark emblem on Dark Mode */}
                <div
                  className={`relative w-full rounded-2xl p-5 sm:p-6 border shadow-inner flex items-center justify-center transition-colors ${
                    theme === 'dark'
                      ? 'bg-slate-950/95 border-cyan-500/20'
                      : 'bg-gradient-to-br from-purple-50/90 via-white to-sky-50/90 border-purple-200/70'
                  }`}
                >
                  <img
                    src={theme === 'dark' ? './logo-enpg-hd.png' : './logo-enpg-tech.svg'}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = './logo-enpg-tech.svg';
                    }}
                    alt="ENPG Upgraded High-Tech Logo"
                    className={`w-full max-h-56 object-contain rounded-xl group-hover:scale-[1.02] transition-transform duration-500 ${
                      theme === 'dark'
                        ? 'drop-shadow-[0_0_24px_rgba(56,189,248,0.3)]'
                        : 'drop-shadow-[0_8px_20px_rgba(102,8,116,0.16)]'
                    }`}
                  />
                </div>

                {/* Tsinghua University & Dept. of Physics Official Logos */}
                <div className="mt-5 w-full flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="https://www.tsinghua.edu.cn/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] flex items-center justify-center rounded-xl bg-[#660874] px-4 py-2.5 shadow-sm hover:brightness-110 transition"
                    title="清华大学 / Tsinghua University"
                  >
                    <img
                      src="./logos/thu-logo.png"
                      alt="清华大学 Tsinghua University Logo"
                      className="h-8 w-auto object-contain"
                    />
                  </a>
                  <a
                    href="https://www.phys.tsinghua.edu.cn/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[165px] flex items-center justify-center rounded-xl bg-gradient-to-r from-[#660874] to-[#4c1d95] px-4 py-2.5 shadow-sm hover:brightness-110 transition"
                    title="清华大学物理系 / Department of Physics, Tsinghua University"
                  >
                    <img
                      src="./logos/thu-phy-logo.png"
                      alt="清华大学物理系 Department of Physics Logo"
                      className="h-8 w-auto object-contain"
                    />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PRINCIPAL INVESTIGATOR (ADVISOR) SECTION ON HOMEPAGE */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-3xl glass-panel p-6 sm:p-8 shadow-lg border border-purple-500/15">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-center">
            <div className="lg:col-span-3 flex flex-col items-center text-center">
              <img
                src="./photos/xiao-zhigang.jpg"
                alt="肖志刚教授 / Prof. Zhigang Xiao"
                className="h-36 w-36 rounded-2xl object-cover object-top shadow-md ring-1 ring-slate-200/70 dark:ring-slate-700/50"
              />
              <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                {lang === 'zh' ? advisorData.nameZh : advisorData.nameEn}
              </h2>
              <p className="text-xs font-medium text-[#660874] dark:text-purple-300 mt-0.5">
                {lang === 'zh' ? advisorData.titleZh : advisorData.titleEn}
              </p>
            </div>

            <div className="lg:col-span-9 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
                  {t('课题组负责人 · Principal Investigator', 'Principal Investigator')}
                </span>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={advisorData.thuPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-xs font-medium text-[#660874] dark:text-purple-300 hover:bg-purple-500/20 transition"
                  >
                    <span>{t('清华物理系主页', 'Tsinghua Page')}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <Link
                    to="/people"
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1 text-xs font-semibold text-white hover:bg-cyan-500 transition"
                  >
                    <span>{t('完整简历与团队成员', 'Full CV & Team')}</span>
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
                    className="rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300"
                  >
                    {r}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Award className="h-3.5 w-3.5 text-amber-500" />
                  <span>{t('2019 吴有训物理奖 · 2013 清华大学学术新人奖', '2019 Wu Youxun Physics Prize · Tsinghua Academic Award')}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Mail className="h-3.5 w-3.5 text-cyan-500" />
                  <a href={`mailto:${advisorData.email}`} className="hover:text-cyan-500">
                    {advisorData.email}
                  </a>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-cyan-500" />
                  <span>{t('清华大学物理楼 W257', 'Room W257, Physics Bldg, Tsinghua')}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEWS & POSTDOC HIRING HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#660874] dark:text-cyan-400" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('课题组最新动态与招聘公告', 'Latest News & Openings')}
            </h2>
          </div>
          <Link
            to="/people"
            className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#660874] dark:text-cyan-400 hover:underline"
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>{t('查看博士后招聘详情 →', 'Postdoc Opening Details →')}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {newsData.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl glass-panel p-4 flex flex-col justify-between transition hover:border-purple-400/50 dark:hover:border-cyan-500/40 ${
                item.pinned
                  ? 'md:col-span-2 lg:col-span-2 border-l-4 border-l-[#660874] dark:border-l-cyan-400 bg-purple-50/40 dark:bg-cyan-950/20'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-mono font-semibold ${
                      item.pinned
                        ? 'bg-[#660874] text-white dark:bg-cyan-600'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {lang === 'zh' ? item.tagZh : item.tagEn}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{item.date}</span>
                </div>
                <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-snug">
                  {lang === 'zh' ? item.titleZh : item.titleEn}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {lang === 'zh' ? item.descZh : item.descEn}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-slate-800 flex flex-wrap items-center gap-3 text-xs font-mono">
                {item.internalPath && (
                  <Link
                    to={item.internalPath.split('#')[0]}
                    className="inline-flex items-center gap-1 text-[#660874] dark:text-cyan-400 hover:underline font-semibold"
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
                    className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-300 hover:underline"
                  >
                    <span>{item.pinned ? t('清华物理系官方公告', 'Official Notice') : 'DOI / Link'}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* THREE CORE RESEARCH MODULES */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
              {t('核心研究方向', 'Core Research Pillars')}
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {t('三大实验主线与国际大科学装置合作', 'Three Core Experiments & Global Collaborations')}
            </h2>
          </div>
          <Link
            to="/publications"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
          >
            <span>{t('查看全部学术成果', 'All Publications')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {mainModules.map((m, idx) => {
            const Icon = m.icon;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <Link
                  to={m.path}
                  className={`group relative flex h-full flex-col justify-between rounded-2xl glass-panel p-6 transition-all duration-300 ${m.borderHover} hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/10`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br ${m.gradient} opacity-60`}
                  />
                  <div className="relative space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/5 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                        <Icon className={`h-6 w-6 ${m.accentText}`} />
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {m.tag}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition">
                      {lang === 'zh' ? m.titleZh : m.titleEn}
                    </h3>

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {lang === 'zh' ? m.descZh : m.descEn}
                    </p>
                  </div>

                  <div className="relative mt-6 pt-4 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-mono px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300">
                      {lang === 'zh' ? m.badgeZh : m.badgeEn}
                    </span>
                    <ArrowRight className={`h-4 w-4 ${m.accentText} group-hover:translate-x-1 transition-transform`} />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* INTERNATIONAL COLLABORATION SUB-MODULES (SAMURAI & STAR) */}
        <div className="mt-6">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            <Globe2 className="h-4 w-4 text-cyan-500" />
            <span>{t('国际大科学装置合作子模块', 'International Collaboration Sub-Modules')}</span>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {intlSubmodules.map((sub) => (
              <Link
                key={sub.id}
                to={sub.path}
                className="group rounded-2xl glass-panel p-5 hover:border-cyan-500/40 transition-all hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                      <span className={`h-2 w-2 rounded-full ${sub.dot}`} />
                      <span>{sub.facility}</span>
                    </div>
                    <ArrowRight className={`h-4 w-4 ${sub.accent} group-hover:translate-x-1 transition-transform`} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition">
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

      {/* KNOWLEDGE BASE & PEOPLE QUICK ACCESS + RECENT HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Selected Recent Highlights */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-cyan-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {t('近期代表性论文（2025–2026）', 'Selected Recent Publications (2025–2026)')}
                </h2>
              </div>
              <Link to="/publications" className="text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline">
                {t('全部 79+ 篇 →', 'View all →')}
              </Link>
            </div>

            <div className="space-y-3">
              {featuredPubs.map((pub) => (
                <div
                  key={pub.id}
                  className="rounded-xl glass-panel p-4 hover:border-cyan-500/40 transition"
                >
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    {pub.badge && (
                      <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-[11px] font-mono font-semibold text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                        {pub.badge}
                      </span>
                    )}
                    <span className="rounded bg-slate-200/70 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                      {pub.category}
                    </span>
                    <span className="text-xs font-mono text-slate-500">{pub.year}</span>
                  </div>
                  <div className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-snug">
                    {pub.title}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {pub.authors}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-indigo-600 dark:text-indigo-400">
                    <span>{pub.journal}</span>
                    {pub.doi && (
                      <a
                        href={`https://doi.org/${pub.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[11px] text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition"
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

          {/* Quick Cards: Knowledge Base + Team */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <Link
              to="/knowledge"
              className="group rounded-2xl glass-panel p-6 hover:border-purple-500/50 transition flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 text-xs font-mono uppercase">
                  <BookOpen className="h-4 w-4" />
                  <span>{t('核物理知识库', 'Knowledge Base')}</span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white group-hover:text-purple-500 transition">
                  {t('经典教材、导师课件与组会报告', 'Textbooks, Lecture Slides & Reports')}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(
                    '汇集肖志刚教授《核与粒子物理》课程讲义、Knoll/Krane 经典教材导读、CSHINE/CEE-MWDC 技术报告及 CeeRoot / UrQMD / ImQMD 工具文档。',
                    'Curated nuclear physics textbooks, Prof. Xiao’s course lecture notes, CSHINE/CEE technical reports, and CeeRoot/UrQMD simulation guides.'
                  )}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-600 dark:text-purple-400">
                <span>{t('浏览知识库', 'Open Knowledge Base')}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <Link
              to="/people"
              className="group rounded-2xl glass-panel p-6 hover:border-cyan-500/50 transition flex-1 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 text-xs font-mono uppercase">
                  <Users className="h-4 w-4" />
                  <span>{t('课题组团队', 'People & PI')}</span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-slate-900 dark:text-white group-hover:text-cyan-500 transition">
                  {t('肖志刚教授 & ENPG 成员', 'Prof. Zhigang Xiao & ENPG Team')}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t(
                    '查看导师简介、教学科研荣誉，以及课题组博士后、博士/硕士研究生与往届毕业校友去向。欢迎对实验核物理与探测技术感兴趣的同学加入！',
                    'Meet Prof. Zhigang Xiao, our postdocs, graduate students, and alumni. Prospective students interested in nuclear physics & detectors are welcome!'
                  )}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-600 dark:text-cyan-400">
                <span>{t('认识团队成员', 'Meet the Team')}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* PHOTO GALLERY PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-cyan-500" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {t('课题组科研照片墙', 'Research Photo Gallery')}
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1 text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:underline"
          >
            <span>{t('进入完整照片墙', 'View Full Gallery')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[galleryData[0], galleryData[3], galleryData[5], galleryData[7]].map((item) => (
            <Link
              key={item.id}
              to="/gallery"
              className="group rounded-2xl glass-panel overflow-hidden hover:border-cyan-500/50 transition shadow-sm hover:shadow-lg"
            >
              <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-900 overflow-hidden">
                <img
                  src={item.src}
                  alt={item.titleEn}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3">
                <div className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400">{item.category}</div>
                <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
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
