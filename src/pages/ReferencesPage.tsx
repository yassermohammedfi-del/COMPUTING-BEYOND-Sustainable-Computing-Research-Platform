import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { REFERENCES_LIST, ReferenceItem, t } from '../data/researchData.ts';

type RefCategory = 'all' | ReferenceItem['category'];

export const ReferencesPage: React.FC = () => {
  const { lang, siteConfig } = useApp();
  const [category, setCategory] = useState<RefCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REFERENCES_LIST.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.authorsOrOrg.toLowerCase().includes(q) ||
        item.publication.toLowerCase().includes(q) ||
        item.relevance.ar.toLowerCase().includes(q) ||
        item.relevance.en.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const categories: Array<{ id: RefCategory; label: { ar: string; en: string } }> = [
    { id: 'all', label: { ar: 'جميع المصادر', en: 'All Sources' } },
    { id: 'papers', label: { ar: 'أوراق علمية محكمة', en: 'Peer-Reviewed Papers' } },
    { id: 'energy', label: { ar: 'تقارير الطاقة والبيانات', en: 'Energy & Demand Reports' } },
    { id: 'benchmarks', label: { ar: 'قياسات SPECpower', en: 'SPECpower Benchmarks' } },
    { id: 'vendors', label: { ar: 'وثائق المصنّعين', en: 'Vendor Documentation' } },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <header className="space-y-3 border-b border-[#D8D3C8] dark:border-[#2C333B] pb-8">
        <p className="font-mono text-xs font-semibold text-[#C18B61]">
          {lang === 'ar' ? 'الببليوغرافيا والتوثيق العلمي' : 'Academic Bibliography'}
        </p>
        <h1 className="text-balance text-3xl font-bold text-[#252B30] dark:text-[#EAE6DD] sm:text-4xl">
          {lang === 'ar' ? 'المراجع العلمية والوثائق الرسمية المعتمدة' : 'Primary Scientific References & Official Documentation'}
        </h1>
        <p className="max-w-3xl text-base leading-8 text-[#565F66] dark:text-[#B8BEC4]">
          {lang === 'ar'
            ? `قائمة المراجع الكاملة التي استند إليها ${siteConfig.teamNameAr} في جميع الأرقام القياسية والتحليلات الفيزيائية والمقارنات الواردة في البحث.`
            : `Complete primary bibliography cited by ${siteConfig.teamNameEn} across the five research sections.`}
        </p>
      </header>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#14181D] p-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                category === cat.id
                  ? 'bg-[#40566B] text-white'
                  : 'text-[#565F66] dark:text-[#A4AAB0] hover:text-[#252B30] dark:hover:text-[#EAE6DD]'
              }`}
            >
              {cat.label[lang]}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#565F66]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'ar' ? 'تصفية المراجع...' : 'Filter citations...'}
            className="w-full rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] py-2 ps-9 pe-3 text-sm text-[#252B30] dark:text-[#EAE6DD] placeholder:text-[#565F66] focus:border-[#40566B] focus:outline-none"
          />
        </div>
      </div>

      <div className="divide-y divide-[#D8D3C8] dark:divide-[#2C333B] rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#565F66] dark:text-[#A4AAB0]">
            {lang === 'ar' ? 'لا توجد مراجع مطابقة لبحثك.' : 'No references match your filter.'}
          </div>
        ) : (
          filtered.map((ref, idx) => (
            <article
              key={ref.id}
              className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#565F66] dark:text-[#A4AAB0]">
                  <span className="font-mono font-semibold text-[#C18B61]">
                    [{String(idx + 1).padStart(2, '0')}]
                  </span>
                  <span>{ref.authorsOrOrg}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{ref.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ref.publication}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] text-[#78918A]">
                    {lang === 'ar' ? 'تاريخ الدخول:' : 'Accessed:'}{' '}
                    {ref.accessedDate || siteConfig.referenceAccessDate}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#252B30] dark:text-[#EAE6DD]" dir="ltr">
                  {ref.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#565F66] dark:text-[#B8BEC4]">
                  {t(ref.relevance, lang)}
                </p>
              </div>

              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] px-3.5 py-2 text-xs font-medium text-[#40566B] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors whitespace-nowrap"
              >
                <span>{lang === 'ar' ? 'فتح المصدر' : 'Open Source'}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </article>
          ))
        )}
      </div>
    </div>
  );
};
