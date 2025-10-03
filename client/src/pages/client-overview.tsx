import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import DashboardStats from "@/components/dashboard-stats";
import DashboardSection from "@/components/dashboard-section";
import PropertyCard from "@/components/property-card";
import RecentlyViewed from "@/components/recently-viewed";
import SmartSuggestions from "@/components/smart-suggestions";
import SmartFeaturesSummary from "@/components/smart-features-summary";
import { useFavorites, useRecentlyViewed } from "@/hooks/use-smart-features";
import { PropertyWithAgent, AppointmentWithDetails } from "@/types";
import { Calendar, Heart, Home, User, MapPin } from "lucide-react";

export default function ClientOverview() {
  const { user, logoutMutation } = useAuth();
  const { favorites } = useFavorites();
  const { recentlyViewed } = useRecentlyViewed();

  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ["/api/properties"],
  });

  const { data: appointments = [] } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/client/appointments"],
  });

  const navItems = [
    { label: "Overview", path: "/client", icon: Home },
    { label: "Browse Properties", path: "/client/properties", icon: MapPin },
    { label: "My Appointments", path: "/client/appointments", icon: Calendar },
    { label: "My Favorites", path: "/client/favorites", icon: Heart },
    { label: "Profile", path: "/client/profile", icon: User }
  ];

  const upcomingAppointments = appointments.filter((apt) => 
    apt.status === "scheduled" && new Date(apt.scheduledTime) > new Date()
  );

  const stats = [
    {
      title: "Properties Viewed",
      value: recentlyViewed.length,
      icon: MapPin,
      color: "bg-blue-500",
      trend: { value: "+3 this week", isPositive: true }
    },
    {
      title: "Scheduled Showings",
      value: upcomingAppointments.length,
      icon: Calendar,
      color: "bg-green-500"
    },
    {
      title: "Saved Properties",
      value: favorites.length,
      icon: Heart,
      color: "bg-red-500"
    },
    {
      title: "Applications Sent",
      value: 2,
      icon: User,
      color: "bg-purple-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        navItems={navItems}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}
          </h1>
          <p className="text-gray-600">Find your perfect home with ease.</p>
        </div>

        <DashboardStats stats={stats} />

        {/* Smart Features Summary */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Activity</h2>
          <SmartFeaturesSummary />
        </div>

        {/* Recently Viewed Section */}
        {recentlyViewed.length > 0 && (
          <div className="mb-8">
            <RecentlyViewed limit={4} />
          </div>
        )}

        {/* Smart Suggestions */}
        <div className="mb-8">
          <SmartSuggestions limit={3} />
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <DashboardSection title="Featured Properties" icon={MapPin}>
            <div className="space-y-4">
              {properties.slice(0, 3).map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  showBooking
                  showFavorites
                />
              ))}
            </div>
          </DashboardSection>

          <DashboardSection title="Upcoming Appointments" icon={Calendar}>
            {upcomingAppointments.length > 0 ? (
              <div className="space-y-4">
                {upcomingAppointments.slice(0, 3).map((appointment) => (
                  <div key={appointment.id} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="font-medium text-gray-900">{appointment.property.title}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(appointment.scheduledTime).toLocaleDateString()} at {new Date(appointment.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No upcoming appointments</p>
              </div>
            )}
          </DashboardSection>
        </div>
      </div>
    </div>
  );
}