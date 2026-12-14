
import { randomUUID } from "node:crypto";
import { createGalleryImage } from "./galleryDb";
import { storagePut, storageDelete } from "./storage";

const MAX_IMAGE_SIZE = 7 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type GalleryCategory =
  | "residential"
  | "commercial"
  | "industrial"
  | "road-marking"
  | "ongoing-projects";

type UploadGalleryImageInput = {
  title: string;
  description?: string;
  category: GalleryCategory;
  location?: string;
  dataUrl: string;
  isPublished?: 0 | 1;
};

export async function saveGalleryImageUpload(
  input: UploadGalleryImageInput,
) {
  const match = input.dataUrl.match(
    /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]*={0,2})$/,
  );

  if (!match) {
    throw new Error("Invalid image data. Use JPEG, PNG or WebP.");
  }

  const contentType = match[1] as keyof typeof ALLOWED_IMAGE_TYPES;
  const imageBuffer = Buffer.from(match[2], "base64");

  if (!imageBuffer.length || imageBuffer.length > MAX_IMAGE_SIZE) {
    throw new Error("Image must be smaller than 7 MB.");
  }

  const isValidImage =
    (contentType === "image/jpeg" &&
      imageBuffer[0] === 0xff &&
      imageBuffer[1] === 0xd8 &&
      imageBuffer[2] === 0xff) ||
    (contentType === "image/png" &&
      imageBuffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      )) ||
    (contentType === "image/webp" &&
      imageBuffer.toString("ascii", 0, 4) === "RIFF" &&
      imageBuffer.toString("ascii", 8, 12) === "WEBP");

  if (!isValidImage) {
    throw new Error("The uploaded file is not a valid image.");
  }

  const extension = ALLOWED_IMAGE_TYPES[contentType];
  const storageKey = `gallery/${randomUUID()}.${extension}`;

  const uploaded = await storagePut(
    storageKey,
    imageBuffer,
    contentType,
  );

  try {
    await createGalleryImage({
      title: input.title.trim(),
      description: input.description?.trim() || null,
      category: input.category,
      location: input.location?.trim() || null,
      imagePath: uploaded.url,
      storageKey: uploaded.key,
      isPublished: input.isPublished ?? 0,
    });
  } catch (error) {
    // Prevent an orphaned image if database insertion fails.
    await storageDelete(uploaded.key).catch(() => false);
    throw error;
  }

  return {
    success: true,
    imagePath: uploaded.url,
  };
}