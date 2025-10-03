import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./configuration/auth.config";
import { authRoutes } from "./routes/auth.routes";
import { propertyRoutes } from "./routes/property.routes";
import { licenseRoutes } from "./routes/license.routes";
import { appointmentRoutes } from "./routes/appointment.routes";
import { adminRoutes } from "./routes/admin.routes";
import { availabilityRoutes } from "./routes/availability.routes";
import { agentRoutes } from "./routes/agent.routes";
import { propertyImageRoutes } from "./routes/property-image.routes";
import { propertyStatusRoutes } from "./routes/property-status.routes";

export function registerRoutes(app: Express): Server {
  // Setup authentication
  setupAuth(app);

  // Register API routes
  app.use("/api", authRoutes);
  app.use("/api/properties", propertyRoutes);
  app.use("/api/properties", propertyImageRoutes);
  app.use("/api/properties", propertyStatusRoutes);
  app.use("/api/license", licenseRoutes);
  app.use("/api/appointments", appointmentRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/properties", availabilityRoutes);
  app.use("/api/agent", agentRoutes);

  const httpServer = createServer(app);
  return httpServer;
}
