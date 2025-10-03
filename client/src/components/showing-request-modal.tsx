import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, CreditCard, UserCheck, Star, Check, ArrowRight } from "lucide-react";
import { ShowingRequestType, ShowingRequestFormData } from "@/types/showing-request";

interface ShowingRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: any;
  onSubmit: (data: ShowingRequestFormData) => void;
}

export function ShowingRequestModal({ isOpen, onClose, property, onSubmit }: ShowingRequestModalProps) {
  const [selectedType, setSelectedType] = useState<ShowingRequestType | null>(null);
  const [formData, setFormData] = useState<Partial<ShowingRequestFormData>>({
    requestedDate: "",
    message: "",
    preferredTime: ""
  });

  // Mock pricing data - will come from API later
  const agentPricing = {
    payPerShowing: {
      enabled: true,
      price: 50,
      currency: "USD",
      description: "One-time payment for this property viewing"
    },
    commitmentPlan: {
      enabled: true,
      monthlyPrice: 200,
      currency: "USD",
      benefits: [
        "Unlimited property viewings",
        "Priority scheduling",
        "Market insights & reports",
        "Negotiation support",
        "Dedicated agent support"
      ],
      minimumCommitment: 3,
      description: "Monthly commitment for comprehensive real estate services"
    }
  };

  const handleSubmit = () => {
    if (!selectedType || !formData.requestedDate) return;
    
    onSubmit({
      type: selectedType,
      requestedDate: formData.requestedDate,
      message: formData.message,
      preferredTime: formData.preferredTime
    });
    
    // Reset form
    setSelectedType(null);
    setFormData({ requestedDate: "", message: "", preferredTime: "" });
    onClose();
  };

  const TypeSelectionCard = ({ 
    type, 
    title, 
    price, 
    description, 
    benefits, 
    isSelected, 
    onSelect 
  }: {
    type: ShowingRequestType;
    title: string;
    price: string;
    description: string;
    benefits: string[];
    isSelected: boolean;
    onSelect: () => void;
  }) => (
    <Card 
      className={`cursor-pointer transition-all ${
        isSelected 
          ? 'ring-2 ring-rose-500 bg-rose-50 border-rose-200' 
          : 'hover:shadow-md border-gray-200'
      }`}
      onClick={onSelect}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          {isSelected && <Check className="h-5 w-5 text-rose-600" />}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-gray-900">{price}</span>
          {type === 'commit-to-agent' && (
            <Badge variant="secondary">3 month minimum</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 text-sm mb-3">{description}</p>
        <ul className="space-y-1">
          {benefits.map((benefit, index) => (
            <li key={index} className="flex items-center text-sm text-gray-700">
              <Check className="h-3 w-3 text-green-600 mr-2 flex-shrink-0" />
              {benefit}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Request Property Showing</DialogTitle>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span>{property?.title}</span>
            <span>•</span>
            <span>{property?.address}</span>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Step 1: Choose Request Type */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Choose Your Showing Option</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <TypeSelectionCard
                type="pay-per-showing"
                title="Pay Per Showing"
                price="$50"
                description="Perfect for viewing individual properties"
                benefits={[
                  "Single property viewing",
                  "Flexible scheduling",
                  "No commitment required",
                  "Professional agent guidance"
                ]}
                isSelected={selectedType === 'pay-per-showing'}
                onSelect={() => setSelectedType('pay-per-showing')}
              />
              
              <TypeSelectionCard
                type="commit-to-agent"
                title="Commit to Agent"
                price="$200/month"
                description="Comprehensive real estate partnership"
                benefits={agentPricing.commitmentPlan.benefits}
                isSelected={selectedType === 'commit-to-agent'}
                onSelect={() => setSelectedType('commit-to-agent')}
              />
            </div>
          </div>

          {/* Step 2: Scheduling Details */}
          {selectedType && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Scheduling Details</h3>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Preferred Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.requestedDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, requestedDate: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="time">Preferred Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={formData.preferredTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, preferredTime: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Message to Agent (Optional)</Label>
                <Textarea
                  id="message"
                  placeholder="Any specific requirements or questions about the property..."
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Agent Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="font-semibold text-blue-600">
                  {property?.agent?.name?.split(' ').map((n: string) => n[0]).join('') || 'AG'}
                </span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{property?.agent?.name || 'Agent Name'}</p>
                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">4.9 • 127 reviews</span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!selectedType || !formData.requestedDate}
              className="bg-rose-500 hover:bg-rose-600 text-white"
            >
              Send Request
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}