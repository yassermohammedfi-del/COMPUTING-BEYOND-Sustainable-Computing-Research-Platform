import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext.tsx';
import { IMAGES, PROCESSOR_ERAS, t } from '../data/researchData.ts';
import { VisualFrame } from '../components/VisualFrame.tsx';
import { MicroprocessorDiagram, TransistorDiagram } from '../components/TechnicalDiagrams.tsx';
import { SourceReferenceBar } from '../components/SourceReferenceBar.tsx';

export const EvolutionPage: React.FC = () => {
  const { lang, siteConfig, resolveImage } = useApp();
  const [selectedEraId, setSelectedEraId] = useState<string>(PROCESSOR_ERAS[0].id);
  const author = siteConfig.members.find((m) => m.chapterId === 'evolution');

  const selectedEra =
    PROCESSOR_ERAS.find((era) => era.id === selectedEraId) ?? PROCESSOR_ERAS[0];

  const eraImageKey: keyof typeof IMAGES =
    selectedEra.id === 'vacuum'
      ? 'vacuumTubes'
      : selectedEra.id === 'transistor'
        ? 'discreteTransistor'
        : selectedEra.id === 'ic'
          ? 'transistorIc'
          : selectedEra.id === 'microprocessor'
            ? 'microprocessorDie'
            : 'modernProcessor';

  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Editorial Section Header */}
      <header className="space-y-3 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
          <span className="font-mono font-semibold text-[#C18B61]">
            {lang === 'ar' ? 'المحور البحثي 01' : 'Research Chapter 01'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {lang === 'ar'
              ? `إعداد: ${author?.nameAr ?? 'ياسر محمد'}`
              : `Author: ${author?.nameEn ?? 'Yasser Mohamed'}`}
          </span>
        </div>
        <h1 className="text-balance text-3xl font-bold text-[#252B30] dark:text-[#EAE6DD] sm:text-4xl">
          {siteConfig.chapters.evolution.title[lang]}
        </h1>
        <p className="max-w-3xl text-base leading-8 text-[#565F66] dark:text-[#B8BEC4]">
          {lang === 'ar'
            ? 'عرض تسلسلي تاريخي عبر خمس حقب هندسية رئيسية يوضح كيف انتقلت الحوسبة من استهلاك عشرات الجولات للعملية الواحدة في الصمامات المفرغة إلى الميكروجول والنانوجول في المعالجات الدقيقة الحديثة.'
            : 'A chronological engineering record across five eras, tracking how energy per computation dropped from tens of Joules per addition in vacuum-tube mainframes to microjoules in modern servers.'}
        </p>
      </header>

      {/* Distinct Editorial Layout 1: Sticky Chronology Index (30%) + Archival Specimen Plates (70%) */}
      <section className="grid gap-10 lg:grid-cols-12">
        {/* Sticky Era Rail */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-20 space-y-3">
            <h2 className="text-xs font-semibold text-[#565F66] dark:text-[#A4AAB0]">
              {lang === 'ar' ? 'الخط الزمني البصري للحقب الخمس' : 'Visual Chronology Index'}
            </h2>
            <div
              role="tablist"
              aria-label={lang === 'ar' ? 'حقب تطور المعالجات' : 'Processor evolution eras'}
              className="divide-y divide-[#E5E0D6] dark:divide-[#252B33] rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]"
            >
              {PROCESSOR_ERAS.map((era, idx) => {
                const active = era.id === selectedEraId;
                return (
                  <button
                    key={era.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setSelectedEraId(era.id)}
                    className={`flex min-h-[52px] w-full items-start justify-between gap-3 p-3.5 sm:p-4 text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#40566B] text-white'
                        : 'hover:bg-[#ECE9E2] dark:hover:bg-[#232932] text-[#252B30] dark:text-[#EAE6DD]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span
                        className={`font-mono text-xs ${
                          active ? 'text-[#E6D5C3]' : 'text-[#C18B61]'
                        }`}
                      >
                        0{idx + 1} · {era.period}
                      </span>
                      <div className="text-sm font-semibold">{t(era.title, lang)}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Archival Monograph Panel */}
        <article className="space-y-8 lg:col-span-8">
          <div className="space-y-4">
            <p className="font-mono text-xs font-semibold text-[#40566B] dark:text-[#C18B61]">
              {selectedEra.period} · {selectedEra.representativeSystem}
            </p>
            <h3 className="text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
              {t(selectedEra.milestone, lang)}
            </h3>
            <p className="text-sm leading-8 text-[#252B30] dark:text-[#EAE6DD]">
              {t(selectedEra.description, lang)}
            </p>
          </div>

          {selectedEra.image && (
            <VisualFrame
              src={resolveImage(eraImageKey, selectedEra.image)}
              figureNumber={lang === 'ar' ? `لوحة ${selectedEra.period}` : `Plate ${selectedEra.period}`}
              alt={t(selectedEra.title, lang)}
              caption={`${selectedEra.representativeSystem} — ${selectedEra.source}`}
              aspectClass="aspect-[16/10]"
            />
          )}

          {selectedEra.diagramType === 'transistor' && <TransistorDiagram lang={lang} />}
          {selectedEra.diagramType === 'microprocessor' && <MicroprocessorDiagram lang={lang} />}

          {/* Structured Single-Era Technical Ledger */}
          <dl className="divide-y divide-[#E5E0D6] dark:divide-[#252B33] rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] text-sm">
            <div className="grid gap-2 px-5 py-3.5 sm:grid-cols-3">
              <dt className="text-xs font-semibold text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'المكونات / المفاتيح' : 'Switch / Transistor Count'}
              </dt>
              <dd className="sm:col-span-2 font-mono text-xs text-[#252B30] dark:text-[#EAE6DD] tabular-nums">
                {selectedEra.transistorOrSwitchCount}
              </dd>
            </div>
            <div className="grid gap-2 px-5 py-3.5 sm:grid-cols-3">
              <dt className="text-xs font-semibold text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'القدرة الكهربائية للنظام' : 'System Power Draw'}
              </dt>
              <dd className="sm:col-span-2 font-mono text-xs font-semibold text-[#40566B] dark:text-[#C18B61] tabular-nums">
                {selectedEra.powerDraw}
              </dd>
            </div>
            <div className="grid gap-2 px-5 py-3.5 sm:grid-cols-3">
              <dt className="text-xs font-semibold text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'الطاقة لكل عملية حسابية' : 'Energy per Computation'}
              </dt>
              <dd className="sm:col-span-2 text-xs leading-6 text-[#252B30] dark:text-[#EAE6DD]">
                {t(selectedEra.energyPerComputation, lang)}
              </dd>
            </div>
            <div className="grid gap-2 px-5 py-3.5 sm:grid-cols-3">
              <dt className="text-xs font-semibold text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'السياق التاريخي لقانون مور' : "Moore's Law Context"}
              </dt>
              <dd className="sm:col-span-2 text-xs leading-6 text-[#565F66] dark:text-[#B8BEC4]">
                {t(selectedEra.mooreContext, lang)}
              </dd>
            </div>
            <div className="grid gap-2 px-5 py-3.5 sm:grid-cols-3">
              <dt className="text-xs font-semibold text-[#565F66] dark:text-[#A4AAB0]">
                {lang === 'ar' ? 'المرجع الموثق' : 'Primary Source'}
              </dt>
              <dd className="sm:col-span-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
                {selectedEra.source}
              </dd>
            </div>
          </dl>
        </article>
      </section>

      {/* Cross-Era Scientific Comparison Table */}
      <section className="space-y-4 border-t border-[#D8D3C8] dark:border-[#2C333B] pt-12">
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#40566B] dark:text-[#C18B61]">
            {lang === 'ar' ? 'الجدول 1.1' : 'Table 1.1'}
          </p>
          <h2 className="text-xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
            {lang === 'ar'
              ? 'جدول المقارنة التاريخية للحجم والأداء والطاقة لكل عملية حسابية'
              : 'Cross-Era Comparison of Physical Footprint, Power & Energy per Operation'}
          </h2>
        </div>

        <div className="overflow-x-auto rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
          <table className="w-full min-w-[780px] text-start text-sm">
            <thead className="border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] text-xs text-[#565F66] dark:text-[#A4AAB0]">
              <tr>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الحقبة' : 'Era'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'النظام المرجعي' : 'Reference System'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الكثافة / المفاتيح' : 'Switch Count'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'القدرة (W)' : 'Power (W)'}</th>
                <th className="px-4 py-3 text-start font-semibold">{lang === 'ar' ? 'الطاقة لكل عملية' : 'Energy / Operation'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
              {PROCESSOR_ERAS.map((era) => (
                <tr key={era.id} className="hover:bg-[#F5F3EE] dark:hover:bg-[#232932]">
                  <td className="px-4 py-3.5 font-semibold text-[#252B30] dark:text-[#EAE6DD] whitespace-nowrap">
                    {era.period} · {t(era.title, lang)}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#565F66] dark:text-[#B8BEC4]">
                    {era.representativeSystem}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#252B30] dark:text-[#EAE6DD]">
                    {era.transistorOrSwitchCount}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-[#40566B] dark:text-[#C18B61]">
                    {era.powerDraw}
                  </td>
                  <td className="px-4 py-3.5 text-xs leading-relaxed text-[#252B30] dark:text-[#EAE6DD]">
                    {t(era.energyPerComputation, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SourceReferenceBar
          sources={[
            { label: 'ENIAC Technical Reports / CHM' },
            { label: 'Dennard et al. (IEEE JSSC 1974)', url: 'https://ieeexplore.ieee.org/document/1050511' },
            { label: 'AMD EPYC 9004', url: 'https://www.amd.com/en/products/processors/server/epyc/9004-series.html' },
            { label: 'SPECpower_ssj2008', url: 'https://www.spec.org/power_ssj2008/results/power_ssj2008.html' },
          ]}
        />
      </section>
    </div>
  );
};
