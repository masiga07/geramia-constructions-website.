
import "dotenv/config";

import { and, eq } from "drizzle-orm";
import { getDb } from "./db";
import { projects, projectImages } from "../drizzle/schema";
import type { InsertProject } from "../drizzle/schema";

const projectRecords: InsertProject[] = [
  {
    slug: "garden-estate",
    name: "Garden Estate Residence",
    sector: "Residential",
    location: "Garden Estate, Thika Road, Nairobi, Kenya",
    year: "2021",
    status: "completed",
    scope: "Construction of a four-bedroom residential mansionette.",
    metric: "4 bedrooms",
    accent: "glacier",
    isPublished: 1,
    sortOrder: 1,
  },
  {
    slug: "eldoret-afa-packhouse",
    name: "AFA Packhouse",
    sector: "Industrial Construction",
    location: "Eldoret Airport, Eldoret, Kenya",
    year: "2026",
    status: "ongoing",
    scope:
      "Construction of the AFA Packhouse, including a 300 m³ reinforced concrete underground water tank, waterproofing membrane installation and PVC waterbars.",
    metric: "300 m³ Underground Water Tank",
    accent: "lemon",
    isPublished: 1,
    sortOrder: 2,
  },
  {
    slug: "wajir-airport-road-marking",
    name: "Wajir Airport Road Marking",
    sector: "Road Marking",
    location: "Wajir Airport, Wajir County, Kenya",
    year: "2025",
    status: "completed",
    scope:
      "Road marking works at Wajir Airport, completed and handed over in 2025.",
    metric: "Completed & Handed Over",
    accent: "glacier",
    isPublished: 1,
    sortOrder: 3,
  },
];

const imageRecords = [
  {
    projectSlug: "garden-estate",
    imagePath: "/images/garden-estate-mansion/garden-estate-01.jpg",
    altText: "Garden Estate residential mansionette",
    sortOrder: 1,
  },
  {
    projectSlug: "garden-estate",
    imagePath: "/images/garden-estate-mansion/garden-estate-02.jpg",
    altText: "Additional view of Garden Estate residence",
    sortOrder: 2,
  },
  {
    projectSlug: "eldoret-afa-packhouse",
    imagePath: "/images/eldoret-packhouse/afa-packhouse-02.webp",
    altText: "AFA Packhouse construction project in Eldoret",
    sortOrder: 1,
  },
  {
    projectSlug: "eldoret-afa-packhouse",
    imagePath: "/images/eldoret-packhouse/afa-packhouse-02.webp",
    altText: "Additional view of AFA Packhouse construction",
    sortOrder: 2,
  },
  {
    projectSlug: "wajir-airport-road-marking",
    imagePath:
      "/images/geramia-road-marking-photos/geramia-road-marking-01.jpg",
    altText: "Road marking works at Wajir Airport",
    sortOrder: 1,
  },
  {
    projectSlug: "wajir-airport-road-marking",
    imagePath:
      "/images/geramia-road-marking-photos/geramia-road-marking-02.jpg",
    altText: "Additional road marking work at Wajir Airport",
    sortOrder: 2,
  },
];

async function seedProjects() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database connection is unavailable.");
  }

  for (const project of projectRecords) {
    // Find the project by its unique slug.
    const existingProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.slug, project.slug));

    let projectId: number;

    if (existingProjects.length > 0) {
      projectId = existingProjects[0].id;
      console.log(`Project already exists: ${project.name}`);
    } else {
      await db.insert(projects).values(project);

      const createdProjects = await db
        .select({ id: projects.id })
        .from(projects)
        .where(eq(projects.slug, project.slug));

      if (createdProjects.length === 0) {
        throw new Error(`Could not retrieve newly created project: ${project.name}`);
      }

      projectId = createdProjects[0].id;
      console.log(`Created project: ${project.name}`);
    }

    // Add each image only if that exact image path is not already registered.
    const projectImagesToAdd = imageRecords.filter(
      image => image.projectSlug === project.slug,
    );

    for (const image of projectImagesToAdd) {
      const existingImages = await db
        .select({ id: projectImages.id })
        .from(projectImages)
        .where(
          and(
            eq(projectImages.projectId, projectId),
            eq(projectImages.imagePath, image.imagePath),
          ),
        );

      if (existingImages.length === 0) {
        await db.insert(projectImages).values({
          projectId,
          imagePath: image.imagePath,
          altText: image.altText,
          sortOrder: image.sortOrder,
        });

        console.log(`  Added image: ${image.imagePath}`);
      } else {
        console.log(`  Image already exists: ${image.imagePath}`);
      }
    }
  }

  console.log("\nProject seeding completed successfully.");
}

seedProjects()
  .then(() => process.exit(0))
  .catch(error => {
    console.error("Project seeding failed:", error);
    process.exit(1);
  });