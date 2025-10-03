import { Router } from "express";
import { propertyImageController } from "../controllers/property-image.controller";
import { requireRole } from "../middleware/auth.middleware";
import { uploadImages } from "../middleware/upload.middleware";

const router = Router();

// Get all images for a property
router.get("/:propertyId/images", propertyImageController.getPropertyImages);

// Upload multiple images for a property (agents only)
router.post("/:propertyId/images", 
  requireRole("agent"), 
  uploadImages.array('images', 10), 
  propertyImageController.uploadImages
);

// Delete a specific image (agents only)
router.delete("/images/:imageId", 
  requireRole("agent"), 
  propertyImageController.deleteImage
);

// Set primary image (agents only)
router.put("/:propertyId/images/:imageId/primary", 
  requireRole("agent"), 
  propertyImageController.setPrimaryImage
);

// Reorder images (agents only)
router.put("/:propertyId/images/reorder", 
  requireRole("agent"), 
  propertyImageController.reorderImages
);

// Update image alt text (agents only)
router.put("/images/:imageId/alt-text", 
  requireRole("agent"), 
  propertyImageController.updateAltText
);

export { router as propertyImageRoutes };