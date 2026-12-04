import "dotenv/config";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI || "";
const MONGODB_DB = process.env.MONGODB_DB || "odl_mock";

if (!MONGODB_URI) {
  console.error("MONGODB_URI is required");
  process.exit(1);
}

const VALIDATORS: Record<string, object> = {
  users: {
    $jsonSchema: {
      bsonType: "object",
      required: ["email", "name", "passwordHash", "role", "status"],
      properties: {
        email: { bsonType: "string" },
        name: { bsonType: "string" },
        passwordHash: { bsonType: "string" },
        role: { enum: ["student", "editor", "admin", "superadmin"] },
        status: { enum: ["pending", "active", "disabled"] },
      },
    },
  },
  categories: {
    $jsonSchema: {
      bsonType: "object",
      required: ["slug", "nameEn", "nameOd", "order", "enabled"],
      properties: {
        slug: { bsonType: "string" },
        nameEn: { bsonType: "string" },
        nameOd: { bsonType: "string" },
        order: { bsonType: ["int", "double", "number"] },
        enabled: { bsonType: "bool" },
      },
    },
  },
  resources: {
    $jsonSchema: {
      bsonType: "object",
      required: ["categoryId", "titleEn", "type", "accessPolicy", "status"],
      properties: {
        titleEn: { bsonType: "string" },
        type: { enum: ["text", "pdf", "both"] },
        accessPolicy: { enum: ["public_view_download", "premium_view_only", "premium_view_download"] },
        status: { enum: ["draft", "published", "archived"] },
      },
    },
  },
  quizzes: {
    $jsonSchema: {
      bsonType: "object",
      required: ["titleEn", "access", "status", "version"],
      properties: {
        titleEn: { bsonType: "string" },
        access: { enum: ["public", "premium"] },
        status: { enum: ["draft", "published", "archived"] },
        version: { bsonType: ["int", "double", "number"] },
      },
    },
  },
  entitlements: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "status", "startsAt", "reason", "grantedBy"],
      properties: {
        status: { enum: ["active", "revoked", "expired"] },
        reason: { bsonType: "string" },
      },
    },
  },
};

async function run() {
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const db = client.db(MONGODB_DB);

  const collectionNames = [
    "users",
    "sessions",
    "verificationTokens",
    "categories",
    "classes",
    "subjects",
    "chapters",
    "resources",
    "banners",
    "quizzes",
    "questions",
    "attempts",
    "entitlements",
    "activityLogs",
    "rateLimits",
    "backgroundJobs",
    "websiteSettings",
    "paymentOrders",
  ];

  const existing = new Set((await db.listCollections().toArray()).map((c) => c.name));
  for (const name of collectionNames) {
    if (!existing.has(name)) {
      await db.createCollection(name);
    }
    if (VALIDATORS[name]) {
      await db.command({
        collMod: name,
        validator: VALIDATORS[name],
        validationLevel: "moderate",
        validationAction: "error",
      });
    }
  }

  // Indexes
  await db.collection("users").createIndex({ email: 1 }, { unique: true });

  await db.collection("sessions").createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  await db.collection("verificationTokens").createIndex({ tokenHash: 1 }, { unique: true });
  await db.collection("verificationTokens").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

  await db.collection("categories").createIndex({ slug: 1 }, { unique: true });
  await db.collection("categories").createIndex({ enabled: 1, order: 1 });

  await db.collection("classes").createIndex({ sessionYear: 1, order: 1 });
  await db.collection("subjects").createIndex({ classId: 1, order: 1 });
  await db.collection("chapters").createIndex({ subjectId: 1, order: 1 });

  await db.collection("resources").createIndex({ chapterId: 1, status: 1, order: 1 });
  await db.collection("resources").createIndex({ categoryId: 1, status: 1, order: 1 });

  await db.collection("banners").createIndex({ enabled: 1, order: 1 });

  await db.collection("quizzes").createIndex({ chapterId: 1, status: 1 });
  await db.collection("questions").createIndex({ quizId: 1, quizVersion: 1, order: 1 }, { unique: true });

  await db.collection("attempts").createIndex({ userId: 1, idempotencyKey: 1 }, { unique: true });
  await db.collection("attempts").createIndex({ userId: 1, submittedAt: -1 });
  await db.collection("attempts").createIndex({ quizId: 1, userId: 1 });

  await db.collection("entitlements").createIndex({ userId: 1, status: 1, expiresAt: 1 });

  await db.collection("activityLogs").createIndex({ createdAt: -1 });
  await db.collection("activityLogs").createIndex({ actorId: 1, createdAt: -1 });

  await db.collection("rateLimits").createIndex({ windowEnd: 1 }, { expireAfterSeconds: 0 });
  await db.collection("rateLimits").createIndex({ key: 1, windowEnd: 1 });

  await db.collection("backgroundJobs").createIndex({ status: 1, nextRunAt: 1 });
  await db.collection("backgroundJobs").createIndex({ idempotencyKey: 1 }, { unique: true });

  await db.collection("paymentOrders").createIndex({ orderId: 1 }, { unique: true });
  await db.collection("paymentOrders").createIndex({ userId: 1, createdAt: -1 });

  console.log(`Indexes and schema validation applied cleanly on database "${MONGODB_DB}".`);
  await client.close();
}

run().catch((err) => {
  console.error("db:indexes failed:", err);
  process.exit(1);
});
