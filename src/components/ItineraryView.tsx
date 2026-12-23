import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Check,
  Copy,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  CURATED_ROUTES,
  PHRAE_PLACES,
  formatBaht,
  getPlaceById,
} from '../data/phraeData';
import type { ItineraryStop } from '../types';
import { MediaFrame } from './MediaFrame';

export type ItineraryTab = 'classic' | 'food' | 'custom';

interface ItineraryViewProps {
  activeTab: ItineraryTab;
  onTabChange: (tab: ItineraryTab) => void;
  customStops: ItineraryStop[];
  onUpdateCustomStops: (stops: ItineraryStop[]) => void;
  visitedMap: Record<string, boolean>;
  onToggleVisited: (stopId: string) => void;
  onSelectPlace: (id: string) => void;
  onNotify: (msg: string) => void;
}

function getNextStopTime(stops: ItineraryStop[]): string {
  const lastTime = stops[stops.length - 1]?.time;
  if (!lastTime || !/^\d{2}:\d{2}$/.test(lastTime)) return '09:00';
  const [hStr, mStr] = lastTime.split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return '09:00';
  const totalMinutes = Math.min(22 * 60, h * 60 + m + 90);
  const nextH = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const nextM = String(totalMinutes % 60).padStart(2, '0');
  return `${nextH}:${nextM}`;
}

export function ItineraryView({
  activeTab,
  onTabChange,
  customStops,
  onUpdateCustomStops,
  visitedMap,
  onToggleVisited,
  onSelectPlace,
  onNotify,
}: ItineraryViewProps) {
  const [addPlaceId, setAddPlaceId] = useState<string>('');

  const currentStops: ItineraryStop[] = useMemo(() => {
    if (activeTab === 'classic') return CURATED_ROUTES[0].stops;
    if (activeTab === 'food') return CURATED_ROUTES[1].stops;
    return customStops;
  }, [activeTab, customStops]);

  const currentMeta = useMemo(() => {
    if (activeTab === 'classic') return CURATED_ROUTES[0];
    if (activeTab === 'food') return CURATED_ROUTES[1];
    return {
      title: 'แผนเที่ยว 1 วันของคุณ',
      subtitle: 'ปรับลำดับ เวลา และจุดแวะตามสไตล์การเดินทางของคุณ ระบบบันทึกอัตโนมัติในเบราว์เซอร์',
      totalDistanceKm: Math.max(8, customStops.length * 6),
      summaryNote: 'เพิ่มหรือลบสถานที่ได้จากหน้านี้หรือหน้ารายละเอียดสถานที่',
    };
  }, [activeTab, customStops.length]);

  const stats = useMemo(() => {
    const places = currentStops
      .map((s) => getPlaceById(s.placeId))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));

    const totalCost = places.reduce(
      (sum, p) => sum + (p.category === 'stay' ? 0 : p.estimatedCostBaht),
      0
    );
    const totalMinutes = places.reduce((sum, p) => sum + p.durationMinutes, 0);
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;

    return {
      count: places.length,
      costLabel: formatBaht(totalCost),
      durationLabel: `${hours} ชม.${mins > 0 ? ` ${mins} นาที` : ''}`,
      hasStay: places.some((p) => p.category === 'stay'),
    };
  }, [currentStops]);

  const availableToAdd = useMemo(() => {
    const usedIds = new Set(customStops.map((s) => s.placeId));
    return PHRAE_PLACES.filter((p) => !usedIds.has(p.id));
  }, [customStops]);

  const handleToggleVisited = (stopId: string) => {
    onToggleVisited(stopId);
  };

  const handleMoveStop = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customStops.length) return;
    const next = [...customStops];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onUpdateCustomStops(next);
  };

  const handleSortByTime = () => {
    const next = [...customStops].sort((a, b) => a.time.localeCompare(b.time));
    onUpdateCustomStops(next);
    onNotify('เรียงจุดแวะตามเวลาแล้ว');
  };

  const handleRemoveStop = (stopId: string) => {
    onUpdateCustomStops(customStops.filter((s) => s.id !== stopId));
    onNotify('นำจุดแวะออกจากแผนของคุณแล้ว');
  };

  const handleTimeChange = (stopId: string, time: string) => {
    onUpdateCustomStops(
      customStops.map((s) => (s.id === stopId ? { ...s, time: time || '09:00' } : s))
    );
  };

  const handleCustomNoteChange = (stopId: string, customNote: string) => {
    onUpdateCustomStops(
      customStops.map((s) => (s.id === stopId ? { ...s, customNote } : s))
    );
  };

  const handleAddStop = () => {
    if (!addPlaceId) return;
    const place = getPlaceById(addPlaceId);
    if (!place) return;
    const nextTime = getNextStopTime(customStops);

    const newStop: ItineraryStop = {
      id: `custom-${place.id}-${Date.now()}`,
      placeId: place.id,
      time: nextTime,
      travelNote: `แนะนำช่วง ${place.bestTime} · ใช้เวลาประมาณ ${place.durationMinutes} นาที`,
    };
    onUpdateCustomStops([...customStops, newStop]);
    setAddPlaceId('');
    onNotify(`เพิ่ม “${place.title}” เข้าแผนแล้ว`);
  };

  const handleCopyFromCurated = (routeId: 'classic' | 'food') => {
    const route = CURATED_ROUTES.find((r) => r.id === routeId);
    if (!route) return;
    onUpdateCustomStops(
      route.stops.map((s, idx) => ({
        ...s,
        id: `custom-${routeId}-${idx}-${Date.now()}`,
      }))
    );
    onTabChange('custom');
    onNotify(`คัดลอกเส้นทาง “${route.title}” มาเป็นแผนของคุณแล้ว`);
  };

  const handleCopySummaryText = async () => {
    const lines = [
      `แผนเที่ยว 1 วัน จังหวัดแพร่ — ${currentMeta.title}`,
      ...currentStops.map((stop, idx) => {
        const p = getPlaceById(stop.placeId);
        if (!p) return '';
        const noteSuffix = stop.customNote?.trim() ? ` | บันทึก: ${stop.customNote.trim()}` : '';
        return `${idx + 1}. ${stop.time} น. — ${p.title} (${p.categoryLabel}, อ.${p.district})${noteSuffix}`;
      }),
      `งบกิจกรรมและอาหารโดยประมาณ: ${stats.costLabel} / คน`,
    ].filter(Boolean);
    const text = lines.join('\n');

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        onNotify('คัดลอกสรุปแผนเที่ยวไปยังคลิปบอร์ดแล้ว');
        return;
      }
    } catch {
      // Fallback below for restricted iframe contexts
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (ok) {
        onNotify('คัดลอกสรุปแผนเที่ยวไปยังคลิปบอร์ดแล้ว');
      } else {
        onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลองอีกครั้ง');
      }
    } catch {
      onNotify('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาลองอีกครั้ง');
    }
  };

  const visitedCount = currentStops.filter((s) => visitedMap[s.id]).length;

  return (
    <div className="animate-view-enter mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
      {/* Header */}
      <div className="flex flex-col gap-5 border-b border-[var(--color-rule)] pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">คู่มือจัดสรรเวลา · 1-Day Itinerary</p>
          <h1 className="mt-2 font-serif-editorial text-3xl font-semibold text-[var(--color-ink)] sm:text-4xl text-balance">
            แผนเที่ยว 1 วันจังหวัดแพร่
          </h1>
          <p className="mt-3 max-w-[58ch] text-[15px] leading-[1.7] text-[var(--color-ink-secondary)]">
            เลือกจาก 2 เส้นทางแนะนำที่จัดจังหวะแสงและระยะทางไว้อย่างลงตัว
            หรือปรับแต่งแผนเที่ยวของคุณเองได้ตามต้องการ
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopySummaryText}
          className="inline-flex min-h-[42px] items-center gap-2 border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-4 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-paper-muted)] whitespace-nowrap shrink-0 self-start cursor-pointer rounded-sm lg:self-auto"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>คัดลอกสรุปแผนเที่ยว</span>
        </button>
      </div>

      {/* Route Tabs */}
      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="เลือกเส้นทางเที่ยว"
          className="inline-flex flex-wrap items-center gap-1 bg-[var(--color-paper-muted)] p-1 rounded-sm self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'classic'}
            onClick={() => onTabChange('classic')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer rounded-sm transition-colors ${
              activeTab === 'classic'
                ? 'bg-[var(--color-surface)] text-[var(--color-indigo-phrae)] shadow-sm'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            เส้นทางคลาสสิก
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'food'}
            onClick={() => onTabChange('food')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer rounded-sm transition-colors ${
              activeTab === 'food'
                ? 'bg-[var(--color-surface)] text-[var(--color-indigo-phrae)] shadow-sm'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            สายกิน &amp; เมืองเก่า
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'custom'}
            onClick={() => onTabChange('custom')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer rounded-sm transition-colors ${
              activeTab === 'custom'
                ? 'bg-[var(--color-surface)] text-[var(--color-indigo-phrae)] shadow-sm'
                : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
            }`}
          >
            แผนของฉัน ({customStops.length})
          </button>
        </div>

        {activeTab !== 'custom' ? (
          <button
            type="button"
            onClick={() => handleCopyFromCurated(activeTab)}
            className="editorial-link inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-indigo-phrae)] self-start cursor-pointer sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>คัดลอกเส้นทางนี้ไปปรับแต่ง</span>
          </button>
        ) : (
          customStops.length > 1 && (
            <button
              type="button"
              onClick={handleSortByTime}
              className="editorial-link inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-indigo-phrae)] self-start cursor-pointer sm:self-auto"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>เรียงลำดับตามเวลา</span>
            </button>
          )
        )}
      </div>

      {/* Summary Utility Strip */}
      <div className="mt-7 grid grid-cols-2 gap-6 border-y border-[var(--color-rule)] py-5 md:grid-cols-4">
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">จำนวนจุดแวะ</p>
          <p className="mt-1 text-base font-semibold text-[var(--color-ink)] tabular-nums">
            {stats.count} แห่ง
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">เวลารวมในสถานที่</p>
          <p className="mt-1 text-base font-semibold text-[var(--color-ink)] tabular-nums">
            {stats.durationLabel}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">ระยะทางโดยประมาณ</p>
          <p className="mt-1 text-base font-semibold text-[var(--color-ink)] tabular-nums">
            ~{currentMeta.totalDistanceKm} กม.
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-ink-muted)]">
            งบกิจกรรม/อาหาร{stats.hasStay ? ' (ไม่รวมที่พัก)' : ''}
          </p>
          <p className="mt-1 text-base font-semibold text-[var(--color-ink)] tabular-nums">
            {stats.costLabel} / คน
          </p>
        </div>
      </div>

      {/* Active Route Header */}
      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="font-serif-editorial text-2xl font-semibold text-[var(--color-ink)]">
            {currentMeta.title}
          </h2>
          <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
            {currentMeta.subtitle}
          </p>
        </div>
        {stats.count > 0 && (
          <p className="text-xs text-[var(--color-ink-muted)] tabular-nums shrink-0">
            เยี่ยมชมแล้ว {visitedCount} / {stats.count} จุด
          </p>
        )}
      </div>

      {/* Add Place Toolbar (Custom Tab) */}
      {activeTab === 'custom' && availableToAdd.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 border border-[var(--color-rule)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center">
          <select
            aria-label="เลือกสถานที่เพื่อเพิ่มในแผน"
            value={addPlaceId}
            onChange={(e) => setAddPlaceId(e.target.value)}
            className="h-10 flex-1 border border-[var(--color-rule-strong)] bg-[var(--color-paper)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-indigo-phrae)] focus:outline-none rounded-sm"
          >
            <option value="">เลือกสถานที่ที่ต้องการเพิ่มลงแผน...</option>
            {availableToAdd.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.categoryLabel}] {p.title} — อ.{p.district}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!addPlaceId}
            onClick={handleAddStop}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 bg-[var(--color-indigo-phrae)] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--color-indigo-phrae-hover)] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed rounded-sm"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>เพิ่มจุดแวะ</span>
          </button>
        </div>
      )}

      {/* Timeline List */}
      {currentStops.length === 0 ? (
        <div className="mt-10 border border-[var(--color-rule)] bg-[var(--color-surface)] px-6 py-16 text-center">
          <p className="font-serif-editorial text-xl font-medium text-[var(--color-ink)]">
            แผนเที่ยวของคุณยังว่างอยู่
          </p>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            เลือกเพิ่มสถานที่จากเมนูด้านบน หรือคัดลอกจากเส้นทางคลาสสิกมาเริ่มต้นได้เลย
          </p>
          <button
            type="button"
            onClick={() => handleCopyFromCurated('classic')}
            className="mt-6 bg-[var(--color-indigo-phrae)] px-5 py-2.5 text-xs font-medium text-white hover:bg-[var(--color-indigo-phrae-hover)] rounded-sm cursor-pointer"
          >
            โหลดเส้นทางคลาสสิกเป็นจุดเริ่มต้น
          </button>
        </div>
      ) : (
        <ol className="mt-10 divide-y divide-[var(--color-rule)] border-t border-[var(--color-rule)]">
          {currentStops.map((stop, idx) => {
            const place = getPlaceById(stop.placeId);
            if (!place) return null;
            const visited = Boolean(visitedMap[stop.id]);

            return (
              <li
                key={stop.id}
                className={`grid grid-cols-1 gap-6 py-8 md:grid-cols-12 md:items-start transition-opacity ${
                  visited ? 'opacity-65' : ''
                }`}
              >
                {/* Time & Stop Index Column */}
                <div className="flex items-center justify-between md:col-span-2 md:flex-col md:items-start md:gap-2">
                  <div>
                    <span className="block text-xs text-[var(--color-ink-muted)] tabular-nums">
                      จุดที่ {String(idx + 1).padStart(2, '0')}
                    </span>
                    {activeTab === 'custom' ? (
                      <input
                        type="time"
                        value={stop.time}
                        aria-label={`เวลาสำหรับ ${place.title}`}
                        onChange={(e) => handleTimeChange(stop.id, e.target.value)}
                        className="mt-1 border border-[var(--color-rule-strong)] bg-[var(--color-surface)] px-2 py-1 font-numeral text-lg font-semibold text-[var(--color-indigo-phrae)] tabular-nums rounded-sm"
                      />
                    ) : (
                      <p className="mt-0.5 font-numeral text-2xl font-semibold text-[var(--color-indigo-phrae)] tabular-nums">
                        {stop.time}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleVisited(stop.id)}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer rounded-sm ${
                      visited
                        ? 'border-[var(--color-indigo-phrae)] bg-[var(--color-indigo-tint)] text-[var(--color-indigo-phrae)]'
                        : 'border-[var(--color-rule-strong)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{visited ? 'ไปแล้ว' : 'เช็กอิน'}</span>
                  </button>
                </div>

                {/* Thumbnail */}
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="group md:col-span-3 block w-full text-left cursor-pointer"
                >
                  <MediaFrame place={place} aspectClass="aspect-[4/3]" compact />
                </button>

                {/* Copy & Controls */}
                <div className="flex flex-col justify-between md:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                      <span className="font-medium text-[var(--color-indigo-phrae)]">
                        {place.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>อ.{place.district}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">ใช้เวลา ~{place.durationMinutes} นาที</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{place.priceRange}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectPlace(place.id)}
                      className="mt-2 text-left cursor-pointer group"
                    >
                      <h3
                        className={`font-serif-editorial text-2xl font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)] ${
                          visited ? 'line-through decoration-[var(--color-ink-muted)]' : ''
                        }`}
                      >
                        {place.title}
                      </h3>
                    </button>

                    <p className="mt-2 max-w-[60ch] text-sm leading-[1.75] text-[var(--color-ink-secondary)]">
                      {stop.travelNote}
                    </p>

                    {activeTab === 'custom' && (
                      <div className="mt-3 max-w-[46ch]">
                        <input
                          type="text"
                          value={stop.customNote || ''}
                          onChange={(e) => handleCustomNoteChange(stop.id, e.target.value)}
                          placeholder="เพิ่มบันทึกส่วนตัว (เช่น ร้านที่อยากแวะ, คนนัดเจอ)..."
                          aria-label={`บันทึกส่วนตัวสำหรับ ${place.title}`}
                          className="w-full border border-[var(--color-rule)] bg-[var(--color-surface)] px-3 py-1.5 text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-indigo-phrae)] focus:outline-none rounded-sm"
                        />
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectPlace(place.id)}
                      className="editorial-link inline-flex items-center gap-1 text-xs font-medium text-[var(--color-indigo-phrae)] cursor-pointer"
                    >
                      <span>ดูรายละเอียดและคำแนะนำ</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    {activeTab === 'custom' && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx === 0}
                          aria-label="เลื่อนขึ้น"
                          onClick={() => handleMoveStop(idx, -1)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-rule)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded-sm"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === currentStops.length - 1}
                          aria-label="เลื่อนลง"
                          onClick={() => handleMoveStop(idx, 1)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-rule)] text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed rounded-sm"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`ลบ ${place.title}`}
                          onClick={() => handleRemoveStop(stop.id)}
                          className="inline-flex h-8 w-8 items-center justify-center border border-[var(--color-rule)] text-[var(--color-ink-secondary)] hover:text-[#9A3412] cursor-pointer rounded-sm"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
