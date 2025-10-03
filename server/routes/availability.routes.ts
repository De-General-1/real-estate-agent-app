import { Router } from "express";
import { availabilityController } from "../controllers/availability.controller";

const router = Router();

router.get("/:id/availability", availabilityController.getAvailability);

export { router as availabilityRoutes };