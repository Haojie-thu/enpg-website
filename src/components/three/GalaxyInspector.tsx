import React from 'react';
import { Compass } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { advisorData } from '../../data/advisor';
import {
  Member,
  membersData,
  ResearchDomainId,
  researchDomainStars,
  ResearchDomainStar,
} from '../../data/members';
import { ALUMNI_BODY_MAP, ALUMNI_KIND_LABEL } from './galaxyProcedural';
import { PLANET_VISUALS, SelectionTarget } from './galaxyConfig';

interface GalaxyInspectorProps {
  selectedGalaxy: boolean;
  selectedStar: ResearchDomainStar | null;
  selectedMember: Member | null;
  selectedSatellite: { labelZh: string; labelEn: string } | null;
  starMap: Map<ResearchDomainId, ResearchDomainStar>;
  locked: SelectionTarget | null;
  onHover: (target: SelectionTarget | null) => void;
  onLock: (target: SelectionTarget | null) => void;
}

export const GalaxyInspector: React.FC<GalaxyInspectorProps> = ({
  selectedGalaxy,
  selectedStar,
  selectedMember,
  selectedSatellite,
  starMap,
  locked,
  onHover,
  onLock,
}) => {
  const { lang, t } = useApp();

  const starActiveMembers = selectedStar
    ? membersData.filter((m) => m.role !== 'alumni' && m.projects.includes(selectedStar.id))
    : [];
  const starAlumniMembers = selectedStar
    ? membersData.filter((m) => m.role === 'alumni' && m.projects.includes(selectedStar.id))
    : [];
  const selectedAlumniKind =
    selectedMember?.role === 'alumni' ? ALUMNI_BODY_MAP[selectedMember.id] ?? 'whiteDwarf' : null;

  return (
    <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between bg-white dark:bg-slate-950">
      {selectedGalaxy ? (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300 shrink-0" />
              <span>{t('课题组核心（PI）', 'Principal Investigator')}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'zh' ? advisorData.nameZh : advisorData.nameEn}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'zh' ? advisorData.titleZh : advisorData.titleEn}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {t('统筹研究方向', 'Research Leadership')}
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {t(
                '领衔清华大学物理系实验核物理课题组（ENPG），统筹 CSHINE 费米能区重离子谱仪、CEE 低温高密外靶实验（MWDC/TPC）、深海与大气海洋中微子探测，以及日本理化所 SAMURAI 与美国 RHIC-STAR 国际合作研究。',
                'Principal Investigator of ENPG at Tsinghua University, leading CSHINE, CEE (MWDC/TPC), atmospheric & deep-sea neutrino detection, and RIKEN SAMURAI / RHIC-STAR international collaborations.'
              )}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
            {researchDomainStars.map((s) => {
              const activeCount = membersData.filter(
                (m) => m.role !== 'alumni' && m.projects.includes(s.id)
              ).length;
              return (
                <button
                  key={s.id}
                  onClick={() => onLock({ type: 'star', id: s.id })}
                  className="w-full py-2 flex items-center justify-between text-left hover:text-[#660874] dark:hover:text-purple-300 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                    <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {t(`${activeCount} 位在研成员`, `${activeCount} active`)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : selectedStar ? (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: selectedStar.color }}
              />
              <span>{t('研究领域恒星', 'Research Domain Star')}</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'zh' ? selectedStar.nameZh : selectedStar.nameEn}
            </h3>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {lang === 'zh' ? selectedStar.subtitleZh : selectedStar.subtitleEn}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {t(`在研负责成员（${starActiveMembers.length}）`, `Active Members (${starActiveMembers.length})`)}
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 max-h-[250px] overflow-y-auto pr-1">
              {starActiveMembers.map((m) => (
                <div key={m.id} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <span>{lang === 'zh' ? m.nameZh : m.nameEn}</span>
                    <span className="font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
                      {m.role === 'postdoc' ? t('博士后', 'Postdoc') : m.year || 'Ph.D.'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {lang === 'zh' ? m.focusZh : m.focusEn}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {starAlumniMembers.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {t(`相关已毕业校友（${starAlumniMembers.length}）`, `Alumni (${starAlumniMembers.length})`)}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {starAlumniMembers.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => onLock({ type: 'planet', id: a.id })}
                    className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300 hover:text-[#660874] dark:hover:text-purple-300 transition-colors"
                  >
                    {lang === 'zh' ? a.nameZh : a.nameEn}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : selectedMember ? (
        <div className="space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{
                  backgroundColor: selectedSatellite
                    ? '#fbbf24'
                    : selectedMember.role === 'alumni'
                    ? '#7dd3fc'
                    : PLANET_VISUALS[selectedMember.id]?.atmoColor ?? '#38bdf8',
                }}
              />
              <span>
                {selectedSatellite
                  ? t('延伸方向卫星课题', 'Satellite Research Topic')
                  : selectedMember.id === 'wang-yijie'
                  ? t('主要核心成员恒星', 'Core Member Star')
                  : selectedAlumniKind
                  ? lang === 'zh'
                    ? ALUMNI_KIND_LABEL[selectedAlumniKind].zh
                    : ALUMNI_KIND_LABEL[selectedAlumniKind].en
                  : selectedMember.projects.length > 1
                  ? t('跨方向核心成员', 'Multi-Domain Member')
                  : t('成员行星分工', 'Member Planet')}
              </span>
            </div>

            {selectedSatellite && (
              <div className="text-base font-bold text-amber-600 dark:text-amber-300">
                {lang === 'zh' ? selectedSatellite.labelZh : selectedSatellite.labelEn}
              </div>
            )}

            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'zh' ? selectedMember.nameZh : selectedMember.nameEn}{' '}
              <span className="text-xs font-mono font-normal text-slate-400">
                {lang === 'zh' ? selectedMember.nameEn : selectedMember.nameZh}
              </span>
            </h3>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {selectedMember.role === 'postdoc'
                ? t('博士后 / 助理研究员', 'Postdoc')
                : selectedMember.role === 'alumni'
                ? lang === 'zh'
                  ? selectedMember.currentPositionZh || '已毕业校友'
                  : selectedMember.currentPositionEn || 'Alumni'
                : selectedMember.year || t('在读博士', 'Ph.D. Student')}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {t('具体研究与分工', 'Responsibilities & Research')}
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {lang === 'zh' ? selectedMember.focusZh : selectedMember.focusEn}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {t('关联核心方向恒星', 'Connected Research Stars')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedMember.projects.map((pid) => {
                const st = starMap.get(pid);
                if (!st) return null;
                return (
                  <button
                    key={pid}
                    onClick={() => onLock({ type: 'star', id: pid })}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: st.color }} />
                    <span>{lang === 'zh' ? st.nameZh : st.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMember.satellites && selectedMember.satellites.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {t('环绕延伸方向卫星', 'Orbiting Satellite Topics')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedMember.satellites.map((sat, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-1 text-xs font-medium text-amber-700 dark:text-amber-300"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span>{lang === 'zh' ? sat.labelZh : sat.labelEn}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400">
            <Compass className="h-4 w-4" />
            <span>{t('课题组科研星系总览', 'ENPG 3D Research Galaxy')}</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('ENPG 3D 旋涡星系与五大方向图谱', 'ENPG 3D Spiral Galaxy & Five Core Directions')}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {t(
              '中央 3D 旋涡大星系为肖志刚教授领衔的课题组核心，四周五颗恒星（CSHINE、CEE、海洋中微子、SAMURAI、STAR）沿星系轨道极缓慢公转，在研成员行星、延伸课题卫星及往届校友星体（白矮星、脉冲星、蟹状星云、深空飞船与轨道空间站等）环绕其间。拖拽画面可 360° 俯仰观察。',
              'Prof. Zhigang Xiao anchors the central 3D spiral galaxy surrounded by five slowly revolving domain stars (CSHINE, CEE, Deep-Sea Neutrino, SAMURAI, STAR), member planets, satellites, and diverse alumni celestial bodies.'
            )}
          </p>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
            {researchDomainStars.map((s) => {
              const activeCount = membersData.filter(
                (m) => m.role !== 'alumni' && m.projects.includes(s.id)
              ).length;
              const alumniCount = membersData.filter(
                (m) => m.role === 'alumni' && m.projects.includes(s.id)
              ).length;
              return (
                <button
                  key={s.id}
                  onMouseEnter={() => onHover({ type: 'star', id: s.id })}
                  onMouseLeave={() => onHover(null)}
                  onClick={() => onLock({ type: 'star', id: s.id })}
                  className="w-full py-2.5 flex items-center justify-between text-left hover:text-[#660874] dark:hover:text-purple-300 transition-colors"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span>{lang === 'zh' ? s.nameZh : s.nameEn}</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {t(`${activeCount} 在研`, `${activeCount} active`)}
                    {alumniCount > 0 ? ` · ${t(`${alumniCount} 校友`, `${alumniCount} alumni`)}` : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-400">
        {locked
          ? t('已锁定当前天体，点击空白处或“重置”恢复全景', 'Selection locked. Click empty space or Reset to restore.')
          : t('提示：拖拽旋转 3D 宇宙视角，悬停任意星体自动缓速聚焦', 'Tip: Drag to orbit in 3D; hover any body to slow & focus')}
      </div>
    </div>
  );
};
