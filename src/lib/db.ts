import "server-only";
import { MongoClient, type Db, type Document, type Filter, type OptionalUnlessRequiredId, type Sort } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const dbName = process.env.MONGODB_DB || "beastforge";

type Cache = { client: MongoClient | null; promise: Promise<MongoClient> | null; indexes: boolean };
const g = globalThis as unknown as { __mongo?: Cache };
const cache: Cache = g.__mongo ?? { client: null, promise: null, indexes: false };
g.__mongo = cache;

async function client() {
  if (cache.client) return cache.client;
  // On Vercel there is no local MongoDB — fail fast so pages render from seed content instead of
  // waiting for a connection timeout on every request.
  if (!process.env.MONGODB_URI && process.env.VERCEL) throw new Error("MONGODB_URI is not set.");
  if (!cache.promise) {
    cache.promise = new MongoClient(uri, { maxPoolSize: 10, serverSelectionTimeoutMS: 6000 }).connect();
  }
  try {
    cache.client = await cache.promise;
  } catch (err) {
    cache.promise = null;
    throw err;
  }
  return cache.client;
}

export async function getDb(): Promise<Db> {
  const db = (await client()).db(dbName);
  if (!cache.indexes) {
    cache.indexes = true;
    await Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db.collection("programs").createIndex({ slug: 1 }, { unique: true }),
      db.collection("plans").createIndex({ programSlug: 1, order: 1 }),
      db.collection("bookings").createIndex({ createdAt: -1 }),
      db.collection("enquiries").createIndex({ createdAt: -1 }),
      db.collection("payments").createIndex({ razorpayOrderId: 1 }, { sparse: true }),
      db.collection("memberships").createIndex({ userId: 1 }),
      db.collection("sessions").createIndex({ userId: 1, date: -1 }),
      db.collection("progress").createIndex({ userId: 1, date: -1 }),
    ]).catch((e) => console.warn("[db] index creation warning:", e?.message));
  }
  return db;
}

/** Every document uses a string `_id` (UUID) so ids serialise cleanly to the client. */
export type WithStringId = { _id: string };

export async function col<T extends WithStringId>(name: string) {
  const db = await getDb();
  return db.collection<T>(name);
}

export function newId() {
  return crypto.randomUUID();
}

export function now() {
  return new Date().toISOString();
}

/** Short human-friendly reference for bookings/enquiries, e.g. BF-7K2Q9. */
export function shortRef(prefix = "BF") {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `${prefix}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

export async function findMany<T extends WithStringId>(
  name: string,
  filter: Filter<T> = {},
  opts: { sort?: Sort; limit?: number; projection?: Document } = {},
): Promise<T[]> {
  const c = await col<T>(name);
  let cur = c.find(filter, { projection: opts.projection });
  if (opts.sort) cur = cur.sort(opts.sort);
  if (opts.limit) cur = cur.limit(opts.limit);
  return (await cur.toArray()) as T[];
}

export async function findOne<T extends WithStringId>(name: string, filter: Filter<T>): Promise<T | null> {
  const c = await col<T>(name);
  return (await c.findOne(filter)) as T | null;
}

export async function insertOne<T extends WithStringId>(name: string, doc: Omit<T, "_id"> & { _id?: string }): Promise<T> {
  const c = await col<T>(name);
  const full = { ...doc, _id: doc._id ?? newId() } as T;
  await c.insertOne(full as OptionalUnlessRequiredId<T>);
  return full;
}

export async function updateOne<T extends WithStringId>(name: string, id: string, patch: Partial<T>): Promise<T | null> {
  const c = await col<T>(name);
  const { _id, ...rest } = patch as Partial<T> & { _id?: string };
  void _id;
  const res = await c.findOneAndUpdate({ _id: id } as Filter<T>, { $set: rest as Partial<T> }, { returnDocument: "after" });
  return (res as T | null) ?? null;
}

export async function deleteOne(name: string, id: string): Promise<boolean> {
  const c = await col<WithStringId>(name);
  const res = await c.deleteOne({ _id: id });
  return res.deletedCount === 1;
}

export async function count<T extends WithStringId>(name: string, filter: Filter<T> = {}) {
  const c = await col<T>(name);
  return c.countDocuments(filter);
}
