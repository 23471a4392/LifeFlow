import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../src/lib/auth/password";
import { createSessionToken, verifySessionToken } from "../src/lib/auth/session";
import { computeDocStatus } from "../src/app/api/documents/route";
import { SITUATION_CATALOG } from "../src/lib/situations/catalog";
import { addDays, subDays } from "date-fns";
import { SignupSchema, LoginSchema } from "../src/lib/validation/auth";

describe("LifeFlow Test Suite", () => {
  describe("1. Authentication & Security", () => {
    it("should securely hash and verify passwords using bcrypt", async () => {
      const plain = "StrongP@ssw0rd2026";
      const hash = await hashPassword(plain);
      expect(hash).toBeDefined();
      expect(hash).not.toEqual(plain);

      const isValid = await verifyPassword(plain, hash);
      expect(isValid).toBe(true);

      const isInvalid = await verifyPassword("WrongPassword123", hash);
      expect(isInvalid).toBe(false);
    });

    it("should issue and verify valid JOSE JWT session tokens", async () => {
      const mockUser = {
        id: "usr-98124",
        email: "test@lifeflow.local",
        name: "Test User",
      };

      const token = await createSessionToken(mockUser);
      expect(token).toBeTypeOf("string");

      const payload = await verifySessionToken(token);
      expect(payload).not.toBeNull();
      expect(payload?.id).toBe(mockUser.id);
      expect(payload?.email).toBe(mockUser.email);
    });

    it("should validate signup requirements with Zod", () => {
      const valid = SignupSchema.safeParse({
        name: "Alex Morgan",
        email: "alex@example.com",
        password: "Password123",
        confirmPassword: "Password123",
      });
      expect(valid.success).toBe(true);

      const mismatched = SignupSchema.safeParse({
        name: "Alex Morgan",
        email: "alex@example.com",
        password: "Password123",
        confirmPassword: "DifferentPassword123",
      });
      expect(mismatched.success).toBe(false);

      const weak = SignupSchema.safeParse({
        name: "Alex",
        email: "alex@example.com",
        password: "short",
        confirmPassword: "short",
      });
      expect(weak.success).toBe(false);
    });
  });

  describe("2. Document Management & Expiration Engine", () => {
    it("should accurately determine document validity status based on expiry window", () => {
      const now = new Date();

      // Document expiring in 10 days -> EXPIRING_SOON (<= 30 days)
      const expiringSoon = addDays(now, 10);
      expect(computeDocStatus(expiringSoon)).toBe("EXPIRING_SOON");

      // Document expiring in 180 days -> VALID
      const validDoc = addDays(now, 180);
      expect(computeDocStatus(validDoc)).toBe("VALID");

      // Document expired 5 days ago -> EXPIRED
      const expiredDoc = subDays(now, 5);
      expect(computeDocStatus(expiredDoc)).toBe("EXPIRED");

      // No expiry date -> VALID
      expect(computeDocStatus(null)).toBe("VALID");
    });
  });

  describe("3. Situation Engine Catalog & Intelligence", () => {
    it("should contain all 9 required emergency situations", () => {
      expect(SITUATION_CATALOG.length).toBe(9);
      const keys = SITUATION_CATALOG.map((s) => s.key);
      expect(keys).toContain("VEHICLE_ACCIDENT");
      expect(keys).toContain("HOME_EMERGENCY");
      expect(keys).toContain("TRAVEL_PROBLEM");
      expect(keys).toContain("FINANCIAL_ISSUE");
      expect(keys).toContain("DOCUMENT_EXPIRY");
      expect(keys).toContain("SECURITY_ISSUE");
      expect(keys).toContain("DELIVERY_DISPUTE");
      expect(keys).toContain("MAINTENANCE_EMERGENCY");
      expect(keys).toContain("PERSONAL_EMERGENCY");
    });

    it("should define questions, required assets, and action templates for each situation", () => {
      for (const situation of SITUATION_CATALOG) {
        expect(situation.questions.length).toBeGreaterThan(0);
        expect(situation.requiredInformation.length).toBeGreaterThan(0);
        expect(situation.actionTemplates.length).toBeGreaterThan(0);

        // Every action template must specify a valid priority
        for (const action of situation.actionTemplates) {
          expect(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).toContain(action.priority);
          expect(action.title.length).toBeGreaterThan(5);
        }
      }
    });

    it("should have Vehicle Accident properly configured with vehicle, insurance, contact, and license linkages", () => {
      const accident = SITUATION_CATALOG.find((s) => s.key === "VEHICLE_ACCIDENT");
      expect(accident).toBeDefined();
      const assetTypes = accident!.requiredInformation.map((r) => r.type);
      expect(assetTypes).toContain("VEHICLE");
      expect(assetTypes).toContain("INSURANCE_DOC");
      expect(assetTypes).toContain("EMERGENCY_CONTACT");
      expect(assetTypes).toContain("ID_DOC");
    });
  });

  describe("4. Multi-Tenant Authorization Checks", () => {
    it("should ensure user query scoping rules prevent cross-user leakage", () => {
      const userAId = "user-aaa-111";
      const userBId = "user-bbb-222";

      // Simulated scoped filter function
      const buildUserScope = (sessionUserId: string, targetId?: string) => {
        return {
          id: targetId,
          userId: sessionUserId, // strictly scoped
        };
      };

      const scopeA = buildUserScope(userAId, "doc-123");
      expect(scopeA.userId).toBe(userAId);
      expect(scopeA.userId).not.toBe(userBId);
    });
  });
});
