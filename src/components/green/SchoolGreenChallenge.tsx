import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext.tsx';
import { GREEN_CHALLENGE_CATALOG } from '../../lib/greenComputeEngine.ts';
import { IMAGES } from '../../data/researchData.ts';
import { VisualFrame } from '../VisualFrame.tsx';
import { SourceReferenceBar } from '../SourceReferenceBar.tsx';

export interface SavedChallengeRow {
  id: number;
  userId: number;
  participantName: string;
  participantRole: string;
  gradeOrDept: string;
  challengeId: string;
  completed: boolean;
  weeklyHoursSavedEst: number;
  createdAt: string;
}

export const SchoolGreenChallenge: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();
  const [adoptedIds, setAdoptedIds] = useState<string[]>([
    GREEN_CHALLENGE_CATALOG[0].id,
    GREEN_CHALLENGE_CATALOG[1].id,
    GREEN_CHALLENGE_CATALOG[2].id,
  ]);
  const [labDevices, setLabDevices] = useState(25);

  const togglePractice = (id: string) => {
    setAdoptedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const adoptionStats = useMemo(() => {
    const selected = GREEN_CHALLENGE_CATALOG.filter((c) => adoptedIds.includes(c.id));
    const weeklyHoursPerDevice = selected.reduce((acc, c) => acc + c.weeklyHoursSavedEst, 0);
    // Conservative 45W average idle saving across displays & desktops during avoided idle hours
    const estTermKwhSaved = Number(
      ((labDevices * weeklyHoursPerDevice * 16 * 45) / 1000).toFixed(1)
    );
    return {
      selectedCount: selected.length,
      weeklyHoursPerDevice,
      estTermKwhSaved,
    };
  }, [adoptedIds, labDevices]);

  return (
    <div className="space-y-10">
      {/* Header + Plate G.3 Wattmeter Setup */}
      <div className="grid items-start gap-8 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="space-y-1.5 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-4">
            <p className="font-mono text-xs font-semibold text-[#78918A]">
              SCHOOL GREEN CHALLENGE · APPLIED CONSERVATION PLAN
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar'
                ? 'التحدي المدرسي الأخضر: خطة الترشيد العملي بالمعامل'
                : 'School Green Challenge: Practical Lab Conservation Checklist'}
            </h2>
          </div>

          <p className="text-sm leading-8 text-[#565F66] dark:text-[#B8BEC4]">
            {lang === 'ar'
              ? 'حزمة إجراءات تشغيلية قابلة للتطبيق الفوري داخل المعامل والفصول الذكية دون تكلفة إضافية. يمكن لإدارة المدرسة تحديد الممارسات المعتمدة لحساب الوفر التقديري بساعات التشغيل الخامل.'
              : 'Immediately actionable operational practices for school computer labs and smart classrooms with zero hardware cost. Select practices below to estimate idle-hour and energy savings.'}
          </p>

          <div className="grid grid-cols-3 gap-3 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-4 text-xs">
            <div>
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'الإجراءات المختارة' : 'Selected Actions'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#40566B] dark:text-[#C18B61] tabular-nums">
                {adoptionStats.selectedCount} / {GREEN_CHALLENGE_CATALOG.length}
              </div>
            </div>
            <div>
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'ساعات خمول موفرة/جهاز' : 'Idle Hours Saved/PC'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#78918A] tabular-nums">
                {adoptionStats.weeklyHoursPerDevice} h/wk
              </div>
            </div>
            <div>
              <div className="text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'وفر فصلي تقديري' : 'Est. Term Savings'}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
                {adoptionStats.estTermKwhSaved} kWh
              </div>
            </div>
          </div>

          <label className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2]/60 dark:bg-[#14181D] px-4 py-3 text-xs">
            <span className="font-semibold text-[#252B30] dark:text-[#EAE6DD]">
              {lang === 'ar' ? 'عدد أجهزة المعمل المشمولة بالتطبيق:' : 'Lab Workstations Covered:'}
            </span>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={5}
                max={120}
                step={5}
                value={labDevices}
                onChange={(e) => setLabDevices(Number(e.target.value))}
                className="w-32 sm:w-44 accent-[#78918A] cursor-pointer"
              />
              <span className="font-mono font-bold text-[#40566B] dark:text-[#C18B61] tabular-nums w-10 text-end">
                {labDevices}
              </span>
            </div>
          </label>
        </div>

        <div className="lg:col-span-5">
          <VisualFrame
            src={resolveImage('wattmeterLab', IMAGES.wattmeterLab)}
            figureNumber={lang === 'ar' ? 'لوحة G.3' : 'Plate G.3'}
            alt={
              lang === 'ar'
                ? 'قياس استهلاك محطة عمل مدرسية وشاشة عرض بواسطة جهاز قياس القدرة الرقمي Wattmeter'
                : 'Academic workstation and monitor connected through a digital AC power wattmeter'
            }
            caption={
              lang === 'ar'
                ? 'التحقق الميداني بالعداد الرقمي (Wattmeter): يوضح الفرق المباشر بالوات بين وضع التشغيل النشط ووضع السكون العميق وإطفاء الشاشة.'
                : 'Field wattmeter verification: demonstrates live wattage drop between active display use, sleep state, and monitor power-off.'
            }
            aspectClass="aspect-[16/10]"
          />
        </div>
      </div>

      {/* Practical Tips & Interactive Weekly Challenges Catalog */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-[#252B30] dark:text-[#EAE6DD]">
          {lang === 'ar'
            ? 'دليل التحديات والممارسات العملية (مربوطة بالتفسير الفيزيائي)'
            : 'Practical Conservation Guide (Physics-Backed School Actions)'}
        </h3>

        <div className="grid gap-4 md:grid-cols-2">
          {GREEN_CHALLENGE_CATALOG.map((tip, idx) => {
            const active = adoptedIds.includes(tip.id);
            return (
              <button
                key={tip.id}
                type="button"
                onClick={() => togglePractice(tip.id)}
                className={`rounded border p-4 text-start space-y-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#78918A] bg-[#FAF9F6] dark:bg-[#1C2128]'
                    : 'border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6]/60 dark:bg-[#14181D]/60 opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#40566B] dark:text-[#C18B61]">
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        active ? 'text-[#78918A]' : 'text-[#A4AAB0]/50'
                      }`}
                    />
                    <span>
                      {lang === 'ar' ? `إجراء عملي 0${idx + 1}` : `Action 0${idx + 1}`}
                    </span>
                  </span>
                  <span className="font-mono text-[#78918A]">
                    ~{tip.weeklyHoursSavedEst}{' '}
                    {lang === 'ar' ? 'ساعة خمول موفرة/أسبوع' : 'h/wk est.'}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#252B30] dark:text-[#EAE6DD]">
                  {lang === 'ar' ? tip.titleAr : tip.titleEn}
                </h4>
                <p className="text-xs font-medium text-[#78918A]">
                  {lang === 'ar' ? tip.impactAr : tip.impactEn}
                </p>
                <p className="text-xs leading-6 text-[#565F66] dark:text-[#B8BEC4]">
                  {lang === 'ar' ? tip.scienceAr : tip.scienceEn}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <SourceReferenceBar
        sources={[
          {
            label: 'ENERGY STAR School Conservation',
            url: 'https://www.energystar.gov/products/low_carbon_it_campaign/put_your_computers_sleep',
          },
        ]}
        note={
          lang === 'ar'
            ? `تاريخ الاطلاع: ${siteConfig.referenceAccessDate} — الأرقام التقديرية قابلة للمعايرة عبر قياسات الـ Wattmeter الفعلية.`
            : `Accessed: ${siteConfig.referenceAccessDate} — Estimates may be calibrated with direct Wattmeter readings.`
        }
      />
    </div>
  );
};
