import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import PhotoCarousel from "@/components/photo-carousel";
import AgentProfile from "@/components/agent-profile";
import BookingWidget from "@/components/booking-widget";
import PropertyMap from "@/components/property-map";
import FavoritesButton from "@/components/favorites-button";
import { useRecentlyViewed } from "@/hooks/use-smart-features";
import { ArrowLeft, Star, Bed, Bath, Square, Car, Wifi, Dumbbell, Check } from "lucide-react";
import { PropertyWithAgent } from "@/types";

export default function PropertyDetails() {
  const { id } = useParams();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const { addToRecentlyViewed } = useRecentlyViewed();

  const { data: property, isLoading } = useQuery<PropertyWithAgent>({
    queryKey: [`/api/properties/${id}`],
  });

  // Track property view
  useEffect(() => {
    if (property) {
      addToRecentlyViewed(property);
    }
  }, [property, addToRecentlyViewed]);

  const images = [
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop"
  ];

  const features = [
    "Hardwood floors", "In-unit laundry", "Balcony", "Dishwasher", 
    "Air conditioning", "Pet friendly", "Parking included"
  ];

  if (isLoading) {
    return <div className="min-h-screen bg-white">Loading...</div>;
  }

  if (!property) {
    return <div className="min-h-screen bg-white">Property not found</div>;
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link to="/properties">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Listings
                </Button>
              </Link>
            </div>
            <Link to="/">
              <h1 className="text-xl font-bold text-rose-500">GoShow</h1>
            </Link>
            <div className="w-24"></div>
          </div>
        </div>
      </nav>

      {/* Photo Carousel */}
      <PhotoCarousel images={images} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Property Overview */}
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className="bg-green-100 text-green-800">Verified Agent</Badge>
                <Badge className="bg-blue-100 text-blue-800">New Listing</Badge>
                <Badge className="bg-purple-100 text-purple-800">Open House Available</Badge>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h1>
              <p className="text-gray-600 mb-4">{property.address}</p>
              
              <div className="flex items-center justify-between mb-6">
                <div className="text-3xl font-bold text-gray-900">
                  ${parseFloat(property.price.toString()).toLocaleString()}
                </div>
                <div className="flex items-center gap-4">
                  <FavoritesButton property={property} size="lg" showText />
                  <div className="flex items-center">
                    <Star className="w-5 h-5 text-yellow-400 fill-current mr-1" />
                    <span className="font-medium">4.9</span>
                    <span className="text-gray-500 ml-1">(120 reviews)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-6 text-gray-600 mb-8">
                <div className="flex items-center">
                  <Bed className="w-5 h-5 mr-2" />
                  <span>{property.bedrooms} bedrooms</span>
                </div>
                <div className="flex items-center">
                  <Bath className="w-5 h-5 mr-2" />
                  <span>{property.bathrooms} bathrooms</span>
                </div>
                {property.squareFootage && (
                  <div className="flex items-center">
                    <Square className="w-5 h-5 mr-2" />
                    <span>{property.squareFootage} sq ft</span>
                  </div>
                )}
              </div>
            </div>

            {/* Property Details */}
            <div className="">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 mt-32">About this property</h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                This stunning modern condo offers the perfect blend of luxury and convenience in the heart of downtown Brooklyn. 
                Featuring floor-to-ceiling windows, premium finishes, and an open-concept layout, this home is ideal for 
                professionals and families alike. The building offers world-class amenities and is just steps from the subway.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Features</h3>
              <div className="grid md:grid-cols-2 gap-3 mb-8">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-3" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Car className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900">Parking</h4>
                  <p className="text-sm text-gray-600">1 space included</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Wifi className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900">Internet</h4>
                  <p className="text-sm text-gray-600">High-speed fiber</p>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <Dumbbell className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <h4 className="font-medium text-gray-900">Gym</h4>
                  <p className="text-sm text-gray-600">Building amenity</p>
                </div>
              </div>
            </div>

            {/* Map */}
            <PropertyMap address={property.address} />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Agent Profile */}
            <AgentProfile agent={property.agent} />
            
            {/* Booking Widget */}
            <BookingWidget 
              propertyId={property.id}
              onBooking={() => setShowBookingModal(true)}
            />
          </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Button */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <Button 
          className="w-full bg-rose-500 hover:bg-rose-600 text-white rounded-lg py-3"
          onClick={() => setShowBookingModal(true)}
        >
          Book Showing - ${parseFloat(property.price.toString()).toLocaleString()}
        </Button>
      </div>
    </div>
  );
}