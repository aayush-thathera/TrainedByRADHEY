"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Button, WhatsAppButton } from "@/components/ui/Button";
import { Check } from "@/components/ui/icons";
import { WA_MESSAGES } from "@/config/site";
import { cn } from "@/lib/format";
import { youthEnquirySchema } from "@/lib/validators";
import { CheckField, Field, FormAlert, postJson } from "./Field";

const GOALS = ["Build confidence", "Get fitter & stronger", "Improve at their sport", "Coordination & balance", "Mobility & flexibility", "Healthy active habits"];

export function YouthEnquiryForm() {
  const [f, setF] = useState({
    parentName: "",
    relationship: "",
    parentPhone: "",
    parentEmail: "",
    childName: "",
    childAge: "",
    activities: "",
    experience: "",
    health: "",
    contactTime: "",
    message: "",
    website: "",
  });
  const [goals, setGoals] = useState<string[]>([]);
  const [consents, setConsents] = useState({ guardian: false, assessment: false, healthcare: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [serverError, setServerError] = useState("");
  const [ref, setRef] = useState("");
  const set = (k: keyof typeof f, v: string) => {
    setF((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const body = { ...f, childAge: f.childAge === "" ? undefined : Number(f.childAge), goals, consents };
    const r = youthEnquirySchema.safeParse(body);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) {
        const k = i.path.join(".");
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus("sending");
    const res = await postJson<{ ref: string }>("/api/enquiries", body);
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
        <h2 className="display mt-6 text-5xl">Enquiry received.</h2>
        <p className="mt-4 text-mute">
          Thank you, {f.parentName.split(" ")[0]}. Your enquiry for {f.childName.split(" ")[0]} has been saved with reference <b className="text-white">{ref}</b>. We&apos;ll contact you on {f.parentPhone} to arrange a consultation — nothing is booked until we&apos;ve spoken with you.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <WhatsAppButton message={`${WA_MESSAGES.youth}\n\nEnquiry reference: *${ref}*`} variant="primary">
            Follow up on WhatsApp
          </WhatsAppButton>
          <Button href="/programs/youth-fitness" variant="ghost">
            Youth program details
          </Button>
        </div>
      </motion.div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-10">
      {serverError && <FormAlert kind="error">{serverError}</FormAlert>}
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="eyebrow mb-5">01 · Parent / guardian</legend>
        <Field label="Your full name" required error={errors.parentName}>
          {(a) => <input {...a} className="field" autoComplete="name" value={f.parentName} onChange={(e) => set("parentName", e.target.value)} />}
        </Field>
        <Field label="Relationship to athlete" required error={errors.relationship}>
          {(a) => <input {...a} className="field" placeholder="Mother, father, legal guardian…" value={f.relationship} onChange={(e) => set("relationship", e.target.value)} />}
        </Field>
        <Field label="Phone" required error={errors.parentPhone}>
          {(a) => <input {...a} className="field" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.parentPhone} onChange={(e) => set("parentPhone", e.target.value)} />}
        </Field>
        <Field label="Email" required error={errors.parentEmail}>
          {(a) => <input {...a} className="field" type="email" autoComplete="email" value={f.parentEmail} onChange={(e) => set("parentEmail", e.target.value)} />}
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="eyebrow mb-5">02 · Young athlete</legend>
        <Field label="Athlete's name" required error={errors.childName}>
          {(a) => <input {...a} className="field" value={f.childName} onChange={(e) => set("childName", e.target.value)} />}
        </Field>
        <Field label="Age" required error={errors.childAge} hint="Youth pathway: 10–18 years">
          {(a) => <input {...a} className="field" type="number" inputMode="numeric" min={10} max={18} value={f.childAge} onChange={(e) => set("childAge", e.target.value)} />}
        </Field>
        <Field label="Training experience" required error={errors.experience}>
          {(a) => (
            <select {...a} className="field" value={f.experience} onChange={(e) => set("experience", e.target.value)}>
              <option value="">Choose…</option>
              <option value="none">None — new to structured training</option>
              <option value="some">Some — plays sport / occasional training</option>
              <option value="regular">Regular — trains or competes weekly</option>
            </select>
          )}
        </Field>
        <Field label="Current sports / activities" error={errors.activities}>
          {(a) => <input {...a} className="field" placeholder="Football, swimming, school athletics…" value={f.activities} onChange={(e) => set("activities", e.target.value)} />}
        </Field>
        <div className="sm:col-span-2">
          <p className="label">Goals for your child<span className="ml-1 text-ember">*</span></p>
          <div className="flex flex-wrap gap-2">
            {GOALS.map((c) => {
              const on = goals.includes(c);
              return (
                <button
                  type="button"
                  key={c}
                  aria-pressed={on}
                  onClick={() => {
                    setGoals((s) => (on ? s.filter((x) => x !== c) : [...s, c]));
                    setErrors((e) => ({ ...e, goals: "" }));
                  }}
                  className={cn("border px-3 py-2 text-xs font-bold transition-colors", on ? "border-ember bg-ember text-black" : "border-white/15 text-mute hover:border-white/40 hover:text-white")}
                >
                  {c}
                </button>
              );
            })}
          </div>
          {errors.goals && <p role="alert" className="mt-1.5 text-xs text-red-400">{errors.goals}</p>}
        </div>
        <Field label="Health conditions, injuries or medication" error={errors.health} className="sm:col-span-2" hint="Optional but important. We may ask for clearance from your child's doctor.">
          {(a) => <textarea {...a} rows={3} className="field resize-y" value={f.health} onChange={(e) => set("health", e.target.value)} />}
        </Field>
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="eyebrow mb-5">03 · Consultation</legend>
        <Field label="Best time to contact you" error={errors.contactTime}>
          {(a) => <input {...a} className="field" placeholder="Weekday evenings, Saturday morning…" value={f.contactTime} onChange={(e) => set("contactTime", e.target.value)} />}
        </Field>
        <div className="hidden sm:block" />
        <Field label="Anything else?" error={errors.message} className="sm:col-span-2">
          {(a) => <textarea {...a} rows={3} className="field resize-y" value={f.message} onChange={(e) => set("message", e.target.value)} />}
        </Field>
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website <input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => set("website", e.target.value)} />
          </label>
        </div>
        <div className="space-y-4 border border-white/10 bg-ink/60 p-6 sm:col-span-2">
          <p className="label">Consent</p>
          <CheckField checked={consents.guardian} onChange={(v) => setConsents({ ...consents, guardian: v })} error={errors["consents.guardian"]}>
            I confirm I am the parent or legal guardian of this athlete.
          </CheckField>
          <CheckField checked={consents.assessment} onChange={(v) => setConsents({ ...consents, assessment: v })} error={errors["consents.assessment"]}>
            I consent to my child taking part in a supervised consultation and movement assessment, with a parent/guardian present.
          </CheckField>
          <CheckField checked={consents.healthcare} onChange={(v) => setConsents({ ...consents, healthcare: v })} error={errors["consents.healthcare"]}>
            I understand that weight-management guidance for minors is only provided alongside an appropriate healthcare professional, and that no aggressive weight-loss or bodybuilding programs are offered to under-18s.
          </CheckField>
          <p className="text-xs text-mute">
            Details are used only to arrange this consultation — see our <a href="/privacy" target="_blank" className="text-ember underline">privacy notice</a>.
          </p>
        </div>
      </fieldset>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={status === "sending"} arrow={status !== "sending"}>
          {status === "sending" ? "Sending enquiry…" : "Send parent enquiry"}
        </Button>
        <p className="text-xs text-mute">We&apos;ll contact you to arrange the consultation.</p>
      </div>
    </form>
  );
}
