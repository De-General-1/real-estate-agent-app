import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MessageCircle, Mail, ExternalLink } from "lucide-react";

interface Agent {
  id: string;
  name: string;
  email: string;
}

interface AgentProfileProps {
  agent?: Agent;
}

export default function AgentProfile({ agent }: AgentProfileProps) {
  if (!agent) return null;

  return (
    <Card className="sticky top-24">
      <CardContent className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <img 
            src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face"
            alt={agent.name}
            className="w-12 h-12 rounded-full object-cover"
          />
          <div>
            <h3 className="font-semibold text-gray-900">{agent.name}</h3>
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
              <span className="text-sm font-medium">4.9</span>
              <span className="text-sm text-gray-500 ml-1">(120 reviews)</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge className="bg-green-100 text-green-800">Verified Agent</Badge>
          <Badge className="bg-blue-100 text-blue-800">License #12345</Badge>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          10+ years in NYC real estate. Specializing in luxury condos and investment properties. 
          Committed to helping clients find their perfect home.
        </p>

        <div className="space-y-2 mb-4">
          <Button variant="outline" className="w-full justify-start">
            <MessageCircle className="w-4 h-4 mr-2" />
            Message Agent
          </Button>
          <Button variant="outline" className="w-full justify-start">
            <Mail className="w-4 h-4 mr-2" />
            Contact via Email
          </Button>
        </div>

        <Button variant="ghost" className="w-full text-sm text-gray-600">
          <ExternalLink className="w-4 h-4 mr-2" />
          View Full Profile
        </Button>

        <div className="mt-4 pt-4 border-t border-gray-200">
          <h4 className="font-medium text-gray-900 mb-2">Recent Reviews</h4>
          <div className="space-y-3">
            <div className="text-sm">
              <div className="flex items-center mb-1">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-yellow-400 fill-current" />
                  ))}
                </div>
                <span className="ml-2 text-gray-500">Sarah M.</span>
              </div>
              <p className="text-gray-600">"Excellent service, very professional and knowledgeable."</p>
            </div>
            <div className="text-sm">
              <div className="flex items-center mb-1">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 text-yellow-400 fill-current" />
                  ))}
                </div>
                <span className="ml-2 text-gray-500">Mike R.</span>
              </div>
              <p className="text-gray-600">"Made the buying process smooth and stress-free."</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}