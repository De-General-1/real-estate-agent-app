import { propertyRepository, type PropertySearchFilters } from "../repositories/property.repository";
import { licenseRepository } from "../repositories/license.repository";
import { propertyImageService } from "./property-image.service";
import { propertyStatusService } from "./property-status.service";
import { type InsertProperty, type Property, type User, type PropertyImage, type PropertyStatus } from "@shared/schema";

export interface PropertySearchResult {
  properties: (Property & { agent: User; images: PropertyImage[] })[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class PropertyService {
  async getAllProperties(): Promise<(Property & { agent: User; images: PropertyImage[] })[]> {
    return await propertyRepository.findAll();
  }

  async searchProperties(filters: PropertySearchFilters): Promise<PropertySearchResult> {
    const page = Math.max(1, Math.floor((filters.offset || 0) / (filters.limit || 10)) + 1);
    const limit = filters.limit || 10;
    
    const [properties, total] = await Promise.all([
      propertyRepository.search(filters),
      propertyRepository.count(filters)
    ]);

    return {
      properties,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getPropertyById(id: string): Promise<(Property & { agent: User; images: PropertyImage[] }) | undefined> {
    return await propertyRepository.findById(id);
  }

  async getPropertiesByAgent(agentId: string, status?: PropertyStatus[]): Promise<Property[]> {
    if (status) {
      // Use search with agent filter and status filter
      const filters: PropertySearchFilters = {
        status,
        includeInactive: true // Agents can see their inactive properties
      };
      const results = await propertyRepository.search(filters);
      return results.filter(p => p.agentId === agentId);
    }
    return await propertyRepository.findByAgentId(agentId);
  }

  async createProperty(propertyData: InsertProperty, agentId: string): Promise<Property> {
    // Verify agent has approved license
    const license = await licenseRepository.findByAgentId(agentId);
    if (!license || license.status !== "approved") {
      throw new Error("Approved license required to create properties");
    }

    // Create property with default 'draft' status
    const property = await propertyRepository.create({
      ...propertyData,
      agentId,
      status: "draft",
      statusChangedBy: agentId
    });

    return property;
  }

  async updateProperty(id: string, updateData: Partial<InsertProperty>): Promise<Property | undefined> {
    return await propertyRepository.update(id, updateData);
  }

  async deleteProperty(id: string, deletedBy: string): Promise<boolean> {
    // Change status to withdrawn first (for audit trail)
    try {
      await propertyStatusService.changePropertyStatus(id, "withdrawn", deletedBy, "Property deleted");
    } catch (error) {
      // If status change fails, continue with deletion
      console.warn("Failed to update status before deletion:", error);
    }
    
    // Delete all images
    await propertyImageService.deleteAllPropertyImages(id);
    return await propertyRepository.softDelete(id);
  }

  async canBookAppointment(propertyId: string): Promise<{ canBook: boolean; reason?: string }> {
    const property = await this.getPropertyById(propertyId);
    if (!property) {
      return { canBook: false, reason: "Property not found" };
    }

    const statusInfo = propertyStatusService.getStatusDisplayInfo(property.status);
    if (!statusInfo.allowBookings) {
      return { canBook: false, reason: `Property is ${statusInfo.label.toLowerCase()} and not available for bookings` };
    }

    return { canBook: true };
  }
}

export const propertyService = new PropertyService();