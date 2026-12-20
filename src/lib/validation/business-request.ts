// ============================================================
// Zod Validation — Business Request
// ============================================================
import { z } from "zod";

export const businessRequestSchema = z.object({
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
  email: z
    .string()
    .email("Invalid email")
    .max(320, "Email is too long")
    .optional()
    .or(z.literal("")),
  whatsapp: z
    .string()
    .max(20, "WhatsApp number is too long")
    .optional()
    .or(z.literal("")),
  secondaryPhone: z
    .string()
    .max(20, "Secondary phone number is too long")
    .optional()
    .or(z.literal("")),
  companyName: z
    .string()
    .min(1, "Company name is required")
    .max(300, "Company name is too long")
    .trim(),
  industry: z
    .string()
    .min(1, "Industry is required")
    .max(100, "Industry is too long"),
  businessType: z
    .string()
    .min(1, "Business type is required")
    .max(100, "Business type is too long"),
  isEstablished: z
    .enum(["YES", "NO", "NOT_SURE"])
    .optional()
    .or(z.literal("")),
  services: z
    .array(z.string().max(100))
    .min(1, "At least one service is required")
    .max(30, "Too many services selected"),
  spaceRequirement: z
    .string()
    .max(100, "Space requirement is too long")
    .optional()
    .or(z.literal("")),
  spaceDescription: z
    .string()
    .max(2000, "Space description is too long")
    .optional()
    .or(z.literal("")),
  brandStyles: z
    .array(z.string().max(50))
    .max(20, "Too many brand styles selected")
    .optional()
    .default([]),
  brandVision: z
    .string()
    .max(3000, "Brand vision is too long")
    .optional()
    .or(z.literal("")),
  brandRequirements: z
    .array(z.string().max(100))
    .max(20, "Too many brand requirements")
    .optional()
    .default([]),
  additionalNotes: z
    .string()
    .max(5000, "Additional notes is too long")
    .optional()
    .or(z.literal("")),
  preferredContact: z
    .enum(["Phone", "WhatsApp", "Email"])
    .optional()
    .default("Phone"),
  language: z.enum(["en", "ar"]).optional().default("en"),
  // Honeypot field — must be empty
  _hp: z.string().max(0, "Bot detected").optional().default(""),
});

export type BusinessRequestInput = z.infer<typeof businessRequestSchema>;
