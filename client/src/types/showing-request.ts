export type ShowingRequestType = 'pay-per-showing' | 'commit-to-agent';

export type ShowingRequestStatus = 'pending' | 'accepted' | 'declined' | 'completed' | 'cancelled';

export interface ShowingRequestPricing {
  amount: number;
  currency: string;
  paymentMethod?: string;
  description?: string;
}

export interface ShowingRequest {
  id: string;
  propertyId: string;
  clientId: string;
  agentId: string;
  type: ShowingRequestType;
  status: ShowingRequestStatus;
  requestedDate: Date;
  message?: string;
  pricing?: ShowingRequestPricing;
  agentResponse?: string;
  createdAt: Date;
  updatedAt?: Date;
  property?: any; // Will be populated with property details
  client?: any;   // Will be populated with client details
  agent?: any;    // Will be populated with agent details
}

export interface AgentPricingConfig {
  payPerShowing: {
    enabled: boolean;
    price: number;
    currency: string;
    description?: string;
  };
  commitmentPlan: {
    enabled: boolean;
    monthlyPrice: number;
    currency: string;
    benefits: string[];
    minimumCommitment?: number; // months
    description?: string;
  };
}

export interface ShowingRequestFormData {
  type: ShowingRequestType;
  requestedDate: string;
  message?: string;
  preferredTime?: string;
}