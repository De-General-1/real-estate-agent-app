import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import DashboardStats from "@/components/dashboard-stats";
import DashboardSection from "@/components/dashboard-section";
import { User, PropertyWithAgent, AppointmentWithDetails } from "@/types";
import { LicenseWithAgent } from "@/types/license";
import { Users, Building2, Calendar, Shield, AlertTriangle, CheckCircle, Home, FileCheck } from "lucide-react";

export default function AdminOverview() {
  const { user, logoutMutation } = useAuth();

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ["/api/properties"],
  });

  const { data: appointments = [] } = useQuery<AppointmentWithDetails[]>({
    queryKey: ["/api/appointments"],
  });

  const { data: pendingLicenses = [] } = useQuery<LicenseWithAgent[]>({
    queryKey: ["/api/admin/licenses"],
  });

  const navItems = [
    { label: "Overview", path: "/admin", icon: Home },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "License Approvals", path: "/admin/licenses", icon: FileCheck },
    { label: "Properties", path: "/admin/properties", icon: Building2 },
    { label: "Appointments", path: "/admin/appointments", icon: Calendar }
  ];

  const agentUsers = users.filter((u) => u.role === "agent");
  const clientUsers = users.filter((u) => u.role === "client");
  const activeProperties = properties.filter((p) => p.isActive);
  const thisMonthAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.scheduledTime);
    const today = new Date();
    return aptDate.getMonth() === today.getMonth() && aptDate.getFullYear() === today.getFullYear();
  });

  const stats = [
    {
      title: "Total Users",
      value: users.length,
      icon: Users,
      color: "bg-blue-500",
      trend: { value: `${agentUsers.length} agents, ${clientUsers.length} clients`, isPositive: true }
    },
    {
      title: "Active Properties",
      value: activeProperties.length,
      icon: Building2,
      color: "bg-green-500",
      trend: { value: "+12 this month", isPositive: true }
    },
    {
      title: "Monthly Bookings",
      value: thisMonthAppointments.length,
      icon: Calendar,
      color: "bg-purple-500",
      trend: { value: "+8% from last month", isPositive: true }
    },
    {
      title: "Pending Licenses",
      value: pendingLicenses.length,
      icon: Shield,
      color: "bg-orange-500",
      trend: pendingLicenses.length > 0 ? { value: "Requires attention", isPositive: false } : undefined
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
            Admin Dashboard
          </h1>
          <p className="text-gray-600">Monitor and manage the platform.</p>
        </div>

        <DashboardStats stats={stats} />

        <div className="grid lg:grid-cols-2 gap-8">
          <DashboardSection title="Recent Activity" icon={AlertTriangle}>
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <p className="text-sm text-gray-700">New agent registration: John Smith</p>
                <span className="text-xs text-gray-500 ml-auto">2 hours ago</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <p className="text-sm text-gray-700">License approved for Sarah Johnson</p>
                <span className="text-xs text-gray-500 ml-auto">4 hours ago</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <p className="text-sm text-gray-700">New property listing submitted</p>
                <span className="text-xs text-gray-500 ml-auto">1 day ago</span>
              </div>
            </div>
          </DashboardSection>

          <DashboardSection title="Pending Actions" icon={CheckCircle}>
            <div className="space-y-4">
              {pendingLicenses.length > 0 ? (
                pendingLicenses.slice(0, 3).map((license) => (
                  <div key={license.id} className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">License Review Required</p>
                      <p className="text-sm text-gray-600">Agent: {license.agent?.name}</p>
                      <p className="text-xs text-gray-500">License #{license.licenseNumber}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                        Pending
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No pending actions</p>
                </div>
              )}
            </div>
          </DashboardSection>
        </div>

        <DashboardSection title="Platform Metrics" icon={Building2} className="mt-8">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">User Growth</h4>
              <p className="text-2xl font-bold text-blue-600">+24%</p>
              <p className="text-sm text-blue-700">This month</p>
            </div>
            <div className="bg-green-50 p-6 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">Booking Success Rate</h4>
              <p className="text-2xl font-bold text-green-600">87%</p>
              <p className="text-sm text-green-700">Average conversion</p>
            </div>
            <div className="bg-purple-50 p-6 rounded-lg">
              <h4 className="font-medium text-purple-900 mb-2">Platform Revenue</h4>
              <p className="text-2xl font-bold text-purple-600">$12.5K</p>
              <p className="text-sm text-purple-700">This month</p>
            </div>
          </div>
        </DashboardSection>
      </div>
    </div>
  );
}