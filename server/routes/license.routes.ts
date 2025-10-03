import { Router } from "express";
import { licenseController } from "../controllers/license.controller";
import { requireRole } from "../middleware/auth.middleware";
import { validateBody } from "../middleware/validation.middleware";
import { upload } from "../middleware/upload.middleware";
import { insertLicenseSchema } from "@shared/schema";

const router = Router();

router.get("/", requireRole("agent"), licenseController.getLicense);
router.post("/", requireRole("agent"), upload.single('document'), licenseController.submitLicense);

export { router as licenseRoutes };