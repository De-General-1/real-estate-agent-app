export interface SearchFilters {
  // Location filters
  location: string;
  city: string;
  neighborhood: string;
  zipCode: string;
  
  // Price filters
  priceMin: number;
  priceMax: number;
  priceRange: string;
  
  // Property details
  propertyType: string;
  bedrooms: number[];
  bathrooms: number[];
  
  // Date filters
  availableFrom: string;
  
  // Sorting
  sortBy: 'newest' | 'price-low' | 'price-high' | 'popular';
}

export const defaultFilters: SearchFilters = {
  location: '',
  city: '',
  neighborhood: '',
  zipCode: '',
  priceMin: 0,
  priceMax: 0,
  priceRange: '',
  propertyType: '',
  bedrooms: [],
  bathrooms: [],
  availableFrom: '',
  sortBy: 'newest'
};

export interface LocationSuggestion {
  id: string;
  name: string;
  type: 'city' | 'neighborhood' | 'zipcode';
  state?: string;
}