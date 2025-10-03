import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AppointmentWithDetails } from "@/types";
import { Calendar, Clock, MapPin, User, Star, Home } from "lucide-react";
import { format } from "date-fns";

export function ClientAppointments() {
  const { user, logoutMutation } = useAuth();
  const { data: appointments = [] } = useQuery<AppointmentWithDetails[]>({ queryKey: ["/api/appointments"] });

  const navItems = [
    { label: "Overview", path: "/client", icon: Home },
    { label: "Browse Properties", path: "/client/properties", icon: MapPin },
    { label: "My Appointments", path: "/client/appointments", icon: Calendar },
    { label: "Profile", path: "/client/profile", icon: User }
  ];

  const upcomingAppointments = appointments.filter((apt) => 
    new Date(apt.scheduledTime) > new Date()
  );

  const pastAppointments = appointments.filter((apt) => 
    new Date(apt.scheduledTime) <= new Date()
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled": return <Badge className="bg-blue-100 text-blue-800">Scheduled</Badge>;
      case "completed": return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case "cancelled": return <Badge className="bg-red-100 text-red-800">Cancelled</Badge>;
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
            <span>Agent: {appointment.agent?.name}</span>
            <span className="mx-2">•</span>
            <span>{appointment.agent?.email}</span>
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
            <h1 className="text-3xl font-semibold text-gray-900">My Appointments</h1>
            <Badge className="bg-blue-100 text-blue-800">
              <Star className="w-3 h-3 mr-1" />
              {upcomingAppointments.length} upcoming
            </Badge>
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
              Book property viewings to see your appointments here. Browse available properties to get started.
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