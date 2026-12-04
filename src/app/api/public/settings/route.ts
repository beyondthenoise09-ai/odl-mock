import { collections } from "@/lib/db/collections";
import { ok, handleApiError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { websiteSettings } = await collections();
    const site = await websiteSettings.findOne({ _id: "site" });
    return ok({
      settings: site || {
        _id: "site",
        brand: "ODL MOCK",
        presentedBy: "ODISHA LEARNERS",
        taglineEn: "Your Board Exam. Before the Board Exam.",
        taglineOd: "ଆପଣଙ୍କ ବୋର୍ଡ ପରୀକ୍ଷା। ବୋର୍ଡ ପରୀକ୍ଷା ପୂର୍ବରୁ।",
        contactEmail: "support@odishalearners.in",
        youtubeUrl: "https://youtube.com",
        telegramUrl: "https://t.me",
        premiumBannerTitleEn: "Practice Sets & Mock Tests",
        premiumBannerTitleOd: "ଅଭ୍ୟାସ ସେଟ୍ ଏବଂ ମକ୍ ଟେଷ୍ଟ",
        premiumBannerSubtitleEn: "Prepare Like a Topper",
        premiumBannerSubtitleOd: "ଟପର୍ ଭଳି ପ୍ରସ୍ତୁତି କରନ୍ତୁ",
        premiumPriceInr: 199,
        premiumDurationDays: 365,
        aboutHtml: "",
        privacyHtml: "",
        termsHtml: "",
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
