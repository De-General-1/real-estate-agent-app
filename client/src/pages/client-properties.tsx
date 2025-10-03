import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardNav from "@/components/dashboard-nav";
import PropertyCard from "@/components/property-card";
import { ShowingRequestModal } from "@/components/showing-request-modal";
import { ShowingRequestFormData } from "@/types/showing-request";
import { useToast } from "@/hooks/use-toast";
import { PropertyWithAgent, ViewMode } from "@/types";
import { Search, Home, Filter, Grid3X3, List, MapPin, Calendar, User } from "lucide-react";

export function ClientProperties() {
  const { user, logoutMutation } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedProperty, setSelectedProperty] = useState<PropertyWithAgent | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const { toast } = useToast();

  const navItems = [
    { label: "Overview", path: "/client", icon: Home },
    { label: "Browse Properties", path: "/client/properties", icon: MapPin },
    { label: "My Appointments", path: "/client/appointments", icon: Calendar },
    { label: "Profile", path: "/client/profile", icon: User }
  ];

  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ["/api/properties"],
  });

  const filteredProperties = properties.filter((property) => {
    const matchesSearch = !searchTerm || 
      property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPrice = !priceRange || (() => {
      const price = parseFloat(property.price.toString());
      switch (priceRange) {
        case "under-500k": return price < 500000;
        case "500k-1m": return price >= 500000 && price <= 1000000;
        case "over-1m": return price > 1000000;
        default: return true;
      }
    })();

    return matchesSearch && matchesPrice;
  });

  const handleShowingRequest = (property: PropertyWithAgent) => {
    console.log('handleShowingRequest called with property:', property);
    setSelectedProperty(property);
    setShowRequestModal(true);
  };

  const handleSubmitRequest = (data: ShowingRequestFormData) => {
    console.log('Showing request submitted:', { property: selectedProperty, ...data });
    
    toast({
      title: "Showing request sent!",
      description: `Your ${data.type === 'pay-per-showing' ? 'pay-per-showing' : 'commitment'} request has been sent to the agent.`,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        navItems={navItems}
      />
      
      {/* Hero Section */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-3xl font-semibold text-gray-900 mb-2">Find Your Perfect Home</h1>
              <div className="flex items-center gap-6 text-sm text-gray-600">
                <span>{filteredProperties.length} properties available</span>
                <span>•</span>
                <span>Instant booking available</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-gray-300 rounded-lg">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none border-l"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by location, price, or features..."
                  className="pl-10 h-12 text-lg"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="w-48 h-12">
                  <SelectValue placeholder="All Price Ranges" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Price Ranges</SelectItem>
                  <SelectItem value="under-500k">Under $500k</SelectItem>
                  <SelectItem value="500k-1m">$500k - $1M</SelectItem>
                  <SelectItem value="over-1m">$1M+</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={propertyType} onValueChange={setPropertyType}>
                <SelectTrigger className="w-48 h-12">
                  <SelectValue placeholder="All Property Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Property Types</SelectItem>
                  <SelectItem value="apartment">Apartment</SelectItem>
                  <SelectItem value="house">House</SelectItem>
                  <SelectItem value="townhouse">Townhouse</SelectItem>
                  <SelectItem value="condo">Condo</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="h-12 px-6">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-semibold text-gray-900">
            {filteredProperties.length} Properties Found
          </h2>
          <Select>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by: Newest" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="price-low">Price: Low to High</SelectItem>
              <SelectItem value="price-high">Price: High to Low</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Property Listings */}
        {filteredProperties.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" 
            : "space-y-4"
          }>
            {filteredProperties.map((property) => (
              <div key={property.id} className={viewMode === 'list' ? "bg-white rounded-xl border border-gray-200 p-6" : ""}>
                {viewMode === 'list' ? (
                  <div className="flex gap-6">
                    <div className="w-48 h-32 bg-gray-200 rounded-lg flex-shrink-0 overflow-hidden">
                      {property.imageUrl ? (
                        <img src={property.imageUrl} alt={property.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Home className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{property.title}</h3>
                        <span className="text-xl font-bold text-gray-900">${parseFloat(property.price.toString()).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        <span className="text-sm">{property.address}</span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{property.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{property.bedrooms} beds</span>
                          <span>•</span>
                          <span>{property.bathrooms} baths</span>
                          {property.squareFootage && (
                            <>
                              <span>•</span>
                              <span>{property.squareFootage} sq ft</span>
                            </>
                          )}
                        </div>
                        <Button 
                          className="bg-rose-500 hover:bg-rose-600 text-white"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('List view button clicked for:', property.id);
                            handleShowingRequest(property);
                          }}
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          Request Showing
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <PropertyCard 
                    key={property.id} 
                    property={property} 
                    showBooking={true}
                    onRequestShowing={() => {
                      console.log('PropertyCard onRequestShowing called for:', property.id);
                      handleShowingRequest(property);
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Home className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm || priceRange || propertyType ? "No properties match your criteria" : "No properties available"}
            </h3>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              {searchTerm || priceRange || propertyType 
                ? "Try adjusting your search filters to see more results."
                : "Check back later for new listings or contact our agents directly."
              }
            </p>
          </div>
        )}
      </div>

      {/* Showing Request Modal */}
      <ShowingRequestModal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        property={selectedProperty}
        onSubmit={handleSubmitRequest}
      />
    </div>
  );
}