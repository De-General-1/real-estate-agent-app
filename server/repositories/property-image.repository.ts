import { db } from "../configuration/db";
import { propertyImages, type PropertyImage, type InsertPropertyImage } from "@shared/schema";
import { eq, and, desc, asc } from "drizzle-orm";

export class PropertyImageRepository {
  async findByPropertyId(propertyId: string): Promise<PropertyImage[]> {
    return await db
      .select()
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, propertyId))
      .orderBy(asc(propertyImages.displayOrder), desc(propertyImages.createdAt));
  }

  async findById(id: string): Promise<PropertyImage | undefined> {
    const [image] = await db
      .select()
      .from(propertyImages)
      .where(eq(propertyImages.id, id));
    return image || undefined;
  }

  async create(imageData: InsertPropertyImage): Promise<PropertyImage> {
    const [image] = await db.insert(propertyImages).values(imageData).returning();
    return image;
  }

  async createMany(imagesData: InsertPropertyImage[]): Promise<PropertyImage[]> {
    return await db.insert(propertyImages).values(imagesData).returning();
  }

  async update(id: string, updateData: Partial<InsertPropertyImage>): Promise<PropertyImage | undefined> {
    const [image] = await db
      .update(propertyImages)
      .set(updateData)
      .where(eq(propertyImages.id, id))
      .returning();
    return image || undefined;
  }

  async delete(id: string): Promise<boolean> {
    const result = await db
      .delete(propertyImages)
      .where(eq(propertyImages.id, id));
    return result.rowCount > 0;
  }

  async deleteByPropertyId(propertyId: string): Promise<boolean> {
    const result = await db
      .delete(propertyImages)
      .where(eq(propertyImages.propertyId, propertyId));
    return result.rowCount > 0;
  }

  async setPrimary(imageId: string, propertyId: string): Promise<void> {
    // First, unset all primary images for this property
    await db
      .update(propertyImages)
      .set({ isPrimary: false })
      .where(eq(propertyImages.propertyId, propertyId));

    // Then set the specified image as primary
    await db
      .update(propertyImages)
      .set({ isPrimary: true })
      .where(eq(propertyImages.id, imageId));
  }

  async reorderImages(propertyId: string, imageOrders: { id: string; displayOrder: number }[]): Promise<void> {
    for (const { id, displayOrder } of imageOrders) {
      await db
        .update(propertyImages)
        .set({ displayOrder })
        .where(and(eq(propertyImages.id, id), eq(propertyImages.propertyId, propertyId)));
    }
  }
}

export const propertyImageRepository = new PropertyImageRepository();