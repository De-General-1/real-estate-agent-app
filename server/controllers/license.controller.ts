import { Request, Response, NextFunction } from "express";
import { licenseService } from "../services/license.service";
import { licenseSubmissionSchema } from "@shared/schema";
import { z } from "zod";

export class LicenseController {
  async getLicense(req: Request, res: Response, next: NextFunction) {
    try {
      const license = await licenseService.getLicenseByAgent(req.user!.id);
      res.json(license);
    } catch (error) {
      next(error);
    }
  }

  async submitLicense(req: Request, res: Response, next: NextFunction) {
    try {
      const { licenseNumber, issuingAuthority, issueDate, expiryDate } = req.body;
      
      // Validate required fields
      if (!licenseNumber || !issuingAuthority || !issueDate || !expiryDate) {
        return res.status(400).json({ 
          error: "Missing required fields",
          required: ["licenseNumber", "issuingAuthority", "issueDate", "expiryDate"]
        });
      }
      
      // Validate date formats
      const parsedIssueDate = new Date(issueDate);
      const parsedExpiryDate = new Date(expiryDate);
      
      if (isNaN(parsedIssueDate.getTime()) || isNaN(parsedExpiryDate.getTime())) {
        return res.status(400).json({ 
          error: "Invalid date format"
        });
      }
      
      if (parsedExpiryDate <= parsedIssueDate) {
        return res.status(400).json({ 
          error: "Expiry date must be after issue date"
        });
      }
      
      const licenseData = {
        agentId: req.user!.id,
        licenseNumber: licenseNumber.trim(),
        issuingAuthority: issuingAuthority.trim(),
        issueDate: parsedIssueDate,
        expiryDate: parsedExpiryDate,
        documentPath: req.file?.path || null,
      };
      
      const license = await licenseService.submitLicense(licenseData);
      res.status(201).json(license);
    } catch (error) {
      if (error instanceof Error && error.message.includes('duplicate key')) {
        return res.status(400).json({ 
          error: "License number already exists"
        });
      }
      next(error);
    }
  }

  async getPendingLicenses(req: Request, res: Response, next: NextFunction) {
    try {
      const licenses = await licenseService.getPendingLicenses();
      res.json(licenses);
    } catch (error) {
      next(error);
    }
  }

  async updateLicenseStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { status, rejectionReason } = req.body;
      
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const license = await licenseService.updateLicenseStatus(req.params.id, status, rejectionReason);
      if (!license) {
        return res.status(404).json({ error: "License not found" });
      }
      res.json(license);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  }
}

export const licenseController = new LicenseController();