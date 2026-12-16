"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, FormAlert, postJson } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { passwordChangeSchema, profileSchema, progressSchema, sessionSchema } from "@/lib/validators";

const today = () => new Date().toISOString().slice(0, 10);
const numOrNull = (v: string) => (v.trim() === "" ? null : Number(v));

function issues(r: { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  const e: Record<string, string> = {};
  r.error?.issues.forEach((i) => (e[i.path.join(".")] ??= i.message));
  return e;
}

export function DeleteButton({ url, label = "Delete", confirmText = "Delete this item? This cannot be undone." }: { url: string; label?: string; confirmText?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        if (!window.confirm(confirmText)) return;
        setBusy(true);
        const res = await fetch(url, { method: "DELETE" });
        setBusy(false);
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          window.alert(d.error || "Could not delete.");
          return;
        }
        router.refresh();
      }}
      className="text-xs font-bold uppercase tracking-[0.12em] text-mute hover:text-red-400 disabled:opacity-50"
    >
      {busy ? "…" : label}
    </button>
  );
}

export function ProgressForm() {
  const router = useRouter();
  const [f, setF] = useState({ date: today(), weightKg: "", bodyFatPct: "", waistCm: "", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = { date: f.date, weightKg: numOrNull(f.weightKg), bodyFatPct: numOrNull(f.bodyFatPct), waistCm: numOrNull(f.waistCm), notes: f.notes };
    const r = progressSchema.safeParse(body);
    if (!r.success) return setErrors(issues(r));
    setErrors({});
    setBusy(true);
    const res = await postJson("/api/me/progress", body);
    setBusy(false);
    if (!res.ok) return setMsg({ kind: "error", text: res.error });
    setMsg({ kind: "success", text: "Progress logged." });
    setF({ date: today(), weightKg: "", bodyFatPct: "", waistCm: "", notes: "" });
    router.refresh();
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {msg && <div className="sm:col-span-2 lg:col-span-5"><FormAlert kind={msg.kind}>{msg.text}</FormAlert></div>}
      <Field label="Date" required error={errors.date}>{(a) => <input {...a} type="date" max={today()} className="field" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />}</Field>
      <Field label="Weight (kg)" error={errors.weightKg}>{(a) => <input {...a} type="number" step="0.1" inputMode="decimal" className="field" value={f.weightKg} onChange={(e) => setF({ ...f, weightKg: e.target.value })} />}</Field>
      <Field label="Body fat (%)" error={errors.bodyFatPct}>{(a) => <input {...a} type="number" step="0.1" inputMode="decimal" className="field" value={f.bodyFatPct} onChange={(e) => setF({ ...f, bodyFatPct: e.target.value })} />}</Field>
      <Field label="Waist (cm)" error={errors.waistCm}>{(a) => <input {...a} type="number" step="0.1" inputMode="decimal" className="field" value={f.waistCm} onChange={(e) => setF({ ...f, waistCm: e.target.value })} />}</Field>
      <Field label="Notes" error={errors.notes}>{(a) => <input {...a} className="field" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />}</Field>
      <div className="sm:col-span-2 lg:col-span-5">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Log progress"}</Button>
      </div>
    </form>
  );
}

export function SessionForm({ endpoint = "/api/me/sessions", submitLabel = "Log workout" }: { endpoint?: string; submitLabel?: string }) {
  const router = useRouter();
  const [f, setF] = useState({ date: today(), title: "", durationMin: "60", notes: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = { date: f.date, title: f.title, durationMin: Number(f.durationMin) || 0, notes: f.notes };
    const r = sessionSchema.safeParse(body);
    if (!r.success) return setErrors(issues(r));
    setErrors({});
    setBusy(true);
    const res = await postJson(endpoint, body);
    setBusy(false);
    if (!res.ok) return setMsg({ kind: "error", text: res.error });
    setMsg({ kind: "success", text: "Session saved." });
    setF({ date: today(), title: "", durationMin: "60", notes: "" });
    router.refresh();
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {msg && <div className="sm:col-span-2 lg:col-span-4"><FormAlert kind={msg.kind}>{msg.text}</FormAlert></div>}
      <Field label="Date" required error={errors.date}>{(a) => <input {...a} type="date" className="field" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />}</Field>
      <Field label="Session" required error={errors.title}>{(a) => <input {...a} className="field" placeholder="Lower body strength" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />}</Field>
      <Field label="Duration (min)" error={errors.durationMin}>{(a) => <input {...a} type="number" className="field" value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: e.target.value })} />}</Field>
      <Field label="Notes" error={errors.notes}>{(a) => <input {...a} className="field" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />}</Field>
      <div className="sm:col-span-2 lg:col-span-4">
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : submitLabel}</Button>
      </div>
    </form>
  );
}

export function ProfileForm({ initial }: { initial: { name: string; phone: string; age: number | null; goals: string } }) {
  const router = useRouter();
  const [f, setF] = useState({ name: initial.name, phone: initial.phone, age: initial.age ? String(initial.age) : "", goals: initial.goals });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = { name: f.name, phone: f.phone, age: f.age === "" ? null : Number(f.age), goals: f.goals };
    const r = profileSchema.safeParse(body);
    if (!r.success) return setErrors(issues(r));
    setErrors({});
    setBusy(true);
    const res = await postJson("/api/me/profile", body, "PATCH");
    setBusy(false);
    setMsg(res.ok ? { kind: "success", text: "Profile updated." } : { kind: "error", text: res.error });
    if (res.ok) router.refresh();
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {msg && <div className="sm:col-span-2"><FormAlert kind={msg.kind}>{msg.text}</FormAlert></div>}
      <Field label="Full name" required error={errors.name}>{(a) => <input {...a} className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field>
      <Field label="Phone" required error={errors.phone}>{(a) => <input {...a} type="tel" className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />}</Field>
      <Field label="Age" error={errors.age}>{(a) => <input {...a} type="number" className="field" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} />}</Field>
      <Field label="Goals" error={errors.goals} className="sm:col-span-2">{(a) => <textarea {...a} rows={3} className="field" value={f.goals} onChange={(e) => setF({ ...f, goals: e.target.value })} />}</Field>
      <div className="sm:col-span-2"><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save profile"}</Button></div>
    </form>
  );
}

export function PasswordForm() {
  const [f, setF] = useState({ current: "", next: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = passwordChangeSchema.safeParse(f);
    if (!r.success) return setErrors(issues(r));
    setErrors({});
    setBusy(true);
    const res = await postJson("/api/me/password", f);
    setBusy(false);
    if (!res.ok) {
      if (res.fields) setErrors(res.fields);
      return setMsg({ kind: "error", text: res.error });
    }
    setMsg({ kind: "success", text: "Password changed." });
    setF({ current: "", next: "" });
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {msg && <div className="sm:col-span-2"><FormAlert kind={msg.kind}>{msg.text}</FormAlert></div>}
      <Field label="Current password" required error={errors.current}>{(a) => <input {...a} type="password" autoComplete="current-password" className="field" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} />}</Field>
      <Field label="New password" required error={errors.next} hint="At least 8 characters">{(a) => <input {...a} type="password" autoComplete="new-password" className="field" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} />}</Field>
      <div className="sm:col-span-2"><Button type="submit" variant="ghost" disabled={busy}>{busy ? "Saving…" : "Change password"}</Button></div>
    </form>
  );
}
