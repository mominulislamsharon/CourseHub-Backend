import { z } from "zod";

export const createEnrollmentValidationSchema = z.object({
  body: z.object({
    courseId: z.string().regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid course ID",
    ),
  }),
});

export const enrollmentIdValidationSchema = z.object({
  params: z.object({
    enrollmentId: z.string().regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid enrollment ID",
    ),
  }),
});