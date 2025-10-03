import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SearchFilters } from '@/types/search';
import { PropertyWithAgent } from '@/types';
import { SavedSearch, SearchHistoryItem, RecentlyViewed, Favorite } from '@/types/smart-features';

interface SmartFeaturesState {
  // State
  favorites: Favorite[];
  recentlyViewed: RecentlyViewed[];
  savedSearches: SavedSearch[];
  searchHistory: SearchHistoryItem[];
  
  // Favorites actions
  addToFavorites: (property: PropertyWithAgent, notes?: string) => void;
  removeFromFavorites: (propertyId: string) => void;
  isFavorite: (propertyId: string) => boolean;
  toggleFavorite: (property: PropertyWithAgent) => void;
  
  // Recently viewed actions
  addToRecentlyViewed: (property: PropertyWithAgent) => void;
  clearRecentlyViewed: () => void;
  
  // Saved searches actions
  saveSearch: (filters: SearchFilters, customName?: string) => SavedSearch;
  deleteSearch: (searchId: string) => void;
  toggleAlerts: (searchId: string, enabled: boolean) => void;
  
  // Search history actions
  addToHistory: (filters: SearchFilters, resultCount: number) => void;
  clearHistory: () => void;
}

const generateSearchName = (filters: SearchFilters): string => {
  const parts: string[] = [];
  
  if (filters.bedrooms.length > 0) {
    parts.push(`${Math.min(...filters.bedrooms)}+ BR`);
  }
  
  if (filters.propertyType) {
    parts.push(filters.propertyType.charAt(0).toUpperCase() + filters.propertyType.slice(1));
  }
  
  if (filters.location) {
    parts.push(`in ${filters.location}`);
  }
  
  if (filters.priceRange) {
    const priceMap: Record<string, string> = {
      'under-500k': 'under $500K',
      '500k-1m': '$500K-$1M',
      '1m-2m': '$1M-$2M',
      'over-2m': '$2M+'
    };
    parts.push(priceMap[filters.priceRange] || filters.priceRange);
  }
  
  return parts.length > 0 ? parts.join(' ') : 'All Properties';
};

export const useSmartFeaturesStore = create<SmartFeaturesState>()(
  persist(
    (set, get) => ({
      // Initial state
      favorites: [],
      recentlyViewed: [],
      savedSearches: [],
      searchHistory: [],
      
      // Favorites actions
      addToFavorites: (property, notes) => {
        const favorite: Favorite = {
          propertyId: property.id,
          addedAt: new Date(),
          notes,
          property,
          priceWhenAdded: property.price,
        };
        
        set((state) => ({
          favorites: [favorite, ...state.favorites]
        }));
      },
      
      removeFromFavorites: (propertyId) => {
        set((state) => ({
          favorites: state.favorites.filter(f => f.propertyId !== propertyId)
        }));
      },
      
      isFavorite: (propertyId) => {
        return get().favorites.some(f => f.propertyId === propertyId);
      },
      
      toggleFavorite: (property) => {
        const { isFavorite, addToFavorites, removeFromFavorites } = get();
        if (isFavorite(property.id)) {
          removeFromFavorites(property.id);
        } else {
          addToFavorites(property);
        }
      },
      
      // Recently viewed actions
      addToRecentlyViewed: (property) => {
        const viewedItem: RecentlyViewed = {
          propertyId: property.id,
          viewedAt: new Date(),
          property,
        };
        
        set((state) => {
          const filtered = state.recentlyViewed.filter(item => item.propertyId !== property.id);
          return {
            recentlyViewed: [viewedItem, ...filtered.slice(0, 49)]
          };
        });
      },
      
      clearRecentlyViewed: () => {
        set({ recentlyViewed: [] });
      },
      
      // Saved searches actions
      saveSearch: (filters, customName) => {
        const name = customName || generateSearchName(filters);
        const newSearch: SavedSearch = {
          id: Date.now().toString(),
          name,
          filters,
          alertsEnabled: false,
          createdAt: new Date(),
          lastUsed: new Date(),
        };
        
        set((state) => ({
          savedSearches: [newSearch, ...state.savedSearches.slice(0, 9)]
        }));
        
        return newSearch;
      },
      
      deleteSearch: (searchId) => {
        set((state) => ({
          savedSearches: state.savedSearches.filter(s => s.id !== searchId)
        }));
      },
      
      toggleAlerts: (searchId, enabled) => {
        set((state) => ({
          savedSearches: state.savedSearches.map(s => 
            s.id === searchId ? { ...s, alertsEnabled: enabled } : s
          )
        }));
      },
      
      // Search history actions
      addToHistory: (filters, resultCount) => {
        const historyItem: SearchHistoryItem = {
          id: Date.now().toString(),
          filters,
          searchedAt: new Date(),
          resultCount,
        };
        
        set((state) => ({
          searchHistory: [historyItem, ...state.searchHistory.slice(0, 19)]
        }));
      },
      
      clearHistory: () => {
        set({ searchHistory: [] });
      },
    }),
    {
      name: 'goshow-smart-features',
      onRehydrateStorage: () => (state) => {
        if (state) {
          if (state.favorites) {
            state.favorites = state.favorites.map((fav: any) => ({
              ...fav,
              addedAt: new Date(fav.addedAt)
            }));
          }
          
          if (state.recentlyViewed) {
            state.recentlyViewed = state.recentlyViewed.map((item: any) => ({
              ...item,
              viewedAt: new Date(item.viewedAt)
            }));
          }
          
          if (state.savedSearches) {
            state.savedSearches = state.savedSearches.map((search: any) => ({
              ...search,
              createdAt: new Date(search.createdAt),
              lastUsed: new Date(search.lastUsed)
            }));
          }
          
          if (state.searchHistory) {
            state.searchHistory = state.searchHistory.map((item: any) => ({
              ...item,
              searchedAt: new Date(item.searchedAt)
            }));
          }
        }
      }
    }
  )
);