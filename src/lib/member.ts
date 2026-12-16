import "server-only";
import { findMany, findOne } from "./db";
import type { Booking, Membership, Payment, ProgressEntry, Schedule, TrainingSession } from "./types";

export type MembershipView = Membership & { state: "active" | "upcoming" | "expired" | "paused" | "cancelled"; daysLeft: number };

export function membershipState(m: Membership): MembershipView {
  const today = new Date().toISOString().slice(0, 10);
  const daysLeft = Math.ceil((new Date(`${m.endDate}T23:59:59`).getTime() - Date.now()) / 86_400_000);
  let state: MembershipView["state"];
  if (m.status === "cancelled") state = "cancelled";
  else if (m.status === "paused") state = "paused";
  else if (m.endDate < today) state = "expired";
  else if (m.startDate > today) state = "upcoming";
  else state = "active";
  return { ...m, state, daysLeft };
}

export async function getMemberships(userId: string) {
  const list = await findMany<Membership>("memberships", { userId }, { sort: { endDate: -1 } });
  return list.map(membershipState);
}
export const getPayments = (userId: string) => findMany<Payment>("payments", { userId, status: { $ne: "created" } }, { sort: { createdAt: -1 } });
export const getSessions = (userId: string, limit = 200) => findMany<TrainingSession>("sessions", { userId }, { sort: { date: -1, createdAt: -1 }, limit });
export const getProgress = (userId: string) => findMany<ProgressEntry>("progress", { userId }, { sort: { date: 1, createdAt: 1 } });
export const getSchedule = (userId: string) => findOne<Schedule>("schedules", { _id: userId });
export async function getBookings(userId: string, email: string) {
  return findMany<Booking>("bookings", { $or: [{ userId }, { email }] }, { sort: { createdAt: -1 } });
}
