import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Member } from '../../data/members';

interface MemberModalProps {
  member: Member;
  onClose: () => void;
}

export const MemberModal: React.FC<MemberModalProps> = ({ member, onClose }) => {
  const { lang, t } = useApp();

  return (
    <div
      className="fixed inset-0 z-50 md:hidden flex items-center justify-center bg-slate-950/75 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-cyan-500/30 p-4 shadow-2xl space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full bg-slate-900/70 p-1.5 text-white"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        {member.photo ? (
          <img
            src={member.photo}
            alt={member.nameEn}
            loading="lazy"
            decoding="async"
            className="w-full h-56 rounded-xl object-cover"
          />
        ) : (
          <div
            className={`w-full h-32 rounded-xl bg-gradient-to-br ${member.accentColor} flex flex-col items-center justify-center text-white`}
          >
            <span className="text-3xl font-bold">{member.nameZh}</span>
            <span className="text-xs font-mono opacity-85">{member.nameEn}</span>
          </div>
        )}
        <div className="font-bold text-lg text-slate-900 dark:text-white">
          {lang === 'zh' ? member.nameZh : member.nameEn}{' '}
          <span className="text-xs font-mono text-slate-400">
            {lang === 'zh' ? member.nameEn : member.nameZh}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {lang === 'zh' ? member.focusZh : member.focusEn}
        </p>
        {member.homepage && (
          <a
            href={member.homepage}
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
  );
};
