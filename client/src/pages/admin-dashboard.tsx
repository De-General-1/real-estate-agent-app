import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/navbar";
import { RejectionDialog } from "@/components/rejection-dialog";
import { User, PropertyWithAgent, AppointmentWithDetails } from "@/types";
import { LicenseWithAgent } from "@/types/license";
import { Users, Building2, Calendar, CheckCircle, X, Eye, AlertTriangle, Trash2 } from "lucide-react";

export default function AdminDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [rejectionDialog, setRejectionDialog] = useState<{ open: boolean; licenseId: string | null }>({ open: false, licenseId: null });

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

  const updateLicenseStatusMutation = useMutation({
    mutationFn: async ({ id, status, rejectionReason }: { id: string; status: string; rejectionReason?: string }) => {
      const res = await apiRequest("PUT", `/api/admin/licenses/${id}/status`, { status, rejectionReason });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/licenses"] });
      toast({
        title: "License status updated",
        description: "The license status has been successfully updated.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating license",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (user?.role !== "admin") {
    return <div>Access denied. Admin role required.</div>;
  }

  const agentUsers = users.filter((u) => u.role === "agent");
  const clientUsers = users.filter((u) => u.role === "client");
  const activeProperties = properties.filter((p) => p.isActive);
  const thisMonthAppointments = appointments.filter((apt) => {
    const aptDate = new Date(apt.scheduledTime);
    const today = new Date();
    return aptDate.getMonth() === today.getMonth() && aptDate.getFullYear() === today.getFullYear();
  });

  const handleLicenseApproval = (licenseId: string, status: "approved" | "rejected") => {
    if (status === "rejected") {
      setRejectionDialog({ open: true, licenseId });
    } else {
      updateLicenseStatusMutation.mutate({ id: licenseId, status });
    }
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm("Are you sure you want to delete this property? This action cannot be undone.")) return;
    
    try {
      await apiRequest("DELETE", `/api/properties/${propertyId}`);
      toast({
        title: "Property deleted",
        description: "The property has been removed from the platform.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
    } catch (error: any) {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        title="Admin Dashboard"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Admin Overview
          </h1>
          <div className="flex items-center space-x-2">
            {pendingLicenses.length > 0 && (
              <Badge variant="destructive">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {pendingLicenses.length} Pending Reviews
              </Badge>
            )}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-8">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="licenses" data-testid="tab-licenses">License Approvals</TabsTrigger>
            <TabsTrigger value="properties" data-testid="tab-properties">Properties</TabsTrigger>
            <TabsTrigger value="appointments" data-testid="tab-appointments">Appointments</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                        <Users className="w-4 h-4 text-primary-foreground" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Total Users</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-total-users">
                        {users.length}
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
                        <Building2 className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Active Properties</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-active-properties">
                        {activeProperties.length}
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
                        <Calendar className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Monthly Bookings</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-monthly-bookings">
                        {thisMonthAppointments.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-destructive rounded-md flex items-center justify-center">
                        <CheckCircle className="w-4 h-4 text-destructive-foreground" />
                      </div>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <p className="text-sm font-medium text-muted-foreground">Pending Licenses</p>
                      <p className="text-2xl font-semibold text-foreground" data-testid="stat-pending-licenses">
                        {pendingLicenses.length}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity and Pending Items */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Pending License Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  {pendingLicenses.length > 0 ? (
                    <div className="space-y-4">
                      {pendingLicenses.slice(0, 5).map((license: any) => (
                        <div key={license.id} className="flex items-center space-x-3" data-testid={`pending-license-${license.id}`}>
                          <div className="flex-shrink-0">
                            <div className="w-8 h-8 bg-chart-1 rounded-full flex items-center justify-center text-white text-xs font-medium">
                              {license.agent.name.split(' ').map((n: string) => n[0]).join('')}
                            </div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{license.agent.name}</p>
                            <p className="text-sm text-muted-foreground">License #{license.licenseNumber}</p>
                          </div>
                          <div className="flex-shrink-0 flex space-x-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleLicenseApproval(license.id, "approved")}
                              disabled={updateLicenseStatusMutation.isPending}
                              data-testid={`button-approve-${license.id}`}
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleLicenseApproval(license.id, "rejected")}
                              disabled={updateLicenseStatusMutation.isPending}
                              data-testid={`button-reject-${license.id}`}
                            >
                              <X className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">No pending license reviews</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Platform Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Agents</span>
                      <span className="text-sm font-medium text-foreground">{agentUsers.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Clients</span>
                      <span className="text-sm font-medium text-foreground">{clientUsers.length}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Total Property Value</span>
                      <span className="text-sm font-medium text-foreground">
                        ${activeProperties.reduce((sum: number, p: any) => sum + parseFloat(p.price), 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Avg. Property Price</span>
                      <span className="text-sm font-medium text-foreground">
                        ${activeProperties.length > 0 ? Math.round(activeProperties.reduce((sum: number, p: any) => sum + parseFloat(p.price), 0) / activeProperties.length).toLocaleString() : 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">User Management</h2>
              <p className="text-muted-foreground">Manage platform users and their roles</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user: any) => (
                      <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-muted-foreground">
                                {user.name.split(' ').map((n: string) => n[0]).join('')}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{user.name}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.role === "admin" ? "default" : user.role === "agent" ? "secondary" : "outline"}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">Active</Badge>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" data-testid={`button-view-user-${user.id}`}>
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="licenses">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">License Approvals</h2>
              <p className="text-muted-foreground">Review and approve agent license applications</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Agent</TableHead>
                      <TableHead>License Number</TableHead>
                      <TableHead>Authority</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingLicenses.map((license: any) => (
                      <TableRow key={license.id} data-testid={`license-row-${license.id}`}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-muted-foreground">
                                {license.agent.name.split(' ').map((n: string) => n[0]).join('')}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{license.agent.name}</p>
                              <p className="text-sm text-muted-foreground">{license.agent.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">{license.licenseNumber}</TableCell>
                        <TableCell className="text-muted-foreground">{license.issuingAuthority}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {license.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" data-testid={`button-view-license-${license.id}`}>
                              <Eye className="w-3 h-3 mr-1" />
                              View
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={() => handleLicenseApproval(license.id, "approved")}
                              disabled={updateLicenseStatusMutation.isPending}
                              data-testid={`button-approve-license-${license.id}`}
                            >
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleLicenseApproval(license.id, "rejected")}
                              disabled={updateLicenseStatusMutation.isPending}
                              data-testid={`button-reject-license-${license.id}`}
                            >
                              <X className="w-3 h-3 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {pendingLicenses.length === 0 && (
                  <div className="text-center py-12">
                    <CheckCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No pending license reviews</h3>
                    <p className="text-muted-foreground">All agent licenses have been processed.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="properties">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">Property Management</h2>
              <p className="text-muted-foreground">Overview of all platform properties</p>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Property</TableHead>
                      <TableHead>Agent</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Bedrooms</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {properties.map((property: any) => (
                      <TableRow key={property.id} data-testid={`property-row-${property.id}`}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{property.title}</p>
                            <p className="text-sm text-muted-foreground">{property.address}</p>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">{property.agent.name}</TableCell>
                        <TableCell className="text-foreground">${parseFloat(property.price).toLocaleString()}</TableCell>
                        <TableCell className="text-muted-foreground">{property.bedrooms}</TableCell>
                        <TableCell>
                          <Badge variant={property.isActive ? "default" : "secondary"}>
                            {property.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button size="sm" variant="outline" data-testid={`button-view-property-${property.id}`}>
                              <Eye className="w-3 h-3 mr-1" />
                              View
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleDeleteProperty(property.id)}
                              data-testid={`button-delete-property-${property.id}`}
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appointments">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-foreground">Appointment Management</h2>
              <p className="text-muted-foreground">Monitor all platform appointments</p>
            </div>

            <Card>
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
                    {appointments.slice(0, 10).map((appointment: any) => (
                      <TableRow key={appointment.id} data-testid={`appointment-row-${appointment.id}`}>
                        <TableCell>
                          <p className="font-medium text-foreground">{appointment.property.title}</p>
                        </TableCell>
                        <TableCell className="text-foreground">{appointment.client.name}</TableCell>
                        <TableCell className="text-foreground">{appointment.agent.name}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(appointment.scheduledTime).toLocaleDateString()} at{" "}
                          {new Date(appointment.scheduledTime).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={appointment.status === "scheduled" ? "default" : 
                                    appointment.status === "completed" ? "secondary" : "destructive"}
                          >
                            {appointment.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" data-testid={`button-view-appointment-${appointment.id}`}>
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {appointments.length === 0 && (
                  <div className="text-center py-12">
                    <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No appointments yet</h3>
                    <p className="text-muted-foreground">Scheduled appointments will appear here.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <RejectionDialog
        open={rejectionDialog.open}
        onOpenChange={(open) => setRejectionDialog({ open: open, licenseId: open ? rejectionDialog.licenseId : null })}
        onConfirm={(reason) => {
          if (rejectionDialog.licenseId && reason && reason.trim()) {
            updateLicenseStatusMutation.mutate({
              id: rejectionDialog.licenseId,
              status: "rejected",
              rejectionReason: reason.trim()
            });
          }
        }}
        loading={updateLicenseStatusMutation.isPending}
      />
    </div>
  );
}
