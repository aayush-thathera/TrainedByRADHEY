/**
 * Fill every plan with DEMO prices (INR), or clear them again.
 *   npm run demo-prices            → set demo prices
 *   npm run demo-prices -- --clear → back to ₹XXXX (null)
 * These are sample numbers for previewing the site. Replace them with real
 * prices in Admin › Pricing plans before launch.
 * Reads MONGODB_URI / MONGODB_DB from .env.local.
 */
import { MongoClient } from "mongodb";

// Monthly price per tier (tier order 0, 1, 2) for each program.
const MONTHLY = {
  "youth-fitness": [2499, 3499, 7999],
  "weight-loss": [2999, 4499, 11999],
  "weight-gain": [2999, 4499, 11999],
  "muscle-building": [2999, 4999, 12999],
  "weight-lifting": [3499, 5499, 13999],
  "strength-training": [2499, 3499, 9999],
  "hyrox-training": [3999, 5999, 14999],
  "personal-training": [8999, 12999, 19999],
  "functional-fitness": [2499, 3999, 10999],
  "endurance-training": [2499, 3999, 9999],
  "mobility-flexibility": [1999, 2999, 7999],
  "yoga": [1999, 2999, 8999],
  "marathon-training": [2499, 3999, 9999],
};

// Longer commitments get a lower effective monthly rate; rounded to ₹…99.
const to99 = (n) => Math.round(n / 100) * 100 - 1;
const pricesFor = (m1) => ({
  m1,
  m3: to99(m1 * 3 * 0.9),
  m6: to99(m1 * 6 * 0.82),
  m12: to99(m1 * 12 * 0.72),
});

const clear = process.argv.includes("--clear");
const client = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017");
try {
  await client.connect();
  const plans = client.db(process.env.MONGODB_DB || "beastforge").collection("plans");
  const all = await plans.find({}).sort({ programSlug: 1, order: 1 }).toArray();
  if (!all.length) {
    console.error("No plans in the database yet — open the website once so it seeds, then re-run.");
    process.exit(1);
  }
  let updated = 0;
  for (const plan of all) {
    const monthly = MONTHLY[plan.programSlug]?.[plan.order];
    if (!clear && !monthly) continue;
    const prices = clear ? { m1: null, m3: null, m6: null, m12: null } : pricesFor(monthly);
    await plans.updateOne({ _id: plan._id }, { $set: { prices, updatedAt: new Date().toISOString() } });
    updated++;
    if (!clear) console.log(`${plan.programSlug.padEnd(22)} ${plan.name.padEnd(30)} ${JSON.stringify(prices)}`);
  }
  console.log(clear ? `Cleared prices on ${updated} plans.` : `Set demo prices on ${updated} plans.`);
} finally {
  await client.close();
}
