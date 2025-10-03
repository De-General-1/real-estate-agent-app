import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, MapPin, User, Star, Home, Building2, CalendarDays, Award } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import { AppointmentWithDetails } from "@/types";
import { LicenseWithAgent } from "@/types/license";

export function AgentAppointments() {
  const { user, logoutMutation } = useAuth();
  const { data: appointments = [], isLoading } = useQuery<AppointmentWithDetails[]>({ queryKey: ["/api/appointments"] });
  const { data: license } = useQuery<LicenseWithAgent>({ queryKey: ["/api/license"] });

  const navItems = [
    { label: "Overview", path: "/agent", icon: Home },
    { label: "Properties", path: "/agent/properties", icon: Building2 },
    { label: "Appointments", path: "/agent/appointments", icon: CalendarDays },
    { label: "License", path: "/agent/license", icon: Award }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav 
          user={user} 
          onLogout={() => logoutMutation.mutate()} 
          navItems={navItems}
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading appointments...</p>
          </div>
        </div>
      </div>
    );
  }

  const upcomingAppointments = appointments.filter((apt) => 
    new Date(apt.scheduledTime) > new Date()
  );

  const pastAppointments = appointments.filter((apt) => 
    new Date(apt.scheduledTime) <= new Date()
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled": return <Badge variant="default">Scheduled</Badge>;
      case "completed": return <Badge variant="secondary">Completed</Badge>;
      case "cancelled": return <Badge variant="destructive">Cancelled</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const AppointmentCard = ({ appointment }: { appointment: AppointmentWithDetails }) => (
    <Card className="bg-white border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold text-gray-900">{appointment.property?.title}</CardTitle>
            <div className="flex items-center mt-2 text-gray-600">
              <MapPin className="h-4 w-4 mr-1" />
              <span className="text-sm">{appointment.property?.address}</span>
            </div>
          </div>
          {getStatusBadge(appointment.status)}
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-gray-600">
              <Calendar className="h-4 w-4 mr-2" />
              {format(new Date(appointment.scheduledTime), "PPP")}
            </div>
            <div className="flex items-center text-gray-600">
              <Clock className="h-4 w-4 mr-2" />
              {format(new Date(appointment.scheduledTime), "p")}
            </div>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <User className="h-4 w-4 mr-2" />
            <span>{appointment.client?.name}</span>
            <span className="mx-2">•</span>
            <span>{appointment.client?.email}</span>
          </div>
          {appointment.notes && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">{appointment.notes}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        navItems={navItems}
      />
      
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-semibold text-gray-900">Appointments</h1>
            {license?.status === "approved" && (
              <Badge className="bg-green-100 text-green-800 border-green-200">
                <Star className="w-3 h-3 mr-1" />
                Verified Host
              </Badge>
            )}
          </div>
          <p className="text-gray-600">Manage your property viewing appointments</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {appointments.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No appointments yet</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Appointments will appear here when clients book property viewings. Make sure your properties are listed to start receiving bookings.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {upcomingAppointments.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Upcoming Appointments</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {upcomingAppointments.map((appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                  ))}
                </div>
              </div>
            )}

            {pastAppointments.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Past Appointments</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {pastAppointments.map((appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}