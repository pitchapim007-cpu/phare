import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, Maximize2, Plus, X } from 'lucide-react';
import { getPlaceById } from '../data/phraeData';
import type { Place } from '../types';
import { MediaFrame } from './MediaFrame';

interface DetailViewProps {
  place: Place;
  isSaved: boolean;
  inPlan: boolean;
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onToggleItinerary: (id: string) => void;
  onSelectPlace: (id: string) => void;
  onOpenItinerary: () => void;
  backLabel?: string;
}

export function DetailView({
  place,
  isSaved,
  inPlan,
  onBack,
  onToggleSave,
  onToggleItinerary,
  onSelectPlace,
  onOpenItinerary,
  backLabel = 'กลับไปยังรวมสถานที่',
}: DetailViewProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [photoAvailable, setPhotoAvailable] = useState(Boolean(place.image));

  useEffect(() => {
    setLightboxOpen(false);
    setPhotoAvailable(Boolean(place.image));
  }, [place.id, place.image]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const nearbyPlaces = place.nearbyIds
    .map((id) => getPlaceById(id))
    .filter((p): p is Place => Boolean(p));

  const metadataRows = [
    { label: 'หมวดหมู่', value: place.categoryLabel },
    { label: 'อำเภอ', value: `อำเภอ${place.district} จ.แพร่` },
    { label: 'เวลาเปิด–ปิด', value: place.hours },
    { label: 'ค่าใช้จ่ายโดยประมาณ', value: place.priceRange },
    { label: 'ช่วงเวลาที่แนะนำ', value: place.bestTime },
    { label: 'เวลาใช้โดยเฉลี่ย', value: `ประมาณ ${place.durationMinutes} นาที` },
    { label: 'การเดินทาง & ที่จอดรถ', value: place.accessNote },
    { label: 'ติดต่อสอบถาม', value: place.contact },
    { label: 'พิกัดอ้างอิง', value: place.coordinatesLabel },
  ];

  return (
    <div className="animate-view-enter mx-auto max-w-[1200px] px-5 py-8 sm:px-8 lg:py-12">
      {/* Breadcrumb Back */}
      <div className="flex items-center justify-between gap-4 border-b border-[var(--color-rule)] pb-5">
        <button
          type="button"
          onClick={onBack}
          className="editorial-link inline-flex items-center gap-2 text-sm font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{backLabel}</span>
        </button>
        <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
          Plate {place.plateNumber} · {place.categoryLabel}
        </span>
      </div>

      {/* Title Block */}
      <header className="mt-8 max-w-3xl">
        <p className="text-xs text-[var(--color-ink-muted)]">
          <span className="font-medium text-[var(--color-indigo-phrae)]">
            {place.categoryLabel}
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>อำเภอ{place.district}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="tabular-nums">คะแนนความนิยม {place.rating.toFixed(1)} / 5.0</span>
        </p>

        <h1 className="mt-3 font-serif-editorial text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.22] text-[var(--color-ink)] text-balance">
          {place.title}
        </h1>
        <p className="mt-1.5 font-numeral text-lg italic text-[var(--color-ink-muted)]">
          {place.englishSubtitle}
        </p>
        <p className="mt-5 text-base leading-[1.75] text-[var(--color-ink-secondary)]">
          {place.leadSummary}
        </p>
      </header>

      {/* Gallery Hero Viewer */}
      <figure className="mt-8 bg-[var(--color-paper-muted)] p-3 sm:p-5">
        <div className="relative group">
          <MediaFrame
            key={place.id}
            place={place}
            aspectClass="aspect-[16/10] sm:aspect-[16/9]"
            priority
            onImageStatusChange={setPhotoAvailable}
          />
          {place.image && photoAvailable && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="ขยายดูภาพเต็มจอ"
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-[var(--color-ink)]/80 px-3 py-2 text-xs font-medium text-white transition-opacity hover:bg-[var(--color-ink)] cursor-pointer rounded-sm"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>ขยายภาพ</span>
            </button>
          )}
        </div>
        <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
          <span className="font-serif-editorial italic text-[var(--color-ink-secondary)]">
            {place.imageCaption}
          </span>
          <span className="tabular-nums">จังหวัดแพร่</span>
        </figcaption>
      </figure>

      {/* Asymmetric 70/30 Editorial Reading Layout */}
      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Main Narrative (8 cols) */}
        <div className="lg:col-span-7 xl:col-span-8">
          <div className="max-w-[66ch] space-y-6 text-[16px] leading-[1.85] text-[var(--color-ink-secondary)]">
            {place.storyParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className={idx === 0 ? 'editorial-opening' : ''}
              >
                {paragraph}
              </p>
            ))}
          </div>

          {place.quote && (
            <blockquote className="my-10 max-w-[60ch] border-y border-[var(--color-rule)] py-7">
              <p className="font-serif-editorial text-xl font-medium italic leading-[1.6] text-[var(--color-ink)] sm:text-2xl">
                “{place.quote}”
              </p>
            </blockquote>
          )}

          {/* Numbered Highlights */}
          <section className="mt-10 max-w-[66ch]">
            <h2 className="font-serif-editorial text-2xl font-semibold text-[var(--color-ink)]">
              สิ่งที่ควรแวะชมและสัมผัส
            </h2>
            <ol className="mt-5 divide-y divide-[var(--color-rule)] border-y border-[var(--color-rule)]">
              {place.highlights.map((item, idx) => (
                <li key={idx} className="flex items-baseline gap-4 py-4">
                  <span className="font-numeral text-lg font-semibold text-[var(--color-indigo-phrae)] tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="text-[15px] leading-relaxed text-[var(--color-ink)]">
                    {item}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* Local Tip */}
          <section className="mt-10 max-w-[66ch] border border-[var(--color-rule)] bg-[var(--color-surface)] p-6">
            <p className="text-xs font-semibold text-[var(--color-indigo-phrae)]">
              คำแนะนำจากคนพื้นที่
            </p>
            <p className="mt-2 text-sm leading-[1.75] text-[var(--color-ink-secondary)]">
              {place.localTip}
            </p>
          </section>
        </div>

        {/* Sticky Accession Metadata Rail (4-5 cols) */}
        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-24 border border-[var(--color-rule)] bg-[var(--color-surface)] p-6">
            <h2 className="font-serif-editorial text-lg font-semibold text-[var(--color-ink)]">
              ข้อมูลสำหรับวางแผนเดินทาง
            </h2>

            <dl className="mt-4 divide-y divide-[var(--color-rule)] text-sm">
              {metadataRows.map((row) => (
                <div key={row.label} className="py-3">
                  <dt className="text-xs text-[var(--color-ink-muted)]">{row.label}</dt>
                  <dd className="mt-1 font-medium text-[var(--color-ink)] tabular-nums leading-relaxed">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onToggleItinerary(place.id)}
                className={`flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer rounded-sm ${
                  inPlan
                    ? 'border border-[var(--color-indigo-phrae)] bg-[var(--color-indigo-tint)] text-[var(--color-indigo-phrae)]'
                    : 'bg-[var(--color-indigo-phrae)] text-white hover:bg-[var(--color-indigo-phrae-hover)]'
                }`}
              >
                {inPlan ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>อยู่ในแผนเที่ยว 1 วันแล้ว</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>เพิ่มลงแผนเที่ยว 1 วัน</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(place.id)}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-muted)] cursor-pointer rounded-sm"
              >
                <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                <span>{isSaved ? 'บันทึกไว้แล้ว' : 'บันทึกสถานที่นี้'}</span>
              </button>

              {inPlan && (
                <button
                  type="button"
                  onClick={onOpenItinerary}
                  className="editorial-link mx-auto mt-1 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-indigo-phrae)] cursor-pointer"
                >
                  <span>ไปจัดลำดับในแผนเที่ยว 1 วัน</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Nearby Places */}
      {nearbyPlaces.length > 0 && (
        <section className="mt-20 border-t border-[var(--color-rule)] pt-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[var(--color-ink-muted)]">แวะต่อได้ในเส้นทางเดียวกัน</p>
              <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[var(--color-ink)]">
                สถานที่ใกล้เคียงแนะนำ
              </h2>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
            {nearbyPlaces.map((np) => (
              <article key={np.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectPlace(np.id)}
                  className="block w-full text-left cursor-pointer"
                >
                  <MediaFrame place={np} aspectClass="aspect-[4/3]" />
                  <p className="mt-3 text-xs text-[var(--color-ink-muted)]">
                    {np.categoryLabel} · อ.{np.district}
                  </p>
                  <h3 className="mt-1 font-serif-editorial text-lg font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)]">
                    {np.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)] line-clamp-2">
                    {np.shortDescription}
                  </p>
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && place.image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`ภาพขยาย ${place.title}`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#121214]/95 p-5 sm:p-10"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="ปิดภาพขยาย"
            className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer rounded-sm"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={place.image}
            alt={place.imageCaption}
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[78vh] max-w-full object-contain"
          />
          <p className="mt-5 max-w-2xl text-center font-serif-editorial text-sm italic text-white/85">
            {place.imageCaption}
          </p>
        </div>
      )}
    </div>
  );
}
