/**
 * Cloudinary Integration
 * Handles image upload, optimization, and CDN delivery
 */

import { v2 as cloudinary } from "cloudinary";

// Initialize Cloudinary
if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export interface CloudinaryUploadOptions {
  folder?: string;
  public_id?: string;
  resource_type?: "image" | "video" | "auto";
  quality?: "auto";
  fetch_format?: "auto";
  width?: number;
  height?: number;
  crop?: string;
  gravity?: string;
}

/**
 * Generate optimized Cloudinary URL for image
 * Applies automatic optimization, resizing, and format conversion
 */
export function getOptimizedImageUrl(
  publicId: string,
  options: {
    width?: number;
    height?: number;
    quality?: "auto" | "low" | "medium" | "high";
    format?: "webp" | "jpg" | "png" | "auto";
  } = {}
): string {
  const {
    width = 800,
    height = 600,
    quality = "auto",
    format = "auto",
  } = options;

  const transforms = [
    width ? `w_${width}` : null,
    height ? `h_${height}` : null,
    `c_fill`,
    `q_${quality}`,
    `f_${format}`,
  ]
    .filter(Boolean)
    .join("/");

  return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${transforms}/${publicId}`;
}

/**
 * Upload image to Cloudinary with optimization
 */
export async function uploadToCloudinary(
  fileBuffer: Buffer | string,
  fileName: string,
  options: CloudinaryUploadOptions = {}
): Promise<{ url: string; publicId: string; cloudinaryUrl: string }> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new Error("Cloudinary not configured");
  }

  try {
    const uploadOptions = {
      folder: options.folder || "creatorpay/media",
      public_id: options.public_id || `${Date.now()}-${Math.random().toString(36).substring(7)}`,
      quality: "auto",
      fetch_format: "auto",
      resource_type: options.resource_type || "auto",
      eager: [
        // Optimize for profile image (square, 400x400)
        {
          width: 400,
          height: 400,
          crop: "fill",
          gravity: "face",
          quality: "auto",
          fetch_format: "auto",
        },
        // Optimize for banner (16:9, 1200x675)
        {
          width: 1200,
          height: 675,
          crop: "fill",
          gravity: "auto",
          quality: "auto",
          fetch_format: "auto",
        },
      ],
    };

    // Upload using data URI or file stream
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      if (typeof fileBuffer === "string") {
        // If it's a data URI or URL
        uploadStream.end(Buffer.from(fileBuffer, "base64"));
      } else {
        // If it's a buffer
        uploadStream.end(fileBuffer);
      }
    });

    const data = result as any;
    return {
      url: data.secure_url,
      publicId: data.public_id,
      cloudinaryUrl: data.secure_url,
    };
  } catch (error) {
    console.error("[Cloudinary] Upload failed:", error);
    throw error;
  }
}

/**
 * Delete image from Cloudinary
 */
export async function deleteFromCloudinary(publicId: string): Promise<boolean> {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new Error("Cloudinary not configured");
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === "ok";
  } catch (error) {
    console.error("[Cloudinary] Delete failed:", error);
    return false;
  }
}

/**
 * Generate transformation URL with specific optimizations
 */
export function generateTransformUrl(
  publicId: string,
  type: "profile" | "banner" | "campaign" = "campaign"
): string {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    return "";
  }

  const transformations: Record<string, string> = {
    profile: "w_400,h_400,c_fill,g_face,q_auto,f_auto",
    banner: "w_1200,h_675,c_fill,g_auto,q_auto,f_auto",
    campaign: "w_800,h_600,c_fill,g_auto,q_auto,f_auto",
  };

  const transform = transformations[type] || transformations.campaign;
  return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${transform}/${publicId}`;
}
