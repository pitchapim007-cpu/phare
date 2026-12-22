import type { CategoryKey, PageView } from '../types';

interface FooterProps {
  onNavigate: (view: PageView, opts?: { category?: CategoryKey }) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[var(--color-rule)] bg-[var(--color-paper-muted)]/60">
      <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif-editorial text-2xl font-semibold text-[var(--color-ink)]">
              เมืองแพร่
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              คู่มือท่องเที่ยวเชิงวัฒนธรรม อาหารท้องถิ่น และที่พักไม้สักจังหวัดแพร่
              รวบรวมสถานที่ที่ควรใช้เวลาเดินช้าและซึมซับความงามของเมืองเหนือตอนบน
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--color-ink)]">
              หมวดหมู่แนะนำ
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('directory', { category: 'attraction' })}
                  className="editorial-link cursor-pointer hover:text-[var(--color-ink)]"
                >
                  ที่เที่ยวทางวัฒนธรรมและธรรมชาติ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('directory', { category: 'food' })}
                  className="editorial-link cursor-pointer hover:text-[var(--color-ink)]"
                >
                  ร้านอาหารพื้นถิ่นและคาเฟ่
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('directory', { category: 'stay' })}
                  className="editorial-link cursor-pointer hover:text-[var(--color-ink)]"
                >
                  ที่พักเรือนไม้สักและโฮมสเตย์
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold tracking-wide text-[var(--color-ink)]">
              การเดินทาง
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('itinerary')}
                  className="editorial-link cursor-pointer hover:text-[var(--color-ink)]"
                >
                  แผนเที่ยว 1 วัน (ฉบับคลาสสิกและสายกิน)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('saved')}
                  className="editorial-link cursor-pointer hover:text-[var(--color-ink)]"
                >
                  รายการสถานที่ที่บันทึกไว้
                </button>
              </li>
              <li className="pt-1 text-xs text-[var(--color-ink-muted)]">
                ฤดูกาลที่แนะนำ: พฤศจิกายน – กุมภาพันธ์
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[var(--color-rule)] pt-6 text-xs text-[var(--color-ink-muted)] sm:flex-row sm:items-center sm:justify-between">
          <span>จังหวัดแพร่ · ภาคเหนือตอนบน ประเทศไทย</span>
          <span>คู่มือแนะนำการเดินทางเพื่อการวางแผนส่วนตัว</span>
        </div>
      </div>
    </footer>
  );
}
