import { db } from "../configuration/db";
import { licenses, users, type License, type User } from "@shared/schema";
import { eq, asc } from "drizzle-orm";

export class LicenseRepository {
  async findByAgentId(agentId: string): Promise<License | undefined> {
    const [license] = await db.select().from(licenses).where(eq(licenses.agentId, agentId));
    return license || undefined;
  }

  async create(licenseData: any): Promise<License> {
    try {
      const existingLicense = await this.findByAgentId(licenseData.agentId);
      const submissionCount = existingLicense ? (existingLicense.submissionCount || 0) + 1 : 1;
      
      if (existingLicense) {
        // Update existing license (resubmission)
        const [license] = await db
          .update(licenses)
          .set({
            ...licenseData,
            submissionCount,
            status: "pending",
            rejectionReason: null
          })
          .where(eq(licenses.id, existingLicense.id))
          .returning();
        return license;
      } else {
        // Create new license
        const [license] = await db
          .insert(licenses)
          .values({ ...licenseData, submissionCount })
          .returning();
        return license;
      }
    } catch (error: any) {
      if (error.code === '23505') { // PostgreSQL unique violation
        throw new Error('License number already exists');
      }
      throw error;
    }
  }

  async updateStatus(id: string, status: "pending" | "approved" | "rejected", rejectionReason?: string): Promise<License | undefined> {
    const updateData: any = { status };
    if (status === "rejected" && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }
    
    const [license] = await db
      .update(licenses)
      .set(updateData)
      .where(eq(licenses.id, id))
      .returning();
    return license || undefined;
  }

  async findPending(): Promise<(License & { agent: User })[]> {
    const results = await db
      .select({
        id: licenses.id,
        agentId: licenses.agentId,
        licenseNumber: licenses.licenseNumber,
        issuingAuthority: licenses.issuingAuthority,
        issueDate: licenses.issueDate,
        expiryDate: licenses.expiryDate,
        status: licenses.status,
        documentPath: licenses.documentPath,
        createdAt: licenses.createdAt,
        agent: users
      })
      .from(licenses)
      .innerJoin(users, eq(licenses.agentId, users.id))
      .where(eq(licenses.status, "pending"))
      .orderBy(asc(licenses.createdAt));
    
    return results as (License & { agent: User })[];
  }
}

export const licenseRepository = new LicenseRepository();