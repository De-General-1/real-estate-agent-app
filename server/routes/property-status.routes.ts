import { Router } from "express";
import { propertyStatusController } from "../controllers/property-status.controller";
import { requireRole } from "../middleware/auth.middleware";

const router = Router();

// Change property status (agents only)
router.put("/:propertyId/status", 
  requireRole("agent"), 
  propertyStatusController.changeStatus
);

// Get property status history
router.get("/:propertyId/status/history", 
  propertyStatusController.getStatusHistory
);

// Get valid status transitions for current status
router.get("/status/:status/transitions", 
  propertyStatusController.getValidTransitions
);

// Get status display information
router.get("/status/:status/info", 
  propertyStatusController.getStatusInfo
);

// Get status analytics (agents see their own, admins see all)
router.get("/status/analytics", 
  requireRole("agent"), 
  propertyStatusController.getStatusAnalytics
);

export { router as propertyStatusRoutes };