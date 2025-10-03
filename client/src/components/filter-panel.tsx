import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { SearchFilters } from "@/types/search";
import { X, Filter, Home, Building, Building2, Warehouse } from "lucide-react";

interface FilterPanelProps {
  filters: SearchFilters;
  onFiltersChange: (filters: Partial<SearchFilters>) => void;
  onClearFilters: () => void;
  activeFilterCount: number;
  className?: string;
}

export default function FilterPanel({ 
  filters, 
  onFiltersChange, 
  onClearFilters, 
  activeFilterCount,
  className = "" 
}: FilterPanelProps) {
  
  const propertyTypes = [
    { value: 'house', label: 'House', icon: Home },
    { value: 'apartment', label: 'Apartment', icon: Building },
    { value: 'condo', label: 'Condo', icon: Building2 },
    { value: 'townhouse', label: 'Townhouse', icon: Warehouse },
  ];

  const bedroomOptions = [1, 2, 3, 4, 5];
  const bathroomOptions = [1, 1.5, 2, 2.5, 3, 3.5, 4];

  const handleBedroomChange = (bedroom: number, checked: boolean) => {
    const newBedrooms = checked 
      ? [...filters.bedrooms, bedroom]
      : filters.bedrooms.filter(b => b !== bedroom);
    onFiltersChange({ bedrooms: newBedrooms });
  };

  const handleBathroomChange = (bathroom: number, checked: boolean) => {
    const newBathrooms = checked 
      ? [...filters.bathrooms, bathroom]
      : filters.bathrooms.filter(b => b !== bathroom);
    onFiltersChange({ bathrooms: newBathrooms });
  };

  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="bg-rose-100 text-rose-800">
              {activeFilterCount}
            </Badge>
          )}
        </div>
        {activeFilterCount > 0 && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClearFilters}
            className="text-gray-500 hover:text-gray-700"
          >
            Clear all
          </Button>
        )}
      </div>

      {/* Location */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-900">Location</Label>
        <Input
          placeholder="City, neighborhood, or ZIP code"
          value={filters.location}
          onChange={(e) => onFiltersChange({ location: e.target.value })}
          className="w-full"
        />
      </div>

      {/* Price Range */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-900">Price Range</Label>
        <Select 
          value={filters.priceRange} 
          onValueChange={(value) => onFiltersChange({ priceRange: value })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select price range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">Any Price</SelectItem>
            <SelectItem value="under-500k">Under $500K</SelectItem>
            <SelectItem value="500k-1m">$500K - $1M</SelectItem>
            <SelectItem value="1m-2m">$1M - $2M</SelectItem>
            <SelectItem value="over-2m">$2M+</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Property Type */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-900">Property Type</Label>
        <div className="grid grid-cols-2 gap-2">
          {propertyTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = filters.propertyType === type.value;
            return (
              <button
                key={type.value}
                onClick={() => onFiltersChange({ 
                  propertyType: isSelected ? '' : type.value 
                })}
                className={`p-3 rounded-lg border-2 transition-all duration-200 flex flex-col items-center space-y-2 ${
                  isSelected 
                    ? 'border-rose-500 bg-rose-50 text-rose-700' 
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{type.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bedrooms */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-900">Bedrooms</Label>
        <div className="flex flex-wrap gap-2">
          {bedroomOptions.map((bedroom) => (
            <label
              key={bedroom}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <Checkbox
                checked={filters.bedrooms.includes(bedroom)}
                onCheckedChange={(checked) => handleBedroomChange(bedroom, checked === true)}
              />
              <span className="text-sm text-gray-700">{bedroom}+</span>
            </label>
          ))}
        </div>
      </div>

      {/* Bathrooms */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-900">Bathrooms</Label>
        <div className="flex flex-wrap gap-2">
          {bathroomOptions.map((bathroom) => (
            <label
              key={bathroom}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <Checkbox
                checked={filters.bathrooms.includes(bathroom)}
                onCheckedChange={(checked) => handleBathroomChange(bathroom, checked === true)}
              />
              <span className="text-sm text-gray-700">{bathroom}+</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort By */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-900">Sort By</Label>
        <Select 
          value={filters.sortBy} 
          onValueChange={(value: any) => onFiltersChange({ sortBy: value })}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="price-low">Price: Low to High</SelectItem>
            <SelectItem value="price-high">Price: High to Low</SelectItem>
            <SelectItem value="popular">Most Popular</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active Filters */}
      {activeFilterCount > 0 && (
        <div className="pt-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {filters.location && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <span>Location: {filters.location}</span>
                <button 
                  onClick={() => onFiltersChange({ location: '' })}
                  className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {filters.priceRange && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <span>Price: {filters.priceRange}</span>
                <button 
                  onClick={() => onFiltersChange({ priceRange: '' })}
                  className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
            {filters.propertyType && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <span>Type: {filters.propertyType}</span>
                <button 
                  onClick={() => onFiltersChange({ propertyType: '' })}
                  className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
}