import { Request, Response, NextFunction } from "express";
import { appointmentService } from "../services/appointment.service";

export class AppointmentController {
  async getAppointments(req: Request, res: Response, next: NextFunction) {
    try {
      let appointments;
      const userRole = req.user!.role;
      const userId = req.user!.id;

      if (userRole === "client") {
        appointments = await appointmentService.getAppointmentsByClient(userId);
      } else if (userRole === "agent") {
        appointments = await appointmentService.getAppointmentsByAgent(userId);
      } else if (userRole === "admin") {
        appointments = await appointmentService.getAllAppointments();
      } else {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(appointments);
    } catch (error) {
      next(error);
    }
  }

  async createAppointment(req: Request, res: Response, next: NextFunction) {
    try {
      const appointmentData = {
        ...req.body,
        clientId: req.user!.role === "client" ? req.user!.id : req.body.clientId,
      };
      const appointment = await appointmentService.createAppointment(appointmentData);
      res.status(201).json(appointment);
    } catch (error) {
      next(error);
    }
  }

  async updateAppointmentStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.body;
      
      if (!["scheduled", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const appointment = await appointmentService.updateAppointmentStatus(req.params.id, status);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      next(error);
    }
  }
}

export const appointmentController = new AppointmentController();