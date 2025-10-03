import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Bed, Bath, Square, Edit, Trash2, Star, Calendar } from "lucide-react";
import { PropertyWithAgent } from "@/types";
import FavoritesButton from "@/components/favorites-button";
import { useRecentlyViewed } from "@/hooks/use-smart-features";

interface PropertyCardProps {
  property: PropertyWithAgent;
  showBooking?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showFavorites?: boolean;
  onBooking?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
}

export default function PropertyCard({ 
  property, 
  showBooking = false, 
  showEdit = false,
  showDelete = false,
  showFavorites = true,
  onBooking,
  onEdit,
  onDelete,
  onClick
}: PropertyCardProps) {
  const { addToRecentlyViewed } = useRecentlyViewed();

  const handleClick = () => {
    addToRecentlyViewed(property);
    onClick?.();
  };


  const formatPrice = (price: string | number) => {
    return `$${parseFloat(price.toString()).toLocaleString()}`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-md group rounded-xl" data-testid={`property-card-${property.id}`}>
      <Link to={`/property/${property.id}`} onClick={handleClick}>
        <div className="relative cursor-pointer">
          <img 
            src={property.imageUrl || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
            alt={property.title}
            className="w-full h-64 object-cover rounded-t-xl group-hover:scale-105 transition-transform duration-300"
          />
          {showFavorites && (
            <div className="absolute top-3 right-3">
              <FavoritesButton property={property} size="sm" />
            </div>
          )}
        </div>
      </Link>
      
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="text-base font-semibold text-gray-900 line-clamp-1 mb-1" data-testid={`property-title-${property.id}`}>
              {property.title}
            </h3>
            <div className="flex items-center text-gray-500 text-sm mb-2">
              <MapPin className="w-3 h-3 mr-1" />
              <span className="line-clamp-1">{property.address}</span>
            </div>
          </div>
          <span className="text-lg font-bold text-gray-900" data-testid={`property-price-${property.id}`}>
            {formatPrice(property.price)}
          </span>
        </div>
        
        <div className="flex items-center space-x-3 text-sm text-gray-600 mb-4">
          <span>{property.bedrooms} bed</span>
          <span>•</span>
          <span>{property.bathrooms} bath</span>
          {property.squareFootage && (
            <>
              <span>•</span>
              <span>{property.squareFootage} sq ft</span>
            </>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          {property.agent && (
            <div className="flex items-center space-x-2">
              <img 
                src={`https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face`}
                alt={property.agent.name}
                className="w-6 h-6 rounded-full object-cover"
              />
              <div className="flex items-center">
                <Star className="w-3 h-3 text-yellow-400 fill-current mr-1" />
                <span className="text-xs font-medium text-gray-700">4.9</span>
              </div>
            </div>
          )}
          
          <div className="flex items-center space-x-2">
            {showEdit && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onEdit}
                className="rounded-lg"
                data-testid={`button-edit-property-${property.id}`}
              >
                Edit
              </Button>
            )}
            {showDelete && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onDelete}
                className="rounded-lg"
                data-testid={`button-delete-property-${property.id}`}
              >
                Delete
              </Button>
            )}
            {showBooking && (
              <Button 
                size="sm"
                disabled={!property.isActive}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onBooking?.();
                }}
                className="bg-rose-500 hover:bg-rose-600 text-white rounded-lg px-4"
                data-testid={`button-request-showing-${property.id}`}
              >
                <Calendar className="h-3 w-3 mr-1" />
                {property.isActive ? "Request Showing" : "Not Available"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
