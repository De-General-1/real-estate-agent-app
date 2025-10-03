import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import SmartSearchPanel from "@/components/smart-search-panel";
import { useSavedSearches } from "@/hooks/use-smart-features";
import { LocationSuggestion } from "@/types/search";
import { Search, MapPin, Calendar as CalendarIcon, Filter, X, Bookmark } from "lucide-react";

interface EnhancedSearchBarProps {
  onSearch?: (filters: any) => void;
  showDatePicker?: boolean;
  className?: string;
}

export default function EnhancedSearchBar({ onSearch, showDatePicker = true, className = "" }: EnhancedSearchBarProps) {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [showCalendar, setShowCalendar] = useState(false);
  const [priceRange, setPriceRange] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showSmartSearch, setShowSmartSearch] = useState(false);
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const { savedSearches } = useSavedSearches();

  // Mock location suggestions (replace with actual API)
  const mockSuggestions: LocationSuggestion[] = [
    { id: '1', name: 'New York, NY', type: 'city', state: 'NY' },
    { id: '2', name: 'Brooklyn, NY', type: 'neighborhood', state: 'NY' },
    { id: '3', name: 'Manhattan, NY', type: 'neighborhood', state: 'NY' },
    { id: '4', name: '10001', type: 'zipcode' },
    { id: '5', name: 'Los Angeles, CA', type: 'city', state: 'CA' },
  ];

  useEffect(() => {
    if (location.length > 2) {
      const filtered = mockSuggestions.filter(s => 
        s.name.toLowerCase().includes(location.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [location]);

  const handleLocationSelect = (suggestion: LocationSuggestion) => {
    setLocation(suggestion.name);
    setShowSuggestions(false);
  };

  const handleSearch = () => {
    const searchParams = new URLSearchParams();
    if (location) searchParams.set('location', location);
    if (selectedDate) searchParams.set('availableFrom', selectedDate.toISOString().split('T')[0]);
    if (priceRange) searchParams.set('priceRange', priceRange);
    
    if (onSearch) {
      onSearch({ location, availableFrom: selectedDate, priceRange });
    } else {
      navigate(`/properties?${searchParams.toString()}`);
    }
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setShowCalendar(false);
  };

  const formatDisplayDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  };



  const clearLocation = () => {
    setLocation("");
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const clearDate = () => {
    setSelectedDate(undefined);
    setShowCalendar(false);
  };

  return (
    <div className={`bg-white rounded-2xl md:rounded-full shadow-lg p-2 max-w-4xl mx-auto ${className}`}>
      {/* Desktop Layout */}
      <div className="hidden md:flex items-center">
        <div className="flex-1 px-4 py-3 border-r border-gray-200 relative">
          <div className="flex items-center">
            <MapPin className="w-4 h-4 text-gray-400 mr-2" />
            <Input
              ref={inputRef}
              placeholder="Where are you looking?"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border-0 p-0 text-sm font-medium text-gray-900 placeholder:text-gray-500 focus-visible:ring-0 focus:outline-none shadow-none bg-transparent"
            />
            {location && (
              <button
                onClick={clearLocation}
                className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-3 h-3 text-gray-400" />
              </button>
            )}
          </div>
          
          {/* Location Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleLocationSelect(suggestion)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3 border-b border-gray-100 last:border-b-0"
                >
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{suggestion.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{suggestion.type}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        
        {showDatePicker && (
          <div className="flex-1 px-4 py-3 border-r border-gray-200 relative">
            <div className="flex items-center w-full">
              <button
                onClick={() => setShowCalendar(!showCalendar)}
                className="flex items-center flex-1 text-left"
              >
                <CalendarIcon className="w-4 h-4 text-gray-400 mr-2" />
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {selectedDate ? formatDisplayDate(selectedDate) : 'Available from'}
                  </div>
                  {!selectedDate && (
                    <div className="text-xs text-gray-500">Select move-in date</div>
                  )}
                </div>
              </button>
              {selectedDate && (
                <button
                  onClick={clearDate}
                  className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X className="w-3 h-3 text-gray-400" />
                </button>
              )}
            </div>
            
            {showCalendar && (
              <div ref={calendarRef} className="absolute top-full left-0 mt-2 z-50">
                <Calendar
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  minDate={new Date()}
                  onClose={() => setShowCalendar(false)}
                />
              </div>
            )}
          </div>
        )}
        
        <div className="flex-1 px-4 py-3 border-r border-gray-200">
          <Select value={priceRange} onValueChange={setPriceRange}>
            <SelectTrigger className="border-0 p-0 h-auto font-normal focus:ring-0 focus:outline-none shadow-none bg-transparent text-gray-900">
              <div className="flex items-center">
                <Filter className="w-4 h-4 text-gray-400 mr-2" />
                <SelectValue placeholder="Price range" className="text-sm font-medium text-gray-900" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="under-500k">Under $500K</SelectItem>
              <SelectItem value="500k-1m">$500K - $1M</SelectItem>
              <SelectItem value="1m-2m">$1M - $2M</SelectItem>
              <SelectItem value="over-2m">$2M+</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="flex items-center gap-2 ml-2">
          {savedSearches.length > 0 && (
            <div className="relative group">
              <Button 
                onClick={() => setShowSmartSearch(!showSmartSearch)}
                variant="outline"
                className="rounded-full w-12 h-12 p-0"
                title="Smart Search - Access saved searches and history"
              >
                <Bookmark className="w-5 h-5 text-gray-900" />
              </Button>
              
              {/* Tooltip */}
              <div className="absolute bottom-14 right-0 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                Saved searches & history
              </div>
              
              {showSmartSearch && (
                <div className="absolute top-14 right-0 z-50">
                  <SmartSearchPanel onClose={() => setShowSmartSearch(false)} />
                </div>
              )}
            </div>
          )}
          <Button 
            onClick={handleSearch}
            className="rounded-full w-12 h-12 p-0 bg-rose-500 hover:bg-rose-600"
          >
            <Search className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden space-y-4 p-4">
        <div className="relative">
          <div className="flex items-center border-b border-gray-200 pb-4">
            <MapPin className="w-4 h-4 text-gray-400 mr-2" />
            <Input
              placeholder="Where are you looking?"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="border-0 p-0 text-sm font-medium text-gray-900 placeholder:text-gray-500 focus-visible:ring-0 focus:outline-none shadow-none bg-transparent"
            />
            {location && (
              <button onClick={clearLocation} className="ml-2 p-1">
                <X className="w-3 h-3 text-gray-400" />
              </button>
            )}
          </div>
          
          {/* Mobile Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleLocationSelect(suggestion)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center space-x-3"
                >
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{suggestion.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{suggestion.type}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {showDatePicker && (
            <div className="relative">
              <div className="flex items-center w-full border-b border-gray-200 pb-2">
                <button
                  onClick={() => setShowCalendar(!showCalendar)}
                  className="flex items-center flex-1 text-left"
                >
                  <CalendarIcon className="w-4 h-4 text-gray-400 mr-2" />
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {selectedDate ? formatDisplayDate(selectedDate) : 'Available from'}
                    </div>
                    {!selectedDate && (
                      <div className="text-xs text-gray-500">Move-in date</div>
                    )}
                  </div>
                </button>
                {selectedDate && (
                  <button
                    onClick={clearDate}
                    className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-gray-400" />
                  </button>
                )}
              </div>
              
              {showCalendar && (
                <div ref={calendarRef} className="absolute top-full left-0 mt-2 z-50">
                  <Calendar
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    minDate={new Date()}
                    onClose={() => setShowCalendar(false)}
                  />
                </div>
              )}
            </div>
          )}
          
          <Select value={priceRange} onValueChange={setPriceRange}>
            <SelectTrigger className="border-0 p-0 h-auto font-normal focus:ring-0 focus:outline-none shadow-none bg-transparent text-gray-900">
              <div className="flex items-center">
                <Filter className="w-4 h-4 text-gray-400 mr-2" />
                <SelectValue placeholder="Price" className="text-sm font-medium text-gray-900" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="under-500k">Under $500K</SelectItem>
              <SelectItem value="500k-1m">$500K - $1M</SelectItem>
              <SelectItem value="1m-2m">$1M - $2M</SelectItem>
              <SelectItem value="over-2m">$2M+</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <Button 
          onClick={handleSearch}
          className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-xl"
        >
          <Search className="w-5 h-5 mr-2" />
          Search Properties
        </Button>
      </div>
    </div>
  );
}