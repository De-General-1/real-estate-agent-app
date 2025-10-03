import { db } from "../configuration/db";
import { appointments, properties, users, type Appointment, type InsertAppointment, type Property, type User } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export class AppointmentRepository {
  async findByClientId(clientId: string): Promise<(Appointment & { property: Property; agent: User })[]> {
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

  async findByAgentId(agentId: string): Promise<(Appointment & { property: Property; client: User })[]> {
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

  async findAll(): Promise<(Appointment & { property: Property; client: User; agent: User })[]> {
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
      const [client] = await db.select().from(users).where(eq(users.id, result.appointment.clientId));
      const [agent] = await db.select().from(users).where(eq(users.id, result.appointment.agentId));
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

  async create(appointmentData: InsertAppointment): Promise<Appointment> {
    const [appointment] = await db.insert(appointments).values(appointmentData).returning();
    return appointment;
  }

  async updateStatus(id: string, status: "scheduled" | "completed" | "cancelled"): Promise<Appointment | undefined> {
    const [appointment] = await db
      .update(appointments)
      .set({ status })
      .where(eq(appointments.id, id))
      .returning();
    return appointment || undefined;
  }

  async findByPropertyId(propertyId: string): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.propertyId, propertyId))
      .orderBy(desc(appointments.scheduledTime));
  }
}

export const appointmentRepository = new AppointmentRepository();