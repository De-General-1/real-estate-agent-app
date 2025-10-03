import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ShowingRequestStatusBadge } from "@/components/showing-request-status-badge";
import { Calendar, Clock, MapPin, User, DollarSign, MessageSquare, Check, X } from "lucide-react";
import { ShowingRequest, ShowingRequestStatus } from "@/types/showing-request";
import { useToast } from "@/hooks/use-toast";

export function AgentShowingRequests() {
  const { user, logoutMutation } = useAuth();
  const { toast } = useToast();
  const [responseMessage, setResponseMessage] = useState<{ [key: string]: string }>({});

  // Mock data - will come from API later
  const [showingRequests, setShowingRequests] = useState<ShowingRequest[]>([
    {
      id: "1",
      propertyId: "prop1",
      clientId: "client1",
      agentId: user?.id || "agent1",
      type: "pay-per-showing",
      status: "pending",
      requestedDate: new Date("2024-01-15"),
      message: "I'm very interested in this property and would like to schedule a viewing at your earliest convenience.",
      createdAt: new Date("2024-01-10"),
      property: {
        id: "prop1",
        title: "Modern Downtown Condo",
        address: "123 Main St, Downtown",
        price: 450000,
        imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400"
      },
      client: {
        id: "client1",
        name: "Sarah Johnson",
        email: "sarah.johnson@email.com"
      },
      pricing: {
        amount: 50,
        currency: "USD",
        description: "One-time showing fee"
      }
    },
    {
      id: "2",
      propertyId: "prop2",
      clientId: "client2",
      agentId: user?.id || "agent1",
      type: "commit-to-agent",
      status: "pending",
      requestedDate: new Date("2024-01-18"),
      message: "Looking for a long-term partnership. I'm actively house hunting and would like to work exclusively with you.",
      createdAt: new Date("2024-01-12"),
      property: {
        id: "prop2",
        title: "Luxury Family Home",
        address: "456 Oak Avenue, Suburbs",
        price: 750000,
        imageUrl: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400"
      },
      client: {
        id: "client2",
        name: "Michael Chen",
        email: "michael.chen@email.com"
      },
      pricing: {
        amount: 200,
        currency: "USD",
        description: "Monthly commitment fee"
      }
    }
  ]);

  const handleRequestAction = (requestId: string, action: 'accept' | 'decline') => {
    const newStatus: ShowingRequestStatus = action === 'accept' ? 'accepted' : 'declined';
    
    setShowingRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: newStatus, agentResponse: responseMessage[requestId] || '' }
          : req
      )
    );

    toast({
      title: `Request ${action}ed`,
      description: `The showing request has been ${action}ed successfully.`,
    });

    // Clear response message
    setResponseMessage(prev => ({ ...prev, [requestId]: '' }));
  };

  const pendingRequests = showingRequests.filter(req => req.status === 'pending');
  const processedRequests = showingRequests.filter(req => req.status !== 'pending');

  const RequestCard = ({ request }: { request: ShowingRequest }) => (
    <Card className="bg-white border-0 shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{request.property?.title}</h3>
              <ShowingRequestStatusBadge status={request.status} size="sm" />
            </div>
            <div className="flex items-center text-gray-600 mb-2">
              <MapPin className="h-4 w-4 mr-1" />
              <span className="text-sm">{request.property?.address}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-gray-900">
              ${request.pricing?.amount}
              {request.type === 'commit-to-agent' && <span className="text-sm font-normal">/month</span>}
            </p>
            <Badge className={request.type === 'pay-per-showing' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'}>
              {request.type === 'pay-per-showing' ? 'Pay per showing' : 'Monthly commitment'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Client Info */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-blue-600">
                {request.client?.name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{request.client?.name}</p>
              <p className="text-sm text-gray-600">{request.client?.email}</p>
            </div>
          </div>

          {/* Request Details */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center text-gray-600">
              <Calendar className="h-4 w-4 mr-2" />
              Requested: {request.requestedDate.toLocaleDateString()}
            </div>
            <div className="flex items-center text-gray-600">
              <Clock className="h-4 w-4 mr-2" />
              Submitted: {request.createdAt.toLocaleDateString()}
            </div>
          </div>

          {/* Client Message */}
          {request.message && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex items-start gap-2">
                <MessageSquare className="h-4 w-4 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-900">Client Message:</p>
                  <p className="text-sm text-blue-800">{request.message}</p>
                </div>
              </div>
            </div>
          )}

          {/* Agent Response (for processed requests) */}
          {request.status !== 'pending' && request.agentResponse && (
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="flex items-start gap-2">
                <MessageSquare className="h-4 w-4 text-green-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-green-900">Your Response:</p>
                  <p className="text-sm text-green-800">{request.agentResponse}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons (for pending requests) */}
          {request.status === 'pending' && (
            <div className="space-y-3 pt-3 border-t">
              <Textarea
                placeholder="Add a response message (optional)..."
                value={responseMessage[request.id] || ''}
                onChange={(e) => setResponseMessage(prev => ({ ...prev, [request.id]: e.target.value }))}
                rows={2}
              />
              <div className="flex gap-3">
                <Button
                  onClick={() => handleRequestAction(request.id, 'accept')}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Check className="h-4 w-4 mr-2" />
                  Accept Request
                </Button>
                <Button
                  onClick={() => handleRequestAction(request.id, 'decline')}
                  variant="outline"
                  className="flex-1 border-red-300 text-red-700 hover:bg-red-50"
                >
                  <X className="h-4 w-4 mr-2" />
                  Decline
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={() => logoutMutation.mutate()} />
      
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="h-8 w-8 text-rose-600" />
            <h1 className="text-3xl font-semibold text-gray-900">Showing Requests</h1>
            {pendingRequests.length > 0 && (
              <Badge className="bg-red-100 text-red-800 border-red-200">
                {pendingRequests.length} pending
              </Badge>
            )}
          </div>
          <p className="text-gray-600">Manage incoming property showing requests</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Pending Requests */}
        {pendingRequests.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Pending Requests</h2>
            <div className="grid gap-6 lg:grid-cols-2">
              {pendingRequests.map(request => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          </div>
        )}

        {/* Processed Requests */}
        {processedRequests.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
            <div className="grid gap-6 lg:grid-cols-2">
              {processedRequests.map(request => (
                <RequestCard key={request.id} request={request} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {showingRequests.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No showing requests yet</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Showing requests from clients will appear here. Make sure your properties are listed to start receiving requests.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}