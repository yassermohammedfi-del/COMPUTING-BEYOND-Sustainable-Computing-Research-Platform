import React, { useEffect, useState } from 'react';
import { BarChart3, Cpu, Leaf, Users } from 'lucide-react';
import { GreenTabId, useApp } from '../contexts/AppContext.tsx';
import {
  GreenInitiativeCalculator,
  SavedGreenAuditRow,
} from '../components/green/GreenInitiativeCalculator.tsx';
import {
  DataCenterDigitalTwin,
  SavedTwinSnapshotRow,
} from '../components/green/DataCenterDigitalTwin.tsx';
import {
  GreenDashboardMetrics,
  SustainabilityDashboard,
} from '../components/green/SustainabilityDashboard.tsx';
import {
  SavedChallengeRow,
  SchoolGreenChallenge,
} from '../components/green/SchoolGreenChallenge.tsx';
import { CustomSectionsRenderer } from '../components/CustomSectionsRenderer.tsx';

export interface GreenSummaryPayload {
  audits: SavedGreenAuditRow[];
  challenges: SavedChallengeRow[];
  twinSnapshots: SavedTwinSnapshotRow[];
  metrics: GreenDashboardMetrics;
}

const EMPTY_METRICS: GreenDashboardMetrics = {
  auditCount: 0,
  measuredAuditCount: 0,
  totalDevices: 0,
  totalAnnualKwh: 0,
  totalOptimizedAnnualKwh: 0,
  totalSavedAnnualKwh: 0,
  totalAnnualCost: 0,
  totalSavedAnnualCost: 0,
  improvementPct: 0,
  challengeEntryCount: 0,
  uniqueChallengeParticipants: 0,
  uniqueSurveyParticipants: 0,
  totalInitiativeParticipants: 0,
};

export const GreenComputePage: React.FC = () => {
  const { lang, greenTab, navigateTo, siteConfig } = useApp();
  const [summary, setSummary] = useState<GreenSummaryPayload>({
    audits: [],
    challenges: [],
    twinSnapshots: [],
    metrics: EMPTY_METRICS,
  });
  const [showMethodology, setShowMethodology] = useState(false);

  const loadSummary = async () => {
    try {
      const res = await fetch('/api/green/summary');
      if (res.ok) {
        const data = (await res.json()) as GreenSummaryPayload;
        if (data && data.metrics) {
          setSummary(data);
        }
      }
    } catch {
      // Keep current state silently
    }
  };

  useEffect(() => {
    void loadSummary();
  }, []);

  const handleSummaryUpdated = (next: unknown) => {
    const parsed = next as GreenSummaryPayload;
    if (parsed && parsed.metrics) {
      setSummary(parsed);
    }
  };

  const tabs: Array<{
    id: GreenTabId;
    ar: string;
    en: string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'initiative', ar: 'مبادرة المدرسة والحاسبة', en: 'School Lab Calculator', icon: Leaf },
    { id: 'twin', ar: 'التوأم الرقمي لمركز البيانات', en: 'Data Center Digital Twin', icon: Cpu },
    { id: 'dashboard', ar: 'لوحة الاستدامة والتقارير', en: 'Sustainability Dashboard', icon: BarChart3 },
    { id: 'challenge', ar: 'التحدي المدرسي الأخضر', en: 'School Green Challenge', icon: Users },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      {/* Institutional Initiative Header */}
      <header className="space-y-4 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
          <span className="font-mono font-semibold text-[#78918A]">
            GREEN COMPUTE · {siteConfig.projectCode}
          </span>
          <span aria-hidden="true">·</span>
          <span>{lang === 'ar' ? siteConfig.schoolNameAr : siteConfig.schoolNameEn}</span>
        </div>

        <h1 className="text-balance text-3xl font-bold text-[#252B30] dark:text-[#EAE6DD] sm:text-4xl">
          {lang === 'ar' ? siteConfig.greenInitiativeTitleAr : siteConfig.greenInitiativeTitleEn}
        </h1>

        <p className="max-w-4xl text-sm sm:text-base leading-8 text-[#565F66] dark:text-[#B8BEC4]">
          {lang === 'ar' ? siteConfig.greenObjectivesAr : siteConfig.greenObjectivesEn}
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setShowMethodology((prev) => !prev)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-3.5 py-1.5 text-xs font-semibold text-[#40566B] dark:text-[#C18B61] cursor-pointer"
          >
            <span>
              {showMethodology
                ? lang === 'ar'
                  ? 'إخفاء المنهجية والتوصيات'
                  : 'Hide Methodology & Policy'
                : lang === 'ar'
                  ? 'عرض المنهجية الرياضية والتوصيات المدرسية'
                  : 'View Equations Methodology & School Recommendations'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('report')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded bg-[#40566B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#334658] cursor-pointer"
          >
            <span>{lang === 'ar' ? 'استعراض التقرير الموحد PDF' : 'Open Unified PDF Report'}</span>
          </button>
        </div>

        {showMethodology && (
          <div className="grid gap-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-5 md:grid-cols-2">
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold text-[#40566B] dark:text-[#C18B61]">
                {lang === 'ar' ? 'منهجية الحساب والنمذجة' : 'Calculation & Simulation Methodology'}
              </h2>
              <p className="text-xs leading-7 text-[#565F66] dark:text-[#B8BEC4]">
                {lang === 'ar' ? siteConfig.greenMethodologyAr : siteConfig.greenMethodologyEn}
              </p>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xs font-bold text-[#78918A]">
                {lang === 'ar' ? 'التوصيات التنفيذية للإدارة المدرسية' : 'Institutional Recommendations'}
              </h2>
              <p className="whitespace-pre-line text-xs leading-7 text-[#565F66] dark:text-[#B8BEC4]">
                {lang === 'ar' ? siteConfig.greenRecommendationsAr : siteConfig.greenRecommendationsEn}
              </p>
            </div>
          </div>
        )}
      </header>

      {/* Module Navigation Strip */}
      <nav
        aria-label={lang === 'ar' ? 'أقسام مبادرة الحوسبة الخضراء' : 'Green Compute Modules'}
        className="grid grid-cols-2 gap-2 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] p-1.5 lg:grid-cols-4"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = greenTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo('green', tab.id)}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#40566B] text-white'
                  : 'text-[#565F66] dark:text-[#A4AAB0] hover:text-[#252B30] dark:hover:text-[#EAE6DD]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{tab[lang]}</span>
            </button>
          );
        })}
      </nav>

      {/* Active Interactive Module */}
      {greenTab === 'initiative' && <GreenInitiativeCalculator />}

      {greenTab === 'twin' && <DataCenterDigitalTwin />}

      {greenTab === 'dashboard' && (
        <SustainabilityDashboard audits={summary.audits} metrics={summary.metrics} />
      )}

      {greenTab === 'challenge' && <SchoolGreenChallenge />}

      {/* Custom CMS Sections placed on Green Compute */}
      <CustomSectionsRenderer placement="green" />
    </div>
  );
};
