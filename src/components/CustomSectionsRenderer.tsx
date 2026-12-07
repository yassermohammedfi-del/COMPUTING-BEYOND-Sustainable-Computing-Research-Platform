import React from 'react';
import { ExternalLink } from 'lucide-react';
import { isValidClientImageSrc, useApp } from '../contexts/AppContext.tsx';
import { VisualFrame } from './VisualFrame.tsx';

interface Props {
  placement: 'home' | 'green';
}

export const CustomSectionsRenderer: React.FC<Props> = ({ placement }) => {
  const { lang, siteConfig } = useApp();

  const items = (siteConfig.customSections || []).filter(
    (s) => s.visible && s.placement === placement
  );

  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
      {items.map((sec, idx) => {
        const hasValidImage = Boolean(sec.imageUrl && isValidClientImageSrc(sec.imageUrl));
        const safeHref =
          sec.referenceUrl && /^https:\/\/[^\s<>"']+$/i.test(sec.referenceUrl.trim())
            ? sec.referenceUrl.trim()
            : null;

        return (
          <article
            key={sec.id}
            className="grid gap-8 rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#FAF9F6] dark:bg-[#1C2128] p-6 sm:p-8 lg:grid-cols-12 items-start"
          >
            <div className={`space-y-4 ${hasValidImage ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
              {(sec.subtitle.ar || sec.subtitle.en) && (
                <p className="font-mono text-xs font-semibold text-[#C18B61]">
                  {lang === 'ar' ? sec.subtitle.ar || sec.subtitle.en : sec.subtitle.en || sec.subtitle.ar}
                </p>
              )}
              <h2 className="text-xl sm:text-2xl font-bold text-[#252B30] dark:text-[#EAE6DD]">
                {lang === 'ar' ? sec.title.ar || sec.title.en : sec.title.en || sec.title.ar}
              </h2>
              <div className="whitespace-pre-line text-sm leading-8 text-[#565F66] dark:text-[#B8BEC4]">
                {lang === 'ar' ? sec.body.ar || sec.body.en : sec.body.en || sec.body.ar}
              </div>

              {(sec.referenceLabel || safeHref) && (
                <div className="border-t border-[#E5E0D6] dark:border-[#2C333B] pt-3 text-xs">
                  <span className="font-semibold text-[#40566B] dark:text-[#C18B61]">
                    {lang === 'ar' ? 'المرجع الموثق: ' : 'Reference: '}
                  </span>
                  {safeHref ? (
                    <a
                      href={safeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#40566B] dark:text-[#78918A] hover:underline"
                    >
                      <span>{sec.referenceLabel || safeHref}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-[#565F66] dark:text-[#A4AAB0]">{sec.referenceLabel}</span>
                  )}
                </div>
              )}
            </div>

            {hasValidImage && sec.imageUrl && (
              <div className="lg:col-span-5">
                <VisualFrame
                  src={sec.imageUrl}
                  figureNumber={lang === 'ar' ? `ملحق ${idx + 1}` : `Exhibit ${idx + 1}`}
                  alt={
                    (lang === 'ar' ? sec.title.ar : sec.title.en) ||
                    (lang === 'ar' ? 'صورة بحثية مضافة' : 'Added research plate')
                  }
                  caption={
                    (lang === 'ar' ? sec.imageCaption?.ar : sec.imageCaption?.en) ||
                    (lang === 'ar' ? sec.title.ar : sec.title.en) ||
                    ''
                  }
                  aspectClass="aspect-[4/3]"
                />
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
};
