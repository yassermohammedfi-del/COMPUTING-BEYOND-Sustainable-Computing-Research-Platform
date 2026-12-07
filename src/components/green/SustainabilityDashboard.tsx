import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileText } from 'lucide-react';
import { useApp } from '../../contexts/AppContext.tsx';
import { calculateGreenAudit } from '../../lib/greenComputeEngine.ts';
import { SavedGreenAuditRow } from './GreenInitiativeCalculator.tsx';
import { SourceReferenceBar } from '../SourceReferenceBar.tsx';

type TimeHorizon = 'daily' | 'monthly' | 'term' | 'annual';

export interface GreenDashboardMetrics {
  auditCount: number;
  measuredAuditCount: number;
  totalDevices: number;
  totalAnnualKwh: number;
  totalOptimizedAnnualKwh: number;
  totalSavedAnnualKwh: number;
  totalAnnualCost: number;
  totalSavedAnnualCost: number;
  improvementPct: number;
  challengeEntryCount: number;
  uniqueChallengeParticipants: number;
  uniqueSurveyParticipants: number;
  totalInitiativeParticipants: number;
}

interface Props {
  audits: SavedGreenAuditRow[];
  metrics: GreenDashboardMetrics;
}

const HORIZON_FACTORS: Record<TimeHorizon, { ar: string; en: string; divisorOfYear: number }> = {
  daily: { ar: 'يومي', en: 'Daily', divisorOfYear: 1 / 180 },
  monthly: { ar: 'شهري (÷12)', en: 'Monthly', divisorOfYear: 1 / 12 },
  term: { ar: 'فصل دراسي (50%)', en: 'School Term (50%)', divisorOfYear: 0.5 },
  annual: { ar: 'سنوي (100%)', en: 'Annual (100%)', divisorOfYear: 1 },
};

const REFERENCE_SCHOOL_ROWS = [
  {
    id: 'ref-lab-1',
    labNameAr: 'معمل الحاسب الآلي (نموذج استرشادي)',
    labNameEn: 'Computer Lab (Reference Model)',
    deviceCategory: 'desktop',
    deviceCount: 25,
    avgWatts: 120,
    dailyHours: 6,
    annualDays: 180,
    tariffPerKwh: 1.6,
    reductionPct: 30,
  },
  {
    id: 'ref-monitors',
    labNameAr: 'شاشات العرض والفصول الذكية (نموذج استرشادي)',
    labNameEn: 'Classroom Monitors (Reference Model)',
    deviceCategory: 'monitor',
    deviceCount: 25,
    avgWatts: 30,
    dailyHours: 6,
    annualDays: 180,
    tariffPerKwh: 1.6,
    reductionPct: 35,
  },
  {
    id: 'ref-server',
    labNameAr: 'خادم الشبكة المدرسية المحلي (نموذج استرشادي)',
    labNameEn: 'School Local Server (Reference Model)',
    deviceCategory: 'server',
    deviceCount: 1,
    avgWatts: 340,
    dailyHours: 10,
    annualDays: 220,
    tariffPerKwh: 1.6,
    reductionPct: 25,
  },
];

export const SustainabilityDashboard: React.FC<Props> = ({ audits, metrics }) => {
  const { lang, navigateTo, siteConfig } = useApp();
  const [horizon, setHorizon] = useState<TimeHorizon>('annual');

  const factor = HORIZON_FACTORS[horizon].divisorOfYear;
  const usingReferenceModel = audits.length === 0;

  const displayRows = useMemo(() => {
    if (!usingReferenceModel) {
      return audits.map((a) => ({
        id: String(a.id),
        labName: a.labName,
        deviceCategory: a.deviceCategory,
        deviceCount: a.deviceCount,
        avgWatts: a.avgWatts,
        dailyHours: a.dailyHours,
        annualDays: a.annualDays,
        reductionPct: a.reductionPct,
        isMeasured: a.isMeasured,
        computed: a.computed,
      }));
    }
    return REFERENCE_SCHOOL_ROWS.map((r) => ({
      id: r.id,
      labName: lang === 'ar' ? r.labNameAr : r.labNameEn,
      deviceCategory: r.deviceCategory,
      deviceCount: r.deviceCount,
      avgWatts: r.avgWatts,
      dailyHours: r.dailyHours,
      annualDays: r.annualDays,
      reductionPct: r.reductionPct,
      isMeasured: false,
      computed: calculateGreenAudit({
        deviceCount: r.deviceCount,
        avgWatts: r.avgWatts,
        dailyHours: r.dailyHours,
        annualDays: r.annualDays,
        tariffPerKwh: r.tariffPerKwh,
        reductionPct: r.reductionPct,
      }),
    }));
  }, [audits, usingReferenceModel, lang]);

  const effectiveMetrics = useMemo(() => {
    if (!usingReferenceModel) return metrics;
    const totalDevices = displayRows.reduce((s, r) => s + r.deviceCount, 0);
    const totalAnnualKwh = Number(displayRows.reduce((s, r) => s + r.computed.annualKwh, 0).toFixed(1));
    const totalOptimizedAnnualKwh = Number(
      displayRows.reduce((s, r) => s + r.computed.optimizedAnnualKwh, 0).toFixed(1)
    );
    const totalSavedAnnualKwh = Number((totalAnnualKwh - totalOptimizedAnnualKwh).toFixed(1));
    const totalSavedAnnualCost = Number(
      displayRows.reduce((s, r) => s + r.computed.savedAnnualCost, 0).toFixed(1)
    );
    const improvementPct =
      totalAnnualKwh > 0 ? Math.round((totalSavedAnnualKwh / totalAnnualKwh) * 100) : 0;

    return {
      ...metrics,
      auditCount: displayRows.length,
      totalDevices,
      totalAnnualKwh,
      totalOptimizedAnnualKwh,
      totalSavedAnnualKwh,
      totalSavedAnnualCost,
      improvementPct,
    };
  }, [usingReferenceModel, displayRows, metrics]);

  const scaled = useMemo(
    () => ({
      baselineKwh: Number((effectiveMetrics.totalAnnualKwh * factor).toFixed(1)),
      optimizedKwh: Number((effectiveMetrics.totalOptimizedAnnualKwh * factor).toFixed(1)),
      savedKwh: Number((effectiveMetrics.totalSavedAnnualKwh * factor).toFixed(1)),
      savedCost: Number((effectiveMetrics.totalSavedAnnualCost * factor).toFixed(1)),
    }),
    [effectiveMetrics, factor]
  );

  const comparisonChart = [
    {
      label: lang === 'ar' ? 'قبل الترشيد' : 'Before Optimization',
      kwh: scaled.baselineKwh,
    },
    {
      label: lang === 'ar' ? 'بعد الترشيد' : 'After Optimization',
      kwh: scaled.optimizedKwh,
    },
  ];

  const handleExportCsv = () => {
    const header = [
      'LabName',
      'Category',
      'Devices',
      'AvgWatts',
      'DailyHours',
      'AnnualDays',
      'BaselineAnnualKwh',
      'OptimizedAnnualKwh',
      'SavedAnnualKwh',
      'SavedAnnualCost',
      'Classification',
    ];
    const rows = displayRows.map((a) => [
      `"${a.labName.replace(/"/g, '""')}"`,
      a.deviceCategory,
      a.deviceCount,
      a.avgWatts,
      a.dailyHours,
      a.annualDays,
      a.computed.annualKwh,
      a.computed.optimizedAnnualKwh,
      a.computed.savedAnnualKwh,
      a.computed.savedAnnualCost,
      a.isMeasured ? 'Measured' : 'ReferenceModel',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `green-compute-dashboard-${horizon}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold text-[#78918A]">
            SCHOOL SUSTAINABILITY DASHBOARD · INSTITUTIONAL SUMMARY
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? `لوحة استدامة الإدارة المدرسية — ${siteConfig.schoolNameAr}`
              : `School Sustainability Dashboard — ${siteConfig.schoolNameEn}`}
          </h2>
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {usingReferenceModel
              ? lang === 'ar'
                ? 'تعرض نموذجًا استرشاديًا قياسيًا لوحدات المدرسة (25 جهازًا مكتبيًا + 25 شاشة + خادم محلي) لبيان جدوى الترشيد.'
                : 'Displays a standardized institutional reference scenario (25 desktops + 25 monitors + 1 local server) demonstrating conservation impact.'
              : lang === 'ar'
                ? `ملخص تجميعي للدراسات المسجلة (${effectiveMetrics.auditCount} دراسات معامل).`
                : `Aggregates recorded facility studies (${effectiveMetrics.auditCount} lab audits).`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Horizon Filter */}
          <div className="flex overflow-x-auto rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] p-1">
            {(Object.keys(HORIZON_FACTORS) as TimeHorizon[]).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`min-h-[36px] rounded-sm px-3 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  horizon === h
                    ? 'bg-[#40566B] text-white'
                    : 'text-[#565F66] dark:text-[#A4AAB0] hover:text-[#252B30]'
                }`}
              >
                {lang === 'ar' ? HORIZON_FACTORS[h].ar : HORIZON_FACTORS[h].en}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-3.5 py-2 text-xs font-semibold text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#78918A]" />
            <span>{lang === 'ar' ? 'تصدير CSV' : 'Export CSV'}</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('report')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded bg-[#40566B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#334658] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{lang === 'ar' ? 'فتح التقرير الرسمي PDF' : 'Official PDF Report'}</span>
          </button>
        </div>
      </div>

      {/* Institutional Metrics Table + KPI Ledger */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-1">
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'إجمالي الطاقة التقديرية' : 'Total Estimated Energy'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
            {scaled.baselineKwh.toLocaleString()} kWh
          </p>
        </div>

        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-1">
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'الطاقة الممكن توفيرها' : 'Potential Energy Saved'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#78918A] tabular-nums">
            {scaled.savedKwh.toLocaleString()} kWh
          </p>
        </div>

        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-1">
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'نسبة التحسن المجمعة' : 'Aggregate Improvement'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#40566B] dark:text-[#C18B61] tabular-nums">
            {effectiveMetrics.improvementPct}%
          </p>
        </div>

        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-1">
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'التكلفة المحتمل توفيرها' : 'Potential Cost Saved'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#C18B61] tabular-nums">
            {scaled.savedCost.toLocaleString()}
          </p>
        </div>

        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-1">
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'الأجهزة التي شملتها الدراسة' : 'Devices Covered in Study'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
            {effectiveMetrics.totalDevices.toLocaleString()}
          </p>
        </div>

        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-1">
          <p className="text-xs text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'نطاقات المدرسة المشمولة' : 'Facility Units Analyzed'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#40566B] dark:text-[#C18B61] tabular-nums">
            {effectiveMetrics.auditCount}
          </p>
        </div>
      </div>

      {/* Before vs. After Chart + Reference/Audits Breakdown Table */}
      <div className="grid gap-8 lg:grid-cols-12">
        <figure className="space-y-3 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6 lg:col-span-5">
          <h3 className="text-base font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar' ? 'مقارنة ما قبل الترشيد وما بعده (kWh)' : 'Before vs. After Optimization (kWh)'}
          </h3>
          <div className="h-60 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonChart} margin={{ top: 10, right: 16, left: 4, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="label" stroke="#565F66" fontSize={11} />
                <YAxis stroke="#40566B" fontSize={11} unit=" kWh" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#D8D3C8',
                    color: '#252B30',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="kwh" name="Energy (kWh)" fill="#78918A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>

        <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6 lg:col-span-7 space-y-3">
          <h3 className="text-base font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar' ? 'جدول تفصيل وحدات المدرسة المشمولة بالدراسة' : 'School Units Energy Breakdown Ledger'}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-start text-xs">
              <thead className="border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] text-[#565F66] dark:text-[#A4AAB0]">
                <tr>
                  <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'المعمل / الوحدة' : 'Facility Unit'}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'الأجهزة' : 'Devices'}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'الحالي (kWh)' : 'Baseline'}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'الوفر (kWh)' : 'Savings'}</th>
                  <th className="px-3 py-2.5 text-start font-semibold">{lang === 'ar' ? 'التصنيف' : 'Type'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
                {displayRows.map((row) => (
                  <tr key={row.id}>
                    <td className="px-3 py-2.5 font-semibold text-[#252B30] dark:text-[#EAE6DD]">{row.labName}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">{row.deviceCount}</td>
                    <td className="px-3 py-2.5 font-mono tabular-nums">
                      {(row.computed.annualKwh * factor).toFixed(1)}
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-[#78918A] tabular-nums">
                      {(row.computed.savedAnnualKwh * factor).toFixed(1)} ({row.reductionPct}%)
                    </td>
                    <td className="px-3 py-2.5 text-[#565F66] dark:text-[#A4AAB0]">
                      {row.isMeasured
                        ? lang === 'ar'
                          ? 'قياس فعلي'
                          : 'Measured'
                        : lang === 'ar'
                          ? 'استرشادي'
                          : 'Reference'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <SourceReferenceBar
        sources={[
          { label: 'ENERGY STAR School IT Guidelines', url: 'https://www.energystar.gov/products/low_carbon_it_campaign/put_your_computers_sleep' },
          { label: 'LBNL Equipment Power Studies', url: 'https://eta-publications.lbl.gov/publications/2024-united-states-data-center-energy' },
        ]}
        note={
          lang === 'ar'
            ? `تاريخ الاطلاع: ${siteConfig.referenceAccessDate}`
            : `Accessed: ${siteConfig.referenceAccessDate}`
        }
      />
    </div>
  );
};
