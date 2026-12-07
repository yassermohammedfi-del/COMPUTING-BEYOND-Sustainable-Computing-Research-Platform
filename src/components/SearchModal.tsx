import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';
import { SEARCHABLE_INDEX, t } from '../data/researchData.ts';

export const SearchModal: React.FC = () => {
  const { lang, searchOpen, setSearchOpen, navigateTo } = useApp();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCHABLE_INDEX;
    return SEARCHABLE_INDEX.filter(
      (item) =>
        item.title.ar.toLowerCase().includes(q) ||
        item.title.en.toLowerCase().includes(q) ||
        item.snippet.ar.toLowerCase().includes(q) ||
        item.snippet.en.toLowerCase().includes(q) ||
        item.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [query]);

  if (!searchOpen) return null;

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#252B30]/60 p-4 pt-20"
      onClick={() => setSearchOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lang === 'ar' ? 'البحث في محتوى البحث' : 'Search research sections'}
        className="w-full max-w-2xl overflow-hidden rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#D8D3C8] dark:border-[#2C333B] px-4 py-3">
          <Search className="h-4 w-4 text-[#565F66] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'ar'
                ? 'ابحث في المحاور البحثية (SPECpower، TPU، التسرب الكهربائي، ENIAC)...'
                : 'Search research sections (SPECpower, TPU, leakage, ENIAC)...'
            }
            className="w-full bg-transparent text-sm text-[#252B30] dark:text-[#EAE6DD] placeholder:text-[#565F66] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label={lang === 'ar' ? 'إغلاق البحث' : 'Close search'}
            className="rounded p-1 text-[#565F66] hover:text-[#252B30] dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto divide-y divide-[#E5E0D6] dark:divide-[#252B33]">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#565F66] dark:text-[#A4AAB0]">
              {lang === 'ar'
                ? 'لم يتم العثور على نتائج مطابقة.'
                : 'No matching research sections found.'}
            </div>
          ) : (
            results.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => navigateTo(entry.page)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start hover:bg-[#ECE9E2] dark:hover:bg-[#252B30] transition-colors cursor-pointer"
              >
                <div className="space-y-1">
                  <div className="text-sm font-semibold text-[#252B30] dark:text-[#EAE6DD]">
                    {t(entry.title, lang)}
                  </div>
                  <p className="text-xs leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
                    {t(entry.snippet, lang)}
                  </p>
                </div>
                <ArrowIcon className="h-4 w-4 text-[#40566B] dark:text-[#C18B61] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
