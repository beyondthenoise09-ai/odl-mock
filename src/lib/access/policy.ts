import type { AccessPolicy, UserRole } from "@/lib/db/types";

export interface AccessActor {
  authenticated: boolean;
  role: UserRole | "guest";
  isPremium: boolean;
}

export interface ResourceAccessResult {
  canView: boolean;
  canDownload: boolean;
  reason?: string;
}

export function evaluateResourceAccess(
  policy: AccessPolicy,
  actor: AccessActor
): ResourceAccessResult {
  const isStaff = actor.role === "editor" || actor.role === "admin" || actor.role === "superadmin";
  if (isStaff) {
    return { canView: true, canDownload: true };
  }

  if (policy === "public_view_download") {
    return { canView: true, canDownload: true };
  }

  if (!actor.authenticated) {
    return { canView: false, canDownload: false, reason: "Login and active Premium required" };
  }

  if (!actor.isPremium) {
    return { canView: false, canDownload: false, reason: "Active Premium subscription required" };
  }

  if (policy === "premium_view_only") {
    return { canView: true, canDownload: false };
  }

  if (policy === "premium_view_download") {
    return { canView: true, canDownload: true };
  }

  return { canView: false, canDownload: false, reason: "Unsupported access policy" };
}

export function evaluateQuizAccess(
  access: "public" | "premium",
  actor: AccessActor
): { canStart: boolean; reason?: string } {
  const isStaff = actor.role === "editor" || actor.role === "admin" || actor.role === "superadmin";
  if (isStaff) return { canStart: true };

  if (!actor.authenticated) {
    return { canStart: false, reason: "Please login to attempt this quiz" };
  }

  if (access === "premium" && !actor.isPremium) {
    return { canStart: false, reason: "Active Premium subscription required for this quiz" };
  }

  return { canStart: true };
}

export function maskEmailForWatermark(email: string, fallbackId: string): string {
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf("@");
  if (atIdx <= 1) return fallbackId.slice(-8);
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  const visible = local.slice(0, 2);
  return `${visible}***@${domain}`;
}
