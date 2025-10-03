export interface Appointment {
  id: string;
  clientId: string;
  propertyId: string;
  agentId: string;
  scheduledTime: Date;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
}

// Extended appointment with populated relations for admin views
export interface AppointmentWithDetails extends Appointment {
  property: {
    id: string;
    title: string;
    address: string;
  };
  client: {
    id: string;
    name: string;
    email: string;
  };
  agent: {
    id: string;
    name: string;
    email: string;
  };
}