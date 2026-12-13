import React from 'react';
import { ExternalLink, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Member, MemberRole } from '../../data/members';

export const ROLE_LABELS: Record<MemberRole, { zh: string; en: string }> = {
  postdoc: { zh: '博士后 / 助理研究员', en: 'Postdocs & Fellows' },
  phd: { zh: '在读研究生', en: 'Graduate Students' },
  master: { zh: '硕士生 / 本科生', en: 'Master & Undergrads' },
  alumni: { zh: '毕业校友', en: 'Alumni' },
};

export function getMemberAvatarText(nameZh: string): string {
  const trimmed = nameZh.trim();
  return trimmed.length >= 3 ? trimmed.slice(-2) : trimmed;
}

interface MemberCardProps {
  member: Member;
  isHoverOpen: boolean;
  onHoverChange: (id: string | null) => void;
  onAvatarClick: (member: Member) => void;
}

export const MemberCard: React.FC<MemberCardProps> = ({
  member: m,
  isHoverOpen,
  onHoverChange,
  onAvatarClick,
}) => {
  const { lang, t } = useApp();

  return (
    <div className="relative rounded-2xl glass-panel p-5 hover:border-slate-400 dark:hover:border-slate-600 transition flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-4">
          {/* Avatar with Hover Popover (Large Photo + Full Bio) */}
          <div
            className="relative shrink-0"
            onMouseEnter={() => onHoverChange(m.id)}
            onMouseLeave={() => onHoverChange(null)}
          >
            {m.photo ? (
              <img
                src={m.photo}
                alt={m.nameEn}
                loading="lazy"
                decoding="async"
                onClick={() => onAvatarClick(m)}
                className="h-14 w-14 rounded-xl object-cover border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-[#660874] transition-colors select-none"
              />
            ) : (
              <div
                onClick={() => onAvatarClick(m)}
                className={`flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${m.accentColor} text-white font-bold text-lg cursor-pointer select-none`}
              >
                {getMemberAvatarText(m.nameZh)}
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
                        loading="lazy"
                        decoding="async"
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
                        {lang === 'zh' ? ROLE_LABELS[m.role].zh : ROLE_LABELS[m.role].en}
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
                  : `${ROLE_LABELS[m.role].zh}${m.year ? ` · ${m.year}` : ''}`
                : `${ROLE_LABELS[m.role].en}${m.year ? ` · ${m.year}` : ''}`}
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
