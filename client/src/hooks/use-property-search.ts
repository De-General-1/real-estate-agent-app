import { useState, useMemo, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { SearchFilters, defaultFilters } from '@/types/search';
import { PropertyWithAgent } from '@/types';
// Simple debounce function
const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): T & { cancel(): void } => {
  let timeout: NodeJS.Timeout | null = null;
  
  const debounced = ((...args: any[]) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  }) as T & { cancel(): void };
  
  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };
  
  return debounced;
};

export const usePropertySearch = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<SearchFilters>(() => {
    // Initialize filters from URL params
    const urlFilters = { ...defaultFilters };
    searchParams.forEach((value, key) => {
      if (key in urlFilters) {
        (urlFilters as any)[key] = value;
      }
    });
    return urlFilters;
  });

  // Update URL when filters change
  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    
    // Update URL params
    const params = new URLSearchParams();
    Object.entries(updatedFilters).forEach(([key, value]) => {
      if (value && value !== defaultFilters[key as keyof SearchFilters]) {
        if (Array.isArray(value)) {
          if (value.length > 0) params.set(key, value.join(','));
        } else {
          params.set(key, String(value));
        }
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  // Debounced search function
  const debouncedUpdateFilters = useMemo(
    () => debounce(updateFilters, 300),
    [updateFilters]
  );

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  // Get active filter count
  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).reduce((count, [key, value]) => {
      if (key === 'sortBy') return count; // Don't count sort as active filter
      if (Array.isArray(value)) {
        return count + (value.length > 0 ? 1 : 0);
      }
      return count + (value && value !== defaultFilters[key as keyof SearchFilters] ? 1 : 0);
    }, 0);
  }, [filters]);

  return {
    filters,
    updateFilters,
    debouncedUpdateFilters,
    clearFilters,
    activeFilterCount
  };
};

// Helper function to check if filters require server-side processing
const needsServerSearch = (filters: SearchFilters): boolean => {
  return (
    filters.bedrooms.length > 0 ||
    filters.bathrooms.length > 0 ||
    filters.priceMin > 0 ||
    filters.priceMax > 0 ||
    filters.city.length > 0 ||
    filters.neighborhood.length > 0 ||
    filters.zipCode.length > 0 ||
    filters.availableFrom.length > 0
  );
};

// Client-side filtering function
const filterPropertiesClientSide = (properties: PropertyWithAgent[], filters: SearchFilters): PropertyWithAgent[] => {
  return properties.filter((property) => {
    // Location filter (simple text search)
    if (filters.location && !property.address.toLowerCase().includes(filters.location.toLowerCase())) {
      return false;
    }
    
    // Price range filter
    if (filters.priceRange) {
      const price = parseFloat(property.price.toString());
      switch (filters.priceRange) {
        case 'under-500k': return price < 500000;
        case '500k-1m': return price >= 500000 && price <= 1000000;
        case '1m-2m': return price >= 1000000 && price <= 2000000;
        case 'over-2m': return price > 2000000;
        default: return true;
      }
    }
    
    // Property type filter
    if (filters.propertyType && !property.title.toLowerCase().includes(filters.propertyType.toLowerCase())) {
      return false;
    }
    
    // Available from date filter (client-side approximation)
    if (filters.availableFrom) {
      const filterDate = new Date(filters.availableFrom);
      const today = new Date();
      // For client-side filtering, we'll assume properties are available immediately
      // In a real app, this would check against property.availableFrom field
      if (filterDate > today) {
        // For demo purposes, randomly filter some properties for future dates
        return Math.random() > 0.3;
      }
    }
    
    return true;
  });
};

// Sort properties based on sortBy filter
const sortProperties = (properties: PropertyWithAgent[], sortBy: SearchFilters['sortBy']): PropertyWithAgent[] => {
  const sorted = [...properties];
  
  switch (sortBy) {
    case 'price-low':
      return sorted.sort((a, b) => parseFloat(a.price.toString()) - parseFloat(b.price.toString()));
    case 'price-high':
      return sorted.sort((a, b) => parseFloat(b.price.toString()) - parseFloat(a.price.toString()));
    case 'popular':
      // For now, just return as-is. Later can be based on view count, bookings, etc.
      return sorted;
    case 'newest':
    default:
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
};

// Hybrid search hook
export const useFilteredProperties = (filters: SearchFilters) => {
  // Always fetch all properties first (cached)
  const { data: allProperties = [], isLoading: isLoadingAll } = useQuery<PropertyWithAgent[]>({
    queryKey: ['/api/properties'],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // For complex filters, make server request (debounced)
  const [debouncedComplexFilters, setDebouncedComplexFilters] = useState(filters);
  const requiresServerSearch = needsServerSearch(filters);

  // Debounce complex filter changes
  const debouncedSetComplexFilters = useMemo(
    () => debounce((newFilters: SearchFilters) => {
      setDebouncedComplexFilters(newFilters);
    }, 500),
    []
  );

  // Update debounced filters when filters change and server search is needed
  useMemo(() => {
    if (requiresServerSearch) {
      debouncedSetComplexFilters(filters);
    }
  }, [filters, requiresServerSearch, debouncedSetComplexFilters]);

  // Server search for complex queries
  const { data: serverProperties, isLoading: isLoadingServer } = useQuery<PropertyWithAgent[]>({
    queryKey: ['/api/properties/search', debouncedComplexFilters],
    queryFn: async () => {
      const response = await fetch('/api/properties/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(debouncedComplexFilters)
      });
      return response.json();
    },
    enabled: requiresServerSearch, // Only run when complex filters are active
    staleTime: 2 * 60 * 1000, // Cache server results for 2 minutes
  });

  // Determine which dataset to use and apply client-side filtering
  const filteredProperties = useMemo(() => {
    let baseProperties: PropertyWithAgent[];
    
    if (requiresServerSearch && serverProperties) {
      // Use server results for complex queries
      baseProperties = serverProperties;
    } else {
      // Use cached client data for simple queries
      baseProperties = allProperties;
    }
    
    // Apply remaining client-side filters
    const filtered = filterPropertiesClientSide(baseProperties, filters);
    
    // Apply sorting
    return sortProperties(filtered, filters.sortBy);
  }, [allProperties, serverProperties, filters, requiresServerSearch]);

  return {
    data: filteredProperties,
    isLoading: requiresServerSearch ? isLoadingServer : isLoadingAll,
  };
};