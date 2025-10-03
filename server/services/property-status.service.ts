import { propertyRepository } from "../repositories/property.repository";
import { propertyStatusHistoryRepository } from "../repositories/property-status-history.repository";
import { appointmentRepository } from "../repositories/appointment.repository";
import { type PropertyStatus, type Property, type PropertyStatusHistory, type User } from "@shared/schema";

export interface StatusTransition {
  from: PropertyStatus;
  to: PropertyStatus[];
  description: string;
}

export class PropertyStatusService {
  private readonly statusTransitions: StatusTransition[] = [
    { from: "draft", to: ["active", "withdrawn"], description: "Publish or withdraw draft" },
    { from: "active", to: ["pending", "sold", "withdrawn"], description: "Market activity" },
    { from: "pending", to: ["active", "sold", "withdrawn"], description: "Contract outcomes" },
    { from: "sold", to: [], description: "Final status" },
    { from: "withdrawn", to: ["draft", "active"], description: "Reactivate or edit" }
  ];

  async changePropertyStatus(
    propertyId: string, 
    newStatus: PropertyStatus, 
    changedBy: string, 
    reason?: string
  ): Promise<Property> {
    // Get current property
    const property = await propertyRepository.findById(propertyId);
    if (!property) {
      throw new Error("Property not found");
    }

    const currentStatus = property.status;

    // Validate status transition
    if (!this.isValidTransition(currentStatus, newStatus)) {
      throw new Error(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }

    // Update property status
    const updatedProperty = await propertyRepository.update(propertyId, {
      status: newStatus,
      statusChangedAt: new Date(),
      statusChangedBy: changedBy
    });

    if (!updatedProperty) {
      throw new Error("Failed to update property status");
    }

    // Record status history
    await propertyStatusHistoryRepository.create({
      propertyId,
      oldStatus: currentStatus,
      newStatus,
      changedBy,
      reason
    });

    // Handle status-specific side effects
    await this.handleStatusSideEffects(propertyId, newStatus, currentStatus);

    return updatedProperty;
  }

  private isValidTransition(from: PropertyStatus, to: PropertyStatus): boolean {
    if (from === to) return false; // No change needed
    
    const transition = this.statusTransitions.find(t => t.from === from);
    return transition ? transition.to.includes(to) : false;
  }

  private async handleStatusSideEffects(
    propertyId: string, 
    newStatus: PropertyStatus, 
    oldStatus: PropertyStatus
  ): Promise<void> {
    switch (newStatus) {
      case "sold":
      case "withdrawn":
        // Cancel all future appointments
        await this.cancelFutureAppointments(propertyId);
        break;
      
      case "pending":
        // Optionally cancel future appointments or mark them as tentative
        // For now, we'll allow existing appointments to continue
        break;
      
      case "active":
        // If reactivating from withdrawn/draft, no special action needed
        // Appointments can be booked again
        break;
    }
  }

  private async cancelFutureAppointments(propertyId: string): Promise<void> {
    // Get all future scheduled appointments for this property
    const appointments = await appointmentRepository.findByPropertyId(propertyId);
    const futureAppointments = appointments.filter(
      apt => apt.scheduledTime > new Date() && apt.status === "scheduled"
    );

    // Cancel each future appointment
    for (const appointment of futureAppointments) {
      await appointmentRepository.updateStatus(appointment.id, "cancelled");
    }
  }

  async getValidTransitions(currentStatus: PropertyStatus): Promise<PropertyStatus[]> {
    const transition = this.statusTransitions.find(t => t.from === currentStatus);
    return transition ? transition.to : [];
  }

  async getStatusHistory(propertyId: string): Promise<(PropertyStatusHistory & { changedByUser: User })[]> {
    return await propertyStatusHistoryRepository.findByPropertyId(propertyId);
  }

  async getStatusAnalytics(agentId?: string): Promise<{
    statusCounts: Record<PropertyStatus, number>;
    averageDaysOnMarket: number;
    recentStatusChanges: (PropertyStatusHistory & { changedByUser: User })[];
  }> {
    // This would require more complex queries - simplified for now
    const statusCounts: Record<PropertyStatus, number> = {
      draft: 0,
      active: 0,
      pending: 0,
      sold: 0,
      withdrawn: 0
    };

    // Get recent status changes (last 10)
    const recentStatusChanges: (PropertyStatusHistory & { changedByUser: User })[] = [];

    return {
      statusCounts,
      averageDaysOnMarket: 0,
      recentStatusChanges
    };
  }

  getStatusDisplayInfo(status: PropertyStatus): {
    label: string;
    color: string;
    description: string;
    allowBookings: boolean;
    showInSearch: boolean;
  } {
    const statusInfo = {
      draft: {
        label: "Draft",
        color: "gray",
        description: "Property being prepared for listing",
        allowBookings: false,
        showInSearch: false
      },
      active: {
        label: "Active",
        color: "green",
        description: "Available for showings and offers",
        allowBookings: true,
        showInSearch: true
      },
      pending: {
        label: "Pending",
        color: "yellow",
        description: "Under contract, awaiting closing",
        allowBookings: false,
        showInSearch: true
      },
      sold: {
        label: "Sold",
        color: "blue",
        description: "Successfully sold",
        allowBookings: false,
        showInSearch: false
      },
      withdrawn: {
        label: "Withdrawn",
        color: "red",
        description: "Temporarily removed from market",
        allowBookings: false,
        showInSearch: false
      }
    };

    return statusInfo[status];
  }
}

export const propertyStatusService = new PropertyStatusService();