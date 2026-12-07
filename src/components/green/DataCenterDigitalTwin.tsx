import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info } from 'lucide-react';
import { useApp } from '../../contexts/AppContext.tsx';
import {
  calculateDigitalTwin,
  HARDWARE_TIER_SPECS,
  HardwareTier,
  WORKLOAD_MULTIPLIERS,
  WorkloadLevel,
} from '../../lib/greenComputeEngine.ts';
import { IMAGES } from '../../data/researchData.ts';
import { VisualFrame } from '../VisualFrame.tsx';
import { SourceReferenceBar } from '../SourceReferenceBar.tsx';

export interface SavedTwinSnapshotRow {
  id: number;
  userId: number;
  scenarioName: string;
  serverCount: number;
  avgServerWatts: number;
  cpuUtilization: number;
  pueTimes100: number;
  workloadLevel: string;
  hardwareTier: string;
  totalFacilityKwTimes10: number;
  createdAt: string;
}

export const DataCenterDigitalTwin: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();

  const [serverCount, setServerCount] = useState(40);
  const [avgServerWatts, setAvgServerWatts] = useState(341);
  const [cpuUtilization, setCpuUtilization] = useState(65);
  const [pue, setPue] = useState(1.56);
  const [workloadLevel, setWorkloadLevel] = useState<WorkloadLevel>('balanced');
  const [hardwareTier, setHardwareTier] = useState<HardwareTier>('modern');

  const twin = useMemo(
    () =>
      calculateDigitalTwin({
        serverCount,
        avgServerWatts,
        cpuUtilization,
        pue,
        workloadLevel,
        hardwareTier,
      }),
    [serverCount, avgServerWatts, cpuUtilization, pue, workloadLevel, hardwareTier]
  );

  const powerBreakdownChart = [
    {
      component: lang === 'ar' ? 'طاقة الحوسبة (IT)' : 'IT Compute Load',
      kw: twin.itPowerKw,
    },
    {
      component: lang === 'ar' ? 'التبريد والبنية (PUE)' : 'Cooling & Overhead',
      kw: twin.coolingPowerKw,
    },
    {
      component: lang === 'ar' ? 'إجمالي المركز' : 'Total Facility',
      kw: twin.totalFacilityKw,
    },
  ];

  return (
    <div className="space-y-10">
      {/* Header, Visual Plate G.2 & Scientific Model Disclosure */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-1.5 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-4">
            <p className="font-mono text-xs font-semibold text-[#40566B] dark:text-[#C18B61]">
              DATA CENTER DIGITAL TWIN · MODEL SIMULATION
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'التوأم الرقمي التفاعلي لمركز البيانات'
                : 'Interactive Data Center Digital Twin Simulator'}
            </h2>
          </div>

          <p className="text-sm leading-8 text-[#565F66] dark:text-[#B8BEC4]">
            {lang === 'ar'
              ? 'يتيح التوأم الرقمي اختبار أثر عدد الخوادم ونسبة استخدام المعالج (CPU Utilization) وكفاءة التبريد (PUE) وجيل العتاد على الحمل الكهربائي الكلي ومخرجات الأداء لكل واط.'
              : 'Simulate how server fleet size, CPU utilization, cooling PUE overhead, and processor generation affect facility power draw and ops-per-Watt efficiency.'}
          </p>

          <div
            role="note"
            className="flex items-start gap-2.5 rounded border border-[#40566B]/50 bg-[#ECE9E2]/60 dark:bg-[#1C2128] p-3.5 text-xs leading-6 text-[#252B30] dark:text-[#EAE6DD]"
          >
            <Info className="h-4 w-4 text-[#40566B] dark:text-[#C18B61] shrink-0 mt-0.5" />
            <span>
              {lang === 'ar'
                ? 'نموذج محاكاة حسابي موثق الافتراضات: الأرقام المعروضة هي مخرجات نموذجية تعتمد على منحنيات SPECpower_ssj2008 ومعامل كفاءة الطاقة PUE، وليست قراءات عداد لمركز بيانات فعلي.'
                : 'Documented Mathematical Simulation: Outputs reflect analytical equations calibrated to SPECpower_ssj2008 and PUE definitions—not telemetry from a physical facility.'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <VisualFrame
            src={resolveImage('digitalTwinRack', IMAGES.digitalTwinRack)}
            figureNumber={lang === 'ar' ? 'لوحة G.2' : 'Plate G.2'}
            alt={
              lang === 'ar'
                ? 'ممر خوادم مغلق بتقنية عزل الممر البارد في مركز بيانات أكاديمي'
                : 'Enclosed cold-aisle data center server rack bay with precision cooling containment'
            }
            caption={
              lang === 'ar'
                ? 'عزل الممر البارد داخل مركز البيانات يخفض معامل كفاءة الطاقة PUE من المتوسط التقليدي (~1.56) نحو المستويات المتقدمة عبر تقليل اختلاط الهواء الساخن والبارد.'
                : 'Cold-aisle containment isolates chilled supply air from hot exhaust, lowering PUE toward hyperscale benchmarks.'
            }
            aspectClass="aspect-[16/10]"
          />
        </div>
      </div>

      {/* Interactive Controls (Left) + Real-Time Telemetry & Charts (Right) */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6 lg:col-span-5">
          <h3 className="text-base font-bold text-[#252B30] dark:text-[#EAE6DD] border-b border-[#E5E0D6] dark:border-[#2C333B] pb-2">
            {lang === 'ar' ? 'متغيرات التحكم بالمحاكاة' : 'Digital Twin Control Parameters'}
          </h3>

          <div className="space-y-4 text-xs">
            <label className="block space-y-1.5">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'عدد الخوادم (Servers)' : 'Number of Servers'}</span>
                <span className="font-mono text-[#40566B] dark:text-[#C18B61] tabular-nums">{serverCount}</span>
              </div>
              <input
                type="range"
                min={1}
                max={400}
                step={1}
                value={serverCount}
                onChange={(e) => setServerCount(Number(e.target.value))}
                className="w-full accent-[#40566B] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'متوسط قدرة الخادم عند الذروة (W)' : 'Avg Server Rated Power (W)'}</span>
                <span className="font-mono text-[#40566B] dark:text-[#C18B61] tabular-nums">{avgServerWatts} W</span>
              </div>
              <input
                type="range"
                min={150}
                max={1200}
                step={10}
                value={avgServerWatts}
                onChange={(e) => setAvgServerWatts(Number(e.target.value))}
                className="w-full accent-[#40566B] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'نسبة استخدام المعالج (CPU Utilization)' : 'CPU Utilization (%)'}</span>
                <span className="font-mono text-[#40566B] dark:text-[#C18B61] tabular-nums">{cpuUtilization}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={cpuUtilization}
                onChange={(e) => setCpuUtilization(Number(e.target.value))}
                className="w-full accent-[#40566B] cursor-pointer"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between font-semibold">
                <span>{lang === 'ar' ? 'كفاءة التبريد والبنية (معامل PUE)' : 'Cooling Efficiency (PUE)'}</span>
                <span className="font-mono text-[#78918A] font-bold tabular-nums">{pue.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1.10}
                max={2.20}
                step={0.02}
                value={pue}
                onChange={(e) => setPue(Number(e.target.value))}
                className="w-full accent-[#78918A] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#565F66] dark:text-[#A4AAB0]">
                <span>{lang === 'ar' ? '1.10 (تبريد متقدم)' : '1.10 (Hyperscale)'}</span>
                <span>{lang === 'ar' ? '1.56 (المتوسط العالمي)' : '1.56 (Industry Avg)'}</span>
                <span>{lang === 'ar' ? '2.20 (تقليدي)' : '2.20 (Legacy)'}</span>
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="block font-semibold">
                {lang === 'ar' ? 'الحمل الحسابي (Workload Profile)' : 'Compute Workload Demand'}
              </span>
              <select
                value={workloadLevel}
                onChange={(e) => setWorkloadLevel(e.target.value as WorkloadLevel)}
                className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-xs text-[#252B30] dark:text-[#EAE6DD]"
              >
                {(Object.keys(WORKLOAD_MULTIPLIERS) as WorkloadLevel[]).map((w) => (
                  <option key={w} value={w}>
                    {lang === 'ar' ? WORKLOAD_MULTIPLIERS[w].labelAr : WORKLOAD_MULTIPLIERS[w].labelEn}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="block font-semibold">
                {lang === 'ar' ? 'كفاءة الأجهزة وجيل المعالج' : 'Hardware Efficiency Tier'}
              </span>
              <select
                value={hardwareTier}
                onChange={(e) => setHardwareTier(e.target.value as HardwareTier)}
                className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3 py-2 text-xs text-[#252B30] dark:text-[#EAE6DD]"
              >
                {(Object.keys(HARDWARE_TIER_SPECS) as HardwareTier[]).map((tKey) => (
                  <option key={tKey} value={tKey}>
                    {lang === 'ar' ? HARDWARE_TIER_SPECS[tKey].labelAr : HARDWARE_TIER_SPECS[tKey].labelEn}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Live Outputs & Charts Column */}
        <div className="space-y-6 lg:col-span-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-3.5">
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'طاقة الحوسبة (IT)' : 'Total IT Power'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#40566B] dark:text-[#EAE6DD] tabular-nums">
                {twin.itPowerKw} kW
              </div>
            </div>

            <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-3.5">
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'طاقة التبريد والبنية' : 'Cooling Power'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#C18B61] tabular-nums">
                {twin.coolingPowerKw} kW
              </div>
            </div>

            <div className="rounded border border-[#40566B] bg-[#FAF9F6] dark:bg-[#1C2128] p-3.5">
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'إجمالي الطاقة المطلوبة' : 'Total Facility Power'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
                {twin.totalFacilityKw} kW
              </div>
            </div>

            <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-3.5">
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'الأداء التقديري' : 'Est. Throughput'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#40566B] dark:text-[#C18B61] tabular-nums">
                {twin.estimatedComputeMops.toLocaleString()}M ops/s
              </div>
            </div>

            <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-3.5">
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'الكفاءة الكلية للمركز' : 'Facility Efficiency'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#78918A] tabular-nums">
                {twin.facilityEfficiencyOpsPerWatt.toLocaleString()} ops/W
              </div>
            </div>

            <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-3.5">
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'الطاقة السنوية المقدرة' : 'Annual Facility Energy'}
              </div>
              <div className="mt-1 font-mono text-base font-bold text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
                {twin.annualFacilityMwh} MWh/yr
              </div>
            </div>
          </div>

          {/* Chart 1: Power Breakdown (IT vs Cooling vs Total) */}
          <div className="grid gap-6 md:grid-cols-2">
            <figure className="space-y-3 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4">
              <h4 className="text-sm font-bold text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar' ? 'توزيع القدرة الكهربائية (kW)' : 'Power Breakdown (kW)'}
              </h4>
              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={powerBreakdownChart} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                    <XAxis dataKey="component" stroke="#565F66" fontSize={10} />
                    <YAxis stroke="#40566B" fontSize={11} unit=" kW" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF9F6',
                        borderColor: '#D8D3C8',
                        color: '#252B30',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="kw" name="Power (kW)" fill="#40566B" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </figure>

            {/* Chart 2: Dynamic Efficiency Curve Across 0-100% CPU Utilization */}
            <figure className="space-y-3 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4">
              <h4 className="text-sm font-bold text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar' ? 'منحنى الكفاءة مع تغير الحمل (ops/W)' : 'Efficiency vs. CPU Utilization'}
              </h4>
              <div className="h-56 w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={twin.loadCurve} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                    <XAxis dataKey="utilPct" stroke="#565F66" fontSize={10} unit="%" />
                    <YAxis stroke="#78918A" fontSize={10} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FAF9F6',
                        borderColor: '#D8D3C8',
                        color: '#252B30',
                        fontSize: '12px',
                      }}
                    />
                    <Line type="monotone" dataKey="opsPerWatt" name="Facility ops/W" stroke="#78918A" strokeWidth={2} dot={{ r: 2.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </figure>
          </div>

          {/* Transparent Mathematical Assumptions */}
          <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2]/70 dark:bg-[#14181D] p-4 space-y-2 text-xs">
            <div className="font-bold text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'المعادلات والافتراضات العلمية للنموذج:' : 'Model Equations & Documented Assumptions:'}
            </div>
            <div dir="ltr" className="font-mono text-[11px] leading-6 text-[#252B30] dark:text-[#EAE6DD]">
              <div>P_server(U) = P_peak × [Idle_Floor + (1 - Idle_Floor) × U^k × Workload_Factor]</div>
              <div>P_IT = N × P_server / 1000 · P_cooling = P_IT × (PUE - 1) · P_total = P_IT × PUE</div>
            </div>
            <p className="text-[11px] leading-5 text-[#565F66] dark:text-[#A4AAB0]">
              {lang === 'ar' ? siteConfig.greenMethodologyAr : siteConfig.greenMethodologyEn}
            </p>
          </div>

          <SourceReferenceBar
            sources={[
              { label: 'SPECpower_ssj2008', url: 'https://www.spec.org/power_ssj2008/results/power_ssj2008.html' },
              { label: 'Uptime Institute PUE', url: 'https://uptimeinstitute.com/resources/research-and-reports' },
              { label: 'IEA Energy and AI (2025)', url: 'https://www.iea.org/reports/energy-and-ai' },
            ]}
            note={
              lang === 'ar'
                ? `تاريخ الاطلاع: ${siteConfig.referenceAccessDate}`
                : `Accessed: ${siteConfig.referenceAccessDate}`
            }
          />
        </div>
      </div>
    </div>
  );
};
