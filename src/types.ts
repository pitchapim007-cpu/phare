export type CategoryKey = 'all' | 'attraction' | 'food' | 'stay';

export type PlaceCategory = 'attraction' | 'food' | 'stay';

export type DistrictKey = 'all' | 'เมืองแพร่' | 'สูงเม่น' | 'ลอง' | 'ร้องกวาง' | 'เด่นชัย';

export type PageView = 'home' | 'directory' | 'detail' | 'itinerary' | 'saved';

export type PlateMotif =
  | 'temple'
  | 'teak'
  | 'river'
  | 'coffee'
  | 'noodle'
  | 'textile';

export interface Place {
  id: string;
  plateNumber: string;
  title: string;
  englishSubtitle: string;
  category: PlaceCategory;
  categoryLabel: string;
  district: Exclude<DistrictKey, 'all'>;
  image?: string;
  imageCaption: string;
  plateMotif: PlateMotif;
  platePalette: {
    bg: string;
    fg: string;
    accent: string;
  };
  shortDescription: string;
  leadSummary: string;
  storyParagraphs: string[];
  localTip: string;
  quote?: string;
  highlights: string[];
  hours: string;
  priceRange: string;
  estimatedCostBaht: number;
  bestTime: string;
  durationMinutes: number;
  accessNote: string;
  contact: string;
  coordinatesLabel: string;
  rating: number;
  featuredTier?: 'hero' | 'lead' | 'secondary';
  nearbyIds: string[];
}

export interface ItineraryStop {
  id: string;
  placeId: string;
  time: string;
  travelNote: string;
  customNote?: string;
  visited?: boolean;
}

export interface CuratedRoute {
  id: 'classic' | 'food';
  title: string;
  subtitle: string;
  totalDistanceKm: number;
  summaryNote: string;
  stops: ItineraryStop[];
}
