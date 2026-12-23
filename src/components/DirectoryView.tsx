import { useMemo } from 'react';
import { Bookmark, Check, Plus, Search, X } from 'lucide-react';
import { DISTRICT_LIST, PHRAE_PLACES } from '../data/phraeData';
import type { CategoryKey, DistrictKey } from '../types';
import { MediaFrame } from './MediaFrame';

export type SortKey = 'recommended' | 'rating' | 'price-asc';

interface DirectoryViewProps {
  activeCategory: CategoryKey;
  onCategoryChange: (cat: CategoryKey) => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  district: DistrictKey;
  onDistrictChange: (d: DistrictKey) => void;
  sortBy: SortKey;
  onSortByChange: (s: SortKey) => void;
  savedIds: string[];
  customStopPlaceIds: string[];
  onToggleSave: (id: string) => void;
  onToggleItinerary: (id: string) => void;
  onSelectPlace: (id: string) => void;
}

export function DirectoryView({
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchQueryChange,
  district,
  onDistrictChange,
  sortBy,
  onSortByChange,
  savedIds,
  customStopPlaceIds,
  onToggleSave,
  onToggleItinerary,
  onSelectPlace,
}: DirectoryViewProps) {

  const categoryTabs: { key: CategoryKey; label: string; count: number }[] = useMemo(
    () => [
      { key: 'all', label: 'ทั้งหมด', count: PHRAE_PLACES.length },
      {
        key: 'attraction',
        label: 'ที่เที่ยว',
        count: PHRAE_PLACES.filter((p) => p.category === 'attraction').length,
      },
      {
        key: 'food',
        label: 'ที่กิน',
        count: PHRAE_PLACES.filter((p) => p.category === 'food').length,
      },
      {
        key: 'stay',
        label: 'ที่พัก',
        count: PHRAE_PLACES.filter((p) => p.category === 'stay').length,
      },
    ],
    []
  );

  const filteredPlaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PHRAE_PLACES.filter((place) => {
      if (activeCategory !== 'all' && place.category !== activeCategory) return false;
      if (district !== 'all' && place.district !== district) return false;
      if (q) {
        const hay = `${place.title} ${place.englishSubtitle} ${place.shortDescription} ${place.district} ${place.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.estimatedCostBaht - b.estimatedCostBaht);
    }
    return list;
  }, [activeCategory, district, searchQuery, sortBy]);

  const resetFilters = () => {
    onCategoryChange('all');
    onDistrictChange('all');
    onSearchQueryChange('');
    onSortByChange('recommended');
  };

  return (
    <div className="animate-view-enter mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
      {/* Header */}
      <div className="border-b border-[var(--color-rule)] pb-7">
        <p className="text-xs text-[var(--color-ink-muted)]">สารบัญสถานที่ · จังหวัดแพร่</p>
        <h1 className="mt-2 font-serif-editorial text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl text-balance">
          รวมที่เที่ยว ที่กิน และที่พักคัดสรร
        </h1>
        <p className="mt-3 max-w-[60ch] text-[15px] leading-[1.7] text-[var(--color-ink-secondary)]">
          เลือกชมสถานที่ทั้งหมดในจังหวัดแพร่ กรองตามหมวดหมู่หรืออำเภอ และกดเพิ่มเข้าแผนเที่ยว 1 วันส่วนตัวได้ทันที
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="mt-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Segmented Tabs (functional buttons) */}
        <div
          role="tablist"
          aria-label="กรองตามหมวดหมู่"
          className="inline-flex flex-wrap items-center gap-1 bg-[var(--color-paper-muted)] p-1 rounded-sm self-start"
        >
          {categoryTabs.map((tab) => {
            const active = activeCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(tab.key)}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer rounded-sm ${
                  active
                    ? 'bg-[var(--color-surface)] text-[var(--color-indigo-phrae)] shadow-sm'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        {/* Search + District + Sort */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) onSearchQueryChange('');
              }}
              placeholder="ค้นหาชื่อสถานที่..."
              aria-label="ค้นหาชื่อสถานที่"
              className="h-10 w-full border border-[var(--color-rule-strong)] bg-[var(--color-surface)] pl-9 pr-8 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-indigo-phrae)] focus:outline-none rounded-sm"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="ล้างคำค้นหา"
                onClick={() => onSearchQueryChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="กรองตามอำเภอ"
            value={district}
            onChange={(e) => onDistrictChange(e.target.value as DistrictKey)}
            className="h-10 border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] focus:border-[var(--color-indigo-phrae)] focus:outline-none rounded-sm"
          >
            {DISTRICT_LIST.map((d) => (
              <option key={d} value={d}>
                {d === 'all' ? 'ทุกอำเภอ' : `อ.${d}`}
              </option>
            ))}
          </select>

          <select
            aria-label="เรียงลำดับ"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as SortKey)}
            className="h-10 border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-ink)] focus:border-[var(--color-indigo-phrae)] focus:outline-none rounded-sm"
          >
            <option value="recommended">เรียงตามแนะนำ</option>
            <option value="rating">คะแนนความนิยมสูงสุด</option>
            <option value="price-asc">งบประมาณน้อยไปมาก</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
        <span className="tabular-nums">แสดง {filteredPlaces.length} แห่ง</span>
        {(activeCategory !== 'all' || district !== 'all' || searchQuery) && (
          <button
            type="button"
            onClick={resetFilters}
            className="editorial-link text-[var(--color-indigo-phrae)] font-medium cursor-pointer"
          >
            ล้างตัวกรองทั้งหมด
          </button>
        )}
      </div>

      {/* Editorial Grid */}
      {filteredPlaces.length === 0 ? (
        <div className="mt-10 border border-[var(--color-rule)] bg-[var(--color-surface)] px-6 py-16 text-center">
          <p className="font-serif-editorial text-xl font-medium text-[var(--color-ink)]">
            ไม่พบสถานที่ที่ตรงกับเงื่อนไขการค้นหา
          </p>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            ลองเปลี่ยนคำค้นหา หรือเลือกดูทุกอำเภอเพื่อแสดงรายการทั้งหมด
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 bg-[var(--color-indigo-phrae)] px-5 py-2.5 text-xs font-medium text-white hover:bg-[var(--color-indigo-phrae-hover)] rounded-sm cursor-pointer"
          >
            แสดงทั้งหมด 12 แห่ง
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlaces.map((place) => {
            const isSaved = savedIds.includes(place.id);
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

                {/* Quiet unboxed metadata line */}
                <div className="mt-3.5 flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
                  <div className="flex items-center gap-1.5 min-w-0 truncate">
                    <span className="font-medium text-[var(--color-indigo-phrae)]">
                      {place.categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>อ.{place.district}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{place.rating.toFixed(1)}</span>
                  </div>
                  <button
                    type="button"
                    aria-label={isSaved ? `ยกเลิกการบันทึก ${place.title}` : `บันทึก ${place.title}`}
                    onClick={() => onToggleSave(place.id)}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-indigo-phrae)] cursor-pointer"
                  >
                    <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="mt-1 mb-5 text-left cursor-pointer"
                >
                  <h2 className="font-serif-editorial text-xl font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)] leading-snug">
                    {place.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)] line-clamp-2">
                    {place.shortDescription}
                  </p>
                </button>

                {/* Bottom row: price + quick add to 1-day plan */}
                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--color-rule)] pt-3.5">
                  <span className="text-xs text-[var(--color-ink-muted)] tabular-nums truncate">
                    {place.priceRange}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleItinerary(place.id)}
                    className={`inline-flex items-center gap-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      inPlan
                        ? 'text-[var(--color-indigo-phrae)]'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-indigo-phrae)]'
                    }`}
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
