import { Router } from "express";
import passport from "passport";
import { authController } from "../controllers/auth.controller";
import { validateBody } from "../middleware/validation.middleware";
import { insertUserSchema } from "@shared/schema";

const router = Router();

router.post("/register", validateBody(insertUserSchema), authController.register);
router.post("/login", passport.authenticate("local"), authController.login);
router.post("/logout", authController.logout);
router.get("/user", authController.getUser);

export { router as authRoutes };