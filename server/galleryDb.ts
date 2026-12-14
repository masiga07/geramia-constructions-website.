
import { desc, eq } from "drizzle-orm";
import {
  galleryImages,
  InsertGalleryImage,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Get all Gallery images for the admin dashboard.
 * Newest images appear first.
 */
export async function listAllGalleryImages() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db
    .select()
    .from(galleryImages)
    .orderBy(desc(galleryImages.createdAt), desc(galleryImages.id));
}

/**
 * Get published Gallery images for the public website.
 */
export async function listPublishedGalleryImages() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db
    .select()
    .from(galleryImages)
    .where(eq(galleryImages.isPublished, 1))
    .orderBy(desc(galleryImages.createdAt), desc(galleryImages.id));
}

/**
 * Find a Gallery image by its ID.
 */
export async function getGalleryImageById(id: number) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  const result = await db
    .select()
    .from(galleryImages)
    .where(eq(galleryImages.id, id))
    .limit(1);

  return result[0] ?? null;
}

/**
 * Create a Gallery image record.
 */
export async function createGalleryImage(
  image: InsertGalleryImage,
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db.insert(galleryImages).values(image);
}

/**
 * Update Gallery image details.
 */
export async function updateGalleryImage(
  id: number,
  updates: Partial<InsertGalleryImage>,
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db
    .update(galleryImages)
    .set(updates)
    .where(eq(galleryImages.id, id));
}

/**
 * Publish or unpublish a Gallery image.
 */
export async function setGalleryImagePublished(
  id: number,
  isPublished: 0 | 1,
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db
    .update(galleryImages)
    .set({ isPublished })
    .where(eq(galleryImages.id, id));
}

/**
 * Delete a Gallery image database record.
 */
export async function deleteGalleryImage(id: number) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db
    .delete(galleryImages)
    .where(eq(galleryImages.id, id));
}