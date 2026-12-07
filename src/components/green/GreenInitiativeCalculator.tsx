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
import { Info } from 'lucide-react';
import { useApp } from '../../contexts/AppContext.tsx';
import {
  calculateGreenAudit,
  DEVICE_REFERENCE_WATTS,
  DeviceCategory,
  GreenAuditResult,
} from '../../lib/greenComputeEngine.ts';
import { IMAGES } from '../../data/researchData.ts';
import { VisualFrame } from '../VisualFrame.tsx';
import { SourceReferenceBar } from '../SourceReferenceBar.tsx';

export interface SavedGreenAuditRow {
  id: number;
  userId: number;
  labName: string;
  deviceCategory: string;
  deviceCount: number;
  avgWatts: number;
  dailyHours: number;
  annualDays: number;
  tariffPerKwh: string;
  reductionPct: number;
  isMeasured: boolean;
  notes: string | null;
  createdAt: string;
  tariffNumber: number;
  computed: GreenAuditResult;
}

export const GreenInitiativeCalculator: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();

  const [labName, setLabName] = useState(
    lang === 'ar' ? 'معمل الحاسب الآلي (أ)' : 'Computer Lab A'
  );
  const [deviceCategory, setDeviceCategory] = useState<DeviceCategory>('desktop');
  const [deviceCount, setDeviceCount] = useState(25);
  const [avgWatts, setAvgWatts] = useState(120);
  const [dailyHours, setDailyHours] = useState(6);
  const [annualDays, setAnnualDays] = useState(180);
  const [tariffPerKwh, setTariffPerKwh] = useState(1.6);
  const [reductionPct, setReductionPct] = useState(30);
  const [isMeasured, setIsMeasured] = useState(false);

  const handleCategoryChange = (cat: DeviceCategory) => {
    setDeviceCategory(cat);
    setAvgWatts(DEVICE_REFERENCE_WATTS[cat].typicalWatts);
  };

  const result = useMemo(
    () =>
      calculateGreenAudit({
        deviceCount,
        avgWatts,
        dailyHours,
        annualDays,
        tariffPerKwh,
        reductionPct,
      }),
    [deviceCount, avgWatts, dailyHours, annualDays, tariffPerKwh, reductionPct]
  );

  const chartData = [
    {
      scenario: lang === 'ar' ? 'السيناريو الحالي' : 'Baseline Scenario',
      kwh: result.annualKwh,
      cost: result.annualCost,
    },
    {
      scenario: lang === 'ar' ? 'بعد الترشيد' : 'Green Scenario',
      kwh: result.optimizedAnnualKwh,
      cost: result.optimizedAnnualCost,
    },
  ];

  return (
    <div className="space-y-12">
      {/* Initiative Definition & Link to Moore's Law */}
      <section className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-1.5 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-4">
            <p className="font-mono text-xs font-semibold text-[#78918A]">
              GREEN COMPUTE · SUSTAINABLE COMPUTING INITIATIVE
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'تعريف مبادرة الحوسبة الخضراء وعلاقتها بقانون مور'
                : 'Initiative Definition & Link to Computing Energy Evolution'}
            </h2>
          </div>

          <p className="text-sm leading-8 text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar' ? siteConfig.greenObjectivesAr : siteConfig.greenObjectivesEn}
          </p>

          <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 space-y-2 text-xs leading-7 text-[#565F66] dark:text-[#B8BEC4]">
            <div className="font-bold text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar'
                ? 'لماذا نربط قانون مور بترشيد الطاقة داخل المدرسة؟'
                : "Why Connect Moore's Law to School Lab Efficiency?"}
            </div>
            <p>
              {lang === 'ar'
                ? 'بينما حسّن تطور أشباه الموصلات كفاءة كل عملية حسابية، فإن إبقاء الحواسيب والشاشات في وضع التشغيل الخامل طوال اليوم يهدر القدرة الساكنة وقدرة الإضاءة الخلفية دون إنتاج حسابي. لذلك يكتمل التطور التقني بالوعي التشغيلي داخل المؤسسات التعليمية.'
                : 'While semiconductor advances reduced energy per instruction, leaving classroom PCs and monitors powered idle wastes static power and display backlighting without compute output.'}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <VisualFrame
            src={resolveImage('greenSchoolLab', IMAGES.greenSchoolLab)}
            figureNumber={lang === 'ar' ? 'لوحة G.1' : 'Plate G.1'}
            alt={
              lang === 'ar'
                ? 'معمل حاسب آلي مدرسي يضم أجهزة مكتبية وشاشات LED'
                : 'Modern school computer science laboratory with desktop workstations and LED monitors'
            }
            caption={
              lang === 'ar'
                ? 'بيئة المعمل المدرسي المستهدفة: يبدأ ترشيد الطاقة بضبط قدرة المحطات وساعات التشغيل اليومية وتقليص زمن الخمول.'
                : 'School computer lab target environment: optimization starts by auditing workstation wattage and eliminating unoccupied idle runtime.'
            }
            aspectClass="aspect-[16/10]"
          />
        </div>
      </section>

      {/* Reference Power Consumption Study Table (PCs, Monitors, Servers, Laptops) */}
      <section className="space-y-4">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
            {lang === 'ar' ? 'الجدول G.1 · مرجع استرشادي (تقديري)' : 'Table G.1 · Reference Wattage Study'}
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? 'دراسة استهلاك أجهزة الكمبيوتر والشاشات والخوادم (نطاقات مرجعية)'
              : 'Reference Power Profiles: Desktops, Monitors, Servers & Laptops'}
          </h3>
        </div>

        <div className="overflow-x-auto rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
          <table className="w-full min-w-[640px] text-start text-xs sm:text-sm">
            <thead className="border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] text-xs text-[#565F66] dark:text-[#A4AAB0]">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'فئة الجهاز' : 'Device Category'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'المتوسط الاسترشادي' : 'Typical Default'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'النطاق النموذجي' : 'Typical Range'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'ملاحظة فنية' : 'Technical Note'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
              {(Object.keys(DEVICE_REFERENCE_WATTS) as DeviceCategory[]).map((key) => {
                const row = DEVICE_REFERENCE_WATTS[key];
                return (
                  <tr key={key}>
                    <td className="px-4 py-3 font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                      {lang === 'ar' ? row.ar : row.en}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-[#40566B] dark:text-[#C18B61] tabular-nums">
                      {row.typicalWatts} W
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#565F66] dark:text-[#A4AAB0]">
                      {row.rangeLabel}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-[#565F66] dark:text-[#B8BEC4]">
                      {lang === 'ar' ? row.noteAr : row.noteEn}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <SourceReferenceBar
          sources={[
            {
              label: 'ENERGY STAR Power Management',
              url: 'https://www.energystar.gov/products/low_carbon_it_campaign/put_your_computers_sleep',
            },
            { label: 'LBNL Equipment Power Studies', url: 'https://eta-publications.lbl.gov/publications/2024-united-states-data-center-energy' },
          ]}
          note={
            lang === 'ar'
              ? `تاريخ الاطلاع: ${siteConfig.referenceAccessDate}`
              : `Accessed: ${siteConfig.referenceAccessDate}`
          }
        />
      </section>

      {/* Interactive School Lab Energy & Cost Audit Calculator */}
      <section className="grid gap-8 border-t border-[#D8D3C8] dark:border-[#2C333B] pt-10 lg:grid-cols-12">
        <div className="space-y-5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6 lg:col-span-6">
          <div className="space-y-1 border-b border-[#E5E0D6] dark:border-[#2C333B] pb-3">
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'أداة التدقيق التفاعلية' : 'School Lab Audit Calculator'}
            </p>
            <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'حساب الاستهلاك الكهربائي وتكلفة التشغيل وسيناريو الترشيد'
                : 'Compute Energy, Cost & Optimization Savings Model'}
            </h3>
          </div>

          <div
            role="note"
            className="flex items-start gap-2.5 rounded border border-[#C18B61]/60 bg-[#ECE9E2]/60 dark:bg-[#14181D] p-3 text-xs leading-6 text-[#252B30] dark:text-[#EAE6DD]"
          >
            <Info className="h-4 w-4 text-[#C18B61] shrink-0 mt-0.5" />
            <span>
              {isMeasured
                ? lang === 'ar'
                  ? 'تم تفعيل وضع القياس الفعلي — تأكد من إدخال متوسط القدرة الحقيقية المقاسة بالوات في الحقل أدناه.'
                  : 'Measured mode selected — verify your entered wattage reflects an actual wattmeter reading.'
                : lang === 'ar'
                  ? 'تنبيه علمي: كافة القيم الناتجة هنا «تقديرية» بناءً على المدخلات ما لم تُدخل قياسات حقيقية بجهاز قياس القدرة.'
                  : 'Scientific Disclosure: Outputs below are engineering estimates unless actual wattmeter measurements are entered.'}
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 sm:col-span-2">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'اسم المعمل أو القاعة الدراسية' : 'Lab / Classroom Name'}
                </span>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-sm text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'نوع الأجهزة' : 'Device Type'}
                </span>
                <select
                  value={deviceCategory}
                  onChange={(e) => handleCategoryChange(e.target.value as DeviceCategory)}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-sm text-[#252B30] dark:text-[#EAE6DD]"
                >
                  {(Object.keys(DEVICE_REFERENCE_WATTS) as DeviceCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {lang === 'ar' ? DEVICE_REFERENCE_WATTS[k].ar : DEVICE_REFERENCE_WATTS[k].en}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1.5">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'عدد الأجهزة' : 'Number of Devices'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={5000}
                  value={deviceCount}
                  onChange={(e) => setDeviceCount(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'متوسط استهلاك الجهاز (Watt)' : 'Avg Device Power (W)'}
                </span>
                <input
                  type="number"
                  min={5}
                  max={5000}
                  value={avgWatts}
                  onChange={(e) => setAvgWatts(Math.max(5, Number(e.target.value)))}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'ساعات التشغيل اليومية (1–24)' : 'Daily Operating Hours (1–24)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Math.min(24, Math.max(1, Number(e.target.value))))}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'أيام التشغيل السنوية (1–365)' : 'Annual Operating Days (1–365)'}
                </span>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={annualDays}
                  onChange={(e) => setAnnualDays(Math.min(365, Math.max(1, Number(e.target.value))))}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'تعريفة الكهرباء (لكل kWh)' : 'Electricity Tariff (/kWh)'}
                </span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.05}
                  value={tariffPerKwh}
                  onChange={(e) => setTariffPerKwh(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 font-mono text-sm tabular-nums text-[#252B30] dark:text-[#EAE6DD]"
                />
              </label>

              <label className="space-y-1.5 sm:col-span-2">
                <div className="flex justify-between font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                  <span>
                    {lang === 'ar'
                      ? 'نسبة الترشيد المستهدفة (السكون + إطفاء الشاشات + التحديث)'
                      : 'Target Optimization Reduction (%)'}
                  </span>
                  <span className="font-mono text-[#78918A]">{reductionPct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={70}
                  step={5}
                  value={reductionPct}
                  onChange={(e) => setReductionPct(Number(e.target.value))}
                  className="w-full accent-[#78918A] cursor-pointer"
                />
              </label>
            </div>

            <label className="flex min-h-[36px] items-center gap-2.5 cursor-pointer text-[#252B30] dark:text-[#EAE6DD]">
              <input
                type="checkbox"
                checked={isMeasured}
                onChange={(e) => setIsMeasured(e.target.checked)}
                className="h-4 w-4 accent-[#40566B]"
              />
              <span>
                {lang === 'ar'
                  ? 'هذه الأرقام مستندة إلى قياس فعلي بجهاز Wattmeter وليست تقديرية فقط'
                  : 'Based on actual field Wattmeter measurement (not an estimate)'}
              </span>
            </label>
          </div>
        </div>

        {/* Live Calculation Results, Equation Box & Chart */}
        <div className="space-y-6 lg:col-span-6">
          <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E0D6] dark:border-[#2C333B] pb-3">
              <div>
                <p className="font-mono text-xs text-[#78918A]">
                  {isMeasured
                    ? lang === 'ar'
                      ? 'نتائج قياس فعلي'
                      : 'Measured Output'
                    : lang === 'ar'
                    ? 'نتائج تقديرية (Model Estimate)'
                    : 'Estimated Scenario Output'}
                </p>
                <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? 'ملخص الطاقة والتكلفة والوفر المتوقع' : 'Energy, Cost & Savings Summary'}
                </h3>
              </div>
              <span className="font-mono text-xs font-bold text-[#40566B] dark:text-[#C18B61]">
                -{result.improvementPct}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] p-3">
                <div className="text-[#565F66] dark:text-[#A4AAB0]">
                  {lang === 'ar' ? 'الاستهلاك اليومي' : 'Daily Consumption'}
                </div>
                <div className="mt-1 font-mono text-base font-bold text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
                  {result.dailyKwh.toLocaleString()} kWh
                </div>
              </div>

              <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] p-3">
                <div className="text-[#565F66] dark:text-[#A4AAB0]">
                  {lang === 'ar' ? 'الاستهلاك السنوي الحالي' : 'Baseline Annual Energy'}
                </div>
                <div className="mt-1 font-mono text-base font-bold text-[#40566B] dark:text-[#EAE6DD] tabular-nums">
                  {result.annualKwh.toLocaleString()} kWh
                </div>
              </div>

              <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] p-3">
                <div className="text-[#565F66] dark:text-[#A4AAB0]">
                  {lang === 'ar' ? 'الوفر السنوي في الطاقة' : 'Potential Energy Saved'}
                </div>
                <div className="mt-1 font-mono text-base font-bold text-[#78918A] tabular-nums">
                  {result.savedAnnualKwh.toLocaleString()} kWh
                </div>
              </div>

              <div className="rounded border border-[#78918A] bg-[#F5F3EE] dark:bg-[#14181D] p-3">
                <div className="text-[#565F66] dark:text-[#A4AAB0]">
                  {lang === 'ar' ? 'الوفر المالي التقديري/سنة' : 'Potential Cost Saved/yr'}
                </div>
                <div className="mt-1 font-mono text-base font-bold text-[#C18B61] tabular-nums">
                  {result.savedAnnualCost.toLocaleString()} {lang === 'ar' ? 'وحدة نقدية' : 'units'}
                </div>
              </div>
            </div>

            {/* Scientific Formulas */}
            <div
              dir="ltr"
              className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] p-3 font-mono text-[11px] leading-relaxed text-[#40566B] dark:text-[#EAE6DD]"
            >
              <div>Daily_kWh = (Devices × Avg_Watts × Daily_Hours) / 1000</div>
              <div>Annual_kWh = Daily_kWh × Annual_Days · Cost = Annual_kWh × Tariff</div>
              <div>Saved_kWh = Annual_kWh × (Reduction_% / 100)</div>
            </div>

            <div className="h-60 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                  <XAxis dataKey="scenario" stroke="#565F66" fontSize={11} />
                  <YAxis stroke="#40566B" fontSize={11} unit=" kWh" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FAF9F6',
                      borderColor: '#D8D3C8',
                      color: '#252B30',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="kwh" name="Annual Energy (kWh)" fill="#40566B" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
