import { ArrowRight, Bookmark } from 'lucide-react';
import { CURATED_ROUTES, PHRAE_PLACES, getPlaceById } from '../data/phraeData';
import type { CategoryKey, PageView, Place } from '../types';
import { MediaFrame } from './MediaFrame';

interface HomeViewProps {
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSelectPlace: (id: string) => void;
  onNavigate: (view: PageView, opts?: { category?: CategoryKey; itineraryTab?: 'classic' | 'food' | 'custom' }) => void;
}

export function HomeView({
  savedIds,
  onToggleSave,
  onSelectPlace,
  onNavigate,
}: HomeViewProps) {
  const heroPlace = getPlaceById('phra-that-cho-hae') as Place;
  const leadFeature = getPlaceById('khum-wongburi') as Place;
  const secondaryA = getPlaceById('baan-kanom-jeen-nam-ngiao') as Place;
  const secondaryB = getPlaceById('baanhom-teak-resort') as Place;
  const indigoFeature = getPlaceById('ban-thung-hong') as Place;
  const geoFeature = getPlaceById('phae-mueang-phi') as Place;

  const classicRoute = CURATED_ROUTES[0];

  const categories: {
    key: CategoryKey;
    index: string;
    title: string;
    count: number;
    description: string;
    sampleImage: string;
    sampleId: string;
  }[] = [
    {
      key: 'attraction',
      index: '01',
      title: 'ที่เที่ยว',
      count: PHRAE_PLACES.filter((p) => p.category === 'attraction').length,
      description: 'พระธาตุคู่บ้าน คุ้มไม้สักโบราณ เสาดินทราย และชุมชนย้อมครามหม้อห้อม',
      sampleImage: indigoFeature.image || '',
      sampleId: indigoFeature.id,
    },
    {
      key: 'food',
      index: '02',
      title: 'ที่กิน',
      count: PHRAE_PLACES.filter((p) => p.category === 'food').length,
      description: 'ขนมจีนน้ำเงี้ยวสูตรดั้งเดิม ข้าวซอยไก่ กาแฟดริปในโกดังไม้ และครัวริมแม่น้ำยม',
      sampleImage: secondaryA.image || '',
      sampleId: secondaryA.id,
    },
    {
      key: 'stay',
      index: '03',
      title: 'ที่พัก',
      count: PHRAE_PLACES.filter((p) => p.category === 'stay').length,
      description: 'บูทีคเรือนไม้สักกลางเมืองเก่า วิลล่าสวนริมลำน้ำสูงเม่น และโฮมสเตย์เมืองลอง',
      sampleImage: secondaryB.image || '',
      sampleId: secondaryB.id,
    },
  ];

  return (
    <div className="animate-view-enter">
      {/* Editorial Split Hero */}
      <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-10 sm:px-8 lg:pt-14 lg:pb-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Typographic Column */}
          <div className="flex flex-col justify-between lg:col-span-5 lg:py-2">
            <div>
              <p className="text-xs font-medium tracking-wide text-[var(--color-ink-muted)]">
                ภาคเหนือตอนบน · คู่มือการเดินทางจังหวัดแพร่
              </p>

              <h1 className="mt-5 font-serif-editorial text-[clamp(2.25rem,3.8vw,3.45rem)] font-semibold leading-[1.2] tracking-[-0.015em] text-[var(--color-ink)] text-balance">
                เสน่ห์ไม้สัก ครามหม้อห้อม และวิถีช้าเมืองแพร่
              </h1>

              <p className="mt-6 max-w-[44ch] text-[15px] leading-[1.75] text-[var(--color-ink-secondary)]">
                เมืองเล็กที่ยังคงลมหายใจของสถาปัตยกรรมล้านนาโบราณ
                รสชาติอาหารพื้นถิ่นอันนุ่มนวล และเรือนไม้สักที่โอบล้อมด้วยขุนเขา
                คัดสรร 12 จุดหมายสำคัญให้คุณใช้เวลาได้อย่างคุ้มค่า
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 pt-6 border-t border-[var(--color-rule)] lg:mt-10">
              <button
                type="button"
                onClick={() => onNavigate('directory', { category: 'all' })}
                className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--color-indigo-phrae)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-indigo-phrae-hover)] whitespace-nowrap shrink-0 cursor-pointer rounded-sm"
              >
                <span>สำรวจสถานที่ทั้งหมด</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('itinerary', { itineraryTab: 'classic' })}
                className="editorial-link inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>ดูแผนเที่ยว 1 วัน</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Hero Photography */}
          <figure className="group flex flex-col lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectPlace(heroPlace.id)}
              className="block w-full flex-1 overflow-hidden bg-[var(--color-paper-muted)] text-left cursor-pointer"
              aria-label={`ดูรายละเอียด ${heroPlace.title}`}
            >
              <MediaFrame
                place={heroPlace}
                aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]"
                priority
              />
            </button>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
              <span className="font-serif-editorial italic text-[var(--color-ink-secondary)]">
                {heroPlace.imageCaption}
              </span>
              <span className="tabular-nums">ภาพหน้าปก · 01</span>
            </figcaption>
          </figure>
        </div>

        {/* Full-Width Operational Quick Strip */}
        <div className="mt-10 grid grid-cols-2 gap-6 border-y border-[var(--color-rule)] py-5 md:grid-cols-4 lg:mt-12">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">ช่วงเวลาน่าเที่ยว</p>
            <p className="mt-1 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
              พ.ย. – ก.พ. (18–26°C)
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">สถานที่คัดสรร</p>
            <p className="mt-1 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
              12 แห่ง · 3 อำเภอ
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">การเดินทางจากกรุงเทพฯ</p>
            <p className="mt-1 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
              เครื่องบิน 1 ชม. 15 นาที
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">งบประมาณแนะนำ 1 วัน</p>
            <p className="mt-1 text-sm font-semibold text-[var(--color-ink)] tabular-nums">
              ~850 – 1,500 บาท / คน
            </p>
          </div>
        </div>
      </section>

      {/* 3-Tier Editorial Salience: Curated Highlights */}
      <section className="mx-auto max-w-[1200px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="flex flex-col gap-3 border-b border-[var(--color-rule)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs text-[var(--color-ink-muted)]">เรื่องเด่นประจำฤดู</p>
            <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl text-balance">
              จุดหมายห้ามพลาดของเมืองแพร่
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('directory', { category: 'all' })}
            className="editorial-link inline-flex items-center gap-1.5 self-start text-sm font-medium text-[var(--color-indigo-phrae)] cursor-pointer sm:self-auto"
          >
            <span>ดูทั้งหมด 12 แห่ง</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Tier 1 + Tier 2 Asymmetric Spread */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Lead Feature (8 cols) */}
          <article className="group flex flex-col lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectPlace(leadFeature.id)}
              className="block w-full text-left cursor-pointer"
            >
              <MediaFrame place={leadFeature} aspectClass="aspect-[4/3]" />
            </button>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                <span className="text-[var(--color-indigo-phrae)] font-medium">
                  {leadFeature.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>{leadFeature.district}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{leadFeature.priceRange}</span>
              </div>
              <button
                type="button"
                aria-label={
                  savedIds.includes(leadFeature.id)
                    ? `ยกเลิกการบันทึก ${leadFeature.title}`
                    : `บันทึก ${leadFeature.title}`
                }
                onClick={() => onToggleSave(leadFeature.id)}
                className="inline-flex h-8 w-8 items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-indigo-phrae)] cursor-pointer"
              >
                <Bookmark
                  className="h-4 w-4"
                  fill={savedIds.includes(leadFeature.id) ? 'currentColor' : 'none'}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onSelectPlace(leadFeature.id)}
              className="mt-2 text-left cursor-pointer"
            >
              <h3 className="font-serif-editorial text-2xl font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)] sm:text-[1.75rem]">
                {leadFeature.title}
              </h3>
              <p className="mt-2.5 max-w-[60ch] text-[15px] leading-[1.7] text-[var(--color-ink-secondary)]">
                {leadFeature.leadSummary}
              </p>
            </button>
          </article>

          {/* Secondary Stack (5 cols) */}
          <div className="flex flex-col justify-between gap-9 lg:col-span-5 lg:border-l lg:border-[var(--color-rule)] lg:pl-10">
            {[secondaryA, secondaryB].map((place) => {
              const isSaved = savedIds.includes(place.id);
              return (
                <article key={place.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => onSelectPlace(place.id)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <MediaFrame place={place} aspectClass="aspect-[16/10]" />
                  </button>
                  <div className="mt-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-[var(--color-ink-muted)]">
                      <span className="font-medium text-[var(--color-indigo-phrae)]">
                        {place.categoryLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{place.district}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{place.priceRange}</span>
                    </div>
                    <button
                      type="button"
                      aria-label={
                        isSaved ? `ยกเลิกการบันทึก ${place.title}` : `บันทึก ${place.title}`
                      }
                      onClick={() => onToggleSave(place.id)}
                      className="inline-flex h-8 w-8 items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-indigo-phrae)] cursor-pointer"
                    >
                      <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectPlace(place.id)}
                    className="mt-1.5 text-left cursor-pointer"
                  >
                    <h3 className="font-serif-editorial text-xl font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)]">
                      {place.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                      {place.shortDescription}
                    </p>
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        {/* Tier 3: Horizontal Dual Photo Feature */}
        <div className="mt-14 grid grid-cols-1 gap-10 border-t border-[var(--color-rule)] pt-12 md:grid-cols-2">
          {[indigoFeature, geoFeature].map((place) => (
            <article key={place.id} className="group grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
              <button
                type="button"
                onClick={() => onSelectPlace(place.id)}
                className="sm:col-span-5 block w-full text-left cursor-pointer"
              >
                <MediaFrame place={place} aspectClass="aspect-[4/3]" />
              </button>
              <div className="sm:col-span-7">
                <p className="text-xs text-[var(--color-ink-muted)]">
                  {place.categoryLabel} · {place.district}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="mt-1.5 text-left cursor-pointer"
                >
                  <h3 className="font-serif-editorial text-xl font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)]">
                    {place.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {place.shortDescription}
                  </p>
                  <span className="editorial-link mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--color-indigo-phrae)]">
                    อ่านเรื่องราว
                    <ArrowRight className="h-3 w-3" />
                  </span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Pull Quote */}
      <section className="border-y border-[var(--color-rule)] bg-[var(--color-paper-muted)]/55">
        <div className="mx-auto max-w-[900px] px-5 py-16 text-center sm:px-8 lg:py-20">
          <p className="font-serif-editorial text-2xl font-medium italic leading-[1.6] text-[var(--color-ink)] sm:text-3xl text-balance">
            “แพร่ไม่ใช่เมืองที่เร่งให้คุณเก็บเช็กลิสต์ แต่เป็นเมืองที่ชวนให้ตื่นเช้าฟังเสียงนกบนเรือนไม้สัก
            และเดินช้าท่ามกลางผืนผ้าครามที่ปลิวตามลม”
          </p>
          <p className="mt-5 text-xs tracking-wide text-[var(--color-ink-muted)]">
            บันทึกการเดินทาง · เส้นทางล้านนาตะวันออก
          </p>
        </div>
      </section>

      {/* 3 Category Gateways */}
      <section className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8 lg:py-16">
        <div className="border-b border-[var(--color-rule)] pb-4">
          <p className="text-xs text-[var(--color-ink-muted)]">เลือกสำรวจตามความสนใจ</p>
          <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl">
            สามมิติของการมาเยือนเมืองแพร่
          </h2>
        </div>

        <div className="divide-y divide-[var(--color-rule)]">
          {categories.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => onNavigate('directory', { category: cat.key })}
              className="group grid w-full grid-cols-1 gap-4 py-7 text-left transition-colors hover:bg-[var(--color-paper-muted)]/50 sm:grid-cols-12 sm:items-center sm:px-3 cursor-pointer"
            >
              <span className="font-numeral text-2xl text-[var(--color-ink-muted)] sm:col-span-1">
                {cat.index}
              </span>
              <div className="sm:col-span-3">
                <h3 className="font-serif-editorial text-2xl font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)]">
                  {cat.title}
                </h3>
                <p className="mt-0.5 text-xs text-[var(--color-ink-muted)] tabular-nums">
                  {cat.count} แห่งที่คัดสรร
                </p>
              </div>
              <p className="text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:col-span-6">
                {cat.description}
              </p>
              <div className="flex items-center justify-end gap-2 text-sm font-medium text-[var(--color-indigo-phrae)] sm:col-span-2">
                <span className="whitespace-nowrap">เปิดดูรายการ</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 1-Day Itinerary Preview */}
      <section className="mx-auto max-w-[1200px] px-5 pb-10 sm:px-8">
        <div className="border border-[var(--color-rule)] bg-[var(--color-surface)] p-6 sm:p-10">
          <div className="flex flex-col gap-4 border-b border-[var(--color-rule)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs text-[var(--color-ink-muted)]">
                ตัวอย่างเส้นทาง · ระยะทางประมาณ {classicRoute.totalDistanceKm} กม.
              </p>
              <h2 className="mt-1 font-serif-editorial text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl">
                {classicRoute.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('itinerary', { itineraryTab: 'classic' })}
              className="inline-flex min-h-[42px] items-center gap-2 bg-[var(--color-indigo-phrae)] px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--color-indigo-phrae-hover)] whitespace-nowrap shrink-0 self-start cursor-pointer rounded-sm sm:self-auto"
            >
              <span>เปิดแผนเที่ยว 1 วันฉบับเต็ม</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {classicRoute.stops.slice(0, 6).map((stop, idx) => {
              const place = getPlaceById(stop.placeId);
              if (!place) return null;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => onSelectPlace(place.id)}
                  className="group flex flex-col border-b border-[var(--color-rule)] pb-5 text-left cursor-pointer"
                >
                  <div className="flex items-baseline justify-between text-xs text-[var(--color-ink-muted)]">
                    <span className="font-numeral text-base font-semibold text-[var(--color-indigo-phrae)] tabular-nums">
                      {stop.time} น.
                    </span>
                    <span className="tabular-nums">จุดที่ 0{idx + 1} · {place.categoryLabel}</span>
                  </div>
                  <h3 className="mt-2 font-serif-editorial text-lg font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-indigo-phrae)]">
                    {place.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                    {stop.travelNote}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
