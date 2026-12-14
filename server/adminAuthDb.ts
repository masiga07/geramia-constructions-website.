
import { and, eq, lt } from "drizzle-orm";
import {
  adminAccounts,
  adminSessions,
  type InsertAdminAccount,
} from "../drizzle/schema";
import { getDb } from "./db";

export async function getAdminByEmail(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const normalizedEmail = email.trim().toLowerCase();

  const result = await db
    .select()
    .from(adminAccounts)
    .where(eq(adminAccounts.email, normalizedEmail))
    .limit(1);

  return result[0] ?? undefined;
}

export async function getAdminById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const result = await db
    .select()
    .from(adminAccounts)
    .where(eq(adminAccounts.id, id))
    .limit(1);

  return result[0] ?? undefined;
}

export async function listAdminAccounts() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  return db
    .select({
      id: adminAccounts.id,
      name: adminAccounts.name,
      email: adminAccounts.email,
      adminLevel: adminAccounts.adminLevel,
      isActive: adminAccounts.isActive,
      createdAt: adminAccounts.createdAt,
    })
    .from(adminAccounts);
}

type AdminAccountUpdate = Partial<
  Pick<
    typeof adminAccounts.$inferInsert,
    "name" | "email" | "adminLevel" | "isActive"
  >
>;

export async function updateAdminAccount(
  id: number,
  updates: AdminAccountUpdate,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const normalizedUpdates = {
    ...updates,
    ...(updates.email !== undefined
      ? { email: updates.email.trim().toLowerCase() }
      : {}),
  };

  await db
    .update(adminAccounts)
    .set(normalizedUpdates)
    .where(eq(adminAccounts.id, id));

  await deleteAllAdminSessions(id);

  return getAdminById(id);
}

export async function createAdminAccount(account: InsertAdminAccount) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const normalizedAccount = {
    ...account,
    email: account.email.trim().toLowerCase(),
  };

  await db.insert(adminAccounts).values(normalizedAccount);

  return getAdminByEmail(normalizedAccount.email);
}

/**
 * Permanently delete an administrator account.
 * The database only permits deletion when the account is inactive.
 */
export async function deleteInactiveAdminAccount(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db
    .delete(adminAccounts)
    .where(
      and(
        eq(adminAccounts.id, id),
        eq(adminAccounts.isActive, 0),
        eq(adminAccounts.adminLevel, "owner"),
      ),
    );

  return { success: true } as const;
}

export async function createAdminSession(
  adminId: number,
  tokenHash: string,
  expiresAt: Date,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db.insert(adminSessions).values({
    adminId,
    tokenHash,
    expiresAt,
  });
}

export async function getAdminBySessionTokenHash(tokenHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const result = await db
    .select({
      session: adminSessions,
      admin: adminAccounts,
    })
    .from(adminSessions)
    .innerJoin(
      adminAccounts,
      eq(adminSessions.adminId, adminAccounts.id),
    )
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        eq(adminAccounts.isActive, 1),
      ),
    )
    .limit(1);

  const record = result[0];

  if (!record || record.session.expiresAt <= new Date()) {
    return undefined;
  }

  return record.admin;
}

export async function deleteAdminSession(tokenHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db
    .delete(adminSessions)
    .where(eq(adminSessions.tokenHash, tokenHash));
}

export async function deleteExpiredAdminSessions() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db
    .delete(adminSessions)
    .where(lt(adminSessions.expiresAt, new Date()));
}

export async function deleteAllAdminSessions(adminId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db
    .delete(adminSessions)
    .where(eq(adminSessions.adminId, adminId));
}

export async function countActiveCreatorAccounts() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const result = await db
    .select({ id: adminAccounts.id })
    .from(adminAccounts)
    .where(
      and(
        eq(adminAccounts.adminLevel, "creator"),
        eq(adminAccounts.isActive, 1),
      ),
    );

  return result.length;
}