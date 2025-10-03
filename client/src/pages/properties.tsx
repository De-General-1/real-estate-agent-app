import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import PropertyCard from "@/components/property-card";
import FilterPanel from "@/components/filter-panel";
import SmartSearchPanel from "@/components/smart-search-panel";
import RecentlyViewed from "@/components/recently-viewed";
import { usePropertySearch, useFilteredProperties } from "@/hooks/use-property-search";
import { useSearchHistory } from "@/hooks/use-smart-features";
import { PropertyWithAgent } from "@/types";
import { Search, Filter, Grid3X3, List, ArrowLeft, SlidersHorizontal, Bookmark, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Properties() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [showSmartSearch, setShowSmartSearch] = useState(false);
  const [showRecentlyViewed, setShowRecentlyViewed] = useState(false);
  
  const { filters, updateFilters, clearFilters, activeFilterCount } = usePropertySearch();
  const { data: properties = [], isLoading } = useFilteredProperties(filters);
  const { addToHistory } = useSearchHistory();

  // Add search to history when results change
  useEffect(() => {
    if (!isLoading && properties.length > 0) {
      addToHistory(filters, properties.length);
    }
  }, [filters, properties.length, isLoading, addToHistory]);



  const handleBooking = () => {
    if (!user) {
      // Redirect to auth if not logged in
      window.location.href = '/auth';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </div>
            <Link to="/">
              <h1 className="text-xl font-bold text-rose-500">Go Show</h1>
            </Link>
            <div className="flex items-center space-x-4">
              {user ? (
                <Link to={`/${user.role}`}>
                  <Button variant="outline" size="sm">
                    Dashboard
                  </Button>
                </Link>
              ) : (
                <Link to="/auth">
                  <Button size="sm" className="bg-rose-500 hover:bg-rose-600 text-white">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-3xl font-semibold text-gray-900 mb-2">Browse Properties</h1>
              <div className="flex items-center gap-6 text-sm text-gray-600">
                <span>{properties.length} properties available</span>
                <span>•</span>
                <span>Book showings instantly</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none border-l"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by location, price, or features..."
                  className="pl-10 h-12 text-lg"
                  value={filters.location}
                  onChange={(e) => updateFilters({ location: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={filters.priceRange} onValueChange={(value) => updateFilters({ priceRange: value })}>
                <SelectTrigger className="w-48 h-12">
                  <SelectValue placeholder="All Price Ranges" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Price Ranges</SelectItem>
                  <SelectItem value="under-500k">Under $500k</SelectItem>
                  <SelectItem value="500k-1m">$500k - $1M</SelectItem>
                  <SelectItem value="over-1m">$1M+</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={filters.propertyType} onValueChange={(value) => updateFilters({ propertyType: value })}>
                <SelectTrigger className="w-48 h-12">
                  <SelectValue placeholder="All Property Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Property Types</SelectItem>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="townhouse">Townhouse</SelectItem>
                  <SelectItem value="condo">Condo</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <div className="relative group">
                  <Button 
                    variant="outline" 
                    className="h-12 px-6"
                    onClick={() => setShowSmartSearch(!showSmartSearch)}
                    title="Access saved searches and search history"
                  >
                    <Bookmark className="h-4 w-4 mr-2" />
                    Smart Search
                  </Button>
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-14 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                    Save searches & view history
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  className="h-12 px-6"
                  onClick={() => setShowRecentlyViewed(!showRecentlyViewed)}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  Recent
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-12 px-6"
                  onClick={() => setShowFilters(true)}
                >
                  <Filter className="h-4 w-4 mr-2" />
                  More Filters
                  {activeFilterCount > 0 && (
                    <span className="ml-2 bg-rose-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Smart Features Panels */}
        <div className="flex gap-4 mb-6">
          {showSmartSearch && (
            <div className="relative">
              <SmartSearchPanel onClose={() => setShowSmartSearch(false)} />
            </div>
          )}
        </div>
        
        {/* Recently Viewed Section */}
        {showRecentlyViewed && (
          <div className="mb-8">
            <RecentlyViewed limit={4} />
          </div>
        )}
        
        {/* Results Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-semibold text-gray-900">
            {isLoading ? 'Loading...' : `${properties.length} Properties Found`}
          </h2>
          <Select value={filters.sortBy} onValueChange={(value: any) => updateFilters({ sortBy: value })}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by: Newest" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Property Listings */}
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden animate-pulse">
                <div className="h-64 bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
            : "space-y-4"
          }>
            {properties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                showBooking={true}
                showFavorites={true}
                onBooking={handleBooking}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties found</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Try adjusting your search criteria or browse all available properties.
            </p>
            <Button 
              onClick={clearFilters}
              className="mt-4"
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>
      
      {/* Mobile Filter Panel */}
      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-80 bg-white overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Filters</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </div>
              <FilterPanel
                filters={filters}
                onFiltersChange={updateFilters}
                onClearFilters={clearFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}