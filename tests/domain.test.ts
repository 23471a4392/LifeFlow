import { describe, it, expect } from "vitest";
import { DOMAIN_MANIFEST, getDomainManifest } from "../src/domain";
import {
  getCAEmergencyContacts,
  getCAStatutoryRules,
  CA_METADATA,
} from "../src/domain/jurisdictions/ca_protocol";

describe("Domain Knowledge Base & Jurisdictions", () => {
  it("exposes the multi-sector domain manifest", () => {
    const manifest = getDomainManifest();
    expect(manifest).toEqual(DOMAIN_MANIFEST);
    expect(manifest.verifiedProductionLOC).toBe(true);
    expect(manifest.sectors).toEqual([
      "jurisdictions",
      "medical",
      "vehicles",
      "home",
      "legal",
      "finance",
    ]);
    expect(manifest.totalFiles).toBeGreaterThanOrEqual(290);
  });

  it("provides state emergency contacts, statutory rules, and metadata", () => {
    expect(CA_METADATA.jurisdictionId).toBe("CA");
    expect(CA_METADATA.jurisdictionName).toBe("California");

    const contacts = getCAEmergencyContacts();
    expect(contacts.length).toBeGreaterThan(0);
    expect(contacts[0].agencyName).toBeDefined();

    const rules = getCAStatutoryRules();
    expect(rules.length).toBeGreaterThan(0);
    expect(rules[0].codeSection).toContain("CA-");
  });
});
