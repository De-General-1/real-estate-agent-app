import { db } from "../configuration/db";
import { propertyStatusHistory, users, type PropertyStatusHistory, type InsertPropertyStatusHistory, type User } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export class PropertyStatusHistoryRepository {
  async create(historyData: InsertPropertyStatusHistory): Promise<PropertyStatusHistory> {
    const [history] = await db.insert(propertyStatusHistory).values(historyData).returning();
    return history;
  }

  async findByPropertyId(propertyId: string): Promise<(PropertyStatusHistory & { changedByUser: User })[]> {
    const results = await db
      .select({
        id: propertyStatusHistory.id,
        propertyId: propertyStatusHistory.propertyId,
        oldStatus: propertyStatusHistory.oldStatus,
        newStatus: propertyStatusHistory.newStatus,
        changedBy: propertyStatusHistory.changedBy,
        reason: propertyStatusHistory.reason,
        createdAt: propertyStatusHistory.createdAt,
        changedByUser: users
      })
      .from(propertyStatusHistory)
      .innerJoin(users, eq(propertyStatusHistory.changedBy, users.id))
      .where(eq(propertyStatusHistory.propertyId, propertyId))
      .orderBy(desc(propertyStatusHistory.createdAt));

    return results as (PropertyStatusHistory & { changedByUser: User })[];
  }

  async getLatestStatusChange(propertyId: string): Promise<(PropertyStatusHistory & { changedByUser: User }) | undefined> {
    const [result] = await db
      .select({
        id: propertyStatusHistory.id,
        propertyId: propertyStatusHistory.propertyId,
        oldStatus: propertyStatusHistory.oldStatus,
        newStatus: propertyStatusHistory.newStatus,
        changedBy: propertyStatusHistory.changedBy,
        reason: propertyStatusHistory.reason,
        createdAt: propertyStatusHistory.createdAt,
        changedByUser: users
      })
      .from(propertyStatusHistory)
      .innerJoin(users, eq(propertyStatusHistory.changedBy, users.id))
      .where(eq(propertyStatusHistory.propertyId, propertyId))
      .orderBy(desc(propertyStatusHistory.createdAt))
      .limit(1);

    return result as (PropertyStatusHistory & { changedByUser: User }) || undefined;
  }
}

export const propertyStatusHistoryRepository = new PropertyStatusHistoryRepository();