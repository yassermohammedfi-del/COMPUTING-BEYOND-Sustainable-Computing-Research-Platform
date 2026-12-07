import React, { useState } from 'react';
import { Globe, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { ChapterId, useApp } from '../contexts/AppContext.tsx';
import { NAV_ITEMS, t } from '../data/researchData.ts';

export const Navbar: React.FC = () => {
  const { lang, toggleLang, theme, toggleTheme, currentPage, navigateTo, setSearchOpen, siteConfig } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNavItems = NAV_ITEMS.filter((item) => {
    if (item.id === 'green' && !siteConfig.showGreenCompute) return false;
    if ((siteConfig.deletedChapters as string[]).includes(item.id)) return false;
    if (
      item.id === 'evolution' ||
      item.id === 'energy' ||
      item.id === 'demand' ||
      item.id === 'servers' ||
      item.id === 'accelerators'
    ) {
      return siteConfig.chapters[item.id as ChapterId]?.visible !== false;
    }
    return true;
  });

  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D]">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="text-sm sm:text-base font-bold tracking-tight text-[#252B30] dark:text-[#EAE6DD] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#40566B]"
        >
          {lang === 'ar' ? siteConfig.projectTitleAr : siteConfig.projectTitleEn}
        </button>

        {/* Zone 2: Clean Single-Line Academic Navigation */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden xl:flex items-center gap-4"
        >
          {visibleNavItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                className={`relative py-1 text-xs xl:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#40566B] dark:text-[#C18B61] font-semibold'
                    : 'text-[#565F66] hover:text-[#252B30] dark:text-[#A4AAB0] dark:hover:text-[#EAE6DD]'
                }`}
              >
                {t(item.label, lang)}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-[#C18B61]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Utility Action Cluster */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={lang === 'ar' ? 'بحث في الأقسام البحثية' : 'Search research sections'}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-2.5 text-xs font-medium text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-[#40566B] dark:text-[#C18B61]" />
            <span className="hidden sm:inline">{lang === 'ar' ? 'بحث' : 'Search'}</span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label={lang === 'ar' ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic'}
            className="inline-flex h-8 items-center gap-1.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-2.5 text-xs font-medium text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#40566B] dark:text-[#78918A]" />
            <span className="font-mono">{lang === 'ar' ? 'EN' : 'AR'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to paper light mode' : 'Switch to slate dark mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={lang === 'ar' ? 'فتح القائمة' : 'Toggle navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex xl:hidden h-8 w-8 items-center justify-center rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] text-[#252B30] dark:text-[#EAE6DD] transition-colors shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] px-4 py-4">
          <nav className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {visibleNavItems.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigateTo(item.id);
                    setMobileOpen(false);
                  }}
                  className={`min-h-[44px] rounded px-3 py-2.5 text-start text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#40566B] text-white'
                      : 'border border-[#D8D3C8] dark:border-[#2C333B] bg-[#F5F3EE] dark:bg-[#14181D] text-[#252B30] dark:text-[#EAE6DD]'
                  }`}
                >
                  {t(item.label, lang)}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
