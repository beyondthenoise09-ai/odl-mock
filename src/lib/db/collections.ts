import { getDb } from "./client";
import type {
  UserDoc,
  SessionDoc,
  VerificationTokenDoc,
  CategoryDoc,
  ClassDoc,
  SubjectDoc,
  ChapterDoc,
  ResourceDoc,
  BannerDoc,
  QuizDoc,
  QuestionDoc,
  AttemptDoc,
  EntitlementDoc,
  ActivityLogDoc,
  RateLimitDoc,
  BackgroundJobDoc,
  WebsiteSettingsDoc,
  PaymentOrderDoc,
} from "./types";

export async function collections() {
  const db = await getDb();
  return {
    db,
    users: db.collection<UserDoc>("users"),
    sessions: db.collection<SessionDoc>("sessions"),
    verificationTokens: db.collection<VerificationTokenDoc>("verificationTokens"),
    categories: db.collection<CategoryDoc>("categories"),
    classes: db.collection<ClassDoc>("classes"),
    subjects: db.collection<SubjectDoc>("subjects"),
    chapters: db.collection<ChapterDoc>("chapters"),
    resources: db.collection<ResourceDoc>("resources"),
    banners: db.collection<BannerDoc>("banners"),
    quizzes: db.collection<QuizDoc>("quizzes"),
    questions: db.collection<QuestionDoc>("questions"),
    attempts: db.collection<AttemptDoc>("attempts"),
    entitlements: db.collection<EntitlementDoc>("entitlements"),
    activityLogs: db.collection<ActivityLogDoc>("activityLogs"),
    rateLimits: db.collection<RateLimitDoc>("rateLimits"),
    backgroundJobs: db.collection<BackgroundJobDoc>("backgroundJobs"),
    websiteSettings: db.collection<WebsiteSettingsDoc>("websiteSettings"),
    paymentOrders: db.collection<PaymentOrderDoc>("paymentOrders"),
  };
}
