import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import PropertyCard from "@/components/property-card";
import EnhancedSearchBar from "@/components/enhanced-search-bar";
import HowItWorks from "@/components/how-it-works";
import TestimonialCard from "@/components/testimonial-card";
import MobileMenu from "@/components/mobile-menu";
import { ShowingRequestModal } from "@/components/showing-request-modal";
import { useAuth } from "@/hooks/use-auth";
import { useNavigation } from "@/hooks/use-navigation";
import { useShowingRequest } from "@/hooks/use-showing-request";
import { ChevronRight, Globe, Shield, Users } from "lucide-react";
import { Property, PropertyWithAgent, Testimonial } from "@/types";


const testimonials: Testimonial[] = [
  {
    name: "Sarah Johnson",
    role: "Home Buyer",
    content: "Found my dream home in just 2 weeks! The booking process was seamless and the agents were incredibly professional.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Michael Chen",
    role: "Real Estate Agent",
    content: "This platform has transformed how I manage showings. My productivity has increased by 40% since joining.",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
  },
  {
    name: "Emily Rodriguez",
    role: "Property Investor",
    content: "The quality of listings and ease of scheduling has made property hunting a breeze. Highly recommend!",
    rating: 5,
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
  }
];

export default function LandingPage() {
  const { user, logoutMutation } = useAuth();
  const { navigateToRole } = useNavigation();
  const { 
    selectedProperty, 
    showRequestModal, 
    handleShowingRequest, 
    handleSubmitRequest, 
    closeModal 
  } = useShowingRequest();
  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-rose-500">Go Show</h1>
              </div>
              <div className="hidden md:flex items-center space-x-8 ml-10">
                <Link to="/client/properties" className="text-gray-700 hover:text-gray-900 font-medium">
                  Browse Properties
                </Link>
                <button 
                  onClick={() => {
                    const howItWorksSection = document.getElementById('how-it-works');
                    howItWorksSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-gray-700 hover:text-gray-900 font-medium"
                >
                  How it Works
                </button>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-4">
                {user ? (
                  <>
                    <Button 
                      variant="ghost" 
                      className="text-gray-700 hover:text-gray-900"
                      onClick={() => navigateToRole(user.role)}
                    >
                      Dashboard
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="text-gray-700 hover:text-gray-900"
                      onClick={() => logoutMutation.mutate()}
                    >
                      Logout
                    </Button>
                  </>
                ) : (
                  <>
                    <Link to="/auth">
                      <Button variant="ghost" className="text-gray-700 hover:text-gray-900">
                        Sign In
                      </Button>
                    </Link>
                    <Link to="/auth?role=agent">
                      <Button className="bg-rose-500 hover:bg-rose-600 text-white rounded-full px-6">
                        List Your Property
                      </Button>
                    </Link>
                  </>
                )}
              </div>
              <MobileMenu />
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative">
        <div 
          className="h-[80vh] md:h-[70vh] bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.8)), url('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=2075&q=80')"
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white max-w-5xl mx-auto px-4">
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 md:mb-6 leading-tight text-white">
                Book your next property showing in minutes
              </h1>
              <p className="text-lg md:text-xl lg:text-2xl mb-8 md:mb-12 text-gray-100 max-w-3xl mx-auto">
                Browse properties, schedule visits, and connect with licensed agents.
              </p>
              <div className="mb-8">
                <EnhancedSearchBar />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Listings */}
      <div className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Properties
            </h2>
            <p className="text-xl text-gray-600">
              Discover amazing properties from verified agents
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {properties.slice(0, 8).map((property) => (
              <PropertyCard 
                key={property.id} 
                property={property as PropertyWithAgent} 
                showBooking={true}
                onBooking={() => handleShowingRequest(property)}
              />
            ))}
          </div>

          {properties.length === 0 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <div className="h-64 bg-gray-200 animate-pulse"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            {user ? (
              <Button 
                size="lg" 
                className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-8"
                onClick={() => navigateToRole(user.role)}
              >
                Go to Dashboard
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Link to="/properties">
                <Button size="lg" className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-8">
                  Browse All Properties
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div id="how-it-works">
        <HowItWorks />
      </div>

      {/* Testimonials */}
      <div className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our Users Say
            </h2>
            <p className="text-xl text-gray-600">
              Join thousands of satisfied clients and agents
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard key={index} {...testimonial} />
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">GoShow</h3>
              <p className="text-gray-600 mb-4">
                The easiest way to book property showings with verified agents.
              </p>
              <div className="flex space-x-4">
                <Globe className="w-5 h-5 text-gray-400" />
                <Users className="w-5 h-5 text-gray-400" />
                <Shield className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Company</h4>
              <ul className="space-y-2 text-gray-600">
                <li><Link to="/about" className="hover:text-gray-900">About</Link></li>
                <li><Link to="/careers" className="hover:text-gray-900">Careers</Link></li>
                <li><Link to="/contact" className="hover:text-gray-900">Contact</Link></li>
                <li><Link to="/blog" className="hover:text-gray-900">Blog</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2 text-gray-600">
                <li><Link to="/help" className="hover:text-gray-900">Help Center</Link></li>
                <li><Link to="/faq" className="hover:text-gray-900">FAQ</Link></li>
                <li><Link to="/safety" className="hover:text-gray-900">Safety</Link></li>
                <li><Link to="/terms" className="hover:text-gray-900">Terms</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">For Agents</h4>
              <ul className="space-y-2 text-gray-600">
                <li><Link to="/list-property" className="hover:text-gray-900">List Property</Link></li>
                <li><Link to="/agent-resources" className="hover:text-gray-900">Resources</Link></li>
                <li><Link to="/agent-support" className="hover:text-gray-900">Agent Support</Link></li>
                <li><Link to="/pricing" className="hover:text-gray-900">Pricing</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-200 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-600">
              © 2025 GoShow. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="/privacy" className="text-gray-600 hover:text-gray-900">Privacy</Link>
              <Link to="/terms" className="text-gray-600 hover:text-gray-900">Terms</Link>
              <Link to="/cookies" className="text-gray-600 hover:text-gray-900">Cookies</Link>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h3 className="text-lg font-bold text-rose-500 mb-4">GO SHOW</h3>
            <p className="text-muted-foreground">
              The modern real estate platform for agents, clients, and administrators.
            </p>
          </div>
        </div>
      </footer>

      {/* Showing Request Modal */}
      <ShowingRequestModal
        isOpen={showRequestModal}
        onClose={closeModal}
        property={selectedProperty}
        onSubmit={handleSubmitRequest}
      />
    </div>
  );
}
