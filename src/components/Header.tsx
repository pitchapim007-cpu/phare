import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageView } from '../types';

interface HeaderProps {
  currentView: PageView;
  savedCount: number;
  onNavigate: (view: PageView, opts?: { itineraryTab?: 'classic' | 'food' | 'custom' }) => void;
}

export function Header({ currentView, savedCount, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageView; label: string }[] = [
    { id: 'home', label: 'หน้าแรก' },
    { id: 'directory', label: 'รวมสถานที่' },
    { id: 'itinerary', label: 'แผนเที่ยว 1 วัน' },
    { id: 'saved', label: savedCount > 0 ? `บันทึกไว้ (${savedCount})` : 'บันทึกไว้' },
  ];

  const handleNav = (id: PageView) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-rule)] bg-[var(--color-paper)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif-editorial text-xl font-semibold tracking-tight text-[var(--color-ink)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          เมืองแพร่
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="เมนูหลัก"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--color-ink-secondary)]"
        >
          {navItems.map((item) => {
            const isActive =
              currentView === item.id || (currentView === 'detail' && item.id === 'directory');
            return (
              <button
                key={item.id}
                type="button"
                data-active={isActive}
                onClick={() => handleNav(item.id)}
                className={`editorial-link py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[var(--color-indigo-phrae)]'
                    : 'hover:text-[var(--color-ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('itinerary', { itineraryTab: 'custom' });
            }}
            className="hidden sm:inline-flex items-center justify-center bg-[var(--color-indigo-phrae)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--color-indigo-phrae-hover)] whitespace-nowrap shrink-0 cursor-pointer rounded-sm"
          >
            วางแผนทริป
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'ปิดเมนู' : 'เปิดเมนู'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center text-[var(--color-ink)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--color-rule)] bg-[var(--color-paper)] md:hidden">
          <nav aria-label="เมนูมือถือ" className="mx-auto flex max-w-[1200px] flex-col px-5 py-3">
            {navItems.map((item) => {
              const isActive =
                currentView === item.id || (currentView === 'detail' && item.id === 'directory');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center justify-between border-b border-[var(--color-rule)] text-left text-sm font-medium ${
                    isActive
                      ? 'text-[var(--color-indigo-phrae)]'
                      : 'text-[var(--color-ink-secondary)]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('itinerary', { itineraryTab: 'custom' });
              }}
              className="mt-3 mb-1 flex min-h-[44px] items-center justify-center bg-[var(--color-indigo-phrae)] px-4 py-2.5 text-sm font-medium text-white rounded-sm"
            >
              วางแผนทริป
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
