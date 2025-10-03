import { useRecentlyViewed } from '@/hooks/use-smart-features';
import PropertyCard from '@/components/property-card';
import { Button } from '@/components/ui/button';
import { Clock, X } from 'lucide-react';

interface RecentlyViewedProps {
  limit?: number;
  showHeader?: boolean;
  onPropertyClick?: (propertyId: string) => void;
}

export default function RecentlyViewed({ 
  limit = 6, 
  showHeader = true,
  onPropertyClick 
}: RecentlyViewedProps) {
  const { recentlyViewed, clearRecentlyViewed } = useRecentlyViewed();
  
  const displayedItems = limit ? recentlyViewed.slice(0, limit) : recentlyViewed;

  if (recentlyViewed.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-gray-500" />
            <h3 className="text-lg font-semibold text-gray-900">
              Recently Viewed
            </h3>
            <span className="text-sm text-gray-500">
              ({recentlyViewed.length})
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearRecentlyViewed}
            className="text-gray-500 hover:text-red-500"
          >
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        </div>
      )}
      
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {displayedItems.map((item) => (
          <div key={`${item.propertyId}-${item.viewedAt}`} className="relative">
            <PropertyCard
              property={item.property}
              showBooking={false}
              onClick={() => onPropertyClick?.(item.propertyId)}
            />
            <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded">
              {new Date(item.viewedAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
      
      {limit && recentlyViewed.length > limit && (
        <div className="text-center">
          <Button variant="outline" size="sm">
            View All {recentlyViewed.length} Properties
          </Button>
        </div>
      )}
    </div>
  );
}