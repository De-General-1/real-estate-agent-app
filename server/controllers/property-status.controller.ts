import { Request, Response, NextFunction } from "express";
import { propertyStatusService } from "../services/property-status.service";
import { z } from "zod";

const changeStatusSchema = z.object({
  status: z.enum(["draft", "active", "pending", "sold", "withdrawn"]),
  reason: z.string().optional()
});

export class PropertyStatusController {
  async changeStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId } = req.params;
      const { status, reason } = changeStatusSchema.parse(req.body);
      const changedBy = req.user!.id;

      const updatedProperty = await propertyStatusService.changePropertyStatus(
        propertyId, 
        status, 
        changedBy, 
        reason
      );

      res.json({
        success: true,
        property: updatedProperty,
        message: `Property status changed to ${status}`
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid status data", 
          details: error.errors 
        });
      }
      if (error instanceof Error) {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  }

  async getStatusHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId } = req.params;
      const history = await propertyStatusService.getStatusHistory(propertyId);
      res.json(history);
    } catch (error) {
      next(error);
    }
  }

  async getValidTransitions(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.params;
      
      if (!["draft", "active", "pending", "sold", "withdrawn"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const validTransitions = await propertyStatusService.getValidTransitions(
        status as any
      );
      
      res.json({
        currentStatus: status,
        validTransitions,
        transitionInfo: validTransitions.map(s => ({
          status: s,
          ...propertyStatusService.getStatusDisplayInfo(s)
        }))
      });
    } catch (error) {
      next(error);
    }
  }

  async getStatusInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.params;
      
      if (!["draft", "active", "pending", "sold", "withdrawn"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const statusInfo = propertyStatusService.getStatusDisplayInfo(status as any);
      res.json(statusInfo);
    } catch (error) {
      next(error);
    }
  }

  async getStatusAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const agentId = req.user!.role === "agent" ? req.user!.id : undefined;
      const analytics = await propertyStatusService.getStatusAnalytics(agentId);
      res.json(analytics);
    } catch (error) {
      next(error);
    }
  }
}

export const propertyStatusController = new PropertyStatusController();