export type AthleteKind = "physique" | "overhead" | "sprint" | "hybrid" | "jump" | "deadlift" | "yoga" | "marathon";
export type ProgramCategory = "youth" | "adult";
export type Duration = 1 | 3 | 6 | 12;
export const DURATIONS: Duration[] = [1, 3, 6, 12];

export interface TitledText {
  title: string;
  text: string;
}
export interface QA {
  q: string;
  a: string;
}
export interface WeekDay {
  day: string;
  focus: string;
  detail: string;
}
export interface ProgressPhase {
  phase: string;
  title: string;
  text: string;
}

export interface Program {
  _id: string;
  slug: string;
  category: ProgramCategory;
  name: string;
  athlete: AthleteKind;
  tagline: string;
  headline: string;
  summary: string;
  intro: string[];
  level: string;
  frequency: string;
  sessionLength: string;
  ageRange: string;
  whoFor: string[];
  benefits: TitledText[];
  methodology: TitledText[];
  focus: { title: string; intro: string; items: TitledText[] };
  weekly: WeekDay[];
  equipment: string[];
  trainerSupport: string[];
  nutrition: { enabled: boolean; intro: string; points: string[] };
  progress: ProgressPhase[];
  safety: string[];
  faqs: QA[];
  whatsappMessage: string;
  heroImage: string;
  seoTitle: string;
  seoDescription: string;
  order: number;
  published: boolean;
  updatedAt?: string;
}

export interface PlanPrices {
  m1: number | null;
  m3: number | null;
  m6: number | null;
  m12: number | null;
}

export interface PlanTier {
  _id: string;
  programSlug: string;
  name: string;
  tagline: string;
  featured: boolean;
  format: string;
  sessionsPerWeek: number;
  sessionLength: string;
  coachingSupport: string;
  progressTracking: string;
  includes: string[];
  benefits: string[];
  prices: PlanPrices;
  order: number;
}

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

export interface SiteSettings {
  _id: "site";
  brandName: string;
  brandTagline: string;
  whatsappNumber: string;
  announcement: { enabled: boolean; text: string; linkLabel: string; linkHref: string };
  hero: { eyebrow: string; line1: string; line2: string; support: string; description: string };
  contact: { email: string; phone: string; address: string; city: string; hours: string };
  socials: { instagram: string; youtube: string; facebook: string; x: string };
  stats: Stat[];
  faqs: QA[];
  seo: { title: string; description: string };
  updatedAt?: string;
}

export interface Trainer {
  _id: "trainer";
  name: string;
  role: string;
  photo: string;
  bio: string;
  experience: string;
  philosophy: string;
  qualifications: string[];
  certifications: string[];
  achievements: string[];
  specialties: string[];
  updatedAt?: string;
}

export interface Testimonial {
  _id: string;
  name: string;
  program: string;
  quote: string;
  image: string;
  consent: boolean;
  published: boolean;
  order: number;
  createdAt: string;
}

export interface Transformation {
  _id: string;
  title: string;
  program: string;
  beforeImage: string;
  afterImage: string;
  duration: string;
  story: string;
  consent: boolean;
  published: boolean;
  order: number;
  createdAt: string;
}

export type Role = "customer" | "admin";

export interface User {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  phone: string;
  role: Role;
  age: number | null;
  goals: string;
  createdAt: string;
}
export type PublicUser = Omit<User, "passwordHash">;

export interface Membership {
  _id: string;
  userId: string;
  programSlug: string;
  programName: string;
  planId: string;
  planName: string;
  months: Duration;
  startDate: string;
  endDate: string;
  status: "active" | "paused" | "cancelled";
  source: "razorpay" | "manual";
  paymentId: string | null;
  createdAt: string;
}

export interface Payment {
  _id: string;
  userId: string;
  programSlug: string;
  programName: string;
  planId: string;
  planName: string;
  months: Duration;
  amount: number;
  currency: "INR";
  status: "created" | "paid" | "failed";
  method: "razorpay" | "cash" | "upi" | "bank" | "card" | "other";
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  note: string;
  createdAt: string;
  paidAt: string | null;
}

export type RequestStatus = "new" | "contacted" | "scheduled" | "completed" | "cancelled";

export interface Guardian {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  consent: boolean;
}

export interface Booking {
  _id: string;
  ref: string;
  fullName: string;
  age: number;
  email: string;
  phone: string;
  programSlug: string;
  programName: string;
  planName: string;
  goals: string;
  preferredDate: string;
  message: string;
  guardian: Guardian | null;
  userId: string | null;
  status: RequestStatus;
  notes: string;
  createdAt: string;
}

export interface Enquiry {
  _id: string;
  ref: string;
  type: "youth";
  parentName: string;
  relationship: string;
  parentPhone: string;
  parentEmail: string;
  childName: string;
  childAge: number;
  activities: string;
  experience: string;
  health: string;
  goals: string[];
  contactTime: string;
  message: string;
  consents: { guardian: boolean; assessment: boolean; healthcare: boolean };
  status: RequestStatus;
  notes: string;
  createdAt: string;
}

export interface Schedule {
  _id: string; // = userId
  userId: string;
  days: WeekDay[];
  updatedAt: string;
}

export interface TrainingSession {
  _id: string;
  userId: string;
  date: string;
  title: string;
  durationMin: number;
  notes: string;
  loggedBy: "coach" | "self";
  createdAt: string;
}

export interface ProgressEntry {
  _id: string;
  userId: string;
  date: string;
  weightKg: number | null;
  bodyFatPct: number | null;
  waistCm: number | null;
  notes: string;
  createdAt: string;
}
