import type { ObjectId } from "mongodb";

export type UserRole = "student" | "editor" | "admin" | "superadmin";
export type UserStatus = "pending" | "active" | "disabled";
export type PublishStatus = "draft" | "published" | "archived";
export type AccessPolicy = "public_view_download" | "premium_view_only" | "premium_view_download";
export type ContentLanguage = "en" | "od" | "both";
export type ResourceType = "text" | "pdf" | "both";

export interface UserDoc {
  _id?: ObjectId;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  selectedClassId: ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionDoc {
  _id?: ObjectId;
  userId: ObjectId;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  userAgent?: string;
  ip?: string;
  createdAt: Date;
}

export interface VerificationTokenDoc {
  _id?: ObjectId;
  userId: ObjectId;
  tokenHash: string;
  purpose: "verify_email" | "reset_password";
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface CategoryDoc {
  _id?: ObjectId;
  slug: string;
  nameEn: string;
  nameOd: string;
  descriptionEn: string;
  descriptionOd: string;
  iconKey: string;
  iconImageKey?: string | null;
  order: number;
  enabled: boolean;
  showOnHome: boolean;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClassDoc {
  _id?: ObjectId;
  sessionYear: string;
  nameEn: string;
  nameOd: string;
  descriptionEn?: string;
  descriptionOd?: string;
  order: number;
  status: PublishStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubjectDoc {
  _id?: ObjectId;
  classId: ObjectId;
  nameEn: string;
  nameOd: string;
  order: number;
  status: PublishStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChapterDoc {
  _id?: ObjectId;
  subjectId: ObjectId;
  classId: ObjectId;
  nameEn: string;
  nameOd: string;
  order: number;
  status: PublishStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ResourcePdfMeta {
  storageKey: string;
  fileName: string;
  sizeBytes: number;
  pageCount: number;
  sha256: string;
}

export interface ResourceDoc {
  _id?: ObjectId;
  categoryId: ObjectId;
  classId: ObjectId | null;
  subjectId: ObjectId | null;
  chapterId: ObjectId | null;
  titleEn: string;
  titleOd: string;
  descriptionEn: string;
  descriptionOd: string;
  language: ContentLanguage;
  type: ResourceType;
  bodyHtml: string;
  pdf: ResourcePdfMeta | null;
  accessPolicy: AccessPolicy;
  status: PublishStatus;
  order: number;
  viewCount: number;
  createdBy: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface BannerDoc {
  _id?: ObjectId;
  imageStorageKey: string;
  imageUrl?: string;
  badgeEn?: string;
  badgeOd?: string;
  headingEn: string;
  headingOd: string;
  descriptionEn: string;
  descriptionOd: string;
  ctaLabelEn: string;
  ctaLabelOd: string;
  ctaUrl: string;
  order: number;
  enabled: boolean;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuizDoc {
  _id?: ObjectId;
  categoryId: ObjectId | null;
  classId: ObjectId | null;
  subjectId: ObjectId | null;
  chapterId: ObjectId | null;
  titleEn: string;
  titleOd: string;
  descriptionEn: string;
  descriptionOd: string;
  instructionsEn: string;
  instructionsOd: string;
  language: ContentLanguage;
  access: "public" | "premium";
  durationSeconds: number | null;
  totalMarks: number;
  negativeMarking: {
    enabled: boolean;
    perWrong: number;
  };
  showExplanations: boolean;
  status: PublishStatus;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuestionOption {
  labelEn: string;
  labelOd: string;
}

export interface QuestionDoc {
  _id?: ObjectId;
  quizId: ObjectId;
  quizVersion: number;
  order: number;
  textEn: string;
  textOd: string;
  options: QuestionOption[];
  correctIndex: number;
  marks: number;
  explanationEn: string;
  explanationOd: string;
  createdAt: Date;
}

export interface AttemptAnswerInput {
  questionId: string;
  selectedIndex: number | null;
}

export interface AttemptOutcome {
  questionId: string;
  order: number;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  isAttempted: boolean;
  marksAwarded: number;
  maxMarks: number;
}

export interface AttemptDoc {
  _id?: ObjectId;
  userId: ObjectId;
  quizId: ObjectId;
  quizVersion: number;
  idempotencyKey: string;
  startedAt: Date;
  submittedAt: Date;
  timeTakenSec: number;
  timeExceeded: boolean;
  questionSnapshot: Array<{
    questionId: string;
    order: number;
    textEn: string;
    textOd: string;
    options: QuestionOption[];
    correctIndex: number;
    marks: number;
    explanationEn: string;
    explanationOd: string;
  }>;
  answers: AttemptAnswerInput[];
  result: {
    totalMarks: number;
    obtainedMarks: number;
    percentage: number;
    correctCount: number;
    incorrectCount: number;
    unattemptedCount: number;
  };
  outcomes: AttemptOutcome[];
}

export interface EntitlementDoc {
  _id?: ObjectId;
  userId: ObjectId;
  status: "active" | "revoked" | "expired";
  startsAt: Date;
  expiresAt: Date | null;
  reason: string;
  grantedBy: ObjectId;
  revokedAt: Date | null;
  revokedBy: ObjectId | null;
  paymentOrderId?: string | null;
  createdAt: Date;
}

export interface ActivityLogDoc {
  _id?: ObjectId;
  actorId: ObjectId | null;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  meta: Record<string, unknown>;
  ip: string;
  createdAt: Date;
}

export interface RateLimitDoc {
  _id?: ObjectId;
  key: string;
  count: number;
  windowEnd: Date;
}

export interface BackgroundJobDoc {
  _id?: ObjectId;
  type: string;
  payload: Record<string, unknown>;
  status: "pending" | "running" | "completed" | "failed";
  attempts: number;
  nextRunAt: Date;
  idempotencyKey: string;
  lastError?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WebsiteSettingsDoc {
  _id: string; // "site"
  brand: string;
  presentedBy: string;
  taglineEn: string;
  taglineOd: string;
  contactEmail: string;
  youtubeUrl: string;
  telegramUrl: string;
  premiumBannerTitleEn: string;
  premiumBannerTitleOd: string;
  premiumBannerSubtitleEn: string;
  premiumBannerSubtitleOd: string;
  premiumPriceInr: number;
  premiumDurationDays: number;
  aboutHtml: string;
  privacyHtml: string;
  termsHtml: string;
  updatedAt: Date;
}

export interface PaymentOrderDoc {
  _id?: ObjectId;
  userId: ObjectId;
  orderId: string;
  amount: number;
  payAmount?: number;
  payUrl: string;
  status: "PENDING" | "PAID" | "EXPIRED" | "FAILED";
  planDays: number;
  createdAt: Date;
  paidAt: Date | null;
}
