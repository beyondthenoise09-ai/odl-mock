import "dotenv/config";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI || "";
const MONGODB_DB = process.env.MONGODB_DB || "odl_mock";

if (!MONGODB_URI) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

const DEFAULT_CATEGORIES = [
  {
    slug: "syllabus",
    nameEn: "Syllabus",
    nameOd: "ପାଠ୍ୟକ୍ରମ",
    descriptionEn: "Class 1 - 12",
    descriptionOd: "ଶ୍ରେଣୀ ୧ - ୧୨",
    iconKey: "book-open",
    order: 1,
    enabled: true,
    showOnHome: true,
  },
  {
    slug: "books",
    nameEn: "Books",
    nameOd: "ବହି",
    descriptionEn: "Study Materials",
    descriptionOd: "ଅଧ୍ୟୟନ ସାମଗ୍ରୀ",
    iconKey: "library",
    order: 2,
    enabled: true,
    showOnHome: true,
  },
  {
    slug: "mock-test",
    nameEn: "Mock Test",
    nameOd: "ମକ୍ ଟେଷ୍ଟ",
    descriptionEn: "Online Exam",
    descriptionOd: "ଅନଲାଇନ୍ ପରୀକ୍ଷା",
    iconKey: "monitor-check",
    order: 3,
    enabled: true,
    showOnHome: true,
  },
  {
    slug: "chapter-wise-mcq",
    nameEn: "Chapter-wise MCQ Practice",
    nameOd: "ଅଧ୍ୟାୟଭିତ୍ତିକ MCQ",
    descriptionEn: "Topic Practice",
    descriptionOd: "ବିଷୟଭିତ୍ତିକ ଅଭ୍ୟାସ",
    iconKey: "list-checks",
    order: 4,
    enabled: true,
    showOnHome: true,
  },
  {
    slug: "sample-paper",
    nameEn: "Sample Paper",
    nameOd: "ନମୁନା ପ୍ରଶ୍ନପତ୍ର",
    descriptionEn: "Model Papers",
    descriptionOd: "ମଡେଲ୍ ପେପର୍",
    iconKey: "file-text",
    order: 5,
    enabled: true,
    showOnHome: true,
  },
  {
    slug: "pyq-bank",
    nameEn: "PYQ Bank",
    nameOd: "ପୂର୍ବ ବର୍ଷ ପ୍ରଶ୍ନ",
    descriptionEn: "Previous Year Qs",
    descriptionOd: "ପୂର୍ବ ବର୍ଷର ପ୍ରଶ୍ନ",
    iconKey: "landmark",
    order: 6,
    enabled: true,
    showOnHome: true,
  },
];

async function run() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const db = client.db(MONGODB_DB);
  const now = new Date();

  const categories = db.collection("categories");
  for (const cat of DEFAULT_CATEGORIES) {
    await categories.updateOne(
      { slug: cat.slug },
      {
        $setOnInsert: {
          ...cat,
          iconImageKey: null,
          archivedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true }
    );
  }

  const settings = db.collection("websiteSettings");
  await settings.updateOne(
    { _id: "site" as unknown as never },
    {
      $setOnInsert: {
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
        premiumPriceInr: Number(process.env.PREMIUM_PLAN_PRICE_INR || 199),
        premiumDurationDays: Number(process.env.PREMIUM_PLAN_DAYS || 365),
        aboutHtml:
          "<p><strong>ODL MOCK</strong> is a bilingual (Odia &amp; English) board exam preparation platform presented by <strong>ODISHA LEARNERS</strong>.</p>",
        privacyHtml:
          "<p>We respect student privacy. Session tokens are stored securely as SHA-256 hashes in httpOnly cookies.</p>",
        termsHtml:
          "<p>All ODL MOCK study materials and mock tests are for personal educational use by Odisha board students.</p>",
        updatedAt: now,
      },
    },
    { upsert: true }
  );

  console.log("Seeded 6 default categories and websiteSettings cleanly.");
  await client.close();
}

run().catch((err) => {
  console.error("db:seed failed:", err);
  process.exit(1);
});
