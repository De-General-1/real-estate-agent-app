import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Train, GraduationCap, ShoppingCart, Coffee } from "lucide-react";

interface PropertyMapProps {
  address: string;
}

export default function PropertyMap({ address }: PropertyMapProps) {
  const nearbyAmenities = [
    { icon: Train, name: "Atlantic Terminal", distance: "0.2 miles", type: "transit" },
    { icon: GraduationCap, name: "Brooklyn Elementary", distance: "0.3 miles", type: "school" },
    { icon: ShoppingCart, name: "Whole Foods", distance: "0.4 miles", type: "grocery" },
    { icon: Coffee, name: "Blue Bottle Coffee", distance: "0.1 miles", type: "cafe" }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MapPin className="w-5 h-5 mr-2" />
          Location & Nearby
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Map Placeholder */}
        <div className="h-64 bg-gray-200 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <MapPin className="w-8 h-8 mx-auto mb-2" />
            <p className="font-medium">Interactive Map</p>
            <p className="text-sm">{address}</p>
          </div>
        </div>

        {/* Nearby Amenities */}
        <div>
          <h4 className="font-medium text-gray-900 mb-3">Nearby Amenities</h4>
          <div className="space-y-3">
            {nearbyAmenities.map((amenity, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                    <amenity.icon className="w-4 h-4 text-gray-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{amenity.name}</p>
                    <p className="text-sm text-gray-500">{amenity.distance}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {amenity.type}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        {/* Transit Score */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-green-800">Transit Score</h4>
              <p className="text-sm text-green-600">Excellent public transportation</p>
            </div>
            <div className="text-2xl font-bold text-green-800">95</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}