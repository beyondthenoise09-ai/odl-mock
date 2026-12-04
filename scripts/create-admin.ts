import "dotenv/config";
import readline from "readline";
import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI || "";
const MONGODB_DB = process.env.MONGODB_DB || "odl_mock";

function askHidden(prompt: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function run() {
  const args = process.argv.slice(2);
  const emailArg = args.find((a) => !a.startsWith("--"));
  const isSuperAdmin = args.includes("--superadmin");

  if (!emailArg || !emailArg.includes("@")) {
    console.error("Usage: npm run create-admin -- <email> [--superadmin]");
    process.exit(1);
  }
  if (!MONGODB_URI) {
    console.error("MONGODB_URI is required");
    process.exit(1);
  }

  const email = emailArg.trim().toLowerCase();
  const password = await askHidden(`Enter password for ${email} (min 8 chars): `);
  if (!password || password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const name = (await askHidden("Enter display name (default: ODL Admin): ")).trim() || "ODL Admin";
  const passwordHash = await bcrypt.hash(password, 12);
  const now = new Date();

  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  const db = client.db(MONGODB_DB);

  const role = isSuperAdmin ? "superadmin" : "admin";
  await db.collection("users").updateOne(
    { email },
    {
      $set: {
        email,
        name,
        passwordHash,
        role,
        status: "active",
        emailVerifiedAt: now,
        updatedAt: now,
      },
      $setOnInsert: {
        selectedClassId: null,
        createdAt: now,
      },
    },
    { upsert: true }
  );

  console.log(`Admin account ready: ${email} (role: ${role})`);
  await client.close();
}

run().catch((err) => {
  console.error("create-admin failed:", err);
  process.exit(1);
});
