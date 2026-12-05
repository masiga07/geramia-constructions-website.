import { asc, eq } from "drizzle-orm";
import {
  InsertProject,
  InsertProjectImage,
  projects,
  projectImages,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Get all projects for the admin dashboard.
 */
export async function listAllProjects() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), asc(projects.id));
}

/**
 * Get published projects for the public website.
 */
export async function listPublishedProjects() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db
    .select()
    .from(projects)
    .where(eq(projects.isPublished, 1))
    .orderBy(asc(projects.sortOrder), asc(projects.id));
}

/**
 * Get all images belonging to a project.
 */
export async function listProjectImages(projectId: number) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db
    .select()
    .from(projectImages)
    .where(eq(projectImages.projectId, projectId))
    .orderBy(asc(projectImages.sortOrder), asc(projectImages.id));
}

/**
 * Create a new project.
 */
export async function createProject(project: InsertProject) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db.insert(projects).values(project);
}

/**
 * Add an image to a project.
 */
export async function addProjectImage(image: InsertProjectImage) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db.insert(projectImages).values(image);
}

/**
 * Update project details.
 */
export async function updateProject(
  id: number,
  updates: Partial<InsertProject>,
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db.update(projects).set(updates).where(eq(projects.id, id));
}

/**
 * Publish or unpublish a project.
 */
export async function setProjectPublished(
  id: number,
  isPublished: 0 | 1,
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db
    .update(projects)
    .set({ isPublished })
    .where(eq(projects.id, id));
}

/**
 * Delete a project.
 * Its images are automatically deleted through the database foreign key.
 */
export async function deleteProject(id: number) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db.delete(projects).where(eq(projects.id, id));
}