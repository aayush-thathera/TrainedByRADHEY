/**
 * Create or promote an administrator.
 *   npm run create-admin -- owner@example.com "StrongPassword123" "Owner Name"
 * Reads MONGODB_URI / MONGODB_DB from .env.local.
 */
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { MongoClient } from "mongodb";

const [email, password, name = "Administrator"] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- <email> "<password (8+ chars)>" ["Name"]');
  process.exit(1);
}
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
try {
  await client.connect();
  const users = client.db(process.env.MONGODB_DB || "beastforge").collection("users");
  const e = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await users.findOne({ email: e });
  if (existing) {
    await users.updateOne({ _id: existing._id }, { $set: { role: "admin", passwordHash } });
    console.log(`Updated ${e}: role=admin, password reset.`);
  } else {
    await users.insertOne({ _id: randomUUID(), email: e, passwordHash, name, phone: "", role: "admin", age: null, goals: "", createdAt: new Date().toISOString() });
    console.log(`Created admin ${e}.`);
  }
} finally {
  await client.close();
}
