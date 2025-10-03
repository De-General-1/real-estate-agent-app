import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSavedSearches, useSearchHistory } from '@/hooks/use-smart-features';
import { usePropertySearch } from '@/hooks/use-property-search';
import { SearchFilters } from '@/types/search';
import { Heart, Clock, Search, Bookmark, Trash2, Bell, BellOff } from 'lucide-react';

interface SmartSearchPanelProps {
  onClose?: () => void;
}

export default function SmartSearchPanel({ onClose }: SmartSearchPanelProps) {
  const [activeTab, setActiveTab] = useState<'saved' | 'history'>('saved');
  const [searchName, setSearchName] = useState('');
  const { filters, updateFilters } = usePropertySearch();
  const { savedSearches, saveSearch, deleteSearch, toggleAlerts } = useSavedSearches();
  const { searchHistory, clearHistory } = useSearchHistory();

  const handleSaveCurrentSearch = () => {
    if (searchName.trim()) {
      saveSearch(filters, searchName.trim());
      setSearchName('');
    } else {
      saveSearch(filters);
    }
  };

  const handleLoadSearch = (searchFilters: SearchFilters) => {
    updateFilters(searchFilters);
    onClose?.();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border p-4 w-80">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">Smart Search</h3>
          <p className="text-xs text-gray-500">Save searches & view history</p>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        )}
      </div>

      {/* Save Current Search */}
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <Bookmark className="w-4 h-4 text-rose-500" />
          <span className="text-sm font-medium text-gray-900">Save Current Search</span>
        </div>
        <p className="text-xs text-gray-500 mb-2">Save your filters to reuse later</p>
        <div className="flex gap-2">
          <Input
            placeholder="Search name (optional)"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            className="text-sm"
          />
          <Button size="sm" onClick={handleSaveCurrentSearch}>
            Save
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b mb-4">
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'saved'
              ? 'border-rose-500 text-rose-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Saved ({savedSearches.length})
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'history'
              ? 'border-rose-500 text-rose-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          History ({searchHistory.length})
        </button>
      </div>

      {/* Content */}
      <div className="max-h-64 overflow-y-auto">
        {activeTab === 'saved' ? (
          <div className="space-y-2">
            {savedSearches.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No saved searches yet
              </p>
            ) : (
              savedSearches.map((search) => (
                <div
                  key={search.id}
                  className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <button
                        onClick={() => handleLoadSearch(search.filters)}
                        className="text-left w-full"
                      >
                        <h4 className="text-sm font-medium text-gray-900 truncate">
                          {search.name}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">
                          {search.matchCount !== undefined && `${search.matchCount} matches • `}
                          {new Date(search.lastUsed).toLocaleDateString()}
                        </p>
                      </button>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleAlerts(search.id, !search.alertsEnabled)}
                        className="p-1 h-6 w-6"
                      >
                        {search.alertsEnabled ? (
                          <Bell className="w-3 h-3 text-rose-500" />
                        ) : (
                          <BellOff className="w-3 h-3 text-gray-400" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteSearch(search.id)}
                        className="p-1 h-6 w-6"
                      >
                        <Trash2 className="w-3 h-3 text-gray-400 hover:text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {searchHistory.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">
                No search history yet
              </p>
            ) : (
              <>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-gray-500">Recent searches</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearHistory}
                    className="text-xs text-gray-500 hover:text-red-500"
                  >
                    Clear all
                  </Button>
                </div>
                {searchHistory.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <button
                      onClick={() => handleLoadSearch(item.filters)}
                      className="text-left w-full"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {new Date(item.searchedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-900">
                        {item.resultCount} results found
                      </p>
                      <div className="text-xs text-gray-500 mt-1">
                        {item.filters.location && `Location: ${item.filters.location}`}
                        {item.filters.priceRange && ` • Price: ${item.filters.priceRange}`}
                      </div>
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}