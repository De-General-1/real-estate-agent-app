export interface Property {
  id: string;
  agentId: string;
  title: string;
  description?: string;
  address: string;
  price: string; // decimal from DB comes as string
  bedrooms: number;
  bathrooms: number;
  squareFootage?: number;
  imageUrl?: string;
  status: 'draft' | 'active' | 'pending' | 'sold' | 'withdrawn';
  statusChangedAt: Date;
  statusChangedBy?: string;
  isActive: boolean;
  createdAt: Date;
}

// Client-specific property type with agent details
export interface PropertyWithAgent extends Property {
  agent?: {
    id: string;
    name: string;
    email: string;
  };
}

// Property filter types
export type PriceRange = 'under-500k' | '500k-1m' | 'over-1m' | '';
export type PropertyType = 'apartment' | 'house' | 'townhouse' | 'condo' | '';
export type ViewMode = 'grid' | 'list';
export type SortOption = 'newest' | 'price-low' | 'price-high' | 'popular';