
import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User, AdminAccount } from "../../drizzle/schema";
import {
  authenticateAdminSession,
  ADMIN_SESSION_COOKIE,
} from "../adminAuth";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
  admin: AdminAccount | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let admin: AdminAccount | null = null;

  // Authenticate the custom Geramia administrator session.
  try {
    const sessionToken = opts.req.cookies?.[ADMIN_SESSION_COOKIE];

    if (typeof sessionToken === "string") {
      admin = (await authenticateAdminSession(sessionToken)) ?? null;
    }
  } catch (error) {
    console.error("[Admin Auth] Session verification failed:", error);
    admin = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user: null,
    admin,
  };
}