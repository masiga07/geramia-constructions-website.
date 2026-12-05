
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { saveProjectImageUpload } from "./projectImageUpload";

import {
  publicProcedure,
  contentAdminProcedure,
  creatorProcedure,
  router,
} from "./_core/trpc";

import {
  addProjectImage,
  createProject,
  deleteProject,
  listAllProjects,
  listProjectImages,
  listPublishedProjects,
  setProjectPublished,
  updateProject,
} from "./projectsDb";

import {
  createContactEnquiry,
  listContactEnquiries,
  updateContactEnquiryStatus,
} from "./enquiriesDb";

import {
  createAdminAccount,
  deleteAllAdminSessions,
  getAdminByEmail,
  getAdminById,
  listAdminAccounts,
  updateAdminAccount,
} from "./adminAuthDb";

import {
  ADMIN_SESSION_COOKIE,
  createAdminLoginSession,
  hashAdminPassword,
  logoutAdminSession,
  verifyAdminPassword,
} from "./adminAuth";

// PROJECT VALIDATION

const createProjectInput = z.object({
  slug: z.string().trim().min(1).max(180),
  name: z.string().trim().min(1).max(255),
  sector: z.string().trim().min(1).max(120),
  location: z.string().trim().min(1).max(255),
  year: z.string().trim().min(1).max(20),
  status: z.enum(["ongoing", "completed"]),
  scope: z.string().trim().min(1),
  metric: z.string().trim().min(1).max(255),
  accent: z.enum(["lemon", "glacier"]),
  isPublished: z.union([z.literal(0), z.literal(1)]).default(1),
  sortOrder: z.number().int().min(0).default(0),
});

const updateProjectInput = z.object({
  id: z.number().int().positive(),
  slug: z.string().trim().min(1).max(180).optional(),
  name: z.string().trim().min(1).max(255).optional(),
  sector: z.string().trim().min(1).max(120).optional(),
  location: z.string().trim().min(1).max(255).optional(),
  year: z.string().trim().min(1).max(20).optional(),
  status: z.enum(["ongoing", "completed"]).optional(),
  scope: z.string().trim().min(1).optional(),
  metric: z.string().trim().min(1).max(255).optional(),
  accent: z.enum(["lemon", "glacier"]).optional(),
  isPublished: z.union([z.literal(0), z.literal(1)]).optional(),
  sortOrder: z.number().int().min(0).optional(),
}).refine(
  (input) => Object.keys(input).some((key) => key !== "id"),
  { message: "At least one project field must be provided." },
);

const projectImageInput = z.object({
  projectId: z.number().int().positive(),
  imagePath: z.string().trim().min(1).max(500),
  altText: z.string().trim().min(1).max(255),
  sortOrder: z.number().int().min(0).default(0),
});

const uploadProjectImageInput = z.object({
  projectId: z.number().int().positive(),
  dataUrl: z.string().min(1).max(10_000_000),
  altText: z.string().trim().min(1).max(255),
  sortOrder: z.number().int().min(0).default(0),
});

// ADMIN VALIDATION

const adminLoginInput = z.object({
  email: z.string().trim().email().max(320),
  password: z.string().min(1),
});

const createAdminInput = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(320),
  password: z.string().min(12).max(1024),
  adminLevel: z.enum(["creator", "owner"]),
});

const updateAdminInput = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(160).optional(),
  email: z.string().trim().email().max(320).optional(),
  adminLevel: z.enum(["creator", "owner"]).optional(),
  isActive: z.union([z.literal(0), z.literal(1)]).optional(),
}).refine(
  (input) => Object.keys(input).some((key) => key !== "id"),
  { message: "At least one administrator field must be provided." },
);

// CONTACT ENQUIRY VALIDATION

const createEnquiryInput = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(320),
  phoneNumber: z.string().trim().max(30).optional(),
  company: z.string().trim().max(255).optional(),
  projectType: z.string().trim().min(1).max(120),
  budget: z.string().trim().max(120).optional(),
  message: z.string().trim().min(12).max(10000),
});

const updateEnquiryStatusInput = z.object({
  id: z.number().int().positive(),
  status: z.enum(["new", "read", "responded"]),
});

// APPLICATION ROUTER

export const appRouter = router({
  system: systemRouter,

  // EXISTING USER AUTHENTICATION
  auth: router({
    me: publicProcedure.query(({ ctx }) => ctx.user),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);

      ctx.res.clearCookie(COOKIE_NAME, {
        ...cookieOptions,
        maxAge: -1,
      });

      return { success: true } as const;
    }),
  }),

  // GERAMIA ADMIN AUTHENTICATION
  adminAuth: router({
    me: publicProcedure.query(({ ctx }) => ctx.admin ?? null),

    login: publicProcedure
      .input(adminLoginInput)
      .mutation(async ({ input, ctx }) => {
        const account = await getAdminByEmail(input.email);

        if (
          !account ||
          account.isActive !== 1 ||
          !(await verifyAdminPassword(input.password, account.passwordHash))
        ) {
          throw new Error("Invalid email or password.");
        }

        const session = await createAdminLoginSession(account.id);
        const cookieOptions = getSessionCookieOptions(ctx.req);

        ctx.res.cookie(ADMIN_SESSION_COOKIE, session.token, {
          ...cookieOptions,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          expires: session.expiresAt,
        });

        return {
          id: account.id,
          name: account.name,
          email: account.email,
          adminLevel: account.adminLevel,
          isActive: account.isActive,
        };
      }),

    logout: publicProcedure.mutation(async ({ ctx }) => {
      const token = ctx.req.cookies?.[ADMIN_SESSION_COOKIE];

      if (token) {
        await logoutAdminSession(token);
      }

      const cookieOptions = getSessionCookieOptions(ctx.req);

      ctx.res.clearCookie(ADMIN_SESSION_COOKIE, {
        ...cookieOptions,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: -1,
      });

      return { success: true } as const;
    }),

    // CREATOR-ONLY ADMINISTRATOR MANAGEMENT
    list: creatorProcedure.query(async () => {
      return await listAdminAccounts();
    }),

    create: creatorProcedure
      .input(createAdminInput)
      .mutation(async ({ input }) => {
        const existing = await getAdminByEmail(input.email);

        if (existing) {
          throw new Error("An administrator with this email already exists.");
        }

        const passwordHash = await hashAdminPassword(input.password);

        await createAdminAccount({
          name: input.name,
          email: input.email,
          passwordHash,
          adminLevel: input.adminLevel,
          isActive: 1,
        });

        return { success: true } as const;
      }),

    update: creatorProcedure
      .input(updateAdminInput)
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        const target = await getAdminById(id);

        if (!target) {
          throw new Error("Administrator account not found.");
        }

        if (target.adminLevel === "creator") {
          throw new Error("The Creator account cannot be modified here.");
        }

        await updateAdminAccount(id, updates);

        if (updates.isActive === 0) {
          await deleteAllAdminSessions(id);
        }

        return { success: true } as const;
      }),
  }),

  // PUBLIC AND ADMIN CONTACT ENQUIRIES
  enquiries: router({
    create: publicProcedure
      .input(createEnquiryInput)
      .mutation(async ({ input }) => {
        await createContactEnquiry({
          name: input.name,
          email: input.email,
          phoneNumber: input.phoneNumber || null,
          company: input.company || null,
          projectType: input.projectType,
          budget: input.budget || null,
          message: input.message,
        });

        return { success: true } as const;
      }),

    adminList: contentAdminProcedure.query(async () => {
      return await listContactEnquiries();
    }),

    updateStatus: contentAdminProcedure
      .input(updateEnquiryStatusInput)
      .mutation(async ({ input }) => {
        await updateContactEnquiryStatus(input.id, input.status);
        return { success: true } as const;
      }),
  }),

  // CONSTRUCTION PROJECT MANAGEMENT
  projects: router({
    adminList: contentAdminProcedure.query(async () => {
      const projectRows = await listAllProjects();

      return Promise.all(
        projectRows.map(async (project) => ({
          ...project,
          images: await listProjectImages(project.id),
        })),
      );
    }),

    publicList: publicProcedure.query(async () => {
      const projectRows = await listPublishedProjects();

      return Promise.all(
        projectRows.map(async (project) => ({
          ...project,
          images: await listProjectImages(project.id),
        })),
      );
    }),

    create: contentAdminProcedure
      .input(createProjectInput)
      .mutation(async ({ input }) => {
        await createProject(input);
        return { success: true } as const;
      }),

    update: contentAdminProcedure
      .input(updateProjectInput)
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await updateProject(id, updates);
        return { success: true } as const;
      }),

    addImage: contentAdminProcedure
      .input(projectImageInput)
      .mutation(async ({ input }) => {
        await addProjectImage(input);
        return { success: true } as const;
      }),

    // DIRECT IMAGE UPLOAD FROM ADMIN DASHBOARD
    uploadImage: contentAdminProcedure
      .input(uploadProjectImageInput)
      .mutation(async ({ input }) => {
        return await saveProjectImageUpload(input);
      }),

    setPublished: contentAdminProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          isPublished: z.union([z.literal(0), z.literal(1)]),
        }),
      )
      .mutation(async ({ input }) => {
        await setProjectPublished(input.id, input.isPublished);
        return { success: true } as const;
      }),

    delete: contentAdminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input }) => {
        await deleteProject(input.id);
        return { success: true } as const;
      }),
  }),
});

export type AppRouter = typeof appRouter;