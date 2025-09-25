import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertPropertySchema, insertAppointmentSchema, insertLicenseSchema } from "@shared/schema";
import { z } from "zod";

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, JPG, JPEG, and PNG files are allowed'));
    }
  },
});

export function registerRoutes(app: Express): Server {
  // Setup authentication routes
  setupAuth(app);

  // Properties routes
  app.get("/api/properties", async (req, res) => {
    try {
      const properties = await storage.getAllProperties();
      res.json(properties);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  app.get("/api/properties/:id", async (req, res) => {
    try {
      const property = await storage.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch property" });
    }
  });

  app.post("/api/properties", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "agent") {
      return res.status(403).json({ error: "Only agents can create properties" });
    }

    // Check if agent has approved license
    try {
      const license = await storage.getLicenseByAgentId(req.user.id);
      if (!license || license.status !== "approved") {
        return res.status(403).json({ error: "Approved license required to create properties" });
      }
    } catch (error) {
      return res.status(500).json({ error: "Failed to verify license status" });
    }

    try {
      const propertyData = insertPropertySchema.parse({
        ...req.body,
        agentId: req.user.id,
      });
      const property = await storage.createProperty(propertyData);
      res.status(201).json(property);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid property data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create property" });
    }
  });

  app.put("/api/properties/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "agent") {
      return res.status(403).json({ error: "Only agents can update properties" });
    }

    try {
      const property = await storage.updateProperty(req.params.id, req.body);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      res.status(500).json({ error: "Failed to update property" });
    }
  });

  app.delete("/api/properties/:id", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "agent") {
      return res.status(403).json({ error: "Only agents can delete properties" });
    }

    try {
      const success = await storage.deleteProperty(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete property" });
    }
  });

  // Agent properties
  app.get("/api/agent/properties", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "agent") {
      return res.status(403).json({ error: "Access denied" });
    }

    try {
      const properties = await storage.getPropertiesByAgentId(req.user.id);
      res.json(properties);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch agent properties" });
    }
  });

  // Appointments routes
  app.get("/api/appointments", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    try {
      let appointments;
      if (req.user.role === "client") {
        appointments = await storage.getAppointmentsByClientId(req.user.id);
      } else if (req.user.role === "agent") {
        appointments = await storage.getAppointmentsByAgentId(req.user.id);
      } else if (req.user.role === "admin") {
        appointments = await storage.getAllAppointments();
      } else {
        return res.status(403).json({ error: "Access denied" });
      }
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    try {
      const appointmentData = insertAppointmentSchema.parse({
        ...req.body,
        clientId: req.user.role === "client" ? req.user.id : req.body.clientId,
      });
      const appointment = await storage.createAppointment(appointmentData);
      res.status(201).json(appointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid appointment data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create appointment" });
    }
  });

  app.put("/api/appointments/:id/status", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    try {
      const { status } = req.body;
      if (!["scheduled", "completed", "cancelled"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const appointment = await storage.updateAppointmentStatus(req.params.id, status);
      if (!appointment) {
        return res.status(404).json({ error: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update appointment status" });
    }
  });

  // License routes
  app.get("/api/license", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "agent") {
      return res.status(403).json({ error: "Only agents can access license information" });
    }

    try {
      const license = await storage.getLicenseByAgentId(req.user.id);
      res.json(license);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch license" });
    }
  });

  app.post("/api/license", upload.single('document'), async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "agent") {
      return res.status(403).json({ error: "Only agents can submit license applications" });
    }

    try {
      const licenseData = insertLicenseSchema.parse({
        ...req.body,
        agentId: req.user.id,
        issueDate: new Date(req.body.issueDate),
        expiryDate: new Date(req.body.expiryDate),
        documentPath: req.file?.path || null,
      });
      const license = await storage.createLicense(licenseData);
      res.status(201).json(license);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid license data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to submit license application" });
    }
  });

  // Admin routes
  app.get("/api/admin/licenses", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const licenses = await storage.getPendingLicenses();
      res.json(licenses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending licenses" });
    }
  });

  app.put("/api/admin/licenses/:id/status", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const { status, rejectionReason } = req.body;
      
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      if (status === "rejected" && (!rejectionReason || rejectionReason.trim() === "")) {
        return res.status(400).json({ error: "Rejection reason is required" });
      }

      const license = await storage.updateLicenseStatus(req.params.id, status, rejectionReason);
      if (!license) {
        return res.status(404).json({ error: "License not found" });
      }
      res.json(license);
    } catch (error) {
      res.status(500).json({ error: "Failed to update license status" });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    if (!req.isAuthenticated() || req.user?.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // Availability routes
  app.get("/api/properties/:id/availability", async (req, res) => {
    try {
      const availability = await storage.getAvailabilityByPropertyId(req.params.id);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch availability" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
