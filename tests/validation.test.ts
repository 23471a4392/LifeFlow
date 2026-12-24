import { describe, it, expect } from "vitest";
import {
  EmergencyContactSchema,
  DocumentSchema,
  VehicleSchema,
  HomePropertySchema,
  SubscriptionSchema,
  PaymentSchema,
  MaintenanceTaskSchema,
  SituationStartSchema,
  ActionUpdateSchema,
} from "../src/lib/validation/modules";

describe("Module Validation Schemas", () => {
  it("validates emergency contacts and rejects invalid phone/email", () => {
    const valid = EmergencyContactSchema.safeParse({
      name: "Ananya Sharma",
      relationship: "Sister",
      phone: "+1-555-0192",
      email: "ananya@example.com",
      isPrimary: true,
      priority: "CRITICAL",
    });
    expect(valid.success).toBe(true);

    const invalid = EmergencyContactSchema.safeParse({
      name: "A",
      relationship: "Sister",
      phone: "123",
      email: "not-an-email",
    });
    expect(invalid.success).toBe(false);
  });

  it("validates documents and categories", () => {
    const valid = DocumentSchema.safeParse({
      name: "Passport",
      category: "IDENTIFICATION",
      documentNumber: "P1234567",
      expiryDate: "2028-05-01",
    });
    expect(valid.success).toBe(true);

    const badCategory = DocumentSchema.safeParse({
      name: "Passport",
      category: "UNKNOWN_CATEGORY",
    });
    expect(badCategory.success).toBe(false);
  });

  it("validates vehicle, home property, subscription, payment, and maintenance payloads", () => {
    expect(
      VehicleSchema.safeParse({
        name: "Daily Commuter",
        regNumber: "CA-8X921",
        year: 2023,
      }).success
    ).toBe(true);

    expect(
      HomePropertySchema.safeParse({
        name: "Primary Residence",
        address: "120 Oakridge Ave, Austin TX",
        propertyType: "HOUSE",
      }).success
    ).toBe(true);

    expect(
      SubscriptionSchema.safeParse({
        name: "Cloud Backup",
        category: "Utilities",
        amount: 9.99,
        billingFrequency: "MONTHLY",
        nextBillingDate: "2026-12-31",
      }).success
    ).toBe(true);

    expect(
      PaymentSchema.safeParse({
        name: "Auto Insurance",
        amount: 145,
        dueDate: "2026-12-28",
        category: "Insurance",
      }).success
    ).toBe(true);

    expect(
      MaintenanceTaskSchema.safeParse({
        title: "HVAC Filter Change",
        category: "Home",
        dueDate: "2027-01-15",
        priority: "HIGH",
        recurrence: "QUARTERLY",
      }).success
    ).toBe(true);
  });

  it("validates situation start and action updates", () => {
    expect(
      SituationStartSchema.safeParse({
        situationKey: "VEHICLE_ACCIDENT",
        triageAnswers: { injuries: false, safeLocation: true },
      }).success
    ).toBe(true);

    expect(
      ActionUpdateSchema.safeParse({
        status: "COMPLETED",
        priority: "CRITICAL",
      }).success
    ).toBe(true);
  });
});
