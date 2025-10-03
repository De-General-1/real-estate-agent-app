import { SearchFilters } from './search';
import { PropertyWithAgent } from './property';

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  alertsEnabled: boolean;
  createdAt: Date;
  lastUsed: Date;
  matchCount?: number;
}

export interface SearchHistoryItem {
  id: string;
  filters: SearchFilters;
  searchedAt: Date;
  resultCount: number;
}

export interface RecentlyViewed {
  propertyId: string;
  viewedAt: Date;
  property: PropertyWithAgent;
}

export interface Favorite {
  propertyId: string;
  addedAt: Date;
  notes?: string;
  property: PropertyWithAgent;
  priceWhenAdded: string;
}

export interface SmartSuggestion {
  id: string;
  type: 'similar' | 'price-drop' | 'new-match' | 'trending';
  property: PropertyWithAgent;
  reason: string;
  confidence: number;
}