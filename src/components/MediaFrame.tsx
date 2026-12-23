import { useEffect, useState } from 'react';
import type { Place, PlateMotif } from '../types';

interface MediaFrameProps {
  place: Place;
  aspectClass?: string;
  className?: string;
  showPlateLabel?: boolean;
  priority?: boolean;
  compact?: boolean;
  onImageStatusChange?: (loaded: boolean) => void;
}

function ArchivalMotifSvg({
  motif,
  fg,
  accent,
  compact,
}: {
  motif: PlateMotif;
  fg: string;
  accent: string;
  compact: boolean;
}) {
  const sizeClass = compact ? 'w-20 h-14' : 'w-36 h-24 sm:w-44 sm:h-28';
  switch (motif) {
    case 'temple':
      return (
        <svg viewBox="0 0 240 160" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M120 18 L120 34" stroke={accent} strokeWidth="1.5" />
          <path d="M108 42 L120 26 L132 42" stroke={fg} strokeWidth="1.4" />
          <path d="M96 62 L120 36 L144 62" stroke={fg} strokeWidth="1.4" />
          <path d="M78 88 L120 50 L162 88" stroke={fg} strokeWidth="1.4" />
          <path d="M62 114 L178 114" stroke={fg} strokeWidth="1.2" />
          <path d="M52 128 L188 128" stroke={accent} strokeWidth="1" opacity="0.65" />
          <path d="M76 114 L76 92 M164 114 L164 92 M98 114 L98 88 M142 114 L142 88" stroke={fg} strokeWidth="1.1" />
          <circle cx="120" cy="18" r="3" fill={accent} />
          <path d="M36 142 Q80 120 120 134 T204 142" stroke={fg} strokeWidth="0.9" opacity="0.35" />
        </svg>
      );
    case 'teak':
      return (
        <svg viewBox="0 0 240 160" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M40 126 L200 126" stroke={fg} strokeWidth="1.3" />
          <path d="M56 126 L56 64 L120 32 L184 64 L184 126" stroke={fg} strokeWidth="1.4" />
          <path d="M46 68 L120 26 L194 68" stroke={accent} strokeWidth="1.2" />
          <rect x="76" y="78" width="20" height="30" stroke={fg} strokeWidth="1.1" />
          <rect x="110" y="78" width="20" height="30" stroke={fg} strokeWidth="1.1" />
          <rect x="144" y="78" width="20" height="30" stroke={fg} strokeWidth="1.1" />
          <path d="M56 64 L184 64" stroke={fg} strokeWidth="1" strokeDasharray="3 4" />
          <path d="M84 54 L120 38 L156 54" stroke={accent} strokeWidth="1" opacity="0.7" />
        </svg>
      );
    case 'river':
      return (
        <svg viewBox="0 0 240 160" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M24 62 Q72 34 120 56 T216 48" stroke={fg} strokeWidth="1.3" />
          <path d="M24 84 Q76 62 128 80 T216 74" stroke={accent} strokeWidth="1.1" opacity="0.8" />
          <path d="M24 106 Q72 90 120 108 T216 98" stroke={fg} strokeWidth="1.2" opacity="0.65" />
          <path d="M24 126 Q80 112 132 128 T216 122" stroke={fg} strokeWidth="0.9" opacity="0.4" />
          <circle cx="174" cy="34" r="10" stroke={accent} strokeWidth="1.1" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 240 160" className={sizeClass} fill="none" aria-hidden="true">
          <ellipse cx="116" cy="116" rx="44" ry="8" stroke={accent} strokeWidth="1.2" />
          <path d="M84 64 L148 64 L140 108 Q116 118 92 108 Z" stroke={fg} strokeWidth="1.4" />
          <path d="M148 72 C164 72 164 96 144 96" stroke={fg} strokeWidth="1.3" />
          <path d="M104 48 Q100 38 106 28" stroke={accent} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M120 46 Q116 34 122 24" stroke={accent} strokeWidth="1.1" strokeLinecap="round" />
          <path d="M134 50 Q130 40 136 30" stroke={accent} strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case 'noodle':
      return (
        <svg viewBox="0 0 240 160" className={sizeClass} fill="none" aria-hidden="true">
          <path d="M68 82 C68 118 172 118 172 82 Z" stroke={fg} strokeWidth="1.4" />
          <path d="M62 82 L178 82" stroke={fg} strokeWidth="1.2" />
          <path d="M98 114 L94 126 L146 126 L142 114" stroke={accent} strokeWidth="1.2" />
          <path d="M84 72 Q120 56 156 72" stroke={accent} strokeWidth="1" opacity="0.8" />
          <line x1="128" y1="74" x2="178" y2="30" stroke={fg} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="138" y1="74" x2="186" y2="36" stroke={fg} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'textile':
      return (
        <svg viewBox="0 0 240 160" className={sizeClass} fill="none" aria-hidden="true">
          <line x1="36" y1="36" x2="204" y2="36" stroke={accent} strokeWidth="1.5" />
          <rect x="52" y="36" width="32" height="86" stroke={fg} strokeWidth="1.3" />
          <rect x="96" y="36" width="38" height="96" stroke={fg} strokeWidth="1.4" />
          <rect x="148" y="36" width="32" height="78" stroke={fg} strokeWidth="1.3" />
          <path d="M52 62 L84 62 M52 84 L84 84 M52 104 L84 104" stroke={accent} strokeWidth="1" strokeDasharray="3 3" />
          <path d="M96 58 L134 58 M96 78 L134 78 M96 98 L134 98 M96 116 L134 116" stroke={fg} strokeWidth="1" opacity="0.7" />
          <path d="M148 56 L180 56 M148 80 L180 80 M148 98 L180 98" stroke={accent} strokeWidth="1" opacity="0.7" />
        </svg>
      );
  }
}

export function MediaFrame({
  place,
  aspectClass = 'aspect-[4/3]',
  className = '',
  showPlateLabel = true,
  priority = false,
  compact = false,
  onImageStatusChange,
}: MediaFrameProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    if (!place.image) {
      onImageStatusChange?.(false);
    }
  }, [place.id, place.image, onImageStatusChange]);

  const showPhoto = Boolean(place.image) && !imgError;

  return (
    <div
      className={`relative overflow-hidden bg-[var(--color-paper-muted)] ${aspectClass} ${className}`}
    >
      {showPhoto ? (
        <img
          src={place.image}
          alt={place.imageCaption || place.title}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onLoad={() => onImageStatusChange?.(true)}
          onError={() => {
            setImgError(true);
            onImageStatusChange?.(false);
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]"
        />
      ) : (
        <div
          className={`flex h-full w-full flex-col items-center justify-between border border-[var(--color-rule)] ${
            compact ? 'p-3 sm:p-4' : 'p-4 sm:p-6'
          }`}
          style={{ backgroundColor: place.platePalette.bg, color: place.platePalette.fg }}
        >
          <div className="flex w-full items-center justify-between gap-2 text-[11px] sm:text-xs tracking-wide opacity-75">
            <span className="font-numeral text-xs sm:text-sm shrink-0">
              Plate {place.plateNumber}
            </span>
            <span className="truncate">{place.district}</span>
          </div>
          <div className={`flex flex-col items-center justify-center my-auto min-h-0 ${compact ? 'gap-1.5' : 'gap-2.5 sm:gap-3'}`}>
            <ArchivalMotifSvg
              motif={place.plateMotif}
              fg={place.platePalette.fg}
              accent={place.platePalette.accent}
              compact={compact}
            />
            <span
              className={`font-serif-editorial font-medium text-center leading-snug line-clamp-2 ${
                compact ? 'text-sm max-w-[12rem]' : 'text-base sm:text-lg max-w-[16rem]'
              }`}
            >
              {place.title}
            </span>
          </div>
          <div className="flex w-full items-center justify-between gap-2 border-t border-current/15 pt-2 text-[10px] sm:text-[11px] opacity-70">
            <span className="shrink-0">{place.categoryLabel}</span>
            <span className="truncate">{place.englishSubtitle}</span>
          </div>
        </div>
      )}
      {showPhoto && showPlateLabel && (
        <span className="pointer-events-none sr-only">{place.title}</span>
      )}
    </div>
  );
}
