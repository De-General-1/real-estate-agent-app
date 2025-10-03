import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import DashboardStats from "@/components/dashboard-stats";
import DashboardSection from "@/components/dashboard-section";
import { PropertyWithAgent, AppointmentWithDetails } from "@/types";
import { Building2, Calendar, DollarSign, TrendingUp, Home, CalendarDays, Award } from "lucide-react";

export default function AgentOverview() {
  const { user, logoutMutation } = useAuth();

  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ["/api/agent/properties"],
  });

  const { data: appointments = [] } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments"],
  });

  const navItems = [
    { label: "Overview", path: "/agent", icon: Home },
    { label: "Properties", path: "/agent/properties", icon: Building2 },
    { label: "Appointments", path: "/agent/appointments", icon: CalendarDays },
    { label: "License", path: "/agent/license", icon: Award }
  ];

  const thisWeekAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.scheduledTime);
    const today = new Date();
    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return aptDate >= today && aptDate <= weekFromNow;
  });

  const stats = [
    {
      title: "Active Properties",
      value: properties.length,
      icon: Building2,
      color: "bg-blue-500",
      trend: { value: "+2 this month", isPositive: true }
    },
    {
      title: "This Week's Showings",
      value: thisWeekAppointments.length,
      icon: Calendar,
      color: "bg-green-500",
      trend: { value: "+5 from last week", isPositive: true }
    },
    {
      title: "Total Listings Value",
      value: `$${properties.reduce((sum, p) => sum + parseFloat(p.price.toString()), 0).toLocaleString()}`,
      icon: DollarSign,
      color: "bg-purple-500"
    },
    {
      title: "Conversion Rate",
      value: "24%",
      icon: TrendingUp,
      color: "bg-orange-500",
      trend: { value: "+3% this month", isPositive: true }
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
          <p className="text-gray-600">Here's what's happening with your properties today.</p>
        </div>

        <DashboardStats stats={stats} />

        <div className="grid lg:grid-cols-2 gap-8">
          <DashboardSection title="Recent Activity" icon={TrendingUp}>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <p className="text-sm text-gray-700">New showing request for Modern 2BR Condo</p>
                <span className="text-xs text-gray-500 ml-auto">2 hours ago</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <p className="text-sm text-gray-700">Property listing approved and published</p>
                <span className="text-xs text-gray-500 ml-auto">1 day ago</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <p className="text-sm text-gray-700">Showing completed for Luxury Penthouse</p>
                <span className="text-xs text-gray-500 ml-auto">2 days ago</span>
              </div>
            </div>
          </DashboardSection>

          <DashboardSection title="Performance Insights" icon={TrendingUp}>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Average Response Time</p>
                  <p className="text-sm text-gray-600">How quickly you respond to inquiries</p>
                </div>
                <span className="text-2xl font-bold text-green-600">2.3h</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Showing Success Rate</p>
                  <p className="text-sm text-gray-600">Showings that lead to applications</p>
                </div>
                <span className="text-2xl font-bold text-blue-600">68%</span>
              </div>
            </div>
          </DashboardSection>
        </div>
      </div>
    </div>
  );
}