import { Router } from "express";
import { adminController } from "../controllers/admin.controller";
import { licenseController } from "../controllers/license.controller";
import { requireRole } from "../middleware/auth.middleware";

const router = Router();

router.get("/users", requireRole("admin"), adminController.getAllUsers);
router.get("/licenses", requireRole("admin"), licenseController.getPendingLicenses);
router.put("/licenses/:id/status", requireRole("admin"), licenseController.updateLicenseStatus);

export { router as adminRoutes };