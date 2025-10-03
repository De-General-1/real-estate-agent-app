import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AppointmentWithDetails } from "@/types";
import { Eye, Calendar, Home, Users, Building2, FileCheck } from "lucide-react";

export function AdminAppointments() {
  const { user, logoutMutation } = useAuth();
  const { data: appointments = [] } = useQuery<AppointmentWithDetails[]>({ queryKey: ["/api/appointments"] });

  const navItems = [
    { label: "Overview", path: "/admin", icon: Home },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "License Approvals", path: "/admin/licenses", icon: FileCheck },
    { label: "Properties", path: "/admin/properties", icon: Building2 },
    { label: "Appointments", path: "/admin/appointments", icon: Calendar }
  ];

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
            <Calendar className="h-8 w-8 text-blue-600" />
            <h1 className="text-3xl font-semibold text-gray-900">Appointment Management</h1>
          </div>
          <p className="text-gray-600">Monitor all platform appointments</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white border-0 shadow-sm">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Property</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Agent</TableHead>
                  <TableHead>Scheduled Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.slice(0, 20).map((appointment) => (
                  <TableRow key={appointment.id}>
                    <TableCell>
                      <p className="font-medium text-gray-900">{appointment.property.title}</p>
                    </TableCell>
                    <TableCell className="text-gray-900">{appointment.client.name}</TableCell>
                    <TableCell className="text-gray-900">{appointment.agent.name}</TableCell>
                    <TableCell className="text-gray-600">
                      {new Date(appointment.scheduledTime).toLocaleDateString()} at{" "}
                      {new Date(appointment.scheduledTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        className={
                          appointment.status === "scheduled" ? "bg-blue-100 text-blue-800" : 
                          appointment.status === "completed" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                        }
                      >
                        {appointment.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline">
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {appointments.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No appointments yet</h3>
                <p className="text-gray-600">Scheduled appointments will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}