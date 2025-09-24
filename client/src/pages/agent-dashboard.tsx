import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navbar";
import PropertyCard from "@/components/property-card";
import { Building2, Calendar, Users, DollarSign, CheckCircle, Clock, Plus } from "lucide-react";

export default function AgentDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: properties = [] } = useQuery({
    queryKey: ["/api/agent/properties"],
  });

  const { data: appointments = [] } = useQuery({
    queryKey: ["/api/appointments"],
  });

  const { data: license } = useQuery({
    queryKey: ["/api/license"],
  });

  if (user?.role !== "agent") {
    return <div>Access denied. Agent role required.</div>;
  }

  const upcomingAppointments = appointments.filter((apt: any) => 
    apt.status === "scheduled" && new Date(apt.scheduledTime) > new Date()
  );

  const thisWeekAppointments = upcomingAppointments.filter((apt: any) => {
    const aptDate = new Date(apt.scheduledTime);
    const today = new Date();
    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return aptDate >= today && aptDate <= weekFromNow;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        title="Agent Dashboard"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user.name}
          </h1>
          <div className="flex items-center space-x-2">
            {license?.status === "approved" ? (
              <Badge className="bg-chart-2 text-white">
                <CheckCircle className="w-3 h-3 mr-1" />
                Verified Agent
              </Badge>
            ) : license?.status === "pending" ? (
              <Badge variant="secondary">
                <Clock className="w-3 h-3 mr-1" />
                License Pending
              </Badge>
            ) : (
              <Badge variant="destructive">
                License Required
              </Badge>
            )}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="properties" data-testid="tab-properties">Properties</TabsTrigger>
            <TabsTrigger value="appointments" data-testid="tab-appointments">Appointments</TabsTrigger>
            <TabsTrigger value="license" data-testid="tab-license">License</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-primary-foreground" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Active Properties</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-properties">
                        {properties.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-chart-2 rounded-md flex items-center justify-center">
                        <Calendar className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">This Week's Showings</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-showings">
                        {thisWeekAppointments.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-chart-1 rounded-md flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Listings Value</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-value">
                        ${properties.reduce((sum: number, p: any) => sum + parseFloat(p.price), 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-chart-4 rounded-md flex items-center justify-center">
                        <Users className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Appointments</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-appointments">
                        {appointments.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Showings</CardTitle>
                </CardHeader>
                <CardContent>
                  {upcomingAppointments.length > 0 ? (
                    <div className="space-y-4">
                      {upcomingAppointments.slice(0, 5).map((appointment: any) => (
                        <div key={appointment.id} className="flex items-center space-x-3" data-testid={`appointment-${appointment.id}`}>
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                              <span className="text-sm font-medium text-muted-foreground">
                                {new Date(appointment.scheduledTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{appointment.property.title}</p>
                            <p className="text-sm text-muted-foreground">with {appointment.client.name}</p>
                          </div>
                          <div className="flex-shrink-0">
                            <Badge variant={new Date(appointment.scheduledTime).toDateString() === new Date().toDateString() ? "default" : "secondary"}>
                              {new Date(appointment.scheduledTime).toDateString() === new Date().toDateString() ? "Today" : "Upcoming"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No upcoming showings scheduled</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Property Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  {properties.length > 0 ? (
                    <div className="space-y-4">
                      {properties.slice(0, 5).map((property: any) => {
                        const propertyAppointments = appointments.filter((apt: any) => apt.propertyId === property.id);
                        return (
                          <div key={property.id} className="flex items-center space-x-3" data-testid={`property-performance-${property.id}`}>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground">{property.title}</p>
                              <p className="text-sm text-muted-foreground">${parseFloat(property.price).toLocaleString()}</p>
                            </div>
                            <div className="flex-shrink-0">
                              <span className="text-sm text-muted-foreground">
                                {propertyAppointments.length} bookings
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No properties listed yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="properties">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Your Properties</h2>
                <p className="text-muted-foreground">Manage your property listings</p>
              </div>
              <Button data-testid="button-add-property">
                <Plus className="w-4 h-4 mr-2" />
                Add Property
              </Button>
            </div>

            {properties.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property: any) => (
                  <PropertyCard 
                    key={property.id} 
                    property={{ ...property, agent: user }} 
                    showBooking={false}
                    showEdit={true}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No properties yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start building your portfolio by adding your first property listing.
                  </p>
                  <Button data-testid="button-add-first-property">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Property
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="appointments">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">Appointments</h2>
              <p className="text-muted-foreground">Manage your scheduled showings</p>
            </div>

            {appointments.length > 0 ? (
              <div className="space-y-4">
                {appointments.map((appointment: any) => (
                  <Card key={appointment.id} data-testid={`appointment-card-${appointment.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                            <Calendar className="w-6 h-6 text-muted-foreground" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{appointment.property.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              {new Date(appointment.scheduledTime).toLocaleDateString()} at{" "}
                              {new Date(appointment.scheduledTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                            </p>
                            <p className="text-sm text-muted-foreground">Client: {appointment.client.name}</p>
                          </div>
                        </div>
                        <Badge 
                          variant={appointment.status === "scheduled" ? "default" : 
                                  appointment.status === "completed" ? "secondary" : "destructive"}
                        >
                          {appointment.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No appointments scheduled</h3>
                  <p className="text-muted-foreground">
                    Your scheduled showings will appear here once clients start booking.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="license">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold text-foreground mb-6">License Verification</h2>
              
              {license ? (
                <div className="space-y-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            license.status === "approved" ? "bg-chart-2" : 
                            license.status === "pending" ? "bg-chart-4" : "bg-destructive"
                          }`}>
                            {license.status === "approved" ? (
                              <CheckCircle className="w-5 h-5 text-white" />
                            ) : (
                              <Clock className="w-5 h-5 text-white" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-medium text-foreground">
                              License Status: {license.status === "approved" ? "Verified" : 
                                             license.status === "pending" ? "Pending Review" : "Rejected"}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {license.status === "approved" && "Your license has been approved by our team"}
                              {license.status === "pending" && "Your license is being reviewed by our team"}
                              {license.status === "rejected" && "Your license application was rejected"}
                            </p>
                          </div>
                        </div>
                        <Badge 
                          className={
                            license.status === "approved" ? "bg-chart-2 text-white" : 
                            license.status === "pending" ? "bg-chart-4 text-white" : "bg-destructive text-white"
                          }
                        >
                          {license.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>License Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">License Number</dt>
                          <dd className="mt-1 text-sm text-foreground">{license.licenseNumber}</dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">Issuing Authority</dt>
                          <dd className="mt-1 text-sm text-foreground">{license.issuingAuthority}</dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">Issue Date</dt>
                          <dd className="mt-1 text-sm text-foreground">
                            {new Date(license.issueDate).toLocaleDateString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">Expiry Date</dt>
                          <dd className="mt-1 text-sm text-foreground">
                            {new Date(license.expiryDate).toLocaleDateString()}
                          </dd>
                        </div>
                      </dl>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <CheckCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">License verification required</h3>
                    <p className="text-muted-foreground mb-4">
                      Submit your real estate license for verification to start listing properties.
                    </p>
                    <Button data-testid="button-submit-license">Submit License</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
