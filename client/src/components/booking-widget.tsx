import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, Clock, Video, MapPin, AlertCircle } from "lucide-react";

interface BookingWidgetProps {
  propertyId: string;
  onBooking: () => void;
}

export default function BookingWidget({ propertyId, onBooking }: BookingWidgetProps) {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState("");
  const [tourType, setTourType] = useState("");

  const availableTimes = [
    "9:00 AM", "10:00 AM", "11:00 AM", "1:00 PM", 
    "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
  ];

  const isBookingReady = selectedDate && selectedTime && tourType;

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="flex items-center">
          <CalendarIcon className="w-5 h-5 mr-2" />
          Book a Showing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Booking Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start">
            <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 mr-2" />
            <div className="text-sm">
              <p className="text-blue-800 font-medium">ID verification required</p>
              <p className="text-blue-600">You'll need to verify your identity before booking</p>
            </div>
          </div>
        </div>

        {/* Next Available Slot */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="flex items-center">
            <Clock className="w-4 h-4 text-green-600 mr-2" />
            <div className="text-sm">
              <p className="text-green-800 font-medium">Next available: Today, 3:00 PM</p>
            </div>
          </div>
        </div>

        {/* Calendar */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Select Date</label>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={(date) => date < new Date()}
            className="rounded-md border"
          />
        </div>

        {/* Time Selection */}
        {selectedDate && (
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">Available Times</label>
            <Select value={selectedTime} onValueChange={setSelectedTime}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a time" />
              </SelectTrigger>
              <SelectContent>
                {availableTimes.map((time) => (
                  <SelectItem key={time} value={time}>
                    {time}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Tour Type */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Tour Type</label>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={tourType === "in-person" ? "default" : "outline"}
              onClick={() => setTourType("in-person")}
              className="justify-start"
            >
              <MapPin className="w-4 h-4 mr-2" />
              In-person
            </Button>
            <Button
              variant={tourType === "virtual" ? "default" : "outline"}
              onClick={() => setTourType("virtual")}
              className="justify-start"
            >
              <Video className="w-4 h-4 mr-2" />
              Virtual
            </Button>
          </div>
        </div>

        {/* Booking Summary */}
        {isBookingReady && (
          <div className="bg-gray-50 rounded-lg p-3">
            <h4 className="font-medium text-gray-900 mb-2">Booking Summary</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Date: {selectedDate?.toLocaleDateString()}</p>
              <p>Time: {selectedTime}</p>
              <p>Type: {tourType === "in-person" ? "In-person tour" : "Virtual tour"}</p>
            </div>
          </div>
        )}

        {/* Book Button */}
        <Button 
          className="w-full bg-rose-500 hover:bg-rose-600 text-white"
          disabled={!isBookingReady}
          onClick={onBooking}
        >
          {isBookingReady ? "Book Showing" : "Select date and time"}
        </Button>

        <p className="text-xs text-gray-500 text-center">
          You won't be charged yet. Free cancellation up to 24 hours before your showing.
        </p>
      </CardContent>
    </Card>
  );
}