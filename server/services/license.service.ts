import { licenseRepository } from "../repositories/license.repository";
import { type License, type User } from "@shared/schema";

export interface LicenseSubmissionData {
  agentId: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: Date;
  expiryDate: Date;
  documentPath?: string | null;
}

export class LicenseService {
  async getLicenseByAgent(agentId: string): Promise<License | undefined> {
    return await licenseRepository.findByAgentId(agentId);
  }

  async submitLicense(licenseData: LicenseSubmissionData): Promise<License> {
    // Validate license expiry
    if (licenseData.expiryDate < new Date()) {
      throw new Error("Cannot submit expired license");
    }
    
    return await licenseRepository.create(licenseData as any);
  }

  async updateLicenseStatus(id: string, status: "pending" | "approved" | "rejected", rejectionReason?: string): Promise<License | undefined> {
    if (status === "rejected" && (!rejectionReason || rejectionReason.trim() === "")) {
      throw new Error("Rejection reason is required");
    }
    return await licenseRepository.updateStatus(id, status, rejectionReason);
  }

  async getPendingLicenses(): Promise<(License & { agent: User })[]> {
    return await licenseRepository.findPending();
  }
}

export const licenseService = new LicenseService();