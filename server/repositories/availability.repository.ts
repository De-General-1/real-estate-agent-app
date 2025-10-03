import { db } from "../configuration/db";
import { availability, type Availability, type InsertAvailability } from "@shared/schema";
import { eq, and, asc } from "drizzle-orm";

export class AvailabilityRepository {
  async findByPropertyId(propertyId: string): Promise<Availability[]> {
    return await db
      .select()
      .from(availability)
      .where(and(eq(availability.propertyId, propertyId), eq(availability.isAvailable, true)))
      .orderBy(asc(availability.datetimeSlot));
  }

  async create(availabilityData: InsertAvailability): Promise<Availability> {
    const [avail] = await db.insert(availability).values(availabilityData).returning();
    return avail;
  }

  async updateAvailability(id: string, isAvailable: boolean): Promise<Availability | undefined> {
    const [avail] = await db
      .update(availability)
      .set({ isAvailable })
      .where(eq(availability.id, id))
      .returning();
    return avail || undefined;
  }
}

export const availabilityRepository = new AvailabilityRepository();