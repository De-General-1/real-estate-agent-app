import { Router } from "express";
import { propertyController } from "../controllers/property.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validation.middleware";
import { insertPropertySchema } from "@shared/schema";

const router = Router();

router.get("/", propertyController.getAllProperties);
router.get("/search", propertyController.searchProperties);
router.get("/:id", propertyController.getPropertyById);
router.get("/:id/booking-availability", propertyController.checkBookingAvailability);
router.post("/", requireRole("agent"), validateBody(insertPropertySchema), propertyController.createProperty);
router.put("/:id", requireRole("agent"), propertyController.updateProperty);
router.delete("/:id", requireRole("agent"), propertyController.deleteProperty);



export { router as propertyRoutes };