import { z } from "zod";
import { collections } from "@/lib/db/collections";
import { ok, handleApiError, getClientIp } from "@/lib/api/response";
import { requireRole } from "@/lib/auth/session";
import { sanitizeRichHtml } from "@/lib/sanitize/html";
import { writeActivityLog } from "@/lib/audit/log";

export const dynamic = "force-dynamic";

const SettingsSchema = z.object({
  brand: z.string().trim().min(1).max(60),
  presentedBy: z.string().trim().min(1).max(80),
  taglineEn: z.string().trim().min(1).max(160),
  taglineOd: z.string().trim().min(1).max(160),
  contactEmail: z.string().trim().email(),
  youtubeUrl: z.string().trim().url(),
  telegramUrl: z.string().trim().url(),
  premiumBannerTitleEn: z.string().trim().min(1).max(120),
  premiumBannerTitleOd: z.string().trim().min(1).max(120),
  premiumBannerSubtitleEn: z.string().trim().min(1).max(120),
  premiumBannerSubtitleOd: z.string().trim().min(1).max(120),
  premiumPriceInr: z.number().positive(),
  premiumDurationDays: z.number().int().positive(),
  aboutHtml: z.string(),
  privacyHtml: z.string(),
  termsHtml: z.string(),
});

export async function GET() {
  try {
    await requireRole("admin");
    const { websiteSettings } = await collections();
    const site = await websiteSettings.findOne({ _id: "site" });
    return ok({ settings: site });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await requireRole("admin");
    const body = SettingsSchema.parse(await req.json());
    const { websiteSettings } = await collections();

    const doc = {
      _id: "site",
      ...body,
      aboutHtml: sanitizeRichHtml(body.aboutHtml),
      privacyHtml: sanitizeRichHtml(body.privacyHtml),
      termsHtml: sanitizeRichHtml(body.termsHtml),
      updatedAt: new Date(),
    };

    await websiteSettings.updateOne({ _id: "site" }, { $set: doc }, { upsert: true });

    await writeActivityLog({
      actorId: auth.user._id,
      actorRole: auth.user.role,
      action: "settings.update",
      targetType: "websiteSettings",
      targetId: "site",
      meta: { youtubeUrl: body.youtubeUrl, telegramUrl: body.telegramUrl },
      ip: getClientIp(req),
    });

    return ok({ saved: true });
  } catch (err) {
    return handleApiError(err);
  }
}
