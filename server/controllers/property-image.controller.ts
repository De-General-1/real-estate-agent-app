import { Request, Response, NextFunction } from "express";
import { propertyImageService } from "../services/property-image.service";
import { z } from "zod";

const reorderSchema = z.object({
  images: z.array(z.object({
    id: z.string(),
    displayOrder: z.number()
  }))
});

const updateAltTextSchema = z.object({
  altText: z.string().min(1).max(255)
});

export class PropertyImageController {
  async getPropertyImages(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId } = req.params;
      const images = await propertyImageService.getImagesByProperty(propertyId);
      res.json(images);
    } catch (error) {
      next(error);
    }
  }

  async uploadImages(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId } = req.params;
      const files = req.files as Express.Multer.File[];
      
      if (!files || files.length === 0) {
        return res.status(400).json({ error: "No images provided" });
      }

      // Extract alt texts from request body if provided
      const altTexts = req.body.altTexts ? JSON.parse(req.body.altTexts) : undefined;

      const images = await propertyImageService.uploadImages(propertyId, files, altTexts);
      res.status(201).json(images);
    } catch (error) {
      next(error);
    }
  }

  async deleteImage(req: Request, res: Response, next: NextFunction) {
    try {
      const { imageId } = req.params;
      const success = await propertyImageService.deleteImage(imageId);
      
      if (!success) {
        return res.status(404).json({ error: "Image not found" });
      }

      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async setPrimaryImage(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId, imageId } = req.params;
      await propertyImageService.setPrimaryImage(imageId, propertyId);
      res.json({ success: true });
    } catch (error) {
      next(error);
    }
  }

  async reorderImages(req: Request, res: Response, next: NextFunction) {
    try {
      const { propertyId } = req.params;
      const { images } = reorderSchema.parse(req.body);
      
      await propertyImageService.reorderImages(propertyId, images);
      res.json({ success: true });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid reorder data", 
          details: error.errors 
        });
      }
      next(error);
    }
  }

  async updateAltText(req: Request, res: Response, next: NextFunction) {
    try {
      const { imageId } = req.params;
      const { altText } = updateAltTextSchema.parse(req.body);
      
      const image = await propertyImageService.updateImageAltText(imageId, altText);
      
      if (!image) {
        return res.status(404).json({ error: "Image not found" });
      }

      res.json(image);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid alt text", 
          details: error.errors 
        });
      }
      next(error);
    }
  }
}

export const propertyImageController = new PropertyImageController();