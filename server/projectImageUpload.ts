
import { randomUUID } from "node:crypto";
import { addProjectImage } from "./projectsDb";
import { storagePut } from "./storage";

const MAX_IMAGE_SIZE = 7 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type UploadProjectImageInput = {
  projectId: number;
  dataUrl: string;
  altText: string;
  sortOrder: number;
};

export async function saveProjectImageUpload(
  input: UploadProjectImageInput,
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
  const key = `projects/${input.projectId}/${randomUUID()}.${extension}`;

  const uploaded = await storagePut(
    key,
    imageBuffer,
    contentType,
  );

  await addProjectImage({
    projectId: input.projectId,
    imagePath: uploaded.url,
    altText: input.altText.trim(),
    sortOrder: input.sortOrder,
  });

  return {
    success: true,
    imagePath: uploaded.url,
  };
}