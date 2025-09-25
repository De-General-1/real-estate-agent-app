import {
  users,
  licenses,
  properties,
  availability,
  appointments,
  type User,
  type InsertUser,
  type License,
  type InsertLicense,
  type Property,
  type InsertProperty,
  type Availability,
  type InsertAvailability,
  type Appointment,
  type InsertAppointment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // License methods
  getLicenseByAgentId(agentId: string): Promise<License | undefined>;
  createLicense(license: InsertLicense): Promise<License>;
  updateLicenseStatus(id: string, status: "pending" | "approved" | "rejected", rejectionReason?: string): Promise<License | undefined>;
  getPendingLicenses(): Promise<(License & { agent: User })[]>;

  // Property methods
  getPropertiesByAgentId(agentId: string): Promise<Property[]>;
  getAllProperties(): Promise<(Property & { agent: User })[]>;
  getPropertyById(id: string): Promise<(Property & { agent: User }) | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, property: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<boolean>;

  // Availability methods
  getAvailabilityByPropertyId(propertyId: string): Promise<Availability[]>;
  createAvailability(availability: InsertAvailability): Promise<Availability>;
  updateAvailability(id: string, isAvailable: boolean): Promise<Availability | undefined>;

  // Appointment methods
  getAppointmentsByClientId(clientId: string): Promise<(Appointment & { property: Property; agent: User })[]>;
  getAppointmentsByAgentId(agentId: string): Promise<(Appointment & { property: Property; client: User })[]>;
  getAllAppointments(): Promise<(Appointment & { property: Property; client: User; agent: User })[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointmentStatus(id: string, status: "scheduled" | "completed" | "cancelled"): Promise<Appointment | undefined>;

  sessionStore: session.SessionStore;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(asc(users.createdAt));
  }

  // License methods
  async getLicenseByAgentId(agentId: string): Promise<License | undefined> {
    const [license] = await db.select().from(licenses).where(eq(licenses.agentId, agentId));
    return license || undefined;
  }

  async createLicense(insertLicense: InsertLicense): Promise<License> {
    // Check if agent has existing license to increment submission count
    const existingLicense = await this.getLicenseByAgentId(insertLicense.agentId);
    const submissionCount = existingLicense ? (existingLicense.submissionCount || 0) + 1 : 1;
    
    // If resubmission, update existing license, otherwise create new
    if (existingLicense) {
      const [license] = await db
        .update(licenses)
        .set({
          ...insertLicense,
          submissionCount,
          status: "pending",
          rejectionReason: null
        })
        .where(eq(licenses.id, existingLicense.id))
        .returning();
      return license;
    } else {
      const [license] = await db
        .insert(licenses)
        .values({ ...insertLicense, submissionCount })
        .returning();
      return license;
    }
  }

  async updateLicenseStatus(id: string, status: "pending" | "approved" | "rejected", rejectionReason?: string): Promise<License | undefined> {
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

  async getPendingLicenses(): Promise<(License & { agent: User })[]> {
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

  // Property methods
  async getPropertiesByAgentId(agentId: string): Promise<Property[]> {
    return await db
      .select()
      .from(properties)
      .where(and(eq(properties.agentId, agentId), eq(properties.isActive, true)))
      .orderBy(desc(properties.createdAt));
  }

  async getAllProperties(): Promise<(Property & { agent: User })[]> {
    const results = await db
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
      .where(eq(properties.isActive, true))
      .orderBy(desc(properties.createdAt));
    
    return results as (Property & { agent: User })[];
  }

  async getPropertyById(id: string): Promise<(Property & { agent: User }) | undefined> {
    const [result] = await db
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
    return result as (Property & { agent: User }) || undefined;
  }

  async createProperty(insertProperty: InsertProperty): Promise<Property> {
    const [property] = await db
      .insert(properties)
      .values([insertProperty])
      .returning();
    return property;
  }

  async updateProperty(id: string, updateData: Partial<InsertProperty>): Promise<Property | undefined> {
    const [property] = await db
      .update(properties)
      .set(updateData)
      .where(eq(properties.id, id))
      .returning();
    return property || undefined;
  }

  async deleteProperty(id: string): Promise<boolean> {
    const [property] = await db
      .update(properties)
      .set({ isActive: false })
      .where(eq(properties.id, id))
      .returning();
    return !!property;
  }

  // Availability methods
  async getAvailabilityByPropertyId(propertyId: string): Promise<Availability[]> {
    return await db
      .select()
      .from(availability)
      .where(and(eq(availability.propertyId, propertyId), eq(availability.isAvailable, true)))
      .orderBy(asc(availability.datetimeSlot));
  }

  async createAvailability(insertAvailability: InsertAvailability): Promise<Availability> {
    const [avail] = await db
      .insert(availability)
      .values([insertAvailability])
      .returning();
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

  // Appointment methods
  async getAppointmentsByClientId(clientId: string): Promise<(Appointment & { property: Property; agent: User })[]> {
    const results = await db
      .select({
        id: appointments.id,
        clientId: appointments.clientId,
        propertyId: appointments.propertyId,
        agentId: appointments.agentId,
        scheduledTime: appointments.scheduledTime,
        status: appointments.status,
        notes: appointments.notes,
        createdAt: appointments.createdAt,
        property: properties,
        agent: users
      })
      .from(appointments)
      .innerJoin(properties, eq(appointments.propertyId, properties.id))
      .innerJoin(users, eq(appointments.agentId, users.id))
      .where(eq(appointments.clientId, clientId))
      .orderBy(desc(appointments.scheduledTime));
    
    return results as (Appointment & { property: Property; agent: User })[];
  }

  async getAppointmentsByAgentId(agentId: string): Promise<(Appointment & { property: Property; client: User })[]> {
    const results = await db
      .select({
        id: appointments.id,
        clientId: appointments.clientId,
        propertyId: appointments.propertyId,
        agentId: appointments.agentId,
        scheduledTime: appointments.scheduledTime,
        status: appointments.status,
        notes: appointments.notes,
        createdAt: appointments.createdAt,
        property: properties,
        client: users
      })
      .from(appointments)
      .innerJoin(properties, eq(appointments.propertyId, properties.id))
      .innerJoin(users, eq(appointments.clientId, users.id))
      .where(eq(appointments.agentId, agentId))
      .orderBy(desc(appointments.scheduledTime));
    
    return results as (Appointment & { property: Property; client: User })[];
  }

  async getAllAppointments(): Promise<(Appointment & { property: Property; client: User; agent: User })[]> {
    // This query is complex due to needing both client and agent users
    // Let's simplify and fetch the data, then reconstruct it
    const results = await db
      .select({
        appointment: appointments,
        property: properties,
      })
      .from(appointments)
      .innerJoin(properties, eq(appointments.propertyId, properties.id))
      .orderBy(desc(appointments.scheduledTime));
    
    const appointmentsWithUsers = [];
    for (const result of results) {
      const client = await this.getUser(result.appointment.clientId);
      const agent = await this.getUser(result.appointment.agentId);
      if (client && agent) {
        appointmentsWithUsers.push({
          ...result.appointment,
          property: result.property,
          client,
          agent
        });
      }
    }
    
    return appointmentsWithUsers as (Appointment & { property: Property; client: User; agent: User })[];
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const [appointment] = await db
      .insert(appointments)
      .values(insertAppointment)
      .returning();
    return appointment;
  }

  async updateAppointmentStatus(id: string, status: "scheduled" | "completed" | "cancelled"): Promise<Appointment | undefined> {
    const [appointment] = await db
      .update(appointments)
      .set({ status })
      .where(eq(appointments.id, id))
      .returning();
    return appointment || undefined;
  }
}

export const storage = new DatabaseStorage();
