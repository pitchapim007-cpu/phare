import { ArrowRight, Bookmark, Check, Plus } from 'lucide-react';
import { PHRAE_PLACES } from '../data/phraeData';
import { MediaFrame } from './MediaFrame';

interface SavedViewProps {
  savedIds: string[];
  customStopPlaceIds: string[];
  onToggleSave: (id: string) => void;
  onToggleItinerary: (id: string) => void;
  onSelectPlace: (id: string) => void;
  onBrowseDirectory: () => void;
}

export function SavedView({
  savedIds,
  customStopPlaceIds,
  onToggleSave,
  onToggleItinerary,
  onSelectPlace,
  onBrowseDirectory,
}: SavedViewProps) {
  const savedPlaces = PHRAE_PLACES.filter((p) => savedIds.includes(p.id));

  return (
    <div className="animate-view-enter mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
      <div className="border-b border-[var(--color-rule)] pb-7">
        <p className="text-xs text-[var(--color-ink-muted)]">รายการโปรดส่วนตัว · บันทึกในเบราว์เซอร์</p>
        <h1 className="mt-2 font-serif-editorial text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl">
          สถานที่ที่บันทึกไว้ ({savedPlaces.length})
        </h1>
        <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.7] text-[var(--color-ink-secondary)]">
          รวบรวมที่เที่ยว ร้านอาหาร และที่พักที่คุณหมายตาไว้สำหรับทริปแพร่ครั้งถัดไป
        </p>
      </div>

      {savedPlaces.length === 0 ? (
        <div className="mt-10 border border-[var(--color-rule)] bg-[var(--color-surface)] px-6 py-16 text-center">
          <p className="font-serif-editorial text-xl font-medium text-[var(--color-ink)]">
            ยังไม่มีสถานที่ในรายการที่บันทึกไว้
          </p>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            กดไอคอนที่คั่นหนังสือบนสถานที่ที่ชอบ เพื่อเก็บไว้กลับมาดูภายหลัง
          </p>
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="mt-6 inline-flex items-center gap-2 bg-[var(--color-indigo-phrae)] px-5 py-2.5 text-xs font-medium text-white hover:bg-[var(--color-indigo-phrae-hover)] rounded-sm cursor-pointer"
          >
            <span>สำรวจสถานที่ทั้งหมด</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {savedPlaces.map((place) => {
            const inPlan = customStopPlaceIds.includes(place.id);
            return (
              <article key={place.id} className="group flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="block w-full text-left cursor-pointer"
                >
                  <MediaFrame place={place} aspectClass="aspect-[4/3]" />
                </button>
                <div className="mt-3.5 flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                  <span>
                    <span className="font-medium text-[var(--color-indigo-phrae)]">
                      {place.categoryLabel}
                    </span>{' '}
                    · อ.{place.district}
                  </span>
                  <button
                    type="button"
                    aria-label={`นำ ${place.title} ออกจากที่บันทึก`}
                    onClick={() => onToggleSave(place.id)}
                    className="inline-flex h-8 w-8 items-center justify-center text-[var(--color-indigo-phrae)] cursor-pointer"
                  >
                    <Bookmark className="h-4 w-4" fill="currentColor" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="mt-1 mb-5 text-left cursor-pointer"
                >
                  <h2 className="font-serif-editorial text-xl font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-indigo-phrae)]">
                    {place.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)] line-clamp-2">
                    {place.shortDescription}
                  </p>
                </button>
                <div className="mt-auto border-t border-[var(--color-rule)] pt-3.5 flex items-center justify-between text-xs">
                  <span className="text-[var(--color-ink-muted)] tabular-nums">
                    {place.priceRange}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleItinerary(place.id)}
                    className="inline-flex items-center gap-1 font-medium text-[var(--color-indigo-phrae)] cursor-pointer"
                  >
                    {inPlan ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>อยู่ในแผนแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        <span>เพิ่มลงแผน</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
