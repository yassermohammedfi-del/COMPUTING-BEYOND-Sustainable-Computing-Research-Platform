import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { TeamMemberConfig, useApp } from '../contexts/AppContext.tsx';

const ResearcherSeal: React.FC<{ variant: 1 | 2 | 3 | 4 | 5; numberLabel: string }> = ({
  variant,
  numberLabel,
}) => {
  return (
    <div
      className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 56 56" className="h-full w-full">
        <rect
          x="4"
          y="4"
          width="48"
          height="48"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.14"
          strokeWidth="1"
        />
        {variant === 1 && (
          <g stroke="#40566B" strokeWidth="1" strokeOpacity="0.35" fill="none">
            <line x1="4" y1="16" x2="52" y2="16" />
            <line x1="16" y1="4" x2="16" y2="52" />
            <circle cx="42" cy="42" r="5" stroke="#C18B61" strokeOpacity="0.55" />
          </g>
        )}
        {variant === 2 && (
          <g stroke="#40566B" strokeWidth="1" strokeOpacity="0.35" fill="none">
            <rect x="12" y="12" width="32" height="32" />
            <line x1="28" y1="4" x2="28" y2="12" stroke="#78918A" strokeOpacity="0.65" />
            <line x1="28" y1="44" x2="28" y2="52" stroke="#78918A" strokeOpacity="0.65" />
          </g>
        )}
        {variant === 3 && (
          <g stroke="#40566B" strokeWidth="1" strokeOpacity="0.35" fill="none">
            <line x1="4" y1="40" x2="52" y2="40" />
            <polyline points="10,36 20,24 32,28 46,12" stroke="#C18B61" strokeOpacity="0.6" />
          </g>
        )}
        {variant === 4 && (
          <g stroke="#40566B" strokeWidth="1" strokeOpacity="0.35" fill="none">
            <line x1="14" y1="10" x2="14" y2="46" />
            <line x1="42" y1="10" x2="42" y2="46" />
            <line x1="14" y1="28" x2="42" y2="28" stroke="#78918A" strokeOpacity="0.65" />
          </g>
        )}
        {variant === 5 && (
          <g stroke="#40566B" strokeWidth="1" strokeOpacity="0.35" fill="none">
            <rect x="10" y="10" width="14" height="14" />
            <rect x="32" y="32" width="14" height="14" />
            <line x1="24" y1="17" x2="39" y2="32" stroke="#C18B61" strokeOpacity="0.6" />
          </g>
        )}
      </svg>
      <span className="absolute font-mono text-sm font-bold tabular-nums text-[#252B30] dark:text-[#EAE6DD]">
        {numberLabel}
      </span>
    </div>
  );
};

const MemberProfileCard: React.FC<{ member: TeamMemberConfig }> = ({ member }) => {
  const { lang, navigateTo, siteConfig } = useApp();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <article className="flex h-full flex-col justify-between rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
      <div className="space-y-4">
        {/* Identity Header */}
        <div className="flex items-center gap-4 border-b border-[#E5E0D6] dark:border-[#2C333B] pb-4">
          <ResearcherSeal variant={member.sealVariant} numberLabel={member.numberLabel} />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
              <span className="font-mono font-semibold text-[#40566B] dark:text-[#C18B61] tabular-nums">
                {member.catalogCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'ar' ? siteConfig.teamNameAr : siteConfig.teamNameEn}</span>
            </div>
            <h3
              dir="rtl"
              className="text-lg font-bold tracking-tight text-[#252B30] dark:text-[#EAE6DD]"
            >
              {lang === 'ar' ? member.nameAr : `${member.nameAr} · ${member.nameEn}`}
            </h3>
          </div>
        </div>

        {/* Assigned Task & Contribution */}
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#40566B] dark:text-[#C18B61]">
            {member.roleTitle[lang]}
          </p>
          <p className="text-xs leading-6 text-[#565F66] dark:text-[#B8BEC4]">
            {member.workSummary[lang]}
          </p>
        </div>
      </div>

      {/* Footer Link to Assigned Chapter */}
      <div className="mt-5 flex items-center justify-between border-t border-[#E5E0D6] dark:border-[#2C333B] pt-3.5 text-xs">
        <span className="font-mono text-[#78918A] tabular-nums">
          {lang === 'ar' ? `باحث ${member.numberLabel} / 05` : `Researcher ${member.numberLabel} / 05`}
        </span>
        <button
          type="button"
          onClick={() => navigateTo(member.chapterId)}
          className="inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[#40566B] dark:text-[#C18B61] hover:underline cursor-pointer whitespace-nowrap"
        >
          <span>{lang === 'ar' ? 'فتح المحور' : 'Open Chapter'}</span>
          <ArrowIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
};

export const ResearchTeamSection: React.FC = () => {
  const { lang, navigateTo, siteConfig } = useApp();
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      aria-labelledby="research-team-heading"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6"
    >
      <div className="flex flex-col gap-4 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
            <span className="font-mono font-semibold text-[#40566B] dark:text-[#C18B61]">
              {siteConfig.projectCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{lang === 'ar' ? siteConfig.teamNameAr : siteConfig.teamNameEn}</span>
          </div>
          <h2
            id="research-team-heading"
            className="text-2xl font-bold tracking-tight text-[#252B30] dark:text-[#EAE6DD]"
          >
            {lang === 'ar'
              ? `${siteConfig.teamNameAr} — توزيع المهام البحثية`
              : `${siteConfig.teamNameEn} — Assigned Research Team`}
          </h2>
          <p className="max-w-2xl text-sm leading-7 text-[#565F66] dark:text-[#B8BEC4]">
            {lang === 'ar'
              ? siteConfig.supervisorNoteAr
              : siteConfig.supervisorNoteEn}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('report')}
          className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-4 py-2 text-xs font-semibold text-[#40566B] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>{lang === 'ar' ? 'فتح التقرير الكامل للطباعة PDF' : 'Open Printable PDF Report'}</span>
          <ArrowIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 5-Member Editorial Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {siteConfig.members.map((member, index) => {
          const spanClass = index < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
          return (
            <div key={member.id} className={spanClass}>
              <MemberProfileCard member={member} />
            </div>
          );
        })}
      </div>
    </section>
  );
};
