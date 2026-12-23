import { useEffect, useState } from 'react';
import { CURATED_ROUTES, getPlaceById } from './data/phraeData';
import type { CategoryKey, DistrictKey, ItineraryStop, PageView } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { DirectoryView, type SortKey } from './components/DirectoryView';
import { DetailView } from './components/DetailView';
import { ItineraryView, type ItineraryTab } from './components/ItineraryView';
import { SavedView } from './components/SavedView';

const STORAGE_SAVED_KEY = 'phrae_saved_places_v1';
const STORAGE_PLAN_KEY = 'phrae_custom_plan_v1';
const STORAGE_VISITED_KEY = 'phrae_visited_stops_v1';

interface ParsedRoute {
  view: PageView;
  placeId?: string;
  itineraryTab?: ItineraryTab;
}

function parseHash(hash: string): ParsedRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { view: 'home' };
  const [segment, param] = clean.split('/');
  if (segment === 'places') return { view: 'directory' };
  if (segment === 'saved') return { view: 'saved' };
  if (segment === 'place' && param && getPlaceById(param)) {
    return { view: 'detail', placeId: param };
  }
  if (segment === 'itinerary') {
    const tab: ItineraryTab =
      param === 'food' || param === 'custom' ? param : 'classic';
    return { view: 'itinerary', itineraryTab: tab };
  }
  return { view: 'home' };
}

function buildHash(view: PageView, placeId?: string, itineraryTab?: ItineraryTab): string {
  if (view === 'home') return '#/';
  if (view === 'directory') return '#/places';
  if (view === 'saved') return '#/saved';
  if (view === 'detail' && placeId) return `#/place/${placeId}`;
  if (view === 'itinerary') return `#/itinerary/${itineraryTab || 'classic'}`;
  return '#/';
}

function readSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return ['phra-that-cho-hae', 'khum-wongburi'];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['phra-that-cho-hae', 'khum-wongburi'];
    return parsed.filter((id): id is string => typeof id === 'string' && Boolean(getPlaceById(id)));
  } catch {
    return ['phra-that-cho-hae', 'khum-wongburi'];
  }
}

function readCustomStops(): ItineraryStop[] {
  const defaultStops = CURATED_ROUTES[0].stops.slice(0, 4).map((s, idx) => ({
    ...s,
    id: `init-${idx}`,
  }));
  try {
    const raw = window.localStorage.getItem(STORAGE_PLAN_KEY);
    if (!raw) return defaultStops;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultStops;
    const valid = parsed.filter((item): item is ItineraryStop => {
      if (!item || typeof item !== 'object') return false;
      const candidate = item as Record<string, unknown>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.placeId === 'string' &&
        Boolean(getPlaceById(candidate.placeId)) &&
        typeof candidate.time === 'string' &&
        typeof candidate.travelNote === 'string'
      );
    });
    return valid;
  } catch {
    return defaultStops;
  }
}

function readVisitedMap(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STORAGE_VISITED_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'boolean') result[k] = v;
    }
    return result;
  } catch {
    return {};
  }
}

function computeNextTime(stops: ItineraryStop[]): string {
  const lastTime = stops[stops.length - 1]?.time;
  if (!lastTime || !/^\d{2}:\d{2}$/.test(lastTime)) return '09:00';
  const [hStr, mStr] = lastTime.split(':');
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return '09:00';
  const totalMinutes = Math.min(22 * 60, h * 60 + m + 90);
  return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(
    totalMinutes % 60
  ).padStart(2, '0')}`;
}

export default function App() {
  const initialRoute = parseHash(window.location.hash);

  const [currentView, setCurrentView] = useState<PageView>(initialRoute.view);
  const [previousView, setPreviousView] = useState<PageView>('directory');
  const [directoryCategory, setDirectoryCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [district, setDistrict] = useState<DistrictKey>('all');
  const [sortBy, setSortBy] = useState<SortKey>('recommended');

  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(
    initialRoute.placeId || 'phra-that-cho-hae'
  );
  const [itineraryTab, setItineraryTab] = useState<ItineraryTab>(
    initialRoute.itineraryTab || 'classic'
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [savedIds, setSavedIds] = useState<string[]>(readSavedIds);
  const [customStops, setCustomStops] = useState<ItineraryStop[]>(readCustomStops);
  const [visitedMap, setVisitedMap] = useState<Record<string, boolean>>(readVisitedMap);

  // Sync browser back/forward navigation with app view
  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash(window.location.hash);
      setCurrentView(next.view);
      if (next.placeId) setSelectedPlaceId(next.placeId);
      if (next.itineraryTab) setItineraryTab(next.itineraryTab);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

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
    try {
      window.localStorage.setItem(STORAGE_VISITED_KEY, JSON.stringify(visitedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [visitedMap]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const pushHash = (hash: string) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
  };

  const handleNavigate = (
    view: PageView,
    opts?: { category?: CategoryKey; itineraryTab?: ItineraryTab }
  ) => {
    const nextTab = opts?.itineraryTab || itineraryTab;
    if (opts?.category) setDirectoryCategory(opts.category);
    if (opts?.itineraryTab) setItineraryTab(opts.itineraryTab);
    if (view !== 'detail') setPreviousView(view);
    setCurrentView(view);
    pushHash(buildHash(view, selectedPlaceId, nextTab));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItineraryTabChange = (tab: ItineraryTab) => {
    setItineraryTab(tab);
    if (currentView === 'itinerary') {
      pushHash(buildHash('itinerary', selectedPlaceId, tab));
    }
  };

  const handleSelectPlace = (id: string) => {
    if (!getPlaceById(id)) return;
    if (currentView !== 'detail') {
      setPreviousView(currentView);
    }
    setSelectedPlaceId(id);
    setCurrentView('detail');
    pushHash(buildHash('detail', id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromDetail = () => {
    const target: PageView = previousView === 'detail' ? 'directory' : previousView;
    handleNavigate(target);
  };

  const handleToggleSave = (id: string) => {
    const place = getPlaceById(id);
    if (!place) return;
    const exists = savedIds.includes(id);
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    showToast(
      exists ? `ยกเลิกการบันทึก “${place.title}”` : `บันทึก “${place.title}” ไว้แล้ว`
    );
  };

  const handleToggleItinerary = (id: string) => {
    const place = getPlaceById(id);
    if (!place) return;
    const exists = customStops.some((s) => s.placeId === id);
    if (exists) {
      setCustomStops((prev) => prev.filter((s) => s.placeId !== id));
      showToast(`นำ “${place.title}” ออกจากแผนเที่ยว 1 วันแล้ว`);
      return;
    }
    const nextTime = computeNextTime(customStops);
    setCustomStops((prev) => [
      ...prev,
      {
        id: `custom-${id}-${Date.now()}`,
        placeId: id,
        time: nextTime,
        travelNote: `แนะนำช่วง ${place.bestTime} · ใช้เวลาประมาณ ${place.durationMinutes} นาที`,
      },
    ]);
    showToast(`เพิ่ม “${place.title}” ลงในแผนของฉันแล้ว`);
  };

  const handleToggleVisited = (stopId: string) => {
    setVisitedMap((prev) => ({ ...prev, [stopId]: !prev[stopId] }));
  };

  const backLabelMap: Record<PageView, string> = {
    home: 'กลับไปยังหน้าแรก',
    directory: 'กลับไปยังรวมสถานที่',
    itinerary: 'กลับไปยังแผนเที่ยว 1 วัน',
    saved: 'กลับไปยังรายการที่บันทึกไว้',
    detail: 'กลับไปยังรวมสถานที่',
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
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            district={district}
            onDistrictChange={setDistrict}
            sortBy={sortBy}
            onSortByChange={setSortBy}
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
            backLabel={backLabelMap[previousView]}
            onBack={handleBackFromDetail}
            onToggleSave={handleToggleSave}
            onToggleItinerary={handleToggleItinerary}
            onSelectPlace={handleSelectPlace}
            onOpenItinerary={() => handleNavigate('itinerary', { itineraryTab: 'custom' })}
          />
        )}

        {currentView === 'itinerary' && (
          <ItineraryView
            activeTab={itineraryTab}
            onTabChange={handleItineraryTabChange}
            customStops={customStops}
            onUpdateCustomStops={setCustomStops}
            visitedMap={visitedMap}
            onToggleVisited={handleToggleVisited}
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
          className="fixed bottom-6 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate bg-[var(--color-ink)] px-5 py-2.5 text-center text-xs font-medium text-white shadow-lg rounded-sm sm:whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
