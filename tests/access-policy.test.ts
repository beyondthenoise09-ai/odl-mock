import { describe, it, expect } from "vitest";
import { evaluateResourceAccess, evaluateQuizAccess, maskEmailForWatermark } from "@/lib/access/policy";
import { isEntitlementCurrentlyActive } from "@/lib/entitlements/service";

describe("Access Policies & Entitlements", () => {
  it("enforces resource view and download rules", () => {
    expect(evaluateResourceAccess("public_view_download", { authenticated: false, role: "guest", isPremium: false }))
      .toEqual({ canView: true, canDownload: true });

    expect(evaluateResourceAccess("premium_view_only", { authenticated: true, role: "student", isPremium: false }).canView)
      .toBe(false);

    expect(evaluateResourceAccess("premium_view_only", { authenticated: true, role: "student", isPremium: true }))
      .toEqual({ canView: true, canDownload: false });

    expect(evaluateResourceAccess("premium_view_download", { authenticated: true, role: "student", isPremium: true }))
      .toEqual({ canView: true, canDownload: true });

    expect(evaluateResourceAccess("premium_view_only", { authenticated: true, role: "editor", isPremium: false }))
      .toEqual({ canView: true, canDownload: true });
  });

  it("enforces quiz premium gate", () => {
    expect(evaluateQuizAccess("public", { authenticated: false, role: "guest", isPremium: false }).canStart).toBe(false);
    expect(evaluateQuizAccess("premium", { authenticated: true, role: "student", isPremium: false }).canStart).toBe(false);
    expect(evaluateQuizAccess("premium", { authenticated: true, role: "student", isPremium: true }).canStart).toBe(true);
  });

  it("validates active entitlement dates", () => {
    const now = new Date("2026-12-04T00:00:00Z");
    expect(
      isEntitlementCurrentlyActive({ status: "active", startsAt: new Date("2026-12-01T00:00:00Z"), expiresAt: null }, now)
    ).toBe(true);
    expect(
      isEntitlementCurrentlyActive(
        { status: "active", startsAt: new Date("2026-12-01T00:00:00Z"), expiresAt: new Date("2026-12-03T00:00:00Z") },
        now
      )
    ).toBe(false);
    expect(
      isEntitlementCurrentlyActive({ status: "revoked", startsAt: new Date("2026-12-01T00:00:00Z"), expiresAt: null }, now)
    ).toBe(false);
  });

  it("masks email for PDF watermark", () => {
    expect(maskEmailForWatermark("student@gmail.com", "12345678")).toBe("st***@gmail.com");
  });
});
