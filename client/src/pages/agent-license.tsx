import { useQuery } from "@tanstack/react-query";
import { LicenseForm } from "@/components/license-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileCheck, Calendar, Building2, AlertCircle, Star, Shield, Home, CalendarDays, Award } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import DashboardNav from "@/components/dashboard-nav";
import { License } from "@/types/license";

export function AgentLicense() {
  const [showResubmitForm, setShowResubmitForm] = useState(false);
  const { user, logoutMutation } = useAuth();
  const { data: license, isLoading } = useQuery<License>({ queryKey: ["/api/license"] });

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
            <p className="text-gray-600">Loading license information...</p>
          </div>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved": return <Badge variant="default">Approved</Badge>;
      case "pending": return <Badge variant="secondary">Under Review</Badge>;
      case "rejected": return <Badge variant="destructive">Rejected</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved": return <FileCheck className="h-5 w-5 text-green-600" />;
      case "pending": return <Calendar className="h-5 w-5 text-yellow-600" />;
      case "rejected": return <AlertCircle className="h-5 w-5 text-red-600" />;
      default: return <FileCheck className="h-5 w-5 text-gray-600" />;
    }
  };

  if (!license) {
    return (
      <div className="min-h-screen bg-gray-50">
        <DashboardNav 
          user={user} 
          onLogout={() => logoutMutation.mutate()} 
          navItems={navItems}
        />
        
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-semibold text-gray-900 mb-2">License Verification</h1>
            <p className="text-gray-600">Submit your real estate license for verification</p>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-amber-200 bg-amber-50 mb-8">
            <CardHeader>
              <CardTitle className="text-amber-800 flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                License Required
              </CardTitle>
              <CardDescription className="text-amber-700">
                You need to submit your real estate license to start listing properties and earning on GO SHOW.
              </CardDescription>
            </CardHeader>
          </Card>

          <LicenseForm />
        </div>
      </div>
    );
  }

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
            <h1 className="text-3xl font-semibold text-gray-900">License Verification</h1>
            {license?.status === "approved" && (
              <Badge className="bg-green-100 text-green-800 border-green-200">
                <Star className="w-3 h-3 mr-1" />
                Verified Host
              </Badge>
            )}
          </div>
          <p className="text-gray-600">Your real estate license status and information</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        <Card className="bg-white border-0 shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  license.status === "approved" ? "bg-green-100" :
                  license.status === "pending" ? "bg-yellow-100" : "bg-red-100"
                }`}>
                  {getStatusIcon(license.status)}
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">License Status</CardTitle>
                  <CardDescription className="text-gray-600">Current verification status</CardDescription>
                </div>
              </div>
              {getStatusBadge(license.status)}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">License Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">License Number:</span>
                    <span className="font-mono text-gray-900">{license.licenseNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Issuing Authority:</span>
                    <span className="text-gray-900">{license.issuingAuthority}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Issue Date:</span>
                    <span className="text-gray-900">{format(new Date(license.issueDate), "PPP")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expiry Date:</span>
                    <span className="text-gray-900">{format(new Date(license.expiryDate), "PPP")}</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Submission Details</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Submitted:</span>
                    <span className="text-gray-900">{format(new Date(license.createdAt), "PPP")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Submission Count:</span>
                    <span className="text-gray-900">{license.submissionCount}</span>
                  </div>
                  {license.documentPath && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Document:</span>
                      <span className="text-green-600 font-medium">✓ Uploaded</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      {license.status === "approved" && (
        <Card className="border-green-500">
          <CardHeader>
            <CardTitle className="text-green-600 flex items-center">
              <Building2 className="h-5 w-5 mr-2" />
              License Approved
            </CardTitle>
            <CardDescription>
              Congratulations! Your license has been verified. You can now create property listings.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {license.status === "pending" && (
        <Card className="border-yellow-500">
          <CardHeader>
            <CardTitle className="text-yellow-600 flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Under Review
            </CardTitle>
            <CardDescription>
              Your license is currently being reviewed by our team. You'll be notified once the review is complete.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {license.status === "rejected" && (
        <div className="space-y-4">
          <Card className="border-red-500">
            <CardHeader>
              <CardTitle className="text-red-600 flex items-center">
                <AlertCircle className="h-5 w-5 mr-2" />
                License Rejected
              </CardTitle>
              <CardDescription>
                Your license submission was rejected. Please review the feedback and resubmit.
              </CardDescription>
            </CardHeader>
            {license.rejectionReason && (
              <CardContent>
                <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                  <h4 className="font-semibold text-red-800 mb-2">Rejection Reason:</h4>
                  <p className="text-red-700">{license.rejectionReason}</p>
                </div>
              </CardContent>
            )}
          </Card>

          <div className="flex justify-center">
            <Button onClick={() => setShowResubmitForm(!showResubmitForm)}>
              {showResubmitForm ? "Cancel" : "Resubmit License"}
            </Button>
          </div>

          {showResubmitForm && (
            <LicenseForm 
              isResubmission={true} 
              onSuccess={() => setShowResubmitForm(false)} 
            />
          )}
        </div>
      )}
      </div>
    </div>
  );
}