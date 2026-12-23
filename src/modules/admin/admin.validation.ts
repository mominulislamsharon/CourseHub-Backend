import { z } from "zod";
import { USER_ROLE } from "../user/user.interface";

export const getAllUsersValidationSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),

    limit: z.coerce.number().int().min(1).max(100).optional(),

    searchTerm: z.string().optional(),

    role: z.nativeEnum(USER_ROLE).optional(),

    isBlocked: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),

    sortBy: z.string().optional(),

    sortOrder: z.enum(["asc", "desc"]).optional(),
  }),
});

export const updateUserRoleValidationSchema = z.object({
  params: z.object({
    userId: z.string().min(1, "User ID is required"),
  }),
  body: z.object({
    role: z.nativeEnum(USER_ROLE),
  }),
});

export const updateUserStatusValidationSchema = z.object({
  params: z.object({
    userId: z.string().min(1, "User ID is required"),
  }),
  body: z.object({
    isBlocked: z.boolean(),
  }),
});