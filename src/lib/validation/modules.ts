import { z } from "zod";

export const EmergencyContactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  relationship: z.string().min(2, "Relationship is required"),
  phone: z.string().min(7, "Valid phone number required"),
  email: z.string().email("Valid email required").optional().nullable().or(z.literal("")),
  isPrimary: z.boolean().default(false),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).default("HIGH"),
  notes: z.string().optional().nullable(),
});

export const DocumentSchema = z.object({
  name: z.string().min(2, "Document name is required"),
  category: z.enum([
    "IDENTIFICATION",
    "INSURANCE",
    "VEHICLE",
    "FINANCIAL",
    "EDUCATION",
    "PROPERTY",
    "OTHER",
  ]),
  documentNumber: z.string().optional().nullable(),
  issueDate: z.string().optional().nullable(),
  expiryDate: z.string().optional().nullable(),
  issuingOrg: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  fileName: z.string().optional().nullable(),
  fileUrl: z.string().optional().nullable(),
});

export const VehicleSchema = z.object({
  name: z.string().min(2, "Vehicle name/model is required"),
  make: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  year: z.number().int().min(1900).max(2100).optional().nullable(),
  regNumber: z.string().min(2, "Registration or Plate number is required"),
  vin: z.string().optional().nullable(),
  insuranceProvider: z.string().optional().nullable(),
  policyNumber: z.string().optional().nullable(),
  insuranceExpiry: z.string().optional().nullable(),
  lastServiceDate: z.string().optional().nullable(),
  nextServiceDue: z.string().optional().nullable(),
  pollutionExpiry: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const HomePropertySchema = z.object({
  name: z.string().min(2, "Property name is required"),
  address: z.string().min(5, "Address is required"),
  propertyType: z.enum(["APARTMENT", "HOUSE", "CONDO", "TOWNHOUSE"]).default("HOUSE"),
  emergencyShutoffNotes: z.string().optional().nullable(),
});

export const HomeUtilitySchema = z.object({
  homeId: z.string().uuid(),
  name: z.string().min(2, "Utility name is required"),
  provider: z.string().optional().nullable(),
  accountNumber: z.string().optional().nullable(),
  emergencyPhone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const HomeServiceContactSchema = z.object({
  homeId: z.string().uuid(),
  serviceType: z.string().min(2, "Service type is required"),
  companyName: z.string().min(2, "Company/Provider name is required"),
  contactPerson: z.string().optional().nullable(),
  phone: z.string().min(7, "Phone number is required"),
  email: z.string().email().optional().nullable().or(z.literal("")),
  notes: z.string().optional().nullable(),
});

export const SubscriptionSchema = z.object({
  name: z.string().min(2, "Subscription name is required"),
  category: z.string().min(2, "Category is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().default("USD"),
  billingFrequency: z.enum(["MONTHLY", "YEARLY", "QUARTERLY", "WEEKLY"]).default("MONTHLY"),
  nextBillingDate: z.string().min(4, "Next billing date is required"),
  status: z.enum(["ACTIVE", "PAUSED", "CANCELLED"]).default("ACTIVE"),
  websiteUrl: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const PaymentSchema = z.object({
  name: z.string().min(2, "Payment title is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().default("USD"),
  dueDate: z.string().min(4, "Due date is required"),
  category: z.string().min(2, "Category is required"),
  status: z.enum(["PENDING", "PAID", "OVERDUE"]).default("PENDING"),
  recipient: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const MaintenanceTaskSchema = z.object({
  title: z.string().min(2, "Task title is required"),
  category: z.string().min(2, "Category is required"),
  dueDate: z.string().min(4, "Due date is required"),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).default("MEDIUM"),
  recurrence: z
    .enum(["NONE", "DAILY", "WEEKLY", "MONTHLY", "QUARTERLY", "BIANNUALLY", "YEARLY"])
    .default("NONE"),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "OVERDUE"]).default("PENDING"),
  notes: z.string().optional().nullable(),
});

export const SituationStartSchema = z.object({
  situationKey: z.enum([
    "VEHICLE_ACCIDENT",
    "HOME_EMERGENCY",
    "TRAVEL_PROBLEM",
    "FINANCIAL_ISSUE",
    "DOCUMENT_EXPIRY",
    "SECURITY_ISSUE",
    "DELIVERY_DISPUTE",
    "MAINTENANCE_EMERGENCY",
    "PERSONAL_EMERGENCY",
  ]),
  triageAnswers: z.record(z.any()),
  linkedEntityIds: z.record(z.any()).optional(),
});

export const ActionUpdateSchema = z.object({
  title: z.string().min(2).optional(),
  status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED", "SKIPPED"]).optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).optional(),
  dueDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});
