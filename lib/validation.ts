import { z } from "zod";

export const signupSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  name: z.string().min(1, "Name is required").optional(),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const reportFormSchema = z.object({
  ideaText: z
    .string()
    .min(20, "Business idea description must be at least 20 characters")
    .max(2000, "Business idea description cannot exceed 2000 characters"),
  market: z.string().min(1, "Target market or location is required"),
  audience: z.string().min(1, "Target audience is required"),
  budget: z.string().max(100, "Budget field length exceeded").optional().or(z.literal("")),
});
