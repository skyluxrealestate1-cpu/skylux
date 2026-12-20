// ============================================================
// Zod Validation — Contact Message
// ============================================================
import { z } from "zod";

export const contactMessageSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(200, "Name is too long")
    .trim(),
  phone: z
    .string()
    .min(1, "Phone is required")
    .max(20, "Phone is too long")
    .trim(),
  secondaryPhone: z
    .string()
    .max(20, "Secondary phone number is too long")
    .optional()
    .or(z.literal("")),
  email: z
    .string()
    .email("Invalid email")
    .max(320, "Email is too long")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .min(1, "Message is required")
    .max(5000, "Message is too long")
    .trim(),
  language: z.enum(["en", "ar"]).optional().default("en"),
  // Honeypot field — must be empty
  _hp: z.string().max(0, "Bot detected").optional().default(""),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
