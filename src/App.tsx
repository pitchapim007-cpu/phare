import { useEffect, useState } from 'react';
import { CURATED_ROUTES, getPlaceById } from './data/phraeData';
import type { CategoryKey, ItineraryStop, PageView } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { DirectoryView } from './components/DirectoryView';
import { DetailView } from './components/DetailView';
import { ItineraryView, type ItineraryTab } from './components/ItineraryView';
import { SavedView } from './components/SavedView';

const STORAGE_SAVED_KEY = 'phrae_saved_places_v1';
const STORAGE_PLAN_KEY = 'phrae_custom_plan_v1';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [directoryCategory, setDirectoryCategory] = useState<CategoryKey>('all');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>('phra-that-cho-hae');
  const [itineraryTab, setItineraryTab] = useState<ItineraryTab>('classic');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_SAVED_KEY, ['phra-that-cho-hae', 'khum-wongburi'])
  );
  const [customStops, setCustomStops] = useState<ItineraryStop[]>(() =>
    readStorage<ItineraryStop[]>(
      STORAGE_PLAN_KEY,
      CURATED_ROUTES[0].stops.slice(0, 4).map((s, idx) => ({
        ...s,
        id: `init-${idx}`,
      }))
    )
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PLAN_KEY, JSON.stringify(customStops));
    } catch {
      // Ignore storage quota errors
    }
  }, [customStops]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const handleNavigate = (
    view: PageView,
    opts?: { category?: CategoryKey; itineraryTab?: ItineraryTab }
  ) => {
    if (opts?.category) setDirectoryCategory(opts.category);
    if (opts?.itineraryTab) setItineraryTab(opts.itineraryTab);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPlace = (id: string) => {
    setSelectedPlaceId(id);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSave = (id: string) => {
    const place = getPlaceById(id);
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      if (place) {
        showToast(
          exists ? `ยกเลิกการบันทึก “${place.title}”` : `บันทึก “${place.title}” ไว้แล้ว`
        );
      }
      return exists ? prev.filter((item) => item !== id) : [...prev, id];
    });
  };

  const handleToggleItinerary = (id: string) => {
    const place = getPlaceById(id);
    if (!place) return;
    setCustomStops((prev) => {
      const exists = prev.some((s) => s.placeId === id);
      if (exists) {
        showToast(`นำ “${place.title}” ออกจากแผนเที่ยว 1 วันแล้ว`);
        return prev.filter((s) => s.placeId !== id);
      }
      const lastTime = prev[prev.length - 1]?.time || '08:00';
      const [hStr, mStr] = lastTime.split(':');
      const nextHour = Math.min(20, (Number(hStr) || 8) + 2);
      const nextTime = `${String(nextHour).padStart(2, '0')}:${mStr || '00'}`;
      showToast(`เพิ่ม “${place.title}” ลงในแผนของฉันแล้ว`);
      return [
        ...prev,
        {
          id: `custom-${id}-${Date.now()}`,
          placeId: id,
          time: nextTime,
          travelNote: `แนะนำช่วง ${place.bestTime} · ใช้เวลาประมาณ ${place.durationMinutes} นาที`,
        },
      ];
    });
  };

  const customStopPlaceIds = customStops.map((s) => s.placeId);
  const selectedPlace = getPlaceById(selectedPlaceId) || getPlaceById('phra-that-cho-hae')!;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <Header
        currentView={currentView}
        savedCount={savedIds.length}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectPlace={handleSelectPlace}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'directory' && (
          <DirectoryView
            activeCategory={directoryCategory}
            onCategoryChange={setDirectoryCategory}
            savedIds={savedIds}
            customStopPlaceIds={customStopPlaceIds}
            onToggleSave={handleToggleSave}
            onToggleItinerary={handleToggleItinerary}
            onSelectPlace={handleSelectPlace}
          />
        )}

        {currentView === 'detail' && (
          <DetailView
            place={selectedPlace}
            isSaved={savedIds.includes(selectedPlace.id)}
            inPlan={customStopPlaceIds.includes(selectedPlace.id)}
            onBack={() => handleNavigate('directory')}
            onToggleSave={handleToggleSave}
            onToggleItinerary={handleToggleItinerary}
            onSelectPlace={handleSelectPlace}
            onOpenItinerary={() => handleNavigate('itinerary', { itineraryTab: 'custom' })}
          />
        )}

        {currentView === 'itinerary' && (
          <ItineraryView
            activeTab={itineraryTab}
            onTabChange={setItineraryTab}
            customStops={customStops}
            onUpdateCustomStops={setCustomStops}
            onSelectPlace={handleSelectPlace}
            onNotify={showToast}
          />
        )}

        {currentView === 'saved' && (
          <SavedView
            savedIds={savedIds}
            customStopPlaceIds={customStopPlaceIds}
            onToggleSave={handleToggleSave}
            onToggleItinerary={handleToggleItinerary}
            onSelectPlace={handleSelectPlace}
            onBrowseDirectory={() => handleNavigate('directory', { category: 'all' })}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      {/* Subtle inline toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 bg-[var(--color-ink)] px-5 py-2.5 text-xs font-medium text-white shadow-lg rounded-sm whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
