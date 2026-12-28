"use client";

import { waMessage } from "@/config/site";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useSite } from "@/components/site/SiteProvider";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { Check } from "@/components/ui/icons";
import { cn } from "@/lib/format";
import { bookingSchema } from "@/lib/validators";
import { CheckField, Field, FormAlert, postJson } from "./Field";

const GOAL_CHIPS = ["Lose body fat", "Gain healthy weight", "Build muscle", "Get stronger", "Improve fitness", "Race / event prep", "Mobility & pain-free movement", "Sport performance"];

export interface BookingFormProps {
  programs: { slug: string; name: string; category: "youth" | "adult" }[];
  plans: { programSlug: string; name: string }[];
  initialProgram?: string;
  initialPlan?: string;
  prefill?: { name?: string; email?: string; phone?: string; age?: number | null };
}

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingForm({ programs, plans, initialProgram, initialPlan, prefill }: BookingFormProps) {
  const { brandName } = useSite();
  const [f, setF] = useState({
    fullName: prefill?.name ?? "",
    age: prefill?.age ? String(prefill.age) : "",
    email: prefill?.email ?? "",
    phone: prefill?.phone ?? "",
    programSlug: initialProgram && programs.some((p) => p.slug === initialProgram) ? initialProgram : "",
    planName: initialPlan ?? "",
    goalsText: "",
    preferredDate: "",
    message: "",
    privacy: false,
    website: "",
  });
  const [chips, setChips] = useState<string[]>([]);
  const [g, setG] = useState({ name: "", relationship: "", phone: "", email: "", consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [serverError, setServerError] = useState("");
  const [ref, setRef] = useState("");

  const ageNum = f.age.trim() === "" ? NaN : Number(f.age);
  const minor = Number.isFinite(ageNum) && ageNum < 18;
  const tiers = useMemo(() => plans.filter((p) => p.programSlug === f.programSlug), [plans, f.programSlug]);
  const programName = programs.find((p) => p.slug === f.programSlug)?.name ?? "a consultation";
  const set = (k: keyof typeof f, v: string | boolean) => {
    setF((s) => ({ ...s, [k]: v, ...(k === "programSlug" ? { planName: "" } : {}) }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  function payload() {
    const goals = [chips.join(", "), f.goalsText.trim()].filter(Boolean).join(" — ");
    return {
      fullName: f.fullName,
      age: Number.isFinite(ageNum) ? ageNum : undefined,
      email: f.email,
      phone: f.phone,
      programSlug: f.programSlug,
      planName: f.planName,
      goals,
      preferredDate: f.preferredDate,
      message: f.message,
      guardian: minor ? g : null,
      privacy: f.privacy,
      website: f.website,
    };
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const body = payload();
    const r = bookingSchema.safeParse(body);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) {
        const k = i.path.join(".") === "goals" ? "goalsText" : i.path.join(".");
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus("sending");
    const res = await postJson<{ ref: string }>("/api/bookings", body);
    if (!res.ok) {
      setStatus("idle");
      setServerError(res.error);
      if (res.fields) setErrors(res.fields);
      return;
    }
    setRef(res.data.ref);
    setStatus("done");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status === "done")
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="border border-emerald-500/30 bg-coal p-8 sm:p-12" role="status">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
          <Check size={28} />
        </span>
        <h2 className="display mt-6 text-5xl">Request received.</h2>
        <p className="mt-4 text-mute">
          Thank you, {f.fullName.split(" ")[0]}. Your consultation request has been saved with reference <b className="text-white">{ref}</b>.
        </p>
        <div className="mt-6 border border-white/10 bg-ink/60 p-5 text-sm">
          <p className="font-bold">What happens next</p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-mute">
            <li>Our coach reviews your goals and preferred date.</li>
            <li>We contact you on {f.phone} to confirm a time. Your slot is confirmed only once we&apos;ve spoken.</li>
            <li>At the consultation we discuss your health history and recommend a plan.</li>
          </ol>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <WhatsAppButton message={waMessage(`I have just sent a consultation request on your website for *${programName}*. My reference number is *${ref}*.`, "Could you please let me know when we can talk?")} variant="primary">
            Follow up on WhatsApp
          </WhatsAppButton>
          <Button href="/" variant="ghost">
            Back to {brandName}
          </Button>
        </div>
      </motion.div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      {serverError && <FormAlert kind="error">{serverError}</FormAlert>}

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="eyebrow mb-5">01 · About you</legend>
        <Field label="Full name" required error={errors.fullName} className="sm:col-span-2">
          {(a) => <input {...a} className="field" autoComplete="name" value={f.fullName} onChange={(e) => set("fullName", e.target.value)} />}
        </Field>
        <Field label="Age" required error={errors.age} hint="Programs are for ages 10+">
          {(a) => <input {...a} className="field" inputMode="numeric" type="number" min={10} max={100} value={f.age} onChange={(e) => set("age", e.target.value)} />}
        </Field>
        <Field label="Phone" required error={errors.phone} hint="With country code if outside India">
          {(a) => <input {...a} className="field" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.phone} onChange={(e) => set("phone", e.target.value)} />}
        </Field>
        <Field label="Email" required error={errors.email} className="sm:col-span-2">
          {(a) => <input {...a} className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} />}
        </Field>
      </fieldset>

      <AnimatePresence>
        {minor && (
          <motion.fieldset initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="grid gap-5 border border-ember/40 bg-ember/[0.05] p-6 sm:grid-cols-2">
              <legend className="sr-only">Parent or guardian details</legend>
              <p className="sm:col-span-2 text-sm">
                <b className="text-ember">Under 18:</b> a parent or legal guardian must provide their details and consent. Under-18s join our Youth Athletic Development program.
              </p>
              <Field label="Parent/guardian name" required error={errors["guardian.name"]}>
                {(a) => <input {...a} className="field" value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} />}
              </Field>
              <Field label="Relationship" required error={errors["guardian.relationship"]}>
                {(a) => <input {...a} className="field" placeholder="Mother, father, guardian…" value={g.relationship} onChange={(e) => setG({ ...g, relationship: e.target.value })} />}
              </Field>
              <Field label="Guardian phone" required error={errors["guardian.phone"]}>
                {(a) => <input {...a} className="field" type="tel" value={g.phone} onChange={(e) => setG({ ...g, phone: e.target.value })} />}
              </Field>
              <Field label="Guardian email" error={errors["guardian.email"]}>
                {(a) => <input {...a} className="field" type="email" value={g.email} onChange={(e) => setG({ ...g, email: e.target.value })} />}
              </Field>
              <CheckField className="sm:col-span-2" checked={g.consent} onChange={(v) => setG({ ...g, consent: v })} error={errors["guardian.consent"]}>
                I am the parent/legal guardian and I consent to my child attending a supervised consultation and assessment.
              </CheckField>
            </div>
          </motion.fieldset>
        )}
      </AnimatePresence>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="eyebrow mb-5">02 · Program</legend>
        <Field label="Fitness program" required error={errors.programSlug}>
          {(a) => (
            <select {...a} className="field" value={f.programSlug} onChange={(e) => set("programSlug", e.target.value)}>
              <option value="">Choose a program…</option>
              <option value="not-sure">Not sure yet — recommend one</option>
              <optgroup label="Youth (10–18)">
                {programs.filter((p) => p.category === "youth").map((p) => (
                  <option key={p.slug} value={p.slug}>{p.name}</option>
                ))}
              </optgroup>
              <optgroup label="Adult (18+)">
                {programs.filter((p) => p.category === "adult").map((p) => (
                  <option key={p.slug} value={p.slug} disabled={minor}>{p.name}</option>
                ))}
              </optgroup>
            </select>
          )}
        </Field>
        <Field label="Preferred plan" error={errors.planName} hint={tiers.length ? "Optional" : "Choose a program first"}>
          {(a) => (
            <select {...a} className="field" value={f.planName} disabled={!tiers.length} onChange={(e) => set("planName", e.target.value)}>
              <option value="">Not sure yet</option>
              {tiers.map((t) => (
                <option key={t.name} value={t.name}>{t.name}</option>
              ))}
            </select>
          )}
        </Field>
        {minor && f.programSlug && f.programSlug !== "youth-fitness" && f.programSlug !== "not-sure" && (
          <button type="button" onClick={() => set("programSlug", "youth-fitness")} className="text-left text-xs font-bold text-ember underline sm:col-span-2">
            Switch to the Youth Athletic Development program
          </button>
        )}
        <div className="sm:col-span-2">
          <p className="label">Training goals<span className="ml-1 text-ember">*</span></p>
          <div className="flex flex-wrap gap-2">
            {GOAL_CHIPS.map((c) => {
              const on = chips.includes(c);
              return (
                <button
                  type="button"
                  key={c}
                  aria-pressed={on}
                  onClick={() => {
                    setChips((s) => (on ? s.filter((x) => x !== c) : [...s, c]));
                    setErrors((e) => ({ ...e, goalsText: "" }));
                  }}
                  className={cn("border px-3 py-2 text-xs font-bold transition-colors", on ? "border-ember bg-ember text-black" : "border-white/15 text-mute hover:border-white/40 hover:text-white")}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
        <Field label="Tell us more about your goals" error={errors.goalsText} className="sm:col-span-2">
          {(a) => <textarea {...a} rows={3} className="field resize-y" placeholder="e.g. I want to get stronger and prepare for my first HYROX in March." value={f.goalsText} onChange={(e) => set("goalsText", e.target.value)} />}
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="eyebrow mb-5">03 · Consultation</legend>
        <Field label="Preferred consultation date" required error={errors.preferredDate} hint="We'll confirm the exact time with you">
          {(a) => <input {...a} className="field" type="date" min={today()} value={f.preferredDate} onChange={(e) => set("preferredDate", e.target.value)} />}
        </Field>
        <div className="hidden sm:block" />
        <Field label="Additional message" error={errors.message} className="sm:col-span-2" hint="Injuries, medical conditions, schedule — anything we should know">
          {(a) => <textarea {...a} rows={4} className="field resize-y" value={f.message} onChange={(e) => set("message", e.target.value)} />}
        </Field>
        {/* Honeypot — hidden from humans */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </div>
        <CheckField className="sm:col-span-2" checked={f.privacy} onChange={(v) => set("privacy", v)} error={errors.privacy}>
          I agree that my details are stored and used to arrange my consultation, as described in the{" "}
          <a href="/privacy" target="_blank" className="text-ember underline">privacy notice</a>.
        </CheckField>
      </fieldset>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={status === "sending"} arrow={status !== "sending"}>
          {status === "sending" ? "Sending request…" : "Request consultation"}
        </Button>
        <p className="text-xs text-mute">This sends a request — we&apos;ll contact you to confirm your slot.</p>
      </div>
    </form>
  );
}
