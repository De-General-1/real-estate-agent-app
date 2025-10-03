import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, CheckCircle, X, Shield, Home, Users, Building2, Calendar, FileCheck } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { RejectionDialog } from "@/components/rejection-dialog";
import { LicenseWithAgent } from "@/types/license";

export function AdminLicenses() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [rejectionDialog, setRejectionDialog] = useState<{ open: boolean; licenseId: string | null }>({ open: false, licenseId: null });

  const navItems = [
    { label: "Overview", path: "/admin", icon: Home },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "License Approvals", path: "/admin/licenses", icon: FileCheck },
    { label: "Properties", path: "/admin/properties", icon: Building2 },
    { label: "Appointments", path: "/admin/appointments", icon: Calendar }
  ];

  const { data: pendingLicenses = [] } = useQuery<LicenseWithAgent[]>({ queryKey: ["/api/admin/licenses"] });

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

  const handleLicenseApproval = (licenseId: string, status: "approved" | "rejected") => {
    if (status === "rejected") {
      setRejectionDialog({ open: true, licenseId });
    } else {
      updateLicenseStatusMutation.mutate({ id: licenseId, status });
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
            <Shield className="h-8 w-8 text-purple-600" />
            <h1 className="text-3xl font-semibold text-gray-900">License Approvals</h1>
          </div>
          <p className="text-gray-600">Review and approve agent license applications</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white border-0 shadow-sm">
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
                {pendingLicenses.map((license) => (
                  <TableRow key={license.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-purple-600">
                            {license.agent.name.split(' ').map((n) => n[0]).join('')}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{license.agent.name}</p>
                          <p className="text-sm text-gray-600">{license.agent.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-gray-900">{license.licenseNumber}</TableCell>
                    <TableCell className="text-gray-600">{license.issuingAuthority}</TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-100 text-yellow-800">
                        {license.status}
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
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleLicenseApproval(license.id, "approved")}
                          disabled={updateLicenseStatusMutation.isPending}
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleLicenseApproval(license.id, "rejected")}
                          disabled={updateLicenseStatusMutation.isPending}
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
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No pending license reviews</h3>
                <p className="text-gray-600">All agent licenses have been processed.</p>
              </div>
            )}
          </CardContent>
        </Card>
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