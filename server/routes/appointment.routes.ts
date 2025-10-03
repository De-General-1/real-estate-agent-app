import { Router } from "express";
import { appointmentController } from "../controllers/appointment.controller";
import { requireAuth } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validation.middleware";
import { insertAppointmentSchema } from "@shared/schema";

const router = Router();

router.get("/", requireAuth, appointmentController.getAppointments);
router.post("/", requireAuth, validateBody(insertAppointmentSchema), appointmentController.createAppointment);
router.put("/:id/status", requireAuth, appointmentController.updateAppointmentStatus);

export { router as appointmentRoutes };