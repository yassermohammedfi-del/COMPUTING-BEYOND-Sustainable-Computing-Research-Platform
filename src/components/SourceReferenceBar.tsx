import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { useApp } from '../contexts/AppContext.tsx';

export interface SourceCitationLink {
  label: string;
  url?: string;
}

interface SourceReferenceBarProps {
  sources: SourceCitationLink[];
  note?: string;
}

export const SourceReferenceBar: React.FC<SourceReferenceBarProps> = ({ sources, note }) => {
  const { lang, navigateTo } = useApp();

  return (
    <div className="flex flex-col gap-2.5 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2]/65 dark:bg-[#161A20] px-4 py-3 text-xs text-[#565F66] dark:text-[#A4AAB0] sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 leading-relaxed">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#40566B] dark:text-[#C18B61]">
          <BookOpen className="h-3.5 w-3.5 shrink-0" />
          <span>{lang === 'ar' ? 'المرجع العلمي:' : 'Verified Source:'}</span>
        </span>

        {sources.map((src, index) => (
          <React.Fragment key={src.label + index}>
            {index > 0 && <span aria-hidden="true">·</span>}
            {src.url ? (
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#252B30] dark:text-[#EAE6DD] underline decoration-[#D8D3C8] dark:decoration-[#2C333B] underline-offset-4 hover:text-[#40566B] dark:hover:text-[#C18B61]"
              >
                <span>{src.label}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ) : (
              <span className="text-[#252B30] dark:text-[#EAE6DD]">{src.label}</span>
            )}
          </React.Fragment>
        ))}

        {note && (
          <>
            <span aria-hidden="true">—</span>
            <span>{note}</span>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigateTo('references')}
        className="print:hidden self-start sm:self-auto inline-flex min-h-[36px] items-center font-semibold text-[#40566B] dark:text-[#C18B61] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
      >
        {lang === 'ar' ? 'قائمة المراجع الكاملة ←' : 'All References →'}
      </button>
    </div>
  );
};
