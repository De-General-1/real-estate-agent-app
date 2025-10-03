import { db } from "../configuration/db";
import { properties, users, propertyImages, type Property, type InsertProperty, type User, type PropertyImage, type PropertyStatus } from "@shared/schema";
import { eq, and, desc, gte, lte, ilike, asc, sql, inArray } from "drizzle-orm";

export interface PropertySearchFilters {
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  minSquareFootage?: number;
  maxSquareFootage?: number;
  location?: string;
  status?: PropertyStatus | PropertyStatus[];
  includeInactive?: boolean;
  sortBy?: 'price' | 'bedrooms' | 'bathrooms' | 'squareFootage' | 'createdAt' | 'status';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export class PropertyRepository {
  async findById(id: string): Promise<(Property & { agent: User; images: PropertyImage[] }) | undefined> {
    const [property] = await db
      .select({
        id: properties.id,
        agentId: properties.agentId,
        title: properties.title,
        description: properties.description,
        address: properties.address,
        price: properties.price,
        bedrooms: properties.bedrooms,
        bathrooms: properties.bathrooms,
        squareFootage: properties.squareFootage,
        imageUrl: properties.imageUrl,
        isActive: properties.isActive,
        createdAt: properties.createdAt,
        agent: users
      })
      .from(properties)
      .innerJoin(users, eq(properties.agentId, users.id))
      .where(eq(properties.id, id));

    if (!property) return undefined;

    // Get images for this property
    const images = await db
      .select()
      .from(propertyImages)
      .where(eq(propertyImages.propertyId, id))
      .orderBy(asc(propertyImages.displayOrder), desc(propertyImages.createdAt));

    return { ...property, images } as (Property & { agent: User; images: PropertyImage[] });
  }

  async findAll(): Promise<(Property & { agent: User })[]> {
    return this.search({});
  }

  async search(filters: PropertySearchFilters): Promise<(Property & { agent: User; images: PropertyImage[] })[]> {
    let query = db
      .select({
        id: properties.id,
        agentId: properties.agentId,
        title: properties.title,
        description: properties.description,
        address: properties.address,
        price: properties.price,
        bedrooms: properties.bedrooms,
        bathrooms: properties.bathrooms,
        squareFootage: properties.squareFootage,
        imageUrl: properties.imageUrl,
        isActive: properties.isActive,
        createdAt: properties.createdAt,
        agent: users
      })
      .from(properties)
      .innerJoin(users, eq(properties.agentId, users.id))
      .$dynamic();

    // Build where conditions
    const conditions = [];
    
    // Handle active/inactive filtering
    if (!filters.includeInactive) {
      conditions.push(eq(properties.isActive, true));
    }
    
    // Handle status filtering - default to only 'active' for public searches
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        conditions.push(inArray(properties.status, filters.status));
      } else {
        conditions.push(eq(properties.status, filters.status));
      }
    } else {
      // Default: only show active properties in public search
      conditions.push(eq(properties.status, "active"));
    }

    if (filters.minPrice !== undefined) {
      conditions.push(gte(properties.price, filters.minPrice.toString()));
    }
    if (filters.maxPrice !== undefined) {
      conditions.push(lte(properties.price, filters.maxPrice.toString()));
    }
    if (filters.bedrooms !== undefined) {
      conditions.push(eq(properties.bedrooms, filters.bedrooms));
    }
    if (filters.bathrooms !== undefined) {
      conditions.push(eq(properties.bathrooms, filters.bathrooms));
    }
    if (filters.minSquareFootage !== undefined) {
      conditions.push(gte(properties.squareFootage, filters.minSquareFootage));
    }
    if (filters.maxSquareFootage !== undefined) {
      conditions.push(lte(properties.squareFootage, filters.maxSquareFootage));
    }
    if (filters.location) {
      conditions.push(ilike(properties.address, `%${filters.location}%`));
    }

    query = query.where(and(...conditions));

    // Add sorting
    const sortBy = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder || 'desc';
    const sortColumn = properties[sortBy as keyof typeof properties];
    
    if (sortOrder === 'asc') {
      query = query.orderBy(asc(sortColumn));
    } else {
      query = query.orderBy(desc(sortColumn));
    }

    // Add pagination
    if (filters.limit !== undefined) {
      query = query.limit(filters.limit);
    }
    if (filters.offset !== undefined) {
      query = query.offset(filters.offset);
    }

    const results = await query;
    
    // Get images for each property
    const propertiesWithImages = await Promise.all(
      results.map(async (property) => {
        const images = await db
          .select()
          .from(propertyImages)
          .where(eq(propertyImages.propertyId, property.id))
          .orderBy(asc(propertyImages.displayOrder), desc(propertyImages.createdAt));
        
        return { ...property, images };
      })
    );
    
    return propertiesWithImages as (Property & { agent: User; images: PropertyImage[] })[];
  }

  async count(filters: PropertySearchFilters): Promise<number> {
    let query = db
      .select({ count: sql<number>`count(*)` })
      .from(properties)
      .$dynamic();

    // Build where conditions (same as search)
    const conditions = [];
    
    // Handle active/inactive filtering
    if (!filters.includeInactive) {
      conditions.push(eq(properties.isActive, true));
    }
    
    // Handle status filtering - default to only 'active' for public searches
    if (filters.status) {
      if (Array.isArray(filters.status)) {
        conditions.push(inArray(properties.status, filters.status));
      } else {
        conditions.push(eq(properties.status, filters.status));
      }
    } else {
      // Default: only show active properties in public search
      conditions.push(eq(properties.status, "active"));
    }

    if (filters.minPrice !== undefined) {
      conditions.push(gte(properties.price, filters.minPrice.toString()));
    }
    if (filters.maxPrice !== undefined) {
      conditions.push(lte(properties.price, filters.maxPrice.toString()));
    }
    if (filters.bedrooms !== undefined) {
      conditions.push(eq(properties.bedrooms, filters.bedrooms));
    }
    if (filters.bathrooms !== undefined) {
      conditions.push(eq(properties.bathrooms, filters.bathrooms));
    }
    if (filters.minSquareFootage !== undefined) {
      conditions.push(gte(properties.squareFootage, filters.minSquareFootage));
    }
    if (filters.maxSquareFootage !== undefined) {
      conditions.push(lte(properties.squareFootage, filters.maxSquareFootage));
    }
    if (filters.location) {
      conditions.push(ilike(properties.address, `%${filters.location}%`));
    }

    query = query.where(and(...conditions));
    
    const [result] = await query;
    return result.count;
  }

  async findByAgentId(agentId: string): Promise<Property[]> {
    return await db
      .select()
      .from(properties)
      .where(and(eq(properties.agentId, agentId), eq(properties.isActive, true)))
      .orderBy(desc(properties.createdAt));
  }

  async create(propertyData: InsertProperty): Promise<Property> {
    const [property] = await db.insert(properties).values(propertyData).returning();
    return property;
  }

  async update(id: string, updateData: Partial<InsertProperty>): Promise<Property | undefined> {
    const [property] = await db
      .update(properties)
      .set(updateData)
      .where(eq(properties.id, id))
      .returning();
    return property || undefined;
  }

  async softDelete(id: string): Promise<boolean> {
    const [property] = await db
      .update(properties)
      .set({ isActive: false })
      .where(eq(properties.id, id))
      .returning();
    return !!property;
  }
}

export const propertyRepository = new PropertyRepository();