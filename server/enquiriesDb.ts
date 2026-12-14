
import { and, desc, eq } from "drizzle-orm";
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

/**
 * Permanently delete an enquiry only if it has been marked as responded.
 * Intended for administrator use only.
 */
export async function deleteRespondedContactEnquiry(id: number) {
  const db = await getDb();

  if (!db) {
    throw new Error("Database is not available");
  }

  const result = await db
    .delete(contactEnquiries)
    .where(
      and(
        eq(contactEnquiries.id, id),
        eq(contactEnquiries.status, "responded"),
      ),
    );

  return { success: true } as const;
}