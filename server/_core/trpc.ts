
import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from "@shared/const";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

// Legacy Manus user authentication — preserved.
const requireUser = t.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: UNAUTHED_ERR_MSG,
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

// Legacy Manus administrator authentication — preserved.
export const adminProcedure = t.procedure.use(
  t.middleware(async ({ ctx, next }) => {
    if (!ctx.user || ctx.user.role !== "admin") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: NOT_ADMIN_ERR_MSG,
      });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

// New Geramia administrator authentication.
// Both creator and owner can manage website content.
export const contentAdminProcedure = t.procedure.use(
  t.middleware(async ({ ctx, next }) => {
    if (!ctx.admin) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "GERAMIA_ADMIN_UNAUTHENTICATED",
      });
    }

    return next({
      ctx: {
        ...ctx,
        admin: ctx.admin,
      },
    });
  }),
);

// Only the creator can manage administrator accounts.
export const creatorProcedure = t.procedure.use(
  t.middleware(async ({ ctx, next }) => {
    if (!ctx.admin) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
       message: "GERAMIA_ADMIN_UNAUTHENTICATED",
      });
    }

    if (ctx.admin.adminLevel !== "creator") {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "Only the creator can manage administrator accounts.",
      });
    }

    return next({
      ctx: {
        ...ctx,
        admin: ctx.admin,
      },
    });
  }),
);