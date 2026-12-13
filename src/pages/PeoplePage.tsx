import React, { useRef, useState } from 'react';
import { Award, BookOpen, Briefcase, CheckCircle2, ExternalLink, GraduationCap, Mail, MapPin, Orbit, Phone, Sparkles, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { advisorData } from '../data/advisor';
import { membersData, Member, MemberRole } from '../data/members';
import { postdocRecruitment } from '../data/news';
import { FireworksEasterEgg } from '../components/FireworksEasterEgg';
import { ResearchGalaxyMap } from '../components/ResearchGalaxyMap';

export const PeoplePage: React.FC = () => {
  const { lang, t } = useApp();
  const [roleFilter, setRoleFilter] = useState<'all' | MemberRole>('all');
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const [mobileModalMember, setMobileModalMember] = useState<Member | null>(null);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const xuClicksRef = useRef<{ count: number; lastTs: number }>({ count: 0, lastTs: 0 });

  const handleAvatarClick = (m: Member) => {
    if (m.id === 'xu-junhuai') {
      const now = Date.now();
      if (now - xuClicksRef.current.lastTs > 3500) {
        xuClicksRef.current.count = 1;
      } else {
        xuClicksRef.current.count += 1;
      }
      xuClicksRef.current.lastTs = now;
      if (xuClicksRef.current.count >= 5) {
        xuClicksRef.current.count = 0;
        setHoveredMember(null);
        setMobileModalMember(null);
        setShowEasterEgg(true);
        return;
      }
    }
    // On mobile/touch screens (< 768px), open centered profile modal on tap
    if (window.innerWidth < 768) {
      setMobileModalMember(m);
    }
  };

  const roleLabels: Record<MemberRole, { zh: string; en: string }> = {
    postdoc: { zh: '博士后 / 助理研究员', en: 'Postdocs & Fellows' },
    phd: { zh: '在读研究生', en: 'Graduate Students' },
    master: { zh: '硕士生 / 本科生', en: 'Master & Undergrads' },
    alumni: { zh: '毕业校友', en: 'Alumni' },
  };

  const activeMembers = membersData.filter((m) => m.role !== 'alumni');
  const alumniMembers = membersData.filter((m) => m.role === 'alumni');

  const visibleActiveMembers =
    roleFilter === 'all'
      ? activeMembers
      : roleFilter === 'alumni'
      ? []
      : activeMembers.filter((m) => m.role === roleFilter);

  const visibleAlumniMembers =
    roleFilter === 'all' || roleFilter === 'alumni' ? alumniMembers : [];

  const renderMemberCard = (m: Member) => {
    const isHoverOpen = hoveredMember === m.id;
    return (
      <div
        key={m.id}
        className="relative rounded-2xl glass-panel p-5 hover:border-slate-400 dark:hover:border-slate-600 transition flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center gap-4">
            {/* Avatar with Hover Popover (Large Photo + Full Bio) */}
            <div
              className="relative shrink-0"
              onMouseEnter={() => setHoveredMember(m.id)}
              onMouseLeave={() => setHoveredMember((cur) => (cur === m.id ? null : cur))}
            >
              {m.photo ? (
                <img
                  src={m.photo}
                  alt={m.nameEn}
                  loading="lazy"
                  decoding="async"
                  onClick={() => handleAvatarClick(m)}
                  className="h-14 w-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-[#660874] transition-colors select-none"
                />
              ) : (
                <div
                  onClick={() => handleAvatarClick(m)}
                  className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${m.accentColor} text-white font-bold text-lg cursor-pointer select-none`}
                >
                  {m.nameZh.trim().length >= 3 ? m.nameZh.trim().slice(-2) : m.nameZh.trim()}
                </div>
              )}

              {/* Hover Large Avatar & Extended Bio Card (Desktop) */}
              {isHoverOpen && (
                <div className="hidden md:block absolute left-0 top-16 z-40 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg p-4">
                  <div className="flex flex-col gap-3">
                    {m.photo ? (
                      <div className="w-full h-56 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <img
                          src={m.photo}
                          alt={m.nameEn}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    ) : (
                      <div
                        className={`w-full h-32 rounded-xl bg-gradient-to-br ${m.accentColor} flex flex-col items-center justify-center text-white`}
                      >
                        <span className="text-3xl font-bold tracking-wider">{m.nameZh}</span>
                        <span className="mt-1 text-xs font-mono opacity-85">{m.nameEn}</span>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-base text-slate-900 dark:text-white">
                            {lang === 'zh' ? m.nameZh : m.nameEn}
                          </span>
                          <span className="ml-2 text-xs font-mono text-slate-400">
                            {lang === 'zh' ? m.nameEn : m.nameZh}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {lang === 'zh' ? roleLabels[m.role].zh : roleLabels[m.role].en}
                        </span>
                      </div>

                      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {lang === 'zh' ? m.focusZh : m.focusEn}
                      </p>

                      {m.currentPositionZh && (
                        <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                          {lang === 'zh' ? m.currentPositionZh : m.currentPositionEn}
                        </div>
                      )}

                      <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800">
                        <div className="flex flex-wrap gap-1">
                          {m.tags.map((tg) => (
                            <span
                              key={tg}
                              className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300"
                            >
                              {tg}
                            </span>
                          ))}
                        </div>
                        {m.homepage && (
                          <a
                            href={m.homepage}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md bg-[#660874] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#52065e] transition"
                          >
                            <span>{t('个人主页', 'Homepage')}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white truncate">
                  {lang === 'zh' ? m.nameZh : m.nameEn}
                </h3>
                <span className="text-[11px] font-mono text-slate-400">
                  {lang === 'zh' ? m.nameEn : m.nameZh}
                </span>
              </div>
              <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'zh'
                  ? m.role === 'phd' && m.year
                    ? m.year
                    : `${roleLabels[m.role].zh}${m.year ? ` · ${m.year}` : ''}`
                  : `${roleLabels[m.role].en}${m.year ? ` · ${m.year}` : ''}`}
              </div>
            </div>
          </div>

          <p className="mt-3.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
            {lang === 'zh' ? m.focusZh : m.focusEn}
          </p>

          {m.currentPositionZh && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
              <User className="h-3.5 w-3.5" />
              <span>{lang === 'zh' ? m.currentPositionZh : m.currentPositionEn}</span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {m.tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
          {m.homepage && (
            <a
              href={m.homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-mono text-[#660874] dark:text-purple-300 hover:underline shrink-0"
            >
              <span>Web</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
          {t('课题组导师与成员', 'Principal Investigator & Team Members')}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl text-sm sm:text-base">
          {t(
            '清华大学物理系实验核物理课题组（ENPG）由肖志刚教授领衔，成员活跃于 HIRFL-RIBLL1、HIRFL-CSR、CSNS Back-n、RIKEN RIBF 及 BNL RHIC 等国内外大科学装置一线。',
            'Led by Prof. Zhigang Xiao at Tsinghua University, ENPG researchers work on the frontlines of HIRFL-RIBLL1, HIRFL-CSR, CSNS Back-n, RIKEN RIBF, and BNL RHIC.'
          )}
        </p>
      </div>

      {/* ADVISOR FEATURED CARD */}
      <section className="rounded-3xl glass-panel p-6 sm:p-8 lg:p-10 shadow-xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Profile Column */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4">
            <img
              src="./photos/xiao-zhigang.jpg"
              alt="肖志刚教授 / Prof. Zhigang Xiao"
              className="h-44 w-44 rounded-2xl object-cover object-top shadow-md ring-1 ring-slate-200/70 dark:ring-slate-700/50"
            />
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {lang === 'zh' ? advisorData.nameZh : advisorData.nameEn}
              </h2>
              <p className="text-sm font-medium text-cyan-600 dark:text-cyan-400 mt-1">
                {lang === 'zh' ? advisorData.titleZh : advisorData.titleEn}
              </p>
            </div>

            <div className="w-full space-y-2 pt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2 justify-center lg:justify-start">
                <MapPin className="h-4 w-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>{advisorData.office}</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <Phone className="h-4 w-4 text-cyan-500 shrink-0" />
                <span className="font-mono">{advisorData.phone}</span>
              </div>
              <div className="flex items-center gap-2 justify-center lg:justify-start">
                <Mail className="h-4 w-4 text-cyan-500 shrink-0" />
                <a href={`mailto:${advisorData.email}`} className="font-mono hover:text-cyan-500">
                  {advisorData.email}
                </a>
              </div>
            </div>

            <a
              href={advisorData.thuPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-cyan-500 transition"
            >
              <span>{t('清华大学物理系官方主页', 'Official Tsinghua Faculty Page')}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Right Detailed CV Column */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2">
                {t('研究简介', 'Research Overview')}
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {lang === 'zh' ? advisorData.bioZh : advisorData.bioEn}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(lang === 'zh' ? advisorData.researchInterestsZh : advisorData.researchInterestsEn).map((r) => (
                  <span
                    key={r}
                    className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-700 dark:text-cyan-300"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Education & Experience */}
              <div className="space-y-4">
                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white mb-2">
                    <GraduationCap className="h-4 w-4 text-indigo-500" />
                    <span>{t('教育与工作经历', 'Education & Career')}</span>
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                    {advisorData.experience.slice(0, 5).map((e) => (
                      <li key={e.period} className="flex gap-2">
                        <span className="font-mono text-cyan-600 dark:text-cyan-400 shrink-0">{e.period}</span>
                        <span>{lang === 'zh' ? e.zh : e.en}</span>
                      </li>
                    ))}
                    {advisorData.education.map((ed) => (
                      <li key={ed.period} className="flex gap-2">
                        <span className="font-mono text-purple-600 dark:text-purple-400 shrink-0">{ed.period}</span>
                        <span>{lang === 'zh' ? ed.zh : ed.en}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Awards & Courses */}
              <div className="space-y-4">
                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white mb-2">
                    <Award className="h-4 w-4 text-amber-500" />
                    <span>{t('荣誉与奖励', 'Honors & Awards')}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {advisorData.awards.map((a) => (
                      <li key={a.year + a.zh} className="flex gap-2">
                        <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">{a.year}</span>
                        <span>{lang === 'zh' ? a.zh : a.en}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white mb-2">
                    <BookOpen className="h-4 w-4 text-emerald-500" />
                    <span>{t('主讲课程', 'Teaching')}</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {advisorData.courses.map((c) => (
                      <li key={c.zh} className="flex items-center justify-between gap-2">
                        <span>{lang === 'zh' ? c.zh : c.en}</span>
                        <span className="font-mono text-[11px] text-slate-400">{c.period}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RESEARCH CONSTELLATION / GALAXY MAP */}
      <section className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Orbit className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('课题组研究方向与成员星系图谱', 'ENPG Research Constellation & Member Roles')}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
            {t(
              '五大核心方向化作恒星，课题组成员化作行星，延伸或理论课题作为行星周围公转的卫星，已毕业校友以小行星轨道相连。将鼠标移至恒星或行星即可动态点亮分工连线。',
              'Five core research directions shine as stars, group members orbit as planets, secondary theoretical/ML topics revolve as satellites, and alumni connect as minor planets. Hover any star or planet to highlight collaboration links.'
            )}
          </p>
        </div>
        <ResearchGalaxyMap />
      </section>

      {/* TEAM MEMBERS GRID (Current Members + Dedicated Alumni Section) */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t('课题组成员', 'Group Members')}
          </h2>

          <div className="flex flex-wrap gap-2">
            {(['all', 'postdoc', 'phd', 'alumni'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  roleFilter === r
                    ? 'bg-[#660874] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {r === 'all'
                  ? t('全部成员', 'All')
                  : lang === 'zh'
                  ? roleLabels[r].zh
                  : roleLabels[r].en}
              </button>
            ))}
          </div>
        </div>

        {/* Active Members (Postdocs & Current Graduate Students) */}
        {visibleActiveMembers.length > 0 && (
          <div className="space-y-4">
            {roleFilter === 'all' && (
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                {t('博士后与在读研究生', 'Postdocs & Graduate Students')}
                <span className="ml-2 text-xs font-mono font-normal text-slate-400">
                  ({visibleActiveMembers.length})
                </span>
              </h3>
            )}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleActiveMembers.map(renderMemberCard)}
            </div>
          </div>
        )}

        {/* Dedicated Alumni Section below */}
        {visibleAlumniMembers.length > 0 && (
          <div
            className={`space-y-4 ${
              visibleActiveMembers.length > 0
                ? 'pt-8 border-t border-slate-200 dark:border-slate-800'
                : ''
            }`}
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                {t('已毕业校友', 'Alumni')}
                <span className="ml-2 text-xs font-mono font-normal text-slate-400">
                  ({visibleAlumniMembers.length})
                </span>
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleAlumniMembers.map(renderMemberCard)}
            </div>
          </div>
        )}
      </section>

      {/* JOIN US / POSTDOC RECRUITMENT SECTION (Single-layer, 1px dividers, no nested cards) */}
      <section id="join-us" className="rounded-2xl glass-panel p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <Briefcase className="h-3.5 w-3.5" />
              <span>{postdocRecruitment.date}</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {lang === 'zh' ? postdocRecruitment.titleZh : postdocRecruitment.titleEn}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? postdocRecruitment.focusZh : postdocRecruitment.focusEn}
            </p>
          </div>

          <a
            href={postdocRecruitment.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#660874] hover:bg-[#52065d] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white px-4 py-2 text-xs font-medium text-white transition-colors shrink-0 self-start"
          >
            <span>{t('查看官方招聘公告', 'Official Notice')}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              {t('一、研究方向与岗位职责（CEE 谱仪）', '1. Research Focus & Responsibilities (CEE)')}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {(lang === 'zh' ? postdocRecruitment.dutiesZh : postdocRecruitment.dutiesEn).map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
              {t('二、应聘条件与聘期待遇', '2. Qualifications & Support')}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {(lang === 'zh' ? postdocRecruitment.requirementsZh : postdocRecruitment.requirementsEn).map((r) => (
                <li key={r} className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
            <p className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {lang === 'zh' ? postdocRecruitment.termsZh : postdocRecruitment.termsEn}
            </p>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <div className="font-semibold text-slate-900 dark:text-white">
            {t(
              `申请方式：将个人简历、研究陈述（2–3 页）合并为 PDF 发至 ${postdocRecruitment.contactNameZh}`,
              `How to Apply: Send CV & 2–3 page research statement (single PDF) to ${postdocRecruitment.contactNameEn}`
            )}
          </div>
          <div className="font-mono text-xs text-slate-600 dark:text-slate-300">
            Email:{' '}
            <a href={`mailto:${postdocRecruitment.contactEmail}`} className="text-[#660874] dark:text-white underline font-semibold">
              {postdocRecruitment.contactEmail}
            </a>{' '}
            · {t('合作导师', 'Advisor')}: {lang === 'zh' ? postdocRecruitment.advisorZh : postdocRecruitment.advisorEn} · {t('邮件主题注明', 'Subject')}: “{postdocRecruitment.subjectHint}”
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            {t(
              '同时欢迎对实验核物理、探测器硬件、FPGA 电子学、Geant4 模拟与机器学习分析感兴趣的保研/直博生及本科生联系肖志刚教授（xiaozg@tsinghua.edu.cn）。',
              'Prospective Ph.D. students and undergraduates interested in nuclear experiments, detectors, FPGA/DAQ, Geant4, or ML may contact Prof. Zhigang Xiao (xiaozg@tsinghua.edu.cn).'
            )}
          </div>
        </div>
      </section>

      {/* Mobile Tap Member Profile Modal */}
      {mobileModalMember && (
        <div
          className="fixed inset-0 z-50 md:hidden flex items-center justify-center bg-slate-950/75 p-4"
          onClick={() => setMobileModalMember(null)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-cyan-500/30 p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setMobileModalMember(null)}
              className="absolute right-3 top-3 rounded-full bg-slate-900/70 p-1.5 text-white"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
            {mobileModalMember.photo ? (
              <img
                src={mobileModalMember.photo}
                alt={mobileModalMember.nameEn}
                className="w-full h-56 rounded-xl object-cover"
              />
            ) : (
              <div
                className={`w-full h-32 rounded-xl bg-gradient-to-br ${mobileModalMember.accentColor} flex flex-col items-center justify-center text-white`}
              >
                <span className="text-3xl font-bold">{mobileModalMember.nameZh}</span>
                <span className="text-xs font-mono opacity-85">{mobileModalMember.nameEn}</span>
              </div>
            )}
            <div className="font-bold text-lg text-slate-900 dark:text-white">
              {lang === 'zh' ? mobileModalMember.nameZh : mobileModalMember.nameEn}{' '}
              <span className="text-xs font-mono text-slate-400">
                {lang === 'zh' ? mobileModalMember.nameEn : mobileModalMember.nameZh}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {lang === 'zh' ? mobileModalMember.focusZh : mobileModalMember.focusEn}
            </p>
            {mobileModalMember.homepage && (
              <a
                href={mobileModalMember.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <span>{t('访问个人主页', 'Visit Homepage')}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      )}

      <FireworksEasterEgg open={showEasterEgg} onClose={() => setShowEasterEgg(false)} />
    </div>
  );
};
