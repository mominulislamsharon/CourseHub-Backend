import { z } from "zod";

export const createPaymentValidationSchema = z.object({
  body: z.object({
    enrollmentId: z.string().regex(
      /^[0-9a-fA-F]{24}$/,
      "Invalid enrollment ID",
    ),
  }),
});

export const transactionIdValidationSchema = z.object({
  params: z.object({
    transactionId: z.string().min(1),
  }),
});