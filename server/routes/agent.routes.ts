import { Router } from "express";
import { propertyController } from "../controllers/property.controller";
import { requireRole } from "../middleware/auth.middleware";

const router = Router();

router.get("/properties", requireRole("agent"), propertyController.getAgentProperties);

export { router as agentRoutes };