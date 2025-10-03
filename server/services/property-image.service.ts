import { propertyImageRepository } from "../repositories/property-image.repository";
import { type InsertPropertyImage, type PropertyImage } from "@shared/schema";
import fs from "fs/promises";
import path from "path";

export class PropertyImageService {
  async getImagesByProperty(propertyId: string): Promise<PropertyImage[]> {
    return await propertyImageRepository.findByPropertyId(propertyId);
  }

  async uploadImages(
    propertyId: string, 
    files: Express.Multer.File[], 
    altTexts?: string[]
  ): Promise<PropertyImage[]> {
    const imageData: InsertPropertyImage[] = files.map((file, index) => ({
      propertyId,
      imageUrl: `/uploads/${file.filename}`,
      altText: altTexts?.[index] || `Property image ${index + 1}`,
      displayOrder: index,
      isPrimary: index === 0 // First image is primary by default
    }));

    return await propertyImageRepository.createMany(imageData);
  }

  async deleteImage(imageId: string): Promise<boolean> {
    const image = await propertyImageRepository.findById(imageId);
    if (!image) return false;

    // Delete file from filesystem
    try {
      const filePath = path.join(process.cwd(), 'uploads', path.basename(image.imageUrl));
      await fs.unlink(filePath);
    } catch (error) {
      console.warn(`Failed to delete image file: ${image.imageUrl}`, error);
    }

    return await propertyImageRepository.delete(imageId);
  }

  async setPrimaryImage(imageId: string, propertyId: string): Promise<void> {
    await propertyImageRepository.setPrimary(imageId, propertyId);
  }

  async reorderImages(propertyId: string, imageOrders: { id: string; displayOrder: number }[]): Promise<void> {
    await propertyImageRepository.reorderImages(propertyId, imageOrders);
  }

  async updateImageAltText(imageId: string, altText: string): Promise<PropertyImage | undefined> {
    return await propertyImageRepository.update(imageId, { altText });
  }

  async deleteAllPropertyImages(propertyId: string): Promise<boolean> {
    // Get all images for the property
    const images = await propertyImageRepository.findByPropertyId(propertyId);
    
    // Delete files from filesystem
    for (const image of images) {
      try {
        const filePath = path.join(process.cwd(), 'uploads', path.basename(image.imageUrl));
        await fs.unlink(filePath);
      } catch (error) {
        console.warn(`Failed to delete image file: ${image.imageUrl}`, error);
      }
    }

    return await propertyImageRepository.deleteByPropertyId(propertyId);
  }
}

export const propertyImageService = new PropertyImageService();