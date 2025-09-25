import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Bed, Bath, Square, Edit, Trash2 } from "lucide-react";

interface PropertyCardProps {
  property: any;
  showBooking?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  onBooking?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export default function PropertyCard({ 
  property, 
  showBooking = false, 
  showEdit = false,
  showDelete = false,
  onBooking,
  onEdit,
  onDelete
}: PropertyCardProps) {
  const getStatusBadge = () => {
    if (property.isActive === false) {
      return <Badge variant="secondary">Inactive</Badge>;
    }
    return <Badge className="bg-primary text-primary-foreground">Available</Badge>;
  };

  const formatPrice = (price: string | number) => {
    return `$${parseFloat(price.toString()).toLocaleString()}`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`property-card-${property.id}`}>
      <div className="relative">
        <img 
          src={property.imageUrl || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
          alt={property.title}
          className="w-full h-64 object-cover"
        />
        <div className="absolute top-4 left-4">
          {getStatusBadge()}
        </div>
        <div className="absolute top-4 right-4">
          <Button size="sm" variant="ghost" className="w-8 h-8 p-0 bg-background/80 hover:bg-background">
            <Heart className="w-4 h-4 text-muted-foreground" />
          </Button>
        </div>
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-foreground line-clamp-1" data-testid={`property-title-${property.id}`}>
            {property.title}
          </h3>
          <span className="text-xl font-bold text-foreground" data-testid={`property-price-${property.id}`}>
            {formatPrice(property.price)}
          </span>
        </div>
        
        <div className="flex items-center text-muted-foreground text-sm mb-4">
          <MapPin className="w-4 h-4 mr-1" />
          <span className="line-clamp-1">{property.address}</span>
        </div>
        
        <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
          <div className="flex items-center">
            <Bed className="w-4 h-4 mr-1" />
            <span>{property.bedrooms} bed{property.bedrooms !== 1 ? 's' : ''}</span>
          </div>
          <div className="flex items-center">
            <Bath className="w-4 h-4 mr-1" />
            <span>{property.bathrooms} bath{property.bathrooms !== 1 ? 's' : ''}</span>
          </div>
          {property.squareFootage && (
            <div className="flex items-center">
              <Square className="w-4 h-4 mr-1" />
              <span>{property.squareFootage} sq ft</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          {property.agent && (
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-muted rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-muted-foreground">
                  {property.agent.name.split(' ').map((n: string) => n[0]).join('')}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">{property.agent.name}</span>
            </div>
          )}
          
          <div className="flex items-center space-x-2">
            {showEdit && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onEdit}
                data-testid={`button-edit-property-${property.id}`}
              >
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
            )}
            {showDelete && (
              <Button 
                size="sm" 
                variant="outline"
                onClick={onDelete}
                data-testid={`button-delete-property-${property.id}`}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Delete
              </Button>
            )}
            {showBooking && (
              <Button 
                size="sm"
                onClick={onBooking}
                disabled={!property.isActive}
                data-testid={`button-book-showing-${property.id}`}
              >
                {property.isActive ? "Book Showing" : "Not Available"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
