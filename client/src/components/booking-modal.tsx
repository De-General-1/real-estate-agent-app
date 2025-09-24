import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Clock } from "lucide-react";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: any;
}

export default function BookingModal({ isOpen, onClose, property }: BookingModalProps) {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");

  const createAppointmentMutation = useMutation({
    mutationFn: async (appointmentData: any) => {
      const res = await apiRequest("POST", "/api/appointments", appointmentData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      toast({
        title: "Showing booked successfully",
        description: "Your appointment has been scheduled. The agent will contact you to confirm.",
      });
      onClose();
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Booking failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedDate("");
    setSelectedTime("");
    setNotes("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Missing information",
        description: "Please select both a date and time for your showing.",
        variant: "destructive",
      });
      return;
    }

    const scheduledTime = new Date(`${selectedDate}T${selectedTime}`);
    
    createAppointmentMutation.mutate({
      propertyId: property.id,
      agentId: property.agentId,
      scheduledTime: scheduledTime.toISOString(),
      notes: notes.trim() || undefined,
    });
  };

  const availableTimes = [
    "09:00",
    "11:00", 
    "14:00",
    "16:00",
    "18:00"
  ];

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="booking-modal">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Book a Showing
          </DialogTitle>
        </DialogHeader>
        
        {property && (
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <h4 className="font-medium text-foreground">{property.title}</h4>
            <p className="text-sm text-muted-foreground">{property.address}</p>
            <p className="text-sm text-muted-foreground">Agent: {property.agent?.name}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Select Date</Label>
            <Input
              id="date"
              type="date"
              min={getTomorrowDate()}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              required
              data-testid="input-booking-date"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Select Time</Label>
            <div className="grid grid-cols-3 gap-2">
              {availableTimes.map((time) => (
                <Button
                  key={time}
                  type="button"
                  variant={selectedTime === time ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTime(time)}
                  data-testid={`button-time-${time}`}
                >
                  <Clock className="w-3 h-3 mr-1" />
                  {new Date(`2000-01-01T${time}`).toLocaleTimeString([], { 
                    hour: 'numeric', 
                    minute: '2-digit' 
                  })}
                </Button>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Any specific requirements or questions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              data-testid="textarea-booking-notes"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1"
              onClick={onClose}
              data-testid="button-cancel-booking"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1"
              disabled={createAppointmentMutation.isPending}
              data-testid="button-confirm-booking"
            >
              {createAppointmentMutation.isPending ? "Booking..." : "Book Showing"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
