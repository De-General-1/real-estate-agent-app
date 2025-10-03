import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useFavorites, useRecentlyViewed } from '@/hooks/use-smart-features';
import PropertyCard from '@/components/property-card';
import { Button } from '@/components/ui/button';
import { PropertyWithAgent } from '@/types';
import { Lightbulb, TrendingUp, DollarSign, MapPin, ArrowRight } from 'lucide-react';

interface SmartSuggestionsProps {
  limit?: number;
  showHeader?: boolean;
}

export default function SmartSuggestions({ limit = 6, showHeader = true }: SmartSuggestionsProps) {
  const { favorites } = useFavorites();
  const { recentlyViewed } = useRecentlyViewed();
  
  const { data: allProperties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ['/api/properties'],
  });

  // Generate smart suggestions based on user behavior
  const suggestions = useMemo(() => {
    if (allProperties.length === 0) return [];

    const viewedPropertyIds = new Set(recentlyViewed.map(item => item.propertyId));
    const favoritePropertyIds = new Set(favorites.map(fav => fav.propertyId));
    
    // Get properties user hasn't seen
    const unseenProperties = allProperties.filter(
      property => !viewedPropertyIds.has(property.id) && !favoritePropertyIds.has(property.id)
    );

    const suggestionTypes = [];

    // Similar to favorites (based on price range and location)
    if (favorites.length > 0) {
      const avgPrice = favorites.reduce((sum, fav) => 
        sum + parseFloat(fav.property.price.toString()), 0) / favorites.length;
      
      const similarProperties = unseenProperties.filter(property => {
        const price = parseFloat(property.price.toString());
        return Math.abs(price - avgPrice) / avgPrice < 0.3; // Within 30% of average
      }).slice(0, 2);

      similarProperties.forEach(property => {
        suggestionTypes.push({
          type: 'similar' as const,
          property,
          reason: 'Similar to your saved properties',
          confidence: 0.8,
          icon: MapPin
        });
      });
    }

    // Trending properties (newest or most viewed)
    const trendingProperties = unseenProperties
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 2);

    trendingProperties.forEach(property => {
      suggestionTypes.push({
        type: 'trending' as const,
        property,
        reason: 'Trending in your area',
        confidence: 0.7,
        icon: TrendingUp
      });
    });

    // Price drops (mock data - in real app would come from price history)
    const priceDropProperties = unseenProperties
      .filter(() => Math.random() > 0.8) // Mock 20% chance of price drop
      .slice(0, 1);

    priceDropProperties.forEach(property => {
      suggestionTypes.push({
        type: 'price-drop' as const,
        property,
        reason: 'Recent price reduction',
        confidence: 0.9,
        icon: DollarSign
      });
    });

    // New matches based on recent searches
    if (recentlyViewed.length > 0) {
      const recentBedrooms = recentlyViewed[0]?.property.bedrooms;
      const matchingProperties = unseenProperties.filter(
        property => property.bedrooms === recentBedrooms
      ).slice(0, 2);

      matchingProperties.forEach(property => {
        suggestionTypes.push({
          type: 'new-match' as const,
          property,
          reason: `Matches your search for ${recentBedrooms} bedroom properties`,
          confidence: 0.6,
          icon: Lightbulb
        });
      });
    }

    // Sort by confidence and return limited results
    return suggestionTypes
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, limit);
  }, [allProperties, favorites, recentlyViewed, limit]);

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-semibold text-gray-900">
              Recommended for You
            </h3>
          </div>
          <Button variant="ghost" size="sm" className="text-gray-500">
            View All
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {suggestions.map((suggestion, index) => (
          <div key={`${suggestion.property.id}-${index}`} className="relative">
            <PropertyCard
              property={suggestion.property}
              showBooking={false}
              showFavorites={true}
            />
            
            {/* Suggestion badge */}
            <div className="absolute top-2 left-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
              <suggestion.icon className="w-3 h-3" />
              <span className="font-medium">
                {suggestion.type === 'similar' && 'Similar'}
                {suggestion.type === 'trending' && 'Trending'}
                {suggestion.type === 'price-drop' && 'Price Drop'}
                {suggestion.type === 'new-match' && 'New Match'}
              </span>
            </div>
            
            {/* Reason tooltip */}
            <div className="absolute bottom-2 left-2 right-2 bg-black/70 text-white text-xs p-2 rounded backdrop-blur-sm">
              {suggestion.reason}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}