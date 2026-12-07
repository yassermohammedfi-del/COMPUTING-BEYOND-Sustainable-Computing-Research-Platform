import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';

export const BackToTop: React.FC = () => {
  const { lang } = useApp();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={lang === 'ar' ? 'العودة إلى الأعلى' : 'Back to top'}
      className="print:hidden fixed bottom-6 end-6 z-30 inline-flex h-10 w-10 items-center justify-center rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] text-[#252B30] dark:text-[#EAE6DD] hover:border-[#40566B] transition-colors cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
};
