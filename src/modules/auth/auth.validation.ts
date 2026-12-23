import { z } from "zod";

const registerValidationSchema = z.object({
  body: z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please provide a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  }),
});

export default registerValidationSchema;

export const loginValidationSchema = z.object({
  body: z.object({
    email: z.string().email("Please provide a valid email"),
    password: z.string().min(1, "Password is required"),
  }),
});

export const googleLoginValidationSchema = z.object({
  body: z.object({
    credential: z.string().min(1, "Google credential is required"),
  }),
});
