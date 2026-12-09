import React, { useRef, useState } from 'react';
import { Award, BookOpen, ExternalLink, GraduationCap, Mail, MapPin, Phone, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { advisorData } from '../data/advisor';
import { membersData, Member, MemberRole } from '../data/members';
import { FireworksEasterEgg } from '../components/FireworksEasterEgg';

export const PeoplePage: React.FC = () => {
  const { lang, t } = useApp();
  const [roleFilter, setRoleFilter] = useState<'all' | MemberRole>('all');
  const [hoveredMember, setHoveredMember] = useState<string | null>(null);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const xuClicksRef = useRef<{ count: number; lastTs: number }>({ count: 0, lastTs: 0 });

  const handleAvatarClick = (memberId: string) => {
    if (memberId !== 'xu-junhuai') return;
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
      setShowEasterEgg(true);
    }
  };

  const roleLabels: Record<MemberRole, { zh: string; en: string }> = {
    postdoc: { zh: '博士后 / 助理研究员', en: 'Postdocs & Fellows' },
    phd: { zh: '在读研究生', en: 'Graduate Students' },
    master: { zh: '硕士生 / 本科生', en: 'Master & Undergrads' },
    alumni: { zh: '毕业校友', en: 'Alumni' },
  };

  const filtered =
    roleFilter === 'all'
      ? membersData
      : membersData.filter((m) => m.role === roleFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-14">
      {/* Header */}
      <div className="space-y-3">
        <div className="text-xs font-mono uppercase tracking-widest text-cyan-600 dark:text-cyan-400">
          ENPG · TEAM &amp; FACULTY
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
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

      {/* TEAM MEMBERS GRID */}
      <section className="space-y-6">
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
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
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

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((m: Member) => {
            const isHoverOpen = hoveredMember === m.id;
            return (
              <div
                key={m.id}
                className="relative rounded-2xl glass-panel p-5 hover:border-cyan-500/40 transition flex flex-col justify-between"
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
                          onClick={() => handleAvatarClick(m.id)}
                          className="h-14 w-14 rounded-xl object-cover border-2 border-cyan-500/30 cursor-pointer hover:scale-105 hover:border-cyan-500 transition-transform shadow-sm select-none"
                        />
                      ) : (
                        <div
                          className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${m.accentColor} text-white font-bold text-lg shadow-md cursor-pointer hover:scale-105 transition-transform`}
                        >
                          {m.nameZh.slice(0, 2)}
                        </div>
                      )}

                      {/* Hover Large Avatar & Extended Bio Card */}
                      {isHoverOpen && (
                        <div className="absolute left-0 top-16 z-40 w-80 sm:w-96 rounded-2xl bg-white dark:bg-slate-900 border border-cyan-500/35 shadow-2xl shadow-slate-900/25 p-4 animate-in fade-in zoom-in-95 duration-150">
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
                                className={`w-full h-32 rounded-xl bg-gradient-to-br ${m.accentColor} flex flex-col items-center justify-center text-white shadow-inner`}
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
                                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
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

                              <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 dark:border-slate-800">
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
                                    className="inline-flex items-center gap-1 rounded-md bg-cyan-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-cyan-500 transition"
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
                      <div className="mt-0.5 text-xs text-cyan-600 dark:text-cyan-400">
                        {lang === 'zh' ? roleLabels[m.role].zh : roleLabels[m.role].en}
                        {m.year ? ` · ${m.year}` : ''}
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

                <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {m.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[10px] font-mono text-slate-600 dark:text-slate-300"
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
                      className="inline-flex items-center gap-1 text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline shrink-0"
                    >
                      <span>Web</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <FireworksEasterEgg open={showEasterEgg} onClose={() => setShowEasterEgg(false)} />
    </div>
  );
};
