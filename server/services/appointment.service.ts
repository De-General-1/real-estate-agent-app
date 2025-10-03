import { appointmentRepository } from "../repositories/appointment.repository";
import { propertyRepository } from "../repositories/property.repository";
import { propertyStatusService } from "./property-status.service";
import { type InsertAppointment, type Appointment, type Property, type User } from "@shared/schema";

export class AppointmentService {
  async getAppointmentsByClient(clientId: string): Promise<(Appointment & { property: Property; agent: User })[]> {
    return await appointmentRepository.findByClientId(clientId);
  }

  async getAppointmentsByAgent(agentId: string): Promise<(Appointment & { property: Property; client: User })[]> {
    return await appointmentRepository.findByAgentId(agentId);
  }

  async getAllAppointments(): Promise<(Appointment & { property: Property; client: User; agent: User })[]> {
    return await appointmentRepository.findAll();
  }

  async createAppointment(appointmentData: InsertAppointment): Promise<Appointment> {
    // Validate property status before creating appointment
    const property = await propertyRepository.findById(appointmentData.propertyId);
    if (!property) {
      throw new Error("Property not found");
    }

    const statusInfo = propertyStatusService.getStatusDisplayInfo(property.status);
    if (!statusInfo.allowBookings) {
      throw new Error(`Cannot book appointments for ${statusInfo.label.toLowerCase()} properties`);
    }

    return await appointmentRepository.create(appointmentData);
  }

  async updateAppointmentStatus(id: string, status: "scheduled" | "completed" | "cancelled"): Promise<Appointment | undefined> {
    return await appointmentRepository.updateStatus(id, status);
  }
}

export const appointmentService = new AppointmentService();