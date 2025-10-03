import { Request, Response, NextFunction } from "express";
import { availabilityService } from "../services/availability.service";

export class AvailabilityController {
  async getAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const availability = await availabilityService.getAvailabilityByProperty(req.params.id);
      res.json(availability);
    } catch (error) {
      next(error);
    }
  }
}

export const availabilityController = new AvailabilityController();