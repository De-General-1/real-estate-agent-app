import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PropertyWithAgent } from "@/types";
import { Eye, Trash2, Building, Home, Users, Building2, Calendar, FileCheck } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function AdminProperties() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const { data: properties = [] } = useQuery<PropertyWithAgent[]>({ queryKey: ["/api/properties"] });

  const navItems = [
    { label: "Overview", path: "/admin", icon: Home },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "License Approvals", path: "/admin/licenses", icon: FileCheck },
    { label: "Properties", path: "/admin/properties", icon: Building2 },
    { label: "Appointments", path: "/admin/appointments", icon: Calendar }
  ];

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
    <div className="min-h-screen bg-gray-50">
      <DashboardNav 
        user={user} 
        onLogout={() => logoutMutation.mutate()} 
        navItems={navItems}
      />
      
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <Building className="h-8 w-8 text-green-600" />
            <h1 className="text-3xl font-semibold text-gray-900">Property Management</h1>
          </div>
          <p className="text-gray-600">Overview of all platform properties</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white border-0 shadow-sm">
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
                {properties.map((property) => (
                  <TableRow key={property.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-gray-900">{property.title}</p>
                        <p className="text-sm text-gray-600">{property.address}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-900">{property.agent?.name || 'No Agent'}</TableCell>
                    <TableCell className="font-semibold text-gray-900">${parseFloat(property.price).toLocaleString()}</TableCell>
                    <TableCell className="text-gray-600">{property.bedrooms}</TableCell>
                    <TableCell>
                      <Badge className={property.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                        {property.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button size="sm" variant="outline">
                          <Eye className="w-3 h-3 mr-1" />
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleDeleteProperty(property.id)}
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
            {properties.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Building className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No properties found</h3>
                <p className="text-gray-600">Properties will appear here once agents start listing them.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}