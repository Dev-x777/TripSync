import { z } from "zod";

export const roleSchema = z.enum(["USER", "ADMIN"]);
export const categorySchema = z.enum([
  "HIDDEN_GEM",
  "LOCAL_FOOD",
  "STREET_ART",
  "NATURE",
  "VIEWPOINT",
  "ARCHITECTURE",
  "EXPERIENCE",
  "NIGHTLIFE",
]);
export const placeStatusSchema = z.enum(["PENDING", "ADMIN_REVIEW", "LIVE", "REJECTED"]);

export const openingHoursSchema = z.record(
  z.string(),
  z.object({
    open: z.string().optional(),
    close: z.string().optional(),
    closed: z.boolean().optional(),
  }),
);

export const placeSubmissionSchema = z.object({
  title: z.string().min(3).max(80),
  city: z.string().min(2),
  citySlug: z.string().min(2),
  neighborhood: z.string().max(80).optional().or(z.literal("")),
  category: categorySchema,
  description: z.string().min(100).max(1000),
  submitterTip: z.string().min(50).max(500),
  tags: z.array(z.string().min(1)).min(1).max(8),
  openingHours: openingHoursSchema.optional().nullable(),
  costRange: z.string().min(2),
  images: z.array(z.string().url()).min(1).max(6),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  confirmRealPlace: z.literal(true),
});

export const registerSchema = z
  .object({
    name: z.string().min(2).max(60),
    email: z.string().email(),
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
    termsAccepted: z.coerce.boolean().refine((value) => value === true, {
      message: "You must accept the terms.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password: z.string().min(8),
    confirmPassword: z.string().min(8),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export const itineraryRequestSchema = z.object({
  city: z.string().min(2),
  citySlug: z.string().min(2),
  cityLat: z.number().optional().nullable(),
  cityLng: z.number().optional().nullable(),
  startDate: z.string().min(4),
  days: z.number().int().min(1).max(10),
  interests: z.array(z.string()).min(1),
  budget: z.string().min(2),
  pace: z.string().min(2),
});

export const itinerarySlotSchema = z.object({
  slot: z.enum(["Morning", "Afternoon", "Evening"]),
  placeName: z.string(),
  description: z.string(),
  tips: z.string(),
  estimatedDuration: z.string(),
  estimatedCost: z.string(),
  lat: z.number(),
  lng: z.number(),
  isHiddenGem: z.boolean(),
  communityPlaceId: z.string().nullable(),
});

export const itineraryDaySchema = z.object({
  day: z.number(),
  dayTheme: z.string(),
  slots: z.array(itinerarySlotSchema).length(3),
});

export const itineraryResponseSchema = z.object({
  city: z.string(),
  days: z.number(),
  bestTimeToVisit: z.string(),
  packingTips: z.array(z.string()).min(3),
  localPhrases: z.array(
    z.object({
      phrase: z.string(),
      translation: z.string(),
    }),
  ),
  daysPlan: z.array(itineraryDaySchema).min(1),
});

export type PlaceSubmissionInput = z.infer<typeof placeSubmissionSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ItineraryRequestInput = z.infer<typeof itineraryRequestSchema>;
export type ItineraryResponse = z.infer<typeof itineraryResponseSchema>;
