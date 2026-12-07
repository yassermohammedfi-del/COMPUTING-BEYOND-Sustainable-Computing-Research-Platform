import React, { useMemo, useState } from 'react';
import {
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../contexts/AppContext.tsx';
import { IMAGES, TRANSISTOR_GROWTH_DATA } from '../data/researchData.ts';
import { VisualFrame } from '../components/VisualFrame.tsx';
import { SourceReferenceBar } from '../components/SourceReferenceBar.tsx';

export const EnergyLimitsPage: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();
  const author = siteConfig.members.find((m) => m.chapterId === 'energy');
  const [logScale, setLogScale] = useState(true);
  const [voltage, setVoltage] = useState(1.1);
  const [frequencyGHz, setFrequencyGHz] = useState(4.2);
  const [leakageRatio, setLeakageRatio] = useState(25);

  const powerEstimate = useMemo(() => {
    const dynamicW = 80 * Math.pow(voltage / 1.0, 2) * (frequencyGHz / 3.0);
    const staticW = dynamicW * (leakageRatio / 100);
    return {
      dynamicW: Number(dynamicW.toFixed(1)),
      staticW: Number(staticW.toFixed(1)),
      totalW: Number((dynamicW + staticW).toFixed(1)),
    };
  }, [voltage, frequencyGHz, leakageRatio]);

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="space-y-3 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
          <span className="font-mono font-semibold text-[#C18B61]">
            {lang === 'ar' ? 'المحور البحثي 02' : 'Research Chapter 02'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'ar'
              ? `إعداد: ${author?.nameAr ?? 'عبدالله راسم'}`
              : `Author: ${author?.nameEn ?? 'Abdullah Rasem'}`}
          </span>
        </div>
        <h1 className="text-balance text-3xl font-bold text-[#252B30] dark:text-[#EAE6DD] sm:text-4xl">
          {siteConfig.chapters.energy.title[lang]}
        </h1>
        <p className="max-w-3xl text-base leading-8 text-[#565F66] dark:text-[#B8BEC4]">
          {lang === 'ar'
            ? 'تحليل الظواهر الفيزيائية التي فرضت سقفًا على التردد وكثافة الطاقة في المعالجات النانومترية، مدعومًا ببيانات نمو الترانزستورات (1971–2023) ومعادلة القدرة الكهربائية.'
            : 'Analysis of subthreshold leakage, quantum oxide tunneling, thermal density walls, and Dark Silicon alongside the verified 1971–2023 transistor-count trajectory.'}
        </p>
      </header>

      {/* Distinct Editorial Layout 2: 65% Main Scientific Essay + 35% Margin Notes & Simulator */}
      <section className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <VisualFrame
            src={resolveImage('thermalDie', IMAGES.thermalDie)}
            figureNumber={lang === 'ar' ? 'لوحة 2.1' : 'Plate 2.1'}
            alt={
              lang === 'ar'
                ? 'تصوير حراري بالأشعة تحت الحمراء لشريحة معالج'
                : 'Infrared thermal distribution across a dense microprocessor die'
            }
            caption={
              lang === 'ar'
                ? 'توزيع البؤر الحرارية على شريحة سيليكون: يفرض تركز القدرة في النوى النشطة حدودًا صارمة على التبريد الهوائي.'
                : 'Thermal hotspot distribution across active execution cores illustrating heat-flux concentration limits.'
            }
            aspectClass="aspect-video"
          />

          {/* Scientific Limits Table */}
          <div className="space-y-3">
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'الجدول 2.1' : 'Table 2.1'}
            </p>
            <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'الظواهر الفيزيائية المقيدة لاستمرار قانون مور'
                : 'Physical Bottlenecks Constraining Classical Scaling'}
            </h2>
            <div className="overflow-x-auto rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
              <table className="w-full text-start text-sm">
                <thead className="border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] text-xs text-[#565F66] dark:text-[#A4AAB0]">
                  <tr>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الظاهرة الفيزيائية' : 'Physical Phenomenon'}</th>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الآلية والنتيجة' : 'Mechanism & Impact'}</th>
                    <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'المرجع العلمي' : 'Citation'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                      {lang === 'ar' ? 'التسرب الكهربائي (Leakage)' : 'Subthreshold & Gate Leakage'}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-6 text-[#565F66] dark:text-[#B8BEC4]">
                      {lang === 'ar'
                        ? 'عند سماكة عازل ~1–2 نانومتر تتسرب الإلكترونات عبر النفق الكمومي حتى عند إيقاف التبديل.'
                        : 'At ~1–2 nm oxide thickness, electrons tunnel across the gate barrier even while transistors are idle.'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
                      IEEE JSSC / Dennard
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                      {lang === 'ar' ? 'نهاية تحجيم دينارد (~2005)' : 'End of Dennard Scaling (~2005)'}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-6 text-[#565F66] dark:text-[#B8BEC4]">
                      {lang === 'ar'
                        ? 'تعذر خفض جهد التشغيل (Vdd) دون ~0.7–1.0 فولت، فارتفعت كثافة الطاقة الحرارية مع كل جيل.'
                        : 'Supply voltage could not fall below ~0.7–1.0 V without excessive leakage, ending constant power density.'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
                      Dennard et al. (1974)
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3.5 font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                      {lang === 'ar' ? 'السيليكون المظلم (Dark Silicon)' : 'Dark Silicon Thermal Budget'}
                    </td>
                    <td className="px-4 py-3.5 text-xs leading-6 text-[#565F66] dark:text-[#B8BEC4]">
                      {lang === 'ar'
                        ? 'عدم قدرة الشريحة على تشغيل جميع ترانزستوراتها بأقصى تردد في وقت واحد ضمن حد التبريد (~100–150 W/cm²).'
                        : 'Thermal ceilings (~100–150 W/cm² air limit) force large fractions of modern dies to stay idle or downclocked.'}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
                      Esmaeilzadeh et al., ISCA 2011
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <SourceReferenceBar
              sources={[
                { label: 'Dennard et al. (IEEE 1974)', url: 'https://ieeexplore.ieee.org/document/1050511' },
                { label: 'Esmaeilzadeh et al. — Dark Silicon (ISCA 2011)', url: 'https://ieeexplore.ieee.org/document/6307773' },
              ]}
            />
          </div>
        </div>

        {/* Margin Column: Physics Equation & Interactive Controls */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-5 space-y-4">
            <p className="font-mono text-xs text-[#78918A]">
              {lang === 'ar' ? 'حاشية فيزيائية تفاعلية' : 'Margin Note · Power Equation'}
            </p>
            <h3 className="text-base font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'معادلة القدرة الكهربائية في CMOS' : 'CMOS Dynamic & Static Power Model'}
            </h3>
            <div
              dir="ltr"
              className="rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] p-3 font-mono text-xs text-[#40566B] dark:text-[#EAE6DD]"
            >
              P_total = (α · C · V² · f) + (V · I_leak)
            </div>
            <p className="text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
              {lang === 'ar'
                ? 'نموذج تعليمي يوضح الأثر التربيعي للجهد (V²) على الحرارة الناتجة عند محاولة رفع التردد (f).'
                : 'Educational model demonstrating how quadratic voltage (V²) amplifies heat when raising clock frequency (f).'}
            </p>

            <div className="space-y-4 border-t border-[#E5E0D6] dark:border-[#252B33] pt-4 text-xs">
              <label className="block space-y-1.5">
                <div className="flex justify-between">
                  <span>{lang === 'ar' ? 'الجهد (V)' : 'Voltage (V)'}</span>
                  <span className="font-mono font-semibold tabular-nums">{voltage.toFixed(2)} V</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.45}
                  step={0.05}
                  value={voltage}
                  onChange={(e) => setVoltage(Number(e.target.value))}
                  className="w-full accent-[#40566B] cursor-pointer"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between">
                  <span>{lang === 'ar' ? 'التردد (GHz)' : 'Frequency (GHz)'}</span>
                  <span className="font-mono font-semibold tabular-nums">{frequencyGHz.toFixed(1)} GHz</span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={6.0}
                  step={0.1}
                  value={frequencyGHz}
                  onChange={(e) => setFrequencyGHz(Number(e.target.value))}
                  className="w-full accent-[#40566B] cursor-pointer"
                />
              </label>

              <label className="block space-y-1.5">
                <div className="flex justify-between">
                  <span>{lang === 'ar' ? 'نسبة التسرب (%)' : 'Leakage Share (%)'}</span>
                  <span className="font-mono font-semibold tabular-nums text-[#C18B61]">{leakageRatio}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={45}
                  step={1}
                  value={leakageRatio}
                  onChange={(e) => setLeakageRatio(Number(e.target.value))}
                  className="w-full accent-[#C18B61] cursor-pointer"
                />
              </label>
            </div>

            <dl className="divide-y divide-[#E5E0D6] dark:divide-[#252B33] border-t border-[#D8D3C8] dark:border-[#2C333B] pt-2 text-xs">
              <div className="flex justify-between py-2">
                <dt className="text-[#565F66] dark:text-[#A4AAB0]">{lang === 'ar' ? 'القدرة الديناميكية' : 'Dynamic Power'}</dt>
                <dd className="font-mono font-semibold tabular-nums">{powerEstimate.dynamicW} W</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#565F66] dark:text-[#A4AAB0]">{lang === 'ar' ? 'القدرة المتسربة' : 'Static Leakage'}</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#C18B61]">{powerEstimate.staticW} W</dd>
              </div>
              <div className="flex justify-between py-2 font-bold text-[#40566B] dark:text-[#EAE6DD]">
                <dt>{lang === 'ar' ? 'الحمل الحراري الكلي' : 'Estimated Total'}</dt>
                <dd className="font-mono tabular-nums">{powerEstimate.totalW} W</dd>
              </div>
            </dl>

            <div className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-[11px] leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
              <span className="font-semibold text-[#40566B] dark:text-[#C18B61]">
                {lang === 'ar' ? 'المرجع: ' : 'Source: '}
              </span>
              <a
                href="https://ieeexplore.ieee.org/document/1050511"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-[#40566B]"
              >
                Dennard et al., IEEE JSSC (1974)
              </a>
            </div>
          </div>
        </aside>
      </section>

      {/* Scientific Figures: Fig 2.1 Transistor-Count Growth + Fig 2.2 Clock Plateau */}
      <section className="grid gap-8 lg:grid-cols-2">
        <figure className="space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
                {lang === 'ar' ? 'شكل 2.1' : 'Fig. 2.1'}
              </p>
              <h2 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar' ? 'منحنى نمو عدد الترانزستورات (1971–2023)' : 'Transistor-Count Growth Trajectory (1971–2023)'}
              </h2>
            </div>

            <div className="inline-flex rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] p-0.5">
              <button
                type="button"
                onClick={() => setLogScale(true)}
                className={`min-h-[36px] rounded-sm px-3 py-1 text-xs font-medium cursor-pointer ${
                  logScale ? 'bg-[#40566B] text-white' : 'text-[#565F66] dark:text-[#A4AAB0]'
                }`}
              >
                {lang === 'ar' ? 'لوغاريتمي' : 'Log'}
              </button>
              <button
                type="button"
                onClick={() => setLogScale(false)}
                className={`min-h-[36px] rounded-sm px-3 py-1 text-xs font-medium cursor-pointer ${
                  !logScale ? 'bg-[#40566B] text-white' : 'text-[#565F66] dark:text-[#A4AAB0]'
                }`}
              >
                {lang === 'ar' ? 'خطي' : 'Linear'}
              </button>
            </div>
          </div>

          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={TRANSISTOR_GROWTH_DATA} margin={{ top: 10, right: 16, left: 16, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="year" stroke="#565F66" fontSize={11} />
                <YAxis
                  scale={logScale ? 'log' : 'linear'}
                  domain={logScale ? [1000, 100000000000] : [0, 'auto']}
                  stroke="#565F66"
                  fontSize={11}
                  tickFormatter={(val: number) => {
                    if (val >= 1e9) return `${(val / 1e9).toFixed(0)}B`;
                    if (val >= 1e6) return `${(val / 1e6).toFixed(0)}M`;
                    if (val >= 1e3) return `${(val / 1e3).toFixed(0)}K`;
                    return String(val);
                  }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#D8D3C8',
                    color: '#252B30',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [
                    typeof value === 'number' ? value.toLocaleString() : String(value ?? ''),
                    'Transistors',
                  ]}
                  labelFormatter={(label, payload) => {
                    const row = payload?.[0]?.payload as (typeof TRANSISTOR_GROWTH_DATA)[number] | undefined;
                    return row ? `${label} — ${row.processor} (${row.nodeNm} nm)` : String(label);
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="transistors"
                  stroke="#40566B"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: '#C18B61', stroke: '#40566B', strokeWidth: 1 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <figcaption className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
            <strong>{lang === 'ar' ? 'التفسير والمصدر: ' : 'Caption & Source: '}</strong>
            {lang === 'ar'
              ? 'يُظهر المقياس اللوغاريتمي استمرار تضاعف الترانزستورات من 2,300 (Intel 4004, 1971) إلى 92 مليارًا (Apple M3 Max, 2023). المصدر: نشرات Intel وAMD وApple الرسمية.'
              : 'Logarithmic scaling shows transistor growth from 2,300 (Intel 4004, 1971) to 92B (Apple M3 Max, 2023). Source: Official Intel, AMD, and Apple specifications.'}
          </figcaption>
          <SourceReferenceBar
            sources={[
              { label: 'Moore (1965)', url: 'https://ieeexplore.ieee.org/document/4785860' },
              {
                label: 'AMD EPYC / Intel 4004 Specs',
                url: 'https://www.amd.com/en/products/processors/server/epyc/9004-series.html',
              },
            ]}
          />
        </figure>

        <figure className="space-y-4 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 sm:p-6">
          <div>
            <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
              {lang === 'ar' ? 'شكل 2.2' : 'Fig. 2.2'}
            </p>
            <h2 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'توقف صعود التردد (MHz) مقابل الطاقة الحرارية (W)' : 'Clock Frequency Plateau (MHz) vs. TDP (Watts)'}
            </h2>
          </div>

          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={TRANSISTOR_GROWTH_DATA} margin={{ top: 10, right: 16, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(120,145,138,0.25)" />
                <XAxis dataKey="year" stroke="#565F66" fontSize={11} />
                <YAxis yAxisId="left" stroke="#40566B" fontSize={11} unit=" MHz" />
                <YAxis yAxisId="right" orientation="right" stroke="#C18B61" fontSize={11} unit=" W" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FAF9F6',
                    borderColor: '#D8D3C8',
                    color: '#252B30',
                    fontSize: '12px',
                  }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="clockMHz"
                  name="Clock (MHz)"
                  stroke="#40566B"
                  strokeWidth={2}
                  dot={{ r: 3.5 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="tdpWatts"
                  name="TDP (W)"
                  stroke="#C18B61"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3.5 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <figcaption className="border-t border-[#E5E0D6] dark:border-[#252B33] pt-3 text-xs leading-6 text-[#565F66] dark:text-[#A4AAB0]">
            <strong>{lang === 'ar' ? 'التفسير والمصدر: ' : 'Caption & Source: '}</strong>
            {lang === 'ar'
              ? 'استقر التردد حول 3–4 غيغاهرتز بعد عام 2004 مع وصول الطاقة الحرارية التصميمية إلى سقف التبريد، مما دفع المصممين إلى تعدد النوى بدل تسريع النواة الواحدة. المصدر: بيانات مواصفات المعالجات المعلنة.'
              : 'Single-core clocks plateaued around 3–4 GHz after 2004 as TDP reached thermal ceilings, shifting designs toward multi-core parallelism. Source: Published processor datasheets.'}
          </figcaption>
          <SourceReferenceBar
            sources={[
              { label: 'Dennard et al. (IEEE 1974)', url: 'https://ieeexplore.ieee.org/document/1050511' },
              { label: 'Dark Silicon (ISCA 2011)', url: 'https://ieeexplore.ieee.org/document/6307773' },
            ]}
          />
        </figure>
      </section>
    </div>
  );
};
