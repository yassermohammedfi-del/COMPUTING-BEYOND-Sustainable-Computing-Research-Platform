import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext.tsx';

interface VisualFrameProps {
  src: string;
  alt: string;
  caption?: string;
  figureNumber?: string;
  aspectClass?: string;
  className?: string;
}

export const VisualFrame: React.FC<VisualFrameProps> = ({
  src,
  alt,
  caption,
  figureNumber,
  aspectClass = 'aspect-video',
  className = '',
}) => {
  const { lang } = useApp();
  const [failed, setFailed] = useState(false);

  return (
    <figure className={`overflow-hidden ${className}`}>
      <div
        className={`relative w-full ${aspectClass} overflow-hidden rounded border border-[#D8D3C8] dark:border-[#2C333B] bg-[#ECE9E2] dark:bg-[#1C2128]`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#ECE9E2] dark:bg-[#1C2128] p-6 text-center">
            <span className="font-mono text-xs font-medium text-[#40566B] dark:text-[#78918A]">
              {lang === 'ar' ? 'لوحة مرجعية' : 'Reference Plate'}
            </span>
            <p className="max-w-xs text-xs text-[#565F66] dark:text-[#A4AAB0]">{alt}</p>
          </div>
        )}
      </div>
      {(caption || figureNumber) && (
        <figcaption className="mt-2.5 border-b border-[#E5E0D6] dark:border-[#252B33] pb-2 text-xs leading-relaxed text-[#565F66] dark:text-[#A4AAB0]">
          {figureNumber && (
            <span className="font-mono font-semibold text-[#40566B] dark:text-[#C18B61] me-1.5">
              {figureNumber}
            </span>
          )}
          {caption}
        </figcaption>
      )}
    </figure>
  );
};
