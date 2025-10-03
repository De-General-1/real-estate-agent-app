import { useState } from 'react';
import { useFavorites } from '@/hooks/use-smart-features';
import PropertyCard from '@/components/property-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Heart, Search, SortAsc, SortDesc, Calendar, DollarSign, X, Edit3 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FavoritesListProps {
  showHeader?: boolean;
  onPropertyClick?: (propertyId: string) => void;
}

export default function FavoritesList({ 
  showHeader = true,
  onPropertyClick 
}: FavoritesListProps) {
  const { favorites, removeFromFavorites } = useFavorites();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'price' | 'name'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingNotes, setEditingNotes] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  // Filter favorites based on search term
  const filteredFavorites = favorites.filter(favorite =>
    favorite.property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    favorite.property.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (favorite.notes && favorite.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Sort favorites
  const sortedFavorites = [...filteredFavorites].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime();
        break;
      case 'price':
        comparison = parseFloat(a.property.price.toString()) - parseFloat(b.property.price.toString());
        break;
      case 'name':
        comparison = a.property.title.localeCompare(b.property.title);
        break;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleEditNotes = (favoriteId: string, currentNotes?: string) => {
    setEditingNotes(favoriteId);
    setNoteText(currentNotes || '');
  };

  const handleSaveNotes = () => {
    // In a real app, you'd update the notes in the favorites hook
    setEditingNotes(null);
    setNoteText('');
  };

  if (favorites.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="h-12 w-12 text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
        <p className="text-gray-600 max-w-md mx-auto">
          Start browsing properties and save your favorites to keep track of homes you love.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500" />
            <h3 className="text-lg font-semibold text-gray-900">
              Saved Properties
            </h3>
            <span className="text-sm text-gray-500">
              ({favorites.length})
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search favorites..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
              />
            </div>
            
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Date Added</SelectItem>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {sortedFavorites.map((favorite) => (
          <div key={favorite.propertyId} className="relative group">
            <PropertyCard
              property={favorite.property}
              showBooking={false}
              onClick={() => onPropertyClick?.(favorite.propertyId)}
            />
            
            {/* Favorite overlay */}
            <div className="absolute top-2 right-2 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEditNotes(favorite.propertyId, favorite.notes);
                }}
                className="bg-white/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Edit3 className="w-3 h-3" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromFavorites(favorite.propertyId);
                }}
                className="bg-white/90 backdrop-blur-sm text-red-500 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </Button>
            </div>

            {/* Favorite info */}
            <div className="absolute bottom-2 left-2 right-2 bg-black/60 text-white text-xs p-2 rounded backdrop-blur-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(favorite.addedAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <DollarSign className="w-3 h-3" />
                  {favorite.priceWhenAdded}
                </span>
              </div>
              {favorite.notes && (
                <p className="text-xs opacity-90 truncate">{favorite.notes}</p>
              )}
            </div>

            {/* Notes editing modal */}
            {editingNotes === favorite.propertyId && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-96 max-w-[90vw]">
                  <h4 className="font-semibold mb-4">Add Notes</h4>
                  <Textarea
                    placeholder="Add your notes about this property..."
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    className="mb-4"
                    rows={4}
                  />
                  <div className="flex gap-2 justify-end">
                    <Button
                      variant="outline"
                      onClick={() => setEditingNotes(null)}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleSaveNotes}>
                      Save Notes
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredFavorites.length === 0 && searchTerm && (
        <div className="text-center py-8">
          <p className="text-gray-500">No favorites match your search.</p>
        </div>
      )}
    </div>
  );
}