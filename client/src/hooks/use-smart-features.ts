import { useSmartFeaturesStore } from '@/stores/smart-features-store';

export const useSavedSearches = () => {
  const savedSearches = useSmartFeaturesStore(state => state.savedSearches);
  const saveSearch = useSmartFeaturesStore(state => state.saveSearch);
  const deleteSearch = useSmartFeaturesStore(state => state.deleteSearch);
  const toggleAlerts = useSmartFeaturesStore(state => state.toggleAlerts);

  return {
    savedSearches,
    saveSearch,
    deleteSearch,
    toggleAlerts,
  };
};

export const useSearchHistory = () => {
  const searchHistory = useSmartFeaturesStore(state => state.searchHistory);
  const addToHistory = useSmartFeaturesStore(state => state.addToHistory);
  const clearHistory = useSmartFeaturesStore(state => state.clearHistory);

  return {
    searchHistory,
    addToHistory,
    clearHistory,
  };
};

export const useRecentlyViewed = () => {
  const recentlyViewed = useSmartFeaturesStore(state => state.recentlyViewed);
  const addToRecentlyViewed = useSmartFeaturesStore(state => state.addToRecentlyViewed);
  const clearRecentlyViewed = useSmartFeaturesStore(state => state.clearRecentlyViewed);

  return {
    recentlyViewed,
    addToRecentlyViewed,
    clearRecentlyViewed,
  };
};

export const useFavorites = () => {
  const favorites = useSmartFeaturesStore(state => state.favorites);
  const addToFavorites = useSmartFeaturesStore(state => state.addToFavorites);
  const removeFromFavorites = useSmartFeaturesStore(state => state.removeFromFavorites);
  const isFavorite = useSmartFeaturesStore(state => state.isFavorite);
  const toggleFavorite = useSmartFeaturesStore(state => state.toggleFavorite);

  return {
    favorites,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    toggleFavorite,
  };
};