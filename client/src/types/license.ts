export interface License {
  id: string;
  agentId: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: Date;
  expiryDate: Date;
  status: 'pending' | 'approved' | 'rejected';
  documentPath?: string;
  rejectionReason?: string;
  submissionCount: number;
  createdAt: Date;
}

// Extended license with agent details for admin views
export interface LicenseWithAgent extends License {
  agent: {
    id: string;
    name: string;
    email: string;
  };
}