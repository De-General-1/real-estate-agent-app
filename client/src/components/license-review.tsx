import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingButton } from "@/components/loading-states";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CheckCircle, XCircle, User } from "lucide-react";
import { RejectionDialog } from "./rejection-dialog";

interface License {
  id: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  status: string;
  rejectionReason?: string;
  submissionCount?: number;
  agent: {
    id: string;
    name: string;
    email: string;
  };
}

export function LicenseReview() {
  const { toast } = useToast();
  const [rejectionDialog, setRejectionDialog] = useState<{ open: boolean; licenseId: string | null }>({ open: false, licenseId: null });

  const { data: licenses = [], isLoading } = useQuery<License[]>({
    queryKey: ["/api/admin/licenses"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ licenseId, status, rejectionReason }: { licenseId: string; status: string; rejectionReason?: string }) => {
      const response = await apiRequest("PUT", `/api/admin/licenses/${licenseId}/status`, { status, rejectionReason });
      return response.json();
    },
    onSuccess: (_, { status }) => {
      toast({
        title: status === "approved" ? "License approved!" : "License rejected",
        description: status === "approved" ? "Agent can now list properties" : "Agent notified of rejection",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/licenses"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) return <div>Loading licenses...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">License Review</h2>
      
      {licenses.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p>No pending licenses to review</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {licenses.map((license) => (
            <Card key={license.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <User className="w-8 h-8" />
                    <div>
                      <CardTitle>{license.agent.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{license.agent.email}</p>
                    </div>
                  </div>
                  <Badge variant="secondary">Pending</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium">License Number</p>
                    <p className="text-sm">{license.licenseNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Issuing Authority</p>
                    <p className="text-sm">{license.issuingAuthority}</p>
                  </div>
                  {license.submissionCount && license.submissionCount > 1 && (
                    <div>
                      <p className="text-sm font-medium">Submission Count</p>
                      <p className="text-sm">{license.submissionCount}</p>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <LoadingButton
                    onClick={() => updateStatusMutation.mutate({ 
                      licenseId: license.id, 
                      status: "approved" 
                    })}
                    loading={updateStatusMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Approve
                  </LoadingButton>
                  <LoadingButton
                    onClick={() => setRejectionDialog({ open: true, licenseId: license.id })}
                    loading={updateStatusMutation.isPending}
                    variant="destructive"
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Reject
                  </LoadingButton>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      
      <RejectionDialog
        open={rejectionDialog.open}
        onOpenChange={(open) => setRejectionDialog({ open: open, licenseId: open ? rejectionDialog.licenseId : null })}
        onConfirm={(reason) => {
          if (rejectionDialog.licenseId && reason && reason.trim()) {
            updateStatusMutation.mutate({
              licenseId: rejectionDialog.licenseId,
              status: "rejected",
              rejectionReason: reason.trim()
            });
          }
        }}
        loading={updateStatusMutation.isPending}
      />
    </div>
  );
}