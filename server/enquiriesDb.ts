import { desc, eq } from "drizzle-orm";
import {
  contactEnquiries,
  InsertContactEnquiry,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Save a new enquiry submitted through the public website.
 */
export async function createContactEnquiry(
  enquiry: Omit<InsertContactEnquiry, "id" | "status" | "createdAt">,
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db.insert(contactEnquiries).values(enquiry);

  return { success: true } as const;
}

/**
 * Retrieve enquiries, newest first.
 * Intended for administrator use only.
 */
export async function listContactEnquiries() {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  return db
    .select()
    .from(contactEnquiries)
    .orderBy(desc(contactEnquiries.createdAt));
}

/**
 * Update an enquiry's status.
 * Intended for administrator use only.
 */
export async function updateContactEnquiryStatus(
  id: number,
  status: "new" | "read" | "responded",
) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  await db
    .update(contactEnquiries)
    .set({ status })
    .where(eq(contactEnquiries.id, id));

  return { success: true } as const;
}