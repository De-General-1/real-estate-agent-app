import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LicenseForm } from "@/components/license-form";
import { PropertyForm } from "@/components/property-form";
import DashboardNav from "@/components/dashboard-nav";
import DashboardStats from "@/components/dashboard-stats";
import DashboardSection from "@/components/dashboard-section";
import PropertyCard from "@/components/property-card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Building2, Calendar, DollarSign, TrendingUp, CheckCircle, Clock, Plus, Home, CalendarDays, Award } from "lucide-react";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";

interface Property {
  id: string;
  title: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  squareFootage?: number;
  address: string;
  description: string;
  imageUrl?: string;
  isActive: boolean;
  agentId: string;
  createdAt: string;
}

interface Appointment {
  id: string;
  scheduledTime: string;
  status: "scheduled" | "completed" | "cancelled";
  property: Property;
  client: { id: string; name: string; email: string };
  agent: { id: string; name: string; email: string };
  propertyId: string;
  clientId: string;
  agentId: string;
}

interface License {
  id: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  submissionCount?: number;
  agentId: string;
  documentPath?: string;
  createdAt: string;
}

export default function AgentDashboard() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<any>(null);

  const { data: properties = [] } = useQuery<Property[]>({
    queryKey: ["/api/agent/properties"],
  });

  const { data: appointments = [] } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
  });

  const { data: license } = useQuery<License | null>({
    queryKey: ["/api/license"],
  });

  const isLicenseApproved = license?.status === "approved";

  const handleAddProperty = () => {
    if (!isLicenseApproved) {
      toast({
        title: "License Required",
        description: "You need an approved license to create properties. Please submit or wait for license approval.",
        variant: "destructive",
      });
      return;
    }
    setEditingProperty(null);
    setShowPropertyForm(true);
  };

  const handleEditProperty = (property: any) => {
    setEditingProperty(property);
    setShowPropertyForm(true);
  };

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm("Are you sure you want to delete this property?")) return;

    try {
      await apiRequest("DELETE", `/api/properties/${propertyId}`);
      toast({
        title: "Property deleted",
        description: "The property has been removed from your listings.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/agent/properties"] });
    } catch (error: any) {
      toast({
        title: "Delete failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleFormClose = () => {
    setShowPropertyForm(false);
    setEditingProperty(null);
  };

  if (user?.role !== "agent") {
    return <div>Access denied. Agent role required.</div>;
  }

  const upcomingAppointments = appointments.filter(
    (apt) => apt.status === "scheduled" && new Date(apt.scheduledTime) > new Date()
  );

  const thisWeekAppointments = upcomingAppointments.filter((apt) => {
    const aptDate = new Date(apt.scheduledTime);
    const today = new Date();
    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    return aptDate >= today && aptDate <= weekFromNow;
  });

  const navItems = [
    { label: "Overview", path: "/agent", icon: Home },
    { label: "Properties", path: "/agent/properties", icon: Building2 },
    { label: "Appointments", path: "/agent/appointments", icon: CalendarDays },
    { label: "License", path: "/agent/license", icon: Award },
  ];

  const stats = [
    {
      title: "Active Properties",
      value: properties.length,
      icon: Building2,
      color: "bg-blue-500",
      trend: { value: "+2 this month", isPositive: true },
    },
    {
      title: "This Week's Showings",
      value: thisWeekAppointments.length,
      icon: Calendar,
      color: "bg-green-500",
      trend: { value: "+5 from last week", isPositive: true },
    },
    {
      title: "Total Listings Value",
      value: `$${properties
        .reduce((sum: number, p) => sum + (typeof p.price === 'string' ? parseFloat(p.price) : p.price), 0)
        .toLocaleString()}`,
      icon: DollarSign,
      color: "bg-purple-500",
    },
    {
      title: "Conversion Rate",
      value: "24%",
      icon: TrendingUp,
      color: "bg-orange-500",
      trend: { value: "+3% this month", isPositive: true },
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav
        user={user}
        onLogout={() => logoutMutation.mutate()}
        navItems={navItems}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, {user.name}
              </h1>
              <div className="flex items-center space-x-2">
                {license?.status === "approved" ? (
                  <Badge className="bg-green-500 text-white">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Verified Agent
                  </Badge>
                ) : license?.status === "pending" ? (
                  <Badge className="bg-yellow-500 text-white">
                    <Clock className="w-3 h-3 mr-1" />
                    License Pending
                  </Badge>
                ) : (
                  <Badge className="bg-red-500 text-white">License Required</Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <DashboardStats stats={stats} />

        {/* Recent Properties */}
        <DashboardSection
          title="Recent Properties"
          icon={Building2}
          action={{
            label: "Add Property",
            onClick: handleAddProperty,
            icon: Plus,
          }}
          className="mb-8"
        >
          {showPropertyForm ? (
            <PropertyForm
              property={editingProperty || undefined}
              mode={editingProperty ? "edit" : "create"}
              onSuccess={handleFormClose}
              onCancel={handleFormClose}
            />
          ) : properties.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.slice(0, 6).map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property as any}
                  showEdit
                  showDelete
                  onEdit={() => handleEditProperty(property)}
                  onDelete={() => handleDeleteProperty(property.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No properties yet</h3>
              <p className="text-gray-600 mb-4">Start by adding your first property listing</p>
              <Button onClick={handleAddProperty} className="bg-blue-500 hover:bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Property
              </Button>
            </div>
          )}
        </DashboardSection>

        {/* Upcoming Appointments */}
        <DashboardSection title="Upcoming Appointments" icon={Calendar} className="mb-8">
          {upcomingAppointments.length > 0 ? (
            <div className="space-y-4">
              {upcomingAppointments.slice(0, 5).map((appointment) => (
                <Card key={appointment.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Calendar className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{appointment.property.title}</h4>
                          <p className="text-sm text-gray-600">
                            {new Date(appointment.scheduledTime).toLocaleDateString()} at{" "}
                            {new Date(appointment.scheduledTime).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                          <p className="text-sm text-gray-500">Client: {appointment.client.name}</p>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">{appointment.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming appointments</p>
            </div>
          )}
        </DashboardSection>

        {/* License Section */}
        <DashboardSection title="License Verification" icon={Award}>
          {license ? (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          license.status === "approved"
                            ? "bg-green-500"
                            : license.status === "pending"
                            ? "bg-yellow-500"
                            : "bg-red-500"
                        }`}
                      >
                        {license.status === "approved" ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <Clock className="w-5 h-5 text-white" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          License Status:{" "}
                          {license.status === "approved"
                            ? "Verified"
                            : license.status === "pending"
                            ? "Pending Review"
                            : "Rejected"}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {license.status === "approved" && "Your license has been approved by our team"}
                          {license.status === "pending" && "Your license is being reviewed by our team"}
                          {license.status === "rejected" && "Your license application was rejected"}
                        </p>
                        {license.status === "rejected" && license.rejectionReason && (
                          <div className="mt-2 p-3 bg-red-100 border border-red-200 rounded-md">
                            <p className="text-sm font-medium text-red-800">Rejection Reason:</p>
                            <p className="text-sm text-red-700">{license.rejectionReason}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <Badge
                      className={
                        license.status === "approved"
                          ? "bg-green-500 text-white"
                          : license.status === "pending"
                          ? "bg-yellow-500 text-white"
                          : "bg-red-500 text-white"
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
                      <dt className="text-sm font-medium text-gray-500">License Number</dt>
                      <dd className="mt-1 text-sm text-gray-900">{license.licenseNumber}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Issuing Authority</dt>
                      <dd className="mt-1 text-sm text-gray-900">{license.issuingAuthority}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Issue Date</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(license.issueDate).toLocaleDateString()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Expiry Date</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {new Date(license.expiryDate).toLocaleDateString()}
                      </dd>
                    </div>
                    {license.submissionCount && license.submissionCount > 1 && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Submission Count</dt>
                        <dd className="mt-1 text-sm text-gray-900">{license.submissionCount}</dd>
                      </div>
                    )}
                  </dl>
                </CardContent>
              </Card>

              {license.status === "rejected" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Resubmit License</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      You can resubmit your license application with corrected information.
                    </p>
                    <LicenseForm onSuccess={() => window.location.reload()} isResubmission={true} />
                  </CardContent>
                </Card>
              )}
            </div>
          ) : (
            <LicenseForm onSuccess={() => window.location.reload()} />
          )}
        </DashboardSection>
      </div>
    </div>
  );
}