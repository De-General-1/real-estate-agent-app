import { availabilityRepository } from "../repositories/availability.repository";
import { type InsertAvailability, type Availability } from "@shared/schema";

export class AvailabilityService {
  async getAvailabilityByProperty(propertyId: string): Promise<Availability[]> {
    return await availabilityRepository.findByPropertyId(propertyId);
  }

  async createAvailability(availabilityData: InsertAvailability): Promise<Availability> {
    return await availabilityRepository.create(availabilityData);
  }

  async updateAvailability(id: string, isAvailable: boolean): Promise<Availability | undefined> {
    return await availabilityRepository.updateAvailability(id, isAvailable);
  }
}

export const availabilityService = new AvailabilityService();