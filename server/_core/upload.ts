/**
 * Upload Route Handler
 * Handles file uploads and integrates with Cloudinary
 */

import { Request, Response } from "express";
import { uploadToCloudinary } from "./cloudinary";

export async function handleUpload(req: Request, res: Response) {
  try {
    const { fileData, fileName, type, creatorId } = req.body;

    if (!fileData || !fileName || !type || !creatorId) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields: fileData, fileName, type, creatorId",
      });
    }

    if (!["PROFILE_IMAGE", "BANNER_IMAGE", "CAMPAIGN_ASSET"].includes(type)) {
      return res.status(400).json({
        success: false,
        error: "Invalid media type",
      });
    }

    // Convert base64 to buffer
    const buffer = Buffer.from(fileData, "base64");

    // Upload to Cloudinary with optimization
    const uploadResult = await uploadToCloudinary(buffer, fileName, {
      folder: `creatorpay/${type.toLowerCase()}`,
      public_id: `creator-${creatorId}-${Date.now()}`,
    });

    return res.json({
      success: true,
      url: uploadResult.url,
      cloudinaryUrl: uploadResult.cloudinaryUrl,
      publicId: uploadResult.publicId,
    });
  } catch (error) {
    console.error("[Upload] Error:", error);
    const message = error instanceof Error ? error.message : "Upload failed";
    return res.status(500).json({
      success: false,
      error: message,
    });
  }
}
