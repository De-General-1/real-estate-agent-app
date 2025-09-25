import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PropertyCard from "@/components/property-card";
import { Building2, Users, Shield, Home, Calendar, ChevronRight } from "lucide-react";

export default function LandingPage() {
  const { data: properties = [] } = useQuery({
    queryKey: ["/api/properties"],
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-primary">GO SHOW</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/auth">
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link to="/auth">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary to-blue-700 text-primary-foreground">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Streamline Your Real Estate Showings
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Connect agents and clients with our intelligent scheduling platform. Manage properties, book showings, and grow your business seamlessly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/auth">
                <Button size="lg" className="bg-background text-foreground hover:bg-secondary">
                  Get Started
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              >
                View Properties
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need in One Platform
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              From license verification to booking management, GO SHOW handles it all
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mb-6">
                  <Building2 className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">For Agents</h3>
                <p className="text-muted-foreground mb-4">
                  Manage your properties, set availability, and track your showing performance with our comprehensive agent dashboard.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
                    License verification
                  </li>
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
                    Property management
                  </li>
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
                    Availability scheduling
                  </li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-chart-2 rounded-lg flex items-center justify-center mb-6">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">For Clients</h3>
                <p className="text-muted-foreground mb-4">
                  Browse properties, book showings instantly, and manage your appointments with ease through our intuitive client portal.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-chart-2 rounded-full mr-2"></span>
                    Property browsing
                  </li>
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-chart-2 rounded-full mr-2"></span>
                    Instant booking
                  </li>
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-chart-2 rounded-full mr-2"></span>
                    Appointment management
                  </li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-chart-1 rounded-lg flex items-center justify-center mb-6">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">For Admins</h3>
                <p className="text-muted-foreground mb-4">
                  Oversee the entire platform with comprehensive admin tools for user management, license approval, and system oversight.
                </p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-chart-1 rounded-full mr-2"></span>
                    License approval
                  </li>
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-chart-1 rounded-full mr-2"></span>
                    User management
                  </li>
                  <li className="flex items-center">
                    <span className="w-1.5 h-1.5 bg-chart-1 rounded-full mr-2"></span>
                    System oversight
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Properties Preview */}
      <div className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Featured Properties
            </h2>
            <p className="text-xl text-muted-foreground">
              Discover amazing properties from verified agents
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.slice(0, 3).map((property: any) => (
              <PropertyCard key={property.id} property={property} showBooking={false} />
            ))}
          </div>

          {properties.length === 0 && (
            <div className="text-center py-12">
              <Home className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">No properties available</h3>
              <p className="text-muted-foreground">
                Be the first agent to list a property on our platform!
              </p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link to="/auth">
              <Button size="lg">
                View All Properties
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h3 className="text-lg font-bold text-primary mb-4">GO SHOW</h3>
            <p className="text-muted-foreground">
              The modern real estate platform for agents, clients, and administrators.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
