import { useFavorites, useRecentlyViewed, useSavedSearches } from '@/hooks/use-smart-features';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Heart, Clock, Bookmark, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SmartFeaturesSummary() {
  const { favorites } = useFavorites();
  const { recentlyViewed } = useRecentlyViewed();
  const { savedSearches } = useSavedSearches();

  const features = [
    {
      title: 'Saved Properties',
      count: favorites.length,
      icon: Heart,
      color: 'text-rose-500',
      bgColor: 'bg-rose-50',
      description: 'Properties you\'ve favorited',
      link: '/client/favorites'
    },
    {
      title: 'Recently Viewed',
      count: recentlyViewed.length,
      icon: Clock,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      description: 'Properties you\'ve recently seen',
      link: '/properties'
    },
    {
      title: 'Saved Searches',
      count: savedSearches.length,
      icon: Bookmark,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      description: 'Your search preferences',
      link: '/properties'
    },
    {
      title: 'Smart Suggestions',
      count: '3+',
      icon: TrendingUp,
      color: 'text-amber-500',
      bgColor: 'bg-amber-50',
      description: 'Personalized recommendations',
      link: '/properties'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {features.map((feature) => (
        <Link key={feature.title} to={feature.link}>
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className={`w-12 h-12 ${feature.bgColor} rounded-lg flex items-center justify-center mb-3`}>
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900 text-sm">{feature.title}</h3>
                  <span className="text-lg font-bold text-gray-900">{feature.count}</span>
                </div>
                <p className="text-xs text-gray-500">{feature.description}</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}