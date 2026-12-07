import React, { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, LogIn, LogOut, Trash2 } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { useAuth } from '../contexts/AuthContext.tsx';
import {
  DIGITAL_DEMAND_TIMELINE,
  IMAGES,
  US_DATACENTER_LBNL,
} from '../data/researchData.ts';
import { VisualFrame } from '../components/VisualFrame.tsx';
import { SourceReferenceBar } from '../components/SourceReferenceBar.tsx';

interface SurveySummary {
  totalResponses: number;
  avgDailyCloudHours: number;
  avgConnectedDevices: number;
  avgEnergyAwareness: number;
  efficiencyPreferencePct: number;
  byService: Array<{ service: string; count: number }>;
  byAiFrequency: Array<{ frequency: string; count: number }>;
}

interface UserSurveyRow {
  id: number;
  respondentRole: string;
  dailyCloudHours: number;
  aiToolsFrequency: string;
  connectedDevices: number;
  primaryDigitalService: string;
  energyAwareness: number;
  prefersEfficiencyOverSpeed: boolean;
  notes: string | null;
  createdAt: string;
}

const SERVICE_LABELS: Record<string, { ar: string; en: string }> = {
  ai_assistants: { ar: 'مساعدات الذكاء الاصطناعي', en: 'AI Assistants' },
  video_streaming: { ar: 'بث الفيديو والسحابة', en: 'Video Streaming' },
  cloud_storage: { ar: 'التخزين السحابي', en: 'Cloud Storage' },
  academic_compute: { ar: 'الحوسبة البحثية والبرمجة', en: 'Academic Compute' },
  social_mobile: { ar: 'تطبيقات الهواتف والتواصل', en: 'Mobile & Social' },
};

export const DigitalDemandPage: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();
  const author = siteConfig.members.find((m) => m.chapterId === 'demand');
  const { user, loading: authLoading, authError, signInWithGoogle, logout, getIdToken } = useAuth();

  const [summary, setSummary] = useState<SurveySummary | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [myResponses, setMyResponses] = useState<UserSurveyRow[]>([]);

  const [respondentRole, setRespondentRole] = useState('student');
  const [dailyCloudHours, setDailyCloudHours] = useState(5);
  const [aiToolsFrequency, setAiToolsFrequency] = useState('daily');
  const [connectedDevices, setConnectedDevices] = useState(3);
  const [primaryDigitalService, setPrimaryDigitalService] = useState('ai_assistants');
  const [energyAwareness, setEnergyAwareness] = useState(4);
  const [prefersEfficiencyOverSpeed, setPrefersEfficiencyOverSpeed] = useState(true);
  const [notes, setNotes] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const loadSummary = useCallback(async () => {
    setSummaryError(null);
    try {
      const res = await fetch('/api/survey/summary');
      if (!res.ok) throw new Error('Failed to fetch summary');
      const data = (await res.json()) as SurveySummary;
      setSummary(data);
    } catch {
      setSummaryError(
        lang === 'ar'
          ? 'تعذر تحميل ملخص الاستبيان من قاعدة البيانات حاليًا.'
          : 'Unable to load live survey statistics right now.'
      );
    }
  }, [lang]);

  const loadMyResponses = useCallback(async () => {
    if (!user) {
      setMyResponses([]);
      return;
    }
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch('/api/survey/mine', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = (await res.json()) as { responses: UserSurveyRow[] };
      setMyResponses(data.responses);
    } catch {
      // Keep UI responsive
    }
  }, [user, getIdToken]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadMyResponses();
  }, [loadMyResponses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedSuccess(false);

    if (dailyCloudHours < 1 || dailyCloudHours > 24) {
      setFormError(
        lang === 'ar'
          ? 'يجب أن تكون ساعات الاستخدام اليومي بين 1 و24 ساعة.'
          : 'Daily usage hours must be between 1 and 24.'
      );
      return;
    }
    if (connectedDevices < 1 || connectedDevices > 25) {
      setFormError(
        lang === 'ar'
          ? 'يجب أن يكون عدد الأجهزة المتصلة بين 1 و25 جهازًا.'
          : 'Connected devices must be between 1 and 25.'
      );
      return;
    }
    if (notes.length > 500) {
      setFormError(
        lang === 'ar'
          ? 'الملاحظات يجب ألا تتجاوز 500 حرف.'
          : 'Notes cannot exceed 500 characters.'
      );
      return;
    }

    let currentUser = user;
    if (!currentUser) {
      currentUser = await signInWithGoogle();
      if (!currentUser) return;
    }

    setSubmitting(true);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/survey', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          respondentRole,
          dailyCloudHours: Number(dailyCloudHours),
          aiToolsFrequency,
          connectedDevices: Number(connectedDevices),
          primaryDigitalService,
          energyAwareness: Number(energyAwareness),
          prefersEfficiencyOverSpeed,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Submission failed.');
        return;
      }

      if (data.summary) setSummary(data.summary);
      setSubmittedSuccess(true);
      setNotes('');
      await loadMyResponses();
    } catch {
      setFormError(
        lang === 'ar'
          ? 'حدث خطأ أثناء حفظ الإجابة. حاول مرة أخرى.'
          : 'An error occurred while saving your response.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch(`/api/survey/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.summary) setSummary(data.summary);
      setMyResponses((prev) => prev.filter((item) => item.id !== id));
    } catch {
      // Ignore transient error
    }
  };

  const demandComparisonRows = [
    {
      metric: { ar: 'مستخدمو الإنترنت عالميًا', en: 'Global Internet Users' },
      y2010: '2.0 Billion',
      y2024: '5.5 Billion (~68% pop.)',
      nature: { ar: 'تقدير مرصود', en: 'Measured Estimate' },
      source: 'ITU Facts & Figures (2010 / 2024)',
    },
    {
      metric: { ar: 'كهرباء مراكز البيانات عالميًا', en: 'Global Data Center Electricity' },
      y2010: '~194 TWh',
      y2024: '415 TWh (~1.5% global)',
      nature: { ar: 'تقدير مرصود (2024)', en: 'Measured Estimate' },
      source: 'Masanet et al., Science (2020); IEA (2025)',
    },
    {
      metric: { ar: 'متوسط كفاءة الطاقة PUE', en: 'Average Industry PUE' },
      y2010: '~2.00',
      y2024: '~1.56',
      nature: { ar: 'مسح صناعي', en: 'Industry Survey' },
      source: 'Uptime Institute Global Survey',
    },
    {
      metric: { ar: 'كهرباء مراكز البيانات الأمريكية', en: 'U.S. Data Center Electricity' },
      y2010: '58 TWh (2014)',
      y2024: '176 TWh (2023 · 4.4%)',
      nature: { ar: 'قياس رسمي', en: 'Measured Report' },
      source: 'Lawrence Berkeley Lab (LBNL, Dec 2024)',
    },
    {
      metric: { ar: 'الطلب العالمي المتوقع (2030)', en: 'Projected Global Demand (2030)' },
      y2010: '—',
      y2024: '~945 TWh (2030 Base)',
      nature: { ar: 'توقع مستقبلي (Projection)', en: 'Projection' },
      source: 'IEA Energy and AI (2025)',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
          <span className="font-mono font-semibold text-[#C18B61]">
            {lang === 'ar' ? 'المحور البحثي 03' : 'Research Chapter 03'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'ar'
              ? `إعداد: ${author?.nameAr ?? 'إياد شادي'}`
              : `Author: ${author?.nameEn ?? 'Eyad Shady'}`}
          </span>
        </div>
        <h1 className="text-balance text-3xl font-bold text-[#252B30] dark:text-[#EAE6DD] sm:text-4xl">
          {siteConfig.chapters.demand.title[lang]}
        </h1>
        <p className="max-w-3xl text-base leading-8 text-[#565F66] dark:text-[#B8BEC4]">
          {lang === 'ar'
            ? 'تحليل كمي لتطور الاعتماد على الحوسبة السحابية والهواتف الذكية والذكاء الاصطناعي، مع التمييز الصريح بين القياسات الميدانية والتقديرات والتوقعات المستقبلية.'
            : 'Quantitative analysis of cloud, mobile, and AI service growth from 2010 to 2025, separating historical measurements, estimates, projections, and our live field survey.'}
        </p>
      </header>

      {/* Distinct Editorial Layout 3: Wide Data Center Plate + Comparative Data Table 3.1 */}
      <section className="grid items-start gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <VisualFrame
            src={resolveImage('datacenter', IMAGES.datacenter)}
            figureNumber={lang === 'ar' ? 'لوحة 3.1' : 'Plate 3.1'}
            alt={
              lang === 'ar'
                ? 'ممر خوادم في مركز بيانات فائق النطاق'
                : 'Hyperscale data center server aisle'
            }
            caption={
              lang === 'ar'
                ? 'مراكز البيانات الحديثة: أدى تحسن معامل PUE من ~2.0 إلى ~1.56 إلى استقرار نسبي في الكهرباء بين 2010 و2018 قبل صعود أعباء الذكاء الاصطناعي.'
                : 'Modern data center corridor: PUE improvements from ~2.0 to ~1.56 stabilized growth until AI workloads accelerated demand.'
            }
            aspectClass="aspect-[16/10]"
          />
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'الجدول 3.1' : 'Table 3.1'}
            </p>
            <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'مقارنة مؤشرات الطلب الرقمي والطاقة بين 2010 و2024–2025'
                : 'Digital Demand & Data Center Energy: 2010 vs. 2024–2025'}
            </h2>
          </div>

          <div className="overflow-x-auto rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
            <table className="w-full min-w-[600px] text-start text-xs sm:text-sm">
              <thead className="border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] text-xs text-[#565F66] dark:text-[#A4AAB0]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'المؤشر' : 'Metric'}</th>
                  <th className="px-4 py-3 text-start font-semibold">2010</th>
                  <th className="px-4 py-3 text-start font-semibold">2023–2025 / 2030</th>
                  <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'التصنيف والمصدر' : 'Type & Source'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
                {demandComparisonRows.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-medium text-[#252B30] dark:text-[#EAE6DD]">
                      {row.metric[lang]}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#565F66] dark:text-[#A4AAB0]">
                      {row.y2010}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-[#40566B] dark:text-[#C18B61]">
                      {row.y2024}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#565F66] dark:text-[#A4AAB0]">
                      <span className="font-medium text-[#78918A]">{row.nature[lang]}</span> · {row.source}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <SourceReferenceBar
            sources={[
              { label: 'ITU (2024)', url: 'https://www.itu.int/en/ITU-D/Statistics/Pages/facts/default.aspx' },
              { label: 'Masanet et al. (Science 2020)', url: 'https://www.science.org/doi/10.1126/science.aba3758' },
              { label: 'IEA (2025)', url: 'https://www.iea.org/reports/energy-and-ai' },
              { label: 'LBNL (Dec 2024)', url: 'https://eta-publications.lbl.gov/publications/2024-united-states-data-center-energy' },
            ]}
          />
        </div>
      </section>

      {/* Scientific Figures 3.1 & 3.2 */}
      <section className="grid gap-8 lg:grid-cols-2">
        <figure className="space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
          <div>
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'شكل 3.1' : 'Fig. 3.1'}
            </p>
            <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'استهلاك مراكز البيانات عالميًا (TWh) ومستخدمو الإنترنت (مليار)'
                : 'Global Data Center Electricity (TWh) & Internet Users (Billions)'}
            </h3>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={DIGITAL_DEMAND_TIMELINE} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="year" stroke="#565F66" fontSize={11} />
                <YAxis yAxisId="left" stroke="#40566B" fontSize={11} unit=" TWh" />
                <YAxis yAxisId="right" orientation="right" stroke="#78918A" fontSize={11} unit="B" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#D8D3C8',
                    color: '#252B30',
                    fontSize: '12px',
                  }}
                />
                <Bar yAxisId="left" dataKey="globalDataCenterTWh" name="Data Center TWh" fill="#40566B" radius={[2, 2, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="internetUsersBillions" name="Internet Users (B)" stroke="#C18B61" strokeWidth={2} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <figcaption className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
            <strong>{lang === 'ar' ? 'التفسير والمصدر: ' : 'Caption & Source: '}</strong>
            {lang === 'ar'
              ? 'نمت قاعدة مستخدمي الإنترنت من 2.0 إلى 5.5 مليار (2010–2024)، وقفز الطلب الكهربائي من 194 إلى 415 TWh مع توقع 945 TWh في 2030.'
              : 'Internet users expanded from 2.0B to 5.5B (2010–2024) as data center electricity grew from 194 to 415 TWh (945 TWh projected by 2030).'}
          </figcaption>
          <SourceReferenceBar
            sources={[
              { label: 'Masanet et al. (2020)', url: 'https://www.science.org/doi/10.1126/science.aba3758' },
              { label: 'ITU (2024)', url: 'https://www.itu.int/en/ITU-D/Statistics/Pages/facts/default.aspx' },
              { label: 'IEA Energy & AI (2025)', url: 'https://www.iea.org/reports/energy-and-ai' },
            ]}
          />
        </figure>

        <figure className="space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
          <div>
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'شكل 3.2' : 'Fig. 3.2'}
            </p>
            <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'استهلاك مراكز البيانات الأمريكية: القياسات مقابل توقعات 2028'
                : 'U.S. Data Center Electricity: Measured (2014–2023) vs. 2028 Scenarios'}
            </h3>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={US_DATACENTER_LBNL} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="year" stroke="#565F66" fontSize={11} />
                <YAxis stroke="#565F66" fontSize={11} unit=" TWh" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#D8D3C8',
                    color: '#252B30',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="twh" name="Electricity (TWh)" fill="#78918A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <figcaption className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
            <strong>{lang === 'ar' ? 'التفسير والمصدر: ' : 'Caption & Source: '}</strong>
            {lang === 'ar'
              ? 'ارتفعت حصة مراكز البيانات الأمريكية إلى 176 TWh عام 2023 (4.4% من كهرباء البلاد)، وتتراوح التوقعات لعام 2028 بين 325 و580 TWh.'
              : 'U.S. data centers reached 176 TWh in 2023 (4.4% of national electricity), with 2028 scenarios spanning 325–580 TWh.'}
          </figcaption>
          <SourceReferenceBar
            sources={[
              {
                label: 'Lawrence Berkeley National Laboratory (LBNL / U.S. DOE, Dec 2024)',
                url: 'https://eta-publications.lbl.gov/publications/2024-united-states-data-center-energy',
              },
            ]}
          />
        </figure>
      </section>

      {/* Field Survey Form & Live PostgreSQL Results Table */}
      <section className="grid gap-10 border-t border-[#D8D3C8] dark:border-[#2C333B] pt-12 lg:grid-cols-12">
        <div className="space-y-6 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E0D6] dark:border-[#252B33] pb-4">
            <div className="space-y-1">
              <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
                {lang === 'ar' ? 'الاستبيان الميداني' : 'Field Survey Instrument'}
              </p>
              <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar'
                  ? 'استمارة قياس أنماط الاستخدام الرقمي والوعي الطاقوي'
                  : 'Digital Service Usage & Energy Awareness Questionnaire'}
              </h2>
            </div>

            {!authLoading && (
              <div className="w-full sm:w-auto">
                {user ? (
                  <div className="flex items-center justify-between sm:justify-start gap-3 text-xs">
                    <span className="text-[#565F66] dark:text-[#A4AAB0] truncate max-w-[160px]">
                      {user.displayName || user.email}
                    </span>
                    <button
                      type="button"
                      onClick={logout}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] px-3 py-1.5 text-xs font-medium text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{lang === 'ar' ? 'خروج' : 'Sign out'}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => signInWithGoogle()}
                    className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded border border-[#40566B] bg-[#40566B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#334658] cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>{lang === 'ar' ? 'تسجيل الدخول بـ Google' : 'Sign in with Google'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {authError && (
            <div className="rounded border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-700 dark:text-rose-300">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs">
                <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'الصفة الأكاديمية / المهنية' : 'Academic / Professional Role'}
                </span>
                <select
                  value={respondentRole}
                  onChange={(e) => setRespondentRole(e.target.value)}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-sm text-[#252B30] dark:text-[#EAE6DD]"
                >
                  <option value="student">{lang === 'ar' ? 'طالب' : 'Student'}</option>
                  <option value="researcher">{lang === 'ar' ? 'باحث أكاديمي' : 'Academic Researcher'}</option>
                  <option value="engineer">{lang === 'ar' ? 'مهندس تقني' : 'Engineer'}</option>
                  <option value="faculty">{lang === 'ar' ? 'عضو هيئة تدريس / معلم' : 'Educator / Faculty'}</option>
                  <option value="other">{lang === 'ar' ? 'مشارك آخر' : 'Other'}</option>
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'الخدمة الرقمية الأكثر استخدامًا' : 'Primary Digital Service'}
                </span>
                <select
                  value={primaryDigitalService}
                  onChange={(e) => setPrimaryDigitalService(e.target.value)}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-sm text-[#252B30] dark:text-[#EAE6DD]"
                >
                  {Object.entries(SERVICE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label[lang]}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'ساعات الاستخدام السحابي يوميًا (1–24)' : 'Daily Cloud Usage Hours (1–24)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={dailyCloudHours}
                  onChange={(e) => setDailyCloudHours(Number(e.target.value))}
                  required
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'عدد الأجهزة المتصلة (1–25)' : 'Connected Devices (1–25)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={25}
                  value={connectedDevices}
                  onChange={(e) => setConnectedDevices(Number(e.target.value))}
                  required
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'وتيرة استخدام الذكاء الاصطناعي' : 'AI Tools Usage Frequency'}
                </span>
                <select
                  value={aiToolsFrequency}
                  onChange={(e) => setAiToolsFrequency(e.target.value)}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-sm text-[#252B30] dark:text-[#EAE6DD]"
                >
                  <option value="never">{lang === 'ar' ? 'نادرًا' : 'Rarely / Never'}</option>
                  <option value="weekly">{lang === 'ar' ? 'أسبوعيًا' : 'Weekly'}</option>
                  <option value="daily">{lang === 'ar' ? 'يوميًا' : 'Daily'}</option>
                  <option value="heavy">{lang === 'ar' ? 'مكثف يوميًا' : 'Heavy Daily'}</option>
                </select>
              </label>

              <label className="space-y-1.5 text-xs">
                <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? `الوعي بالأثر الطاقوي (${energyAwareness}/5)` : `Energy Awareness (${energyAwareness}/5)`}
                </span>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={energyAwareness}
                  onChange={(e) => setEnergyAwareness(Number(e.target.value))}
                  className="mt-2 w-full accent-[#40566B] cursor-pointer"
                />
              </label>
            </div>

            <label className="flex items-center gap-3 text-xs text-[#252B30] dark:text-[#EAE6DD] cursor-pointer">
              <input
                type="checkbox"
                checked={prefersEfficiencyOverSpeed}
                onChange={(e) => setPrefersEfficiencyOverSpeed(e.target.checked)}
                className="h-4 w-4 accent-[#40566B]"
              />
              <span>
                {lang === 'ar'
                  ? 'أفضّل أولوية كفاءة الطاقة في الحوسبة على حساب الأداء الذروي غير المقيد.'
                  : 'I prioritize computing energy efficiency over unconstrained peak speed.'}
              </span>
            </label>

            <label className="block space-y-1.5 text-xs">
              <span className="block font-medium text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar' ? 'ملاحظة اختيارية (حتى 500 حرف)' : 'Optional Note (max 500 chars)'}
              </span>
              <textarea
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-sm text-[#252B30] dark:text-[#EAE6DD]"
              />
            </label>

            {formError && (
              <p className="text-xs text-rose-700 dark:text-rose-400" role="alert">
                {formError}
              </p>
            )}

            {submittedSuccess && (
              <div className="flex items-center gap-2 rounded border border-[#78918A] bg-[#78918A]/10 p-3 text-xs text-[#252B30] dark:text-[#EAE6DD]">
                <CheckCircle2 className="h-4 w-4 text-[#78918A] shrink-0" />
                <span>
                  {lang === 'ar'
                    ? 'تم حفظ مشاركتك في قاعدة بيانات Cloud SQL وتحديث نتائج الجدول.'
                    : 'Your survey response was saved to Cloud SQL and live aggregates updated.'}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center rounded bg-[#40566B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#334658] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting
                ? lang === 'ar'
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : user
                ? lang === 'ar'
                  ? 'إرسال وحفظ الاستجابة'
                  : 'Submit Survey Response'
                : lang === 'ar'
                ? 'تسجيل الدخول بـ Google وإرسال الاستجابة'
                : 'Sign in with Google & Submit'}
            </button>
          </form>
        </div>

        {/* Live Field Survey Results Table */}
        <div className="space-y-5 lg:col-span-5">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'الجدول 3.2 · نتائج حية (PostgreSQL)' : 'Table 3.2 · Live Survey Results'}
            </p>
            <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'ملخص استجابات المشاركين المسجلة' : 'Recorded Field Survey Summary'}
            </h3>
          </div>

          {summaryError && <p className="text-xs text-rose-700 dark:text-rose-400">{summaryError}</p>}

          {summary && summary.totalResponses > 0 ? (
            <div className="space-y-5">
              <div className="overflow-hidden rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
                <table className="w-full text-start text-xs">
                  <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
                    <tr>
                      <td className="px-4 py-3 text-[#565F66] dark:text-[#A4AAB0]">
                        {lang === 'ar' ? 'إجمالي الاستجابات الفعلية' : 'Total Recorded Responses'}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold tabular-nums text-[#40566B] dark:text-[#C18B61]">
                        {summary.totalResponses}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[#565F66] dark:text-[#A4AAB0]">
                        {lang === 'ar' ? 'متوسط ساعات الاستخدام السحابي يوميًا' : 'Mean Daily Cloud Hours'}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                        {summary.avgDailyCloudHours} h
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[#565F66] dark:text-[#A4AAB0]">
                        {lang === 'ar' ? 'متوسط الأجهزة المتصلة للفرد' : 'Mean Connected Devices'}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums">
                        {summary.avgConnectedDevices}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-[#565F66] dark:text-[#A4AAB0]">
                        {lang === 'ar' ? 'تفضيل كفاءة الطاقة' : 'Prioritize Energy Efficiency'}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold tabular-nums text-[#78918A]">
                        {summary.efficiencyPreferencePct}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="space-y-2 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4">
                <p className="text-xs font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'توزيع الخدمات الأساسية' : 'Primary Service Breakdown'}
                </p>
                <div className="space-y-2 pt-1">
                  {summary.byService.map((row) => {
                    const pct = Math.round((row.count / summary.totalResponses) * 100);
                    return (
                      <div key={row.service} className="space-y-1 text-xs">
                        <div className="flex justify-between text-[#565F66] dark:text-[#A4AAB0]">
                          <span>{SERVICE_LABELS[row.service]?.[lang] ?? row.service}</span>
                          <span className="font-mono tabular-nums">{row.count} ({pct}%)</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#ECE9E2] dark:bg-[#14181D]">
                          <div className="h-full bg-[#40566B]" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded border border-dashed border-[#B8B2A6] dark:border-[#3D4650] bg-[#FAF9F6] dark:bg-[#1C2128] p-6 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
              {lang === 'ar'
                ? 'لا توجد استجابات ميدانية مسجلة بعد. عند إرسال أول استمارة ستظهر النتائج التجميعية الفعلية في هذا الجدول مباشرة.'
                : 'No field survey responses recorded yet. Submit the form to populate live PostgreSQL survey results.'}
            </div>
          )}

          {myResponses.length > 0 && (
            <div className="space-y-2 border-t border-[#D8D3C8] dark:border-[#2C333B] pt-4">
              <h4 className="text-xs font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar' ? 'استجاباتك المحفوظة' : 'Your Saved Submissions'}
              </h4>
              <ul className="space-y-2">
                {myResponses.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-[#252B30] dark:text-[#EAE6DD]">
                        {SERVICE_LABELS[item.primaryDigitalService]?.[lang] ?? item.primaryDigitalService}
                      </div>
                      <div className="font-mono text-[11px] text-[#565F66] tabular-nums">
                        {item.dailyCloudHours}h/day · {item.connectedDevices} devices · {item.energyAwareness}/5
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      aria-label={lang === 'ar' ? 'حذف الاستجابة' : 'Delete response'}
                      className="rounded p-1.5 text-[#565F66] hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <SourceReferenceBar
            sources={[
              {
                label:
                  lang === 'ar'
                    ? 'بيانات حية: استبيان فريق نَواة (Cloud SQL PostgreSQL)'
                    : 'Primary Field Data: NAWAA Survey (Cloud SQL)',
              },
              { label: 'IEA Energy and AI (2025)', url: 'https://www.iea.org/reports/energy-and-ai' },
            ]}
          />
        </div>
      </section>
    </div>
  );
};
