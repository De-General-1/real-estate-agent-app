import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/navbar";
import PropertyCard from "@/components/property-card";
import BookingModal from "@/components/booking-modal";
import { PropertyWithAgent, AppointmentWithDetails } from "@/types";
import { Search, Home, Calendar } from "lucide-react";

export default function ClientDashboard() {
  const { user, logoutMutation } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [selectedProperty, setSelectedProperty] = useState<PropertyWithAgent | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ["/api/properties"],
  });

  const { data: appointments = [] } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments"],
  });

  if (user?.role !== "client") {
    return <div>Access denied. Client role required.</div>;
  }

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

  const handleBooking = (property: PropertyWithAgent) => {
    setSelectedProperty(property);
    setShowBookingModal(true);
  };

  const upcomingAppointments = appointments.filter((apt) => 
    apt.status === "scheduled" && new Date(apt.scheduledTime) > new Date()
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        title="Find Your Perfect Home"
      />

      {/* Header with Stats */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Welcome back, {user.name}</h1>
              <p className="text-muted-foreground">Browse properties and book showings instantly</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground" data-testid="stat-appointments">
                  {upcomingAppointments.length}
                </p>
                <p className="text-sm text-muted-foreground">Upcoming Showings</p>
              </div>
              <Button 
                variant="outline"
                onClick={() => {/* Navigate to appointments */}}
                data-testid="button-my-bookings"
              >
                <Calendar className="w-4 h-4 mr-2" />
                My Bookings
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-muted border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by location, price, or features..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search"
                />
              </div>
            </div>
            <div className="flex space-x-3">
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger className="w-48" data-testid="select-price-range">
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
                <SelectTrigger className="w-48" data-testid="select-property-type">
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
            </div>
          </div>
        </div>
      </div>

      {/* Property Listings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-foreground">
            Available Properties ({filteredProperties.length})
          </h2>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Select>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Price: Low to High" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.map((property) => (
              <PropertyCard 
                key={property.id} 
                property={property} 
                showBooking={true}
                onBooking={() => handleBooking(property)}
              />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Home className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {searchTerm || priceRange || propertyType ? "No properties match your criteria" : "No properties available"}
              </h3>
              <p className="text-muted-foreground">
                {searchTerm || priceRange || propertyType 
                  ? "Try adjusting your search filters to see more results."
                  : "Check back later for new listings or contact our agents directly."
                }
              </p>
            </CardContent>
          </Card>
        )}

        {/* Recent Appointments */}
        {upcomingAppointments.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-semibold text-foreground mb-6">Your Upcoming Showings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingAppointments.slice(0, 4).map((appointment) => (
                <Card key={appointment.id} data-testid={`upcoming-appointment-${appointment.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{appointment.property.title}</h3>
                        <p className="text-sm text-muted-foreground">{appointment.property.address}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(appointment.scheduledTime).toLocaleDateString()} at{" "}
                          {new Date(appointment.scheduledTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                        </p>
                        <p className="text-sm text-muted-foreground">Agent: {appointment.agent.name}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        property={selectedProperty}
      />
    </div>
  );
}
