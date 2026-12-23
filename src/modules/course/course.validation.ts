import { z } from "zod";
import { COURSE_STATUS } from "./course.interface";

const courseBodySchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description is too short"),
  thumbnail: z.string().url().optional(),
  price: z.coerce.number().min(0),
  category: z.string().min(2),
  level: z.enum(["beginner", "intermediate", "advanced"]),
  status: z.nativeEnum(COURSE_STATUS).optional(),
});

export const createCourseValidationSchema = z.object({
  body: courseBodySchema,
});

export const updateCourseValidationSchema = z.object({
  params: z.object({
    courseId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
  body: courseBodySchema.partial(),
});

export const courseIdValidationSchema = z.object({
  params: z.object({
    courseId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
});

export const getAllCoursesValidationSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    searchTerm: z.string().optional(),
    category: z.string().optional(),
    level: z.enum(["beginner", "intermediate", "advanced"]).optional(),
    sortBy: z.enum(["price", "createdAt"]).optional(),
    sortOrder: z.enum(["asc", "desc"]).optional(),
  }),
});
