import { Request, Response, NextFunction } from "express";
import { propertyService } from "../services/property.service";
import { z } from "zod";

const searchQuerySchema = z.object({
  minPrice: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
  maxPrice: z.string().optional().transform(val => val ? parseFloat(val) : undefined),
  bedrooms: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  bathrooms: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  minSquareFootage: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  maxSquareFootage: z.string().optional().transform(val => val ? parseInt(val) : undefined),
  location: z.string().optional(),
  sortBy: z.enum(['price', 'bedrooms', 'bathrooms', 'squareFootage', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  page: z.string().optional().transform(val => val ? parseInt(val) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val) : 10)
});

export class PropertyController {
  async getAllProperties(req: Request, res: Response, next: NextFunction) {
    try {
      const properties = await propertyService.getAllProperties();
      res.json(properties);
    } catch (error) {
      next(error);
    }
  }

  async searchProperties(req: Request, res: Response, next: NextFunction) {
    try {
      const queryParams = searchQuerySchema.parse(req.query);
      
      // Convert page to offset
      const page = queryParams.page || 1;
      const limit = queryParams.limit || 10;
      const offset = (page - 1) * limit;

      const filters = {
        ...queryParams,
        limit,
        offset
      };

      const result = await propertyService.searchProperties(filters);
      res.json(result);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid search parameters", 
          details: error.errors 
        });
      }
      next(error);
    }
  }

  async getPropertyById(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      next(error);
    }
  }

  async getAgentProperties(req: Request, res: Response, next: NextFunction) {
    try {
      const properties = await propertyService.getPropertiesByAgent(req.user!.id);
      res.json(properties);
    } catch (error) {
      next(error);
    }
  }

  async createProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.createProperty(req.body, req.user!.id);
      res.status(201).json(property);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(403).json({ error: error.message });
      }
      next(error);
    }
  }

  async updateProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const property = await propertyService.updateProperty(req.params.id, req.body);
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      next(error);
    }
  }

  async deleteProperty(req: Request, res: Response, next: NextFunction) {
    try {
      const success = await propertyService.deleteProperty(req.params.id, req.user!.id);
      if (!success) {
        return res.status(404).json({ error: "Property not found" });
      }
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async checkBookingAvailability(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await propertyService.canBookAppointment(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const propertyController = new PropertyController();