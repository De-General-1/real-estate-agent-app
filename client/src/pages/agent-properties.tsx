import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PropertyForm } from "@/components/property-form";
import DashboardNav from "@/components/dashboard-nav";
import DashboardSection from "@/components/dashboard-section";
import PropertyCard from "@/components/property-card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PropertyWithAgent, ViewMode } from "@/types";
import { License } from "@/types/license";
import { Plus, Building2, Home, CalendarDays, Award, Grid3X3, List } from "lucide-react";

export function AgentProperties() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [showPropertyForm, setShowPropertyForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<PropertyWithAgent | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({
    queryKey: ["/api/agent/properties"],
  });

  const { data: license } = useQuery<License>({
    queryKey: ["/api/license"],
  });

  const navItems = [
    { label: "Overview", path: "/agent", icon: Home },
    { label: "Properties", path: "/agent/properties", icon: Building2 },
    { label: "Appointments", path: "/agent/appointments", icon: CalendarDays },
    { label: "License", path: "/agent/license", icon: Award }
  ];

  const isLicenseApproved = license?.status === "approved";

  const handleAddProperty = () => {
    if (!isLicenseApproved) {
      toast({
        title: "License Required",
        description: "You need an approved license to create properties.",
        variant: "destructive",
      });
      return;
    }
    setEditingProperty(null);
    setShowPropertyForm(true);
  };

  const handleEditProperty = (property: PropertyWithAgent) => {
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



  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        navItems={navItems}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Properties</h1>
            <p className="text-gray-600">Manage and track your property listings</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-r-none"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-l-none border-l"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <DashboardSection 
          title="All Properties" 
          icon={Building2}
          action={{
            label: "Add Property",
            onClick: handleAddProperty,
            icon: Plus
          }}
        >
          {properties.length > 0 ? (
            <div className={viewMode === 'grid' 
              ? "grid md:grid-cols-2 lg:grid-cols-3 gap-6" 
              : "space-y-4"
            }>
              {properties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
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
              <p className="text-gray-600 mb-4">
                Start by adding your first property listing
              </p>
              <Button onClick={handleAddProperty} className="bg-blue-500 hover:bg-blue-600">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Property
              </Button>
            </div>
          )}
        </DashboardSection>
      </div>

      {/* Property Form Modal */}
      <Dialog open={showPropertyForm} onOpenChange={(open) => !open && handleFormClose()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingProperty ? "Edit Property" : "Add New Property"}</DialogTitle>
          </DialogHeader>
          <PropertyForm
            property={editingProperty}
            onSuccess={handleFormClose}
            onCancel={handleFormClose}
            mode={editingProperty ? "edit" : "create"}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}