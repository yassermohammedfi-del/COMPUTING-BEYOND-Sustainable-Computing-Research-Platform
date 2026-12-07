import React, { useEffect, useState } from 'react';
import { Download, FileText, Leaf, Printer } from 'lucide-react';
import { ChapterId, useApp } from '../contexts/AppContext.tsx';
import {
  ACCELERATOR_COMPARISON,
  DIGITAL_DEMAND_TIMELINE,
  PROCESSOR_ERAS,
  REFERENCES_LIST,
  SERVER_COMPARISON_SUMMARY,
  TRANSISTOR_GROWTH_DATA,
  US_DATACENTER_LBNL,
  t,
} from '../data/researchData.ts';
import type { GreenSummaryPayload } from './GreenComputePage.tsx';

interface SurveySummary {
  totalResponses: number;
  avgDailyCloudHours: number;
  avgConnectedDevices: number;
  avgEnergyAwareness: number;
  efficiencyPreferencePct: number;
}

export const PrintReportPage: React.FC = () => {
  const { lang, siteConfig, updateSiteConfig } = useApp();
  const [includeCover, setIncludeCover] = useState(true);
  const [includeChapters, setIncludeChapters] = useState(true);
  const [includeGreenCompute, setIncludeGreenCompute] = useState(true);
  const [includeSurvey, setIncludeSurvey] = useState(true);
  const [includeReferences, setIncludeReferences] = useState(true);
  const [surveySummary, setSurveySummary] = useState<SurveySummary | null>(null);
  const [greenSummary, setGreenSummary] = useState<GreenSummaryPayload | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/api/survey/summary').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/green/summary').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([surveyData, greenData]) => {
        if (!active) return;
        if (surveyData && typeof surveyData.totalResponses === 'number') {
          setSurveySummary(surveyData as SurveySummary);
        }
        if (greenData && greenData.metrics) {
          setGreenSummary(greenData as GreenSummaryPayload);
        }
      })
      .catch(() => {
        // Silent fallback in print view
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDownloadHtml = () => {
    const reportEl = document.getElementById('printable-monograph-sheet');
    if (!reportEl) return;

    const rawTitle =
      lang === 'ar'
        ? `${siteConfig.teamNameAr} — ${siteConfig.heroTitleAr}`
        : `${siteConfig.teamNameEn} — ${siteConfig.heroTitleEn}`;
    const docTitle = rawTitle
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    const htmlContent = `<!doctype html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <title>${docTitle}</title>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=IBM+Plex+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'IBM Plex Sans Arabic', 'IBM Plex Sans', sans-serif; color: #1d2226; background: #ffffff; margin: 32px auto; max-width: 920px; line-height: 1.75; font-size: 13px; }
    h1 { font-size: 24px; margin: 8px 0; }
    h2 { font-size: 18px; border-bottom: 1px solid #d8d3c8; padding-bottom: 6px; margin-top: 28px; color: #252b30; }
    h3 { font-size: 15px; margin-top: 16px; color: #40566b; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 12px; }
    th, td { border: 1px solid #d8d3c8; padding: 7px 10px; text-align: start; }
    th { background: #f3f1ec; font-weight: 700; }
    svg { max-width: 100%; height: auto; }
    @media print { body { margin: 12mm; } .page-break { page-break-before: always; } }
  </style>
</head>
<body>
  ${reportEl.innerHTML}
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `computing-beyond-green-report-${lang}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const { legacy, modern } = SERVER_COMPARISON_SUMMARY;
  const activeChapters = (siteConfig.chapterOrder || ['evolution', 'energy', 'demand', 'servers', 'accelerators']).filter(
    (cid) => !siteConfig.deletedChapters.includes(cid) && siteConfig.chapters[cid]?.visible !== false
  );

  // Print-safe SVG chart ratios for Green Compute Before vs After (falls back to 25-PC reference lab model)
  const hasSavedAudits = Boolean(greenSummary && greenSummary.audits.length > 0);
  const refBaselineKwh = 3240; // 25 PCs * 120W * 6h * 180d / 1000
  const refOptimizedKwh = 2268; // 30% reduction
  const baselineKwh = hasSavedAudits ? greenSummary!.metrics.totalAnnualKwh : refBaselineKwh;
  const optimizedKwh = hasSavedAudits ? greenSummary!.metrics.totalOptimizedAnnualKwh : refOptimizedKwh;
  const savedAnnualKwh = Number((baselineKwh - optimizedKwh).toFixed(1));
  const improvementPct = hasSavedAudits ? greenSummary!.metrics.improvementPct : 30;
  const maxBarKwh = Math.max(baselineKwh, optimizedKwh, 1);
  const beforeBarW = Math.round((baselineKwh / maxBarKwh) * 280);
  const afterBarW = Math.round((optimizedKwh / maxBarKwh) * 280);

  const renderChapterSection = (cid: ChapterId) => {
    switch (cid) {
      case 'evolution':
        return (
          <section key={cid} className="space-y-4 break-inside-avoid-page">
            <div className="border-b border-[#D8D3C8] pb-2">
              <p className="font-mono text-xs text-[#C18B61]">
                {lang === 'ar'
                  ? `المحور 01 · إعداد: ${siteConfig.members[0]?.nameAr}`
                  : `Chapter 01 · Author: ${siteConfig.members[0]?.nameEn}`}
              </p>
              <h2 className="text-xl font-bold text-[#1E2429]">
                {siteConfig.chapters.evolution.title[lang]}
              </h2>
            </div>
            <p className="text-xs leading-7 text-[#454E54]">
              {siteConfig.chapters.evolution.deliverables[lang]}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                <thead className="bg-[#F3F1EC]">
                  <tr>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'الحقبة' : 'Era'}</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'النظام المرجعي' : 'Reference System'}</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'استهلاك الطاقة' : 'Power Draw'}</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'الطاقة لكل عملية' : 'Energy per Operation'}</th>
                  </tr>
                </thead>
                <tbody>
                  {PROCESSOR_ERAS.map((era) => (
                    <tr key={era.id}>
                      <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">
                        {era.period} · {t(era.title, lang)}
                      </td>
                      <td className="border border-[#D8D3C8] px-3 py-2">{era.representativeSystem}</td>
                      <td className="border border-[#D8D3C8] px-3 py-2 font-mono">{era.powerDraw}</td>
                      <td className="border border-[#D8D3C8] px-3 py-2">{t(era.energyPerComputation, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#565F66]">
              <strong className="text-[#40566B]">{lang === 'ar' ? 'مرجع الجدول: ' : 'Table Source: '}</strong>
              ENIAC Reports (UPenn) · IEEE Milestones (1947) · Moore (1965) · NASA AGC · SPECpower R7615.
            </p>
          </section>
        );
      case 'energy':
        return (
          <section key={cid} className="space-y-4 break-inside-avoid-page">
            <div className="border-b border-[#D8D3C8] pb-2">
              <p className="font-mono text-xs text-[#C18B61]">
                {lang === 'ar'
                  ? `المحور 02 · إعداد: ${siteConfig.members[1]?.nameAr}`
                  : `Chapter 02 · Author: ${siteConfig.members[1]?.nameEn}`}
              </p>
              <h2 className="text-xl font-bold text-[#1E2429]">
                {siteConfig.chapters.energy.title[lang]}
              </h2>
            </div>
            <p className="text-xs leading-7 text-[#454E54]">
              {lang === 'ar'
                ? 'تعتمد القدرة الديناميكية في دوائر CMOS على العلاقة P = C · V² · f + P_leakage. وبعد توقف خفض الجهد نحو 2005، ارتفعت كثافة الحرارة وظهرت ظاهرة السيليكون المظلم.'
                : 'CMOS power obeys P = C · V² · f + P_leakage. After voltage scaling stalled around 2005, thermal density limits created Dark Silicon constraints.'}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                <thead className="bg-[#F3F1EC]">
                  <tr>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Year</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Processor</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Transistors</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Node (nm)</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Clock (MHz)</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">TDP (W)</th>
                  </tr>
                </thead>
                <tbody>
                  {TRANSISTOR_GROWTH_DATA.map((pt) => (
                    <tr key={pt.processor}>
                      <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono">{pt.year}</td>
                      <td className="border border-[#D8D3C8] px-3 py-1.5 font-semibold">{pt.processor}</td>
                      <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{pt.transistors.toLocaleString()}</td>
                      <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{pt.nodeNm}</td>
                      <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{pt.clockMHz}</td>
                      <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{pt.tdpWatts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#565F66]">
              <strong className="text-[#40566B]">{lang === 'ar' ? 'مرجع البيانات: ' : 'Data Source: '}</strong>
              Dennard et al., IEEE JSSC (1974) · Esmaeilzadeh et al. (Dark Silicon, ISCA 2011) · Intel, AMD &amp; Apple Datasheets.
            </p>
          </section>
        );
      case 'demand':
        return (
          <section key={cid} className="space-y-4 break-inside-avoid-page">
            <div className="border-b border-[#D8D3C8] pb-2">
              <p className="font-mono text-xs text-[#C18B61]">
                {lang === 'ar'
                  ? `المحور 03 · إعداد: ${siteConfig.members[2]?.nameAr}`
                  : `Chapter 03 · Author: ${siteConfig.members[2]?.nameEn}`}
              </p>
              <h2 className="text-xl font-bold text-[#1E2429]">
                {siteConfig.chapters.demand.title[lang]}
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                  <thead className="bg-[#F3F1EC]">
                    <tr>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'السنة' : 'Year'}</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'كهرباء عالمية (TWh)' : 'Global DC (TWh)'}</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'المستخدمون (مليار)' : 'Users (B)'}</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">PUE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DIGITAL_DEMAND_TIMELINE.map((row) => (
                      <tr key={row.year}>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono">{row.year}</td>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{row.globalDataCenterTWh}</td>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{row.internetUsersBillions}</td>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{row.avgPue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                  <thead className="bg-[#F3F1EC]">
                    <tr>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'تقرير LBNL الأمريكي' : 'U.S. LBNL Year'}</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">TWh</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'الحصة من الكهرباء' : 'National Share'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {US_DATACENTER_LBNL.map((row) => (
                      <tr key={row.year}>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono">{row.year}</td>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{row.twh}</td>
                        <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono tabular-nums">{row.sharePct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="text-[11px] text-[#565F66]">
              <strong className="text-[#40566B]">{lang === 'ar' ? 'مرجع الإحصاءات: ' : 'Statistics Sources: '}</strong>
              Masanet et al. (Science, 2020) · ITU Facts &amp; Figures (2024) · IEA Energy and AI (2025) · Lawrence Berkeley National Lab (LBNL, Dec 2024).
            </p>
          </section>
        );
      case 'servers':
        return (
          <section key={cid} className="space-y-4 break-inside-avoid-page">
            <div className="border-b border-[#D8D3C8] pb-2">
              <p className="font-mono text-xs text-[#C18B61]">
                {lang === 'ar'
                  ? `المحور 04 · إعداد: ${siteConfig.members[3]?.nameAr}`
                  : `Chapter 04 · Author: ${siteConfig.members[3]?.nameEn}`}
              </p>
              <h2 className="text-xl font-bold text-[#1E2429]">
                {siteConfig.chapters.servers.title[lang]}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                <thead className="bg-[#F3F1EC]">
                  <tr>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'المعيار (SPECpower_ssj2008)' : 'SPECpower_ssj2008 Metric'}</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Dell PowerEdge R610 (2010)</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Dell PowerEdge R7615 (2024)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">CPU</td>
                    <td className="border border-[#D8D3C8] px-3 py-2">{legacy.cpu}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2">{modern.cpu}</td>
                  </tr>
                  <tr>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">{lang === 'ar' ? 'النوى / الذاكرة' : 'Cores / Memory'}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2">{legacy.coresThreads} · {legacy.memory}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2">{modern.coresThreads} · {modern.memory}</td>
                  </tr>
                  <tr>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">{lang === 'ar' ? 'الأداء الأقصى (100% ssj_ops)' : 'Peak 100% Throughput'}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-mono">{legacy.peakOps.toLocaleString()}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-mono font-bold text-[#40566B]">{modern.peakOps.toLocaleString()} (14.3×)</td>
                  </tr>
                  <tr>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">{lang === 'ar' ? 'القدرة الكهربائية (100% / السكون)' : 'Power (100% / Idle)'}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-mono">{legacy.peakPowerW} W / {legacy.idlePowerW} W</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-mono">{modern.peakPowerW} W / {modern.idlePowerW} W</td>
                  </tr>
                  <tr>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">{lang === 'ar' ? 'الدرجة الإجمالية (ssj_ops / Watt)' : 'Overall Score (ssj_ops / Watt)'}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-mono">{legacy.overallScore.toLocaleString()}</td>
                    <td className="border border-[#D8D3C8] px-3 py-2 font-mono font-bold text-[#40566B]">{modern.overallScore.toLocaleString()} (10.1×)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Print-Safe Vector Comparison Bar Graphic */}
            <div className="rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4">
              <div className="mb-2 text-xs font-bold text-[#40566B]">
                {lang === 'ar'
                  ? 'رسم بياني مقارن: كفاءة الأداء لكل واط (ssj_ops / Watt)'
                  : 'Comparative Chart: Server Efficiency (ssj_ops / Watt)'}
              </div>
              <svg viewBox="0 0 540 90" className="w-full max-w-lg" role="img" aria-label="Server efficiency bar chart">
                <text x="8" y="28" fontSize="11" fill="#252B30">R610 (2010): 2,938</text>
                <rect x="170" y="16" width="28" height="16" fill="#C18B61" />
                <text x="8" y="64" fontSize="11" fill="#252B30" fontWeight="bold">R7615 (2024): 29,782 (10.1×)</text>
                <rect x="170" y="52" width="290" height="16" fill="#40566B" />
              </svg>
            </div>

            <p className="text-[11px] text-[#565F66]">
              <strong className="text-[#40566B]">{lang === 'ar' ? 'المرجع القياسي: ' : 'Benchmark Reference: '}</strong>
              SPECpower_ssj2008 Official Submissions — Dell PowerEdge R610 (May 2010) &amp; Dell PowerEdge R7615 (2024), SPEC.org.
            </p>
          </section>
        );
      case 'accelerators':
        return (
          <section key={cid} className="space-y-4 break-inside-avoid-page">
            <div className="border-b border-[#D8D3C8] pb-2">
              <p className="font-mono text-xs text-[#C18B61]">
                {lang === 'ar'
                  ? `المحور 05 · إعداد: ${siteConfig.members[4]?.nameAr}`
                  : `Chapter 05 · Author: ${siteConfig.members[4]?.nameEn}`}
              </p>
              <h2 className="text-xl font-bold text-[#1E2429]">
                {siteConfig.chapters.accelerators.title[lang]}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                <thead className="bg-[#F3F1EC]">
                  <tr>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'المعيار' : 'Metric'}</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">CPU (EPYC 9654)</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">NVIDIA H100 SXM5</th>
                    <th className="border border-[#D8D3C8] px-3 py-2 text-start">Google TPU v5p</th>
                  </tr>
                </thead>
                <tbody>
                  {ACCELERATOR_COMPARISON.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-[#D8D3C8] px-3 py-2 font-semibold">{t(row.metric, lang)}</td>
                      <td className="border border-[#D8D3C8] px-3 py-2">{row.cpuRef}</td>
                      <td className="border border-[#D8D3C8] px-3 py-2">{row.gpuH100}</td>
                      <td className="border border-[#D8D3C8] px-3 py-2">{row.tpuV5p}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-[#565F66]">
              <strong className="text-[#40566B]">{lang === 'ar' ? 'مرجع المسرعات: ' : 'Accelerator Sources: '}</strong>
              NVIDIA H100 Tensor Core Whitepaper (2023) · Google Cloud TPU v5p Documentation · AMD EPYC 9004 Technical Briefs.
            </p>
          </section>
        );
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8 print:max-w-none print:px-0 print:py-0">
      {/* Control Toolbar (Hidden in Print) */}
      <div className="print:hidden space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-xs font-semibold text-[#40566B] dark:text-[#C18B61]">
              {siteConfig.projectCode} · {lang === 'ar' ? 'النسخة الورقية الرسمية PDF' : 'OFFICIAL PRINT & PDF EDITION'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'التقرير البحثي ومبادرة Green Compute للطباعة أو التحميل PDF'
                : 'Complete Research & Green Compute PDF Report'}
            </h1>
            <p className="text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
              {lang === 'ar'
                ? 'اضغط على «طباعة / حفظ كملف PDF» ثم اختر «Save as PDF» لحفظ الدراسة الكاملة مع حسابات المدرسة ومخرجات التوأم الرقمي.'
                : 'Click "Print / Save as PDF" and choose "Save as PDF" to export the complete monograph and Green Compute initiative report.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-4 py-2.5 text-xs font-semibold text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-4 w-4 text-[#40566B] dark:text-[#C18B61]" />
              <span>{lang === 'ar' ? 'تحميل ملف للطباعة (HTML)' : 'Download Printable File'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded bg-[#40566B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#334658] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'ar' ? 'طباعة / حفظ كملف PDF' : 'Print / Save as PDF'}</span>
            </button>
          </div>
        </div>

        {/* Editable School Name Directly Before Printing */}
        <div className="grid gap-3 border-t border-[#E5E0D6] dark:border-[#2C333B] pt-4 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'اسم المدرسة على الغلاف (قابل للتعديل الفوري)' : 'School Name on Cover (Editable)'}
            </label>
            <input
              type="text"
              value={siteConfig.schoolNameAr}
              onChange={(e) =>
                updateSiteConfig((prev) => ({ ...prev, schoolNameAr: e.target.value }))
              }
              className="mt-1 w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-xs text-[#252B30] dark:text-[#EAE6DD]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'اسم المدرسة (إنجليزي)' : 'School Name (EN)'}
            </label>
            <input
              type="text"
              value={siteConfig.schoolNameEn}
              onChange={(e) =>
                updateSiteConfig((prev) => ({ ...prev, schoolNameEn: e.target.value }))
              }
              className="mt-1 w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-xs text-[#252B30] dark:text-[#EAE6DD]"
            />
          </div>
        </div>

        {/* Section Inclusion Filters */}
        <div className="flex flex-wrap items-center gap-5 border-t border-[#E5E0D6] dark:border-[#2C333B] pt-4 text-xs">
          <span className="font-semibold text-[#40566B] dark:text-[#C18B61]">
            {lang === 'ar' ? 'الأقسام المشمولة في الطباعة:' : 'Sections Included:'}
          </span>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={includeCover} onChange={(e) => setIncludeCover(e.target.checked)} className="accent-[#40566B]" />
            <span>{lang === 'ar' ? 'الغلاف والفريق' : 'Cover & Team'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={includeChapters} onChange={(e) => setIncludeChapters(e.target.checked)} className="accent-[#40566B]" />
            <span>{lang === 'ar' ? 'المحاور العلمية' : 'Research Chapters'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={includeGreenCompute} onChange={(e) => setIncludeGreenCompute(e.target.checked)} className="accent-[#78918A]" />
            <span>{lang === 'ar' ? 'مبادرة Green Compute والمنهجية والتوصيات' : 'Green Compute & Recommendations'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={includeSurvey} onChange={(e) => setIncludeSurvey(e.target.checked)} className="accent-[#40566B]" />
            <span>{lang === 'ar' ? 'الاستبيان الميداني' : 'Live Survey'}</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={includeReferences} onChange={(e) => setIncludeReferences(e.target.checked)} className="accent-[#40566B]" />
            <span>{lang === 'ar' ? 'المراجع' : 'Bibliography'}</span>
          </label>
        </div>
      </div>

      {/* Printable Academic Paper Sheet */}
      <article
        id="printable-monograph-sheet"
        className="space-y-12 rounded border border-[#D8D3C8] bg-white p-4 text-[#1E2429] sm:p-10 print:border-0 print:p-0"
      >
        {/* 1. Official Monograph Cover Sheet */}
        {includeCover && (
          <section className="space-y-8 border-b-2 border-[#40566B] pb-10">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#D8D3C8] pb-4 text-xs text-[#565F66]">
              <span className="font-mono font-bold text-[#40566B]">{siteConfig.projectCode}</span>
              <span>{lang === 'ar' ? siteConfig.schoolNameAr : siteConfig.schoolNameEn}</span>
              <span>{lang === 'ar' ? siteConfig.institutionLineAr : siteConfig.institutionLineEn}</span>
            </div>

            <div className="space-y-4">
              <p className="text-xs font-semibold text-[#78918A]">
                {lang === 'ar' ? siteConfig.teamNameAr : siteConfig.teamNameEn}
              </p>
              <h1 className="text-2xl font-bold leading-snug text-[#1E2429] sm:text-3xl">
                {lang === 'ar' ? siteConfig.heroTitleAr : siteConfig.heroTitleEn}
              </h1>
              <p className="text-sm leading-7 text-[#454E54]">
                {lang === 'ar' ? siteConfig.heroSummaryAr : siteConfig.heroSummaryEn}
              </p>
              <p className="text-xs font-medium text-[#40566B]">
                {lang === 'ar' ? siteConfig.supervisorNoteAr : siteConfig.supervisorNoteEn}
              </p>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#1E2429]">
                {lang === 'ar'
                  ? `أعضاء ${siteConfig.teamNameAr} وتوزيع المهام المعتمدة`
                  : `${siteConfig.teamNameEn} — Assigned Research Team`}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                  <thead className="bg-[#F3F1EC] text-[#252B30]">
                    <tr>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">#</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'اسم الباحث' : 'Researcher'}</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'المحور المكلف به' : 'Assigned Chapter'}</th>
                      <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'المساهمة المنجزة' : 'Completed Work'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {siteConfig.members.map((m) => (
                      <tr key={m.id}>
                        <td className="border border-[#D8D3C8] px-3 py-2 font-mono font-semibold text-[#40566B]">{m.numberLabel}</td>
                        <td dir="rtl" className="border border-[#D8D3C8] px-3 py-2 font-bold whitespace-nowrap">
                          {lang === 'ar' ? m.nameAr : `${m.nameAr} (${m.nameEn})`}
                        </td>
                        <td className="border border-[#D8D3C8] px-3 py-2 font-medium text-[#40566B]">{m.roleTitle[lang]}</td>
                        <td className="border border-[#D8D3C8] px-3 py-2 text-[#454E54]">{m.workSummary[lang]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3 rounded border border-[#D8D3C8] bg-[#FAF9F6] p-5">
              <div className="text-xs font-bold text-[#40566B]">
                {lang === 'ar' ? 'السؤال البحثي الرئيسي:' : 'Core Research Question:'}{' '}
                <span className="text-[#1E2429]">
                  {lang === 'ar' ? siteConfig.researchQuestionAr : siteConfig.researchQuestionEn}
                </span>
              </div>
              <p className="text-xs leading-7 text-[#454E54]">
                {lang === 'ar' ? siteConfig.executiveAbstractAr : siteConfig.executiveAbstractEn}
              </p>
              <p className="border-t border-[#E5E0D6] pt-2 text-[11px] text-[#565F66]">
                <strong className="text-[#40566B]">{lang === 'ar' ? 'المراجع الرئيسية: ' : 'Core References: '}</strong>
                Gordon E. Moore (Electronics, 1965) · IEA Energy and AI (2025) · SPECpower_ssj2008.
              </p>
            </div>
          </section>
        )}

        {/* 2. Active Scientific Chapters (Respecting Order & Deleted Flags) */}
        {includeChapters && (
          <div className="space-y-10">
            {activeChapters.map((cid) => renderChapterSection(cid))}

            {includeSurvey && surveySummary && surveySummary.totalResponses > 0 && (
              <section className="space-y-3 rounded border border-[#D8D3C8] bg-[#FAF9F6] p-5 break-inside-avoid">
                <div className="flex items-center gap-2 text-xs font-bold text-[#40566B]">
                  <FileText className="h-4 w-4" />
                  <span>
                    {lang === 'ar'
                      ? 'ملخص نتائج الاستبيان الميداني للدراسة'
                      : 'Research Field Survey Summary'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                  <div>
                    <div className="text-[#565F66]">{lang === 'ar' ? 'إجمالي المشاركات' : 'Total Responses'}</div>
                    <div className="font-mono text-base font-bold text-[#1E2429] tabular-nums">{surveySummary.totalResponses}</div>
                  </div>
                  <div>
                    <div className="text-[#565F66]">{lang === 'ar' ? 'متوسط ساعات السحابة' : 'Avg Cloud Hours/Day'}</div>
                    <div className="font-mono text-base font-bold text-[#1E2429] tabular-nums">{surveySummary.avgDailyCloudHours} h</div>
                  </div>
                  <div>
                    <div className="text-[#565F66]">{lang === 'ar' ? 'متوسط الأجهزة المتصلة' : 'Avg Devices'}</div>
                    <div className="font-mono text-base font-bold text-[#1E2429] tabular-nums">{surveySummary.avgConnectedDevices}</div>
                  </div>
                  <div>
                    <div className="text-[#565F66]">{lang === 'ar' ? 'تفضيل الكفاءة' : 'Efficiency Preference'}</div>
                    <div className="font-mono text-base font-bold text-[#40566B] tabular-nums">{surveySummary.efficiencyPreferencePct}%</div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* 3. GREEN COMPUTE Initiative, Methodology, Live Audits & Recommendations */}
        {includeGreenCompute && (
          <section className="space-y-6 border-t-2 border-[#78918A] pt-8 break-inside-avoid-page">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#78918A]">
                <Leaf className="h-4 w-4" />
                <span>GREEN COMPUTE · {lang === 'ar' ? siteConfig.schoolNameAr : siteConfig.schoolNameEn}</span>
              </div>
              <h2 className="text-xl font-bold text-[#1E2429]">
                {lang === 'ar' ? siteConfig.greenInitiativeTitleAr : siteConfig.greenInitiativeTitleEn}
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#40566B]">
                  {lang === 'ar' ? 'أهداف المبادرة المدرسية' : 'Initiative Objectives'}
                </h3>
                <p className="text-xs leading-7 text-[#454E54]">
                  {lang === 'ar' ? siteConfig.greenObjectivesAr : siteConfig.greenObjectivesEn}
                </p>
              </div>
              <div className="rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4 space-y-2">
                <h3 className="text-xs font-bold text-[#40566B]">
                  {lang === 'ar' ? 'المنهجية الرياضية والنمذجة' : 'Mathematical & Simulation Methodology'}
                </h3>
                <p className="text-xs leading-7 text-[#454E54]">
                  {lang === 'ar' ? siteConfig.greenMethodologyAr : siteConfig.greenMethodologyEn}
                </p>
              </div>
            </div>

            {/* Lab Audits / Reference School Scenario & Before/After SVG Chart */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4 text-xs sm:grid-cols-3">
                <div>
                  <div className="text-[#565F66]">
                    {hasSavedAudits
                      ? lang === 'ar'
                        ? 'الأجهزة المشمولة بالدراسة'
                        : 'Devices Audited'
                      : lang === 'ar'
                        ? 'النموذج المعياري للمعمل'
                        : 'Reference Lab Scope'}
                  </div>
                  <div className="font-mono text-base font-bold text-[#1E2429]">
                    {hasSavedAudits
                      ? `${greenSummary!.metrics.totalDevices} ${lang === 'ar' ? 'جهاز' : 'devices'}`
                      : lang === 'ar'
                        ? '25 جهاز مكتبي (120W)'
                        : '25 Desktops (120W)'}
                  </div>
                </div>
                <div>
                  <div className="text-[#565F66]">{lang === 'ar' ? 'الاستهلاك السنوي الأساسي' : 'Baseline Annual kWh'}</div>
                  <div className="font-mono text-base font-bold text-[#C18B61]">
                    {baselineKwh.toLocaleString()} kWh
                  </div>
                </div>
                <div>
                  <div className="text-[#565F66]">{lang === 'ar' ? 'الوفر السنوي المستهدف' : 'Target Savings'}</div>
                  <div className="font-mono text-base font-bold text-[#78918A]">
                    {savedAnnualKwh.toLocaleString()} kWh (-{improvementPct}%)
                  </div>
                </div>
              </div>

              <div className="rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4">
                <div className="mb-2 text-xs font-bold text-[#40566B]">
                  {lang === 'ar'
                    ? 'مقارنة الطاقة السنوية (قبل الترشيد مقابل بعد الترشيد — kWh/yr)'
                    : 'Annual Lab Electricity: Before vs. After Optimization (kWh/yr)'}
                </div>
                <svg viewBox="0 0 540 86" className="w-full max-w-lg" role="img" aria-label="Before and after optimization bar chart">
                  <text x="8" y="28" fontSize="11" fill="#252B30">
                    {lang === 'ar' ? 'قبل الترشيد:' : 'Before:'} {baselineKwh.toLocaleString()} kWh
                  </text>
                  <rect x="210" y="16" width={beforeBarW} height="16" fill="#C18B61" />
                  <text x="8" y="62" fontSize="11" fill="#252B30" fontWeight="bold">
                    {lang === 'ar' ? 'بعد الترشيد:' : 'After:'} {optimizedKwh.toLocaleString()} kWh
                  </text>
                  <rect x="210" y="50" width={afterBarW} height="16" fill="#78918A" />
                </svg>
              </div>

              {hasSavedAudits && (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-[#D8D3C8] text-start text-xs">
                    <thead className="bg-[#F3F1EC]">
                      <tr>
                        <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'المعمل' : 'Lab'}</th>
                        <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'الأجهزة × الواط' : 'Count × Watts'}</th>
                        <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'الاستهلاك السنوي' : 'Annual kWh'}</th>
                        <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'الوفر المستهدف' : 'Target Savings'}</th>
                        <th className="border border-[#D8D3C8] px-3 py-2 text-start">{lang === 'ar' ? 'التصنيف' : 'Status'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {greenSummary!.audits.map((row) => (
                        <tr key={row.id}>
                          <td className="border border-[#D8D3C8] px-3 py-1.5 font-semibold">{row.labName}</td>
                          <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono">{row.deviceCount} × {row.avgWatts}W</td>
                          <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono">{row.computed.annualKwh} kWh</td>
                          <td className="border border-[#D8D3C8] px-3 py-1.5 font-mono text-[#78918A] font-semibold">
                            -{row.computed.savedAnnualKwh} kWh ({row.reductionPct}%)
                          </td>
                          <td className="border border-[#D8D3C8] px-3 py-1.5">
                            {row.isMeasured
                              ? lang === 'ar'
                                ? 'قراءة مقاسة فعليًا'
                                : 'Measured'
                              : lang === 'ar'
                                ? 'تقدير حسابي'
                                : 'Estimated'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4 space-y-2">
              <h3 className="text-xs font-bold text-[#78918A]">
                {lang === 'ar' ? 'التوصيات الختامية للإدارة المدرسية' : 'Institutional Recommendations'}
              </h3>
              <p className="whitespace-pre-line text-xs leading-7 text-[#454E54]">
                {lang === 'ar' ? siteConfig.greenRecommendationsAr : siteConfig.greenRecommendationsEn}
              </p>
            </div>
          </section>
        )}

        {/* 4. Visible Custom Sections Added in Studio */}
        {(siteConfig.customSections || []).filter((s) => s.visible).length > 0 && (
          <section className="space-y-4 border-t border-[#D8D3C8] pt-6">
            <h2 className="text-lg font-bold text-[#1E2429]">
              {lang === 'ar' ? 'ملاحق وأقسام بحثية إضافية' : 'Additional Research Exhibits'}
            </h2>
            {siteConfig.customSections
              .filter((s) => s.visible)
              .map((sec) => (
                <div key={sec.id} className="rounded border border-[#D8D3C8] bg-[#FAF9F6] p-4 space-y-1.5">
                  <h3 className="text-sm font-bold text-[#40566B]">
                    {lang === 'ar' ? sec.title.ar : sec.title.en}
                  </h3>
                  <p className="whitespace-pre-line text-xs leading-6 text-[#454E54]">
                    {lang === 'ar' ? sec.body.ar : sec.body.en}
                  </p>
                  {sec.referenceLabel && (
                    <p className="text-[11px] text-[#565F66]">
                      {sec.referenceLabel} {sec.referenceUrl ? `— ${sec.referenceUrl}` : ''}
                    </p>
                  )}
                </div>
              ))}
          </section>
        )}

        {/* 5. Academic References with Verified Access Dates */}
        {includeReferences && (
          <section className="space-y-4 border-t-2 border-[#40566B] pt-8 break-inside-avoid-page">
            <h2 className="text-xl font-bold text-[#1E2429]">
              {lang === 'ar' ? 'قائمة المراجع العلمية والوثائق الرسمية' : 'Primary Scientific References'}
            </h2>
            <ol className="list-decimal space-y-2 ps-5 text-xs leading-6 text-[#454E54]">
              {REFERENCES_LIST.map((ref) => (
                <li key={ref.id}>
                  <span className="font-bold text-[#1E2429]">{ref.authorsOrOrg}</span> ({ref.year}).{' '}
                  <em>{ref.title}</em>. {ref.publication}.{' '}
                  <span className="font-mono text-[11px] text-[#40566B]">{ref.url}</span>{' '}
                  <span className="text-[11px] text-[#78918A]">
                    [{lang === 'ar' ? 'تاريخ الدخول:' : 'Accessed:'}{' '}
                    {ref.accessedDate || siteConfig.referenceAccessDate}]
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  );
};
