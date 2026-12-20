import { z } from "zod";
import {
  ADMIN_ROLES,
  DIEBACK_OPTIONS,
  HEALTH_CLASSES,
  IRRIGATION_METHODS,
  LEAF_CONDITIONS,
  PLANTING_METHODS,
  SOIL_CONDITIONS,
  SURVIVAL_STATUSES,
  VOLUNTEER_STATUSES,
} from "./constants";

export const loginSchema = z.object({
  adminCode: z
    .string()
    .trim()
    .min(3, "Enter your admin ID (for example, ADM-0001).")
    .max(20)
    .transform((v) => v.toUpperCase()),
  password: z.string().min(1, "Enter your password.").max(128),
});

export const volunteerSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(40)
    .regex(/^[0-9+\-\s()]+$/, "Phone number can only include digits, +, -, spaces, or parentheses."),
  email: z.string().trim().email("Please enter a valid email address.").max(150),
  ageGroup: z.string().trim().min(1, "Select your age group.").max(60),
  district: z.string().trim().min(1, "Select your district.").max(80),
  availability: z.string().trim().min(1, "Select when you are available.").max(100),
  motivation: z
    .string()
    .trim()
    .min(10, "Please share a short sentence (at least 10 characters) about why you want to join.")
    .max(1500),
  experience: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you agree that our team may contact you about volunteering.",
    }),
  }),
});

export const volunteerPatchSchema = z.object({
  status: z.enum(VOLUNTEER_STATUSES).optional(),
  adminNotes: z.string().trim().max(1500).optional(),
});

export const speciesSchema = z.object({
  scientificName: z
    .string()
    .trim()
    .min(3, "Enter the scientific name (Genus species).")
    .max(120),
  commonName: z.string().trim().min(2, "Enter the common name.").max(120),
  localName: z.string().trim().max(120).optional().default(""),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{6}$/, "Species code must be exactly 6 uppercase letters (e.g. PLAORI).")
    .optional(),
  description: z.string().trim().max(600).optional().default(""),
});

const optionalPositiveNumber = (max: number, label: string) =>
  z
    .preprocess(
      (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
      z
        .number({ invalid_type_error: `${label} must be a number.` })
        .min(0, `${label} cannot be negative.`)
        .max(max, `${label} looks unusually large (max ${max}).`)
        .nullable()
    )
    .optional()
    .default(null);

export const treeUpdatePayloadSchema = z.object({
  recordedAt: z.string().min(1, "Select the update date."),
  speciesId: z.coerce.number().int().positive("Select a tree species."),
  survivalStatus: z.enum(SURVIVAL_STATUSES),
  plantedAt: z.string().min(1, "Select the planting or restoration date."),
  ageYears: z.coerce
    .number({ invalid_type_error: "Age must be a number." })
    .min(0, "Age cannot be negative.")
    .max(500, "Age must be under 500 years."),
  heightM: optionalPositiveNumber(120, "Height"),
  latitude: z.coerce
    .number({ invalid_type_error: "Latitude must be a number." })
    .min(-90)
    .max(90),
  longitude: z.coerce
    .number({ invalid_type_error: "Longitude must be a number." })
    .min(-180)
    .max(180),
  areaDescription: z
    .string()
    .trim()
    .min(3, "Describe the area around the tree.")
    .max(800),
  plantingMethod: z.enum(PLANTING_METHODS),
  irrigationMethod: z.enum(IRRIGATION_METHODS),
  crownHeightM: optionalPositiveNumber(100, "Crown height"),
  crownWidthM: optionalPositiveNumber(80, "Crown width"),
  trunkCircumferenceCm: optionalPositiveNumber(2000, "Trunk circumference"),
  leafCondition: z.enum(LEAF_CONDITIONS),
  diseaseOrPests: z.boolean().default(false),
  diseaseOrPestsNote: z.string().trim().max(500).optional().default(""),
  visibleDamage: z.boolean().default(false),
  visibleDamageNote: z.string().trim().max(500).optional().default(""),
  dieback: z.enum(DIEBACK_OPTIONS),
  soilCondition: z.enum(SOIL_CONDITIONS),
  waterStress: z.boolean().default(false),
  waterStressNote: z.string().trim().max(500).optional().default(""),
  overallHealth: z.enum(HEALTH_CLASSES),
  notes: z.string().trim().max(2000).optional().default(""),
  parkZone: z.string().trim().max(120).optional().default(""),
});

export const createAdminSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the person's full name.").max(120),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(150)
    .optional()
    .or(z.literal("")),
  role: z.enum(ADMIN_ROLES),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export const updateAdminSchema = z.object({
  role: z.enum(ADMIN_ROLES).optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
});

/**
 * Parses a date string like "2026-12-20" into a safe UTC Date object.
 */
export function parseIsoDate(dateStr: string): Date | null {
  const trimmed = dateStr.trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T10:00:00Z`
    : trimmed;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

/**
 * Helper to turn a FormData field into a boolean.
 */
export function formBool(val: FormDataEntryValue | null): boolean {
  return val === "true" || val === "on" || val === "1";
}
