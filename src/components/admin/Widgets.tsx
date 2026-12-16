"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, FormAlert, postJson } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";
import type { RequestStatus, WeekDay } from "@/lib/types";
import { customerCreateSchema, membershipCreateSchema } from "@/lib/validators";

const STATUSES: RequestStatus[] = ["new", "contacted", "scheduled", "completed", "cancelled"];

/** Status + internal notes for a booking or enquiry. */
export function RequestControls({ endpoint, status, notes }: { endpoint: string; status: RequestStatus; notes: string }) {
  const router = useRouter();
  const [s, setS] = useState(status);
  const [n, setN] = useState(notes);
  const [saved, setSaved] = useState("");
  async function save(patch: { status?: RequestStatus; notes?: string }) {
    const res = await postJson(endpoint, patch, "PATCH");
    setSaved(res.ok ? "Saved" : res.error);
    if (res.ok) router.refresh();
    setTimeout(() => setSaved(""), 2000);
  }
  return (
    <div className="space-y-2">
      <select
        aria-label="Status"
        className="field py-2! text-xs"
        value={s}
        onChange={(e) => {
          const v = e.target.value as RequestStatus;
          setS(v);
          save({ status: v });
        }}
      >
        {STATUSES.map((x) => (
          <option key={x} value={x}>
            {x}
          </option>
        ))}
      </select>
      <textarea aria-label="Internal notes" className="field py-2! text-xs" rows={2} placeholder="Internal notes…" value={n} onChange={(e) => setN(e.target.value)} onBlur={() => n !== notes && save({ notes: n })} />
      {saved && <p className="text-[0.65rem] text-mute">{saved}</p>}
    </div>
  );
}

export function DeleteRow({ url, confirmText = "Delete permanently? This cannot be undone." }: { url: string; confirmText?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        if (!window.confirm(confirmText)) return;
        const res = await fetch(url, { method: "DELETE" });
        if (!res.ok) return window.alert("Could not delete.");
        router.refresh();
      }}
      className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-mute hover:text-red-400"
    >
      Delete
    </button>
  );
}

export function CustomerCreateForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [err, setErr] = useState("");
  if (!open)
    return (
      <Button size="sm" onClick={() => setOpen(true)} magnetic={false}>
        + Add customer
      </Button>
    );
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = customerCreateSchema.safeParse(f);
    if (!r.success) {
      const x: Record<string, string> = {};
      r.error.issues.forEach((i) => (x[i.path.join(".")] ??= i.message));
      return setErrors(x);
    }
    const res = await postJson<{ _id: string }>("/api/admin/customers", f);
    if (!res.ok) {
      setErr(res.error);
      if (res.fields) setErrors(res.fields);
      return;
    }
    router.push(`/admin/customers/${res.data._id}`);
  }
  return (
    <form onSubmit={submit} noValidate className="mb-8 grid gap-4 border border-white/10 bg-coal p-6 sm:grid-cols-2">
      {err && <div className="sm:col-span-2"><FormAlert kind="error">{err}</FormAlert></div>}
      <Field label="Name" required error={errors.name}>{(a) => <input {...a} className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />}</Field>
      <Field label="Email" required error={errors.email}>{(a) => <input {...a} type="email" className="field" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />}</Field>
      <Field label="Phone" required error={errors.phone}>{(a) => <input {...a} className="field" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />}</Field>
      <Field label="Temporary password" required error={errors.password} hint="Share securely; the member can change it in their profile">{(a) => <input {...a} type="text" className="field" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />}</Field>
      <div className="flex gap-3 sm:col-span-2">
        <Button type="submit" size="sm" magnetic={false}>Create customer</Button>
        <button type="button" onClick={() => setOpen(false)} className="text-xs font-bold uppercase tracking-[0.14em] text-mute">Cancel</button>
      </div>
    </form>
  );
}

export function MembershipForm({ userId, plans }: { userId: string; plans: { _id: string; label: string }[] }) {
  const router = useRouter();
  const [f, setF] = useState({ planId: "", months: "3", startDate: new Date().toISOString().slice(0, 10), record: false, amount: "", method: "upi", note: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      planId: f.planId,
      months: Number(f.months),
      startDate: f.startDate,
      payment: f.record ? { amount: Number(f.amount) || 0, method: f.method, note: f.note } : null,
    };
    const r = membershipCreateSchema.safeParse(body);
    if (!r.success) {
      const x: Record<string, string> = {};
      r.error.issues.forEach((i) => (x[i.path.join(".")] ??= i.message));
      return setErrors(x);
    }
    setErrors({});
    const res = await postJson(`/api/admin/customers/${userId}/memberships`, body);
    setMsg(res.ok ? { kind: "success", text: "Membership added." } : { kind: "error", text: res.error });
    if (res.ok) router.refresh();
  }
  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-3">
      {msg && <div className="sm:col-span-3"><FormAlert kind={msg.kind}>{msg.text}</FormAlert></div>}
      <Field label="Plan" required error={errors.planId} className="sm:col-span-3">
        {(a) => (
          <select {...a} className="field" value={f.planId} onChange={(e) => setF({ ...f, planId: e.target.value })}>
            <option value="">Choose a plan…</option>
            {plans.map((p) => <option key={p._id} value={p._id}>{p.label}</option>)}
          </select>
        )}
      </Field>
      <Field label="Duration" error={errors.months}>
        {(a) => (
          <select {...a} className="field" value={f.months} onChange={(e) => setF({ ...f, months: e.target.value })}>
            {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? "s" : ""}</option>)}
          </select>
        )}
      </Field>
      <Field label="Start date" error={errors.startDate}>{(a) => <input {...a} type="date" className="field" value={f.startDate} onChange={(e) => setF({ ...f, startDate: e.target.value })} />}</Field>
      <label className="flex items-end gap-2 pb-3 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-[#ff6b00]" checked={f.record} onChange={(e) => setF({ ...f, record: e.target.checked })} /> Record a payment
      </label>
      {f.record && (
        <>
          <Field label="Amount (₹)" error={errors["payment.amount"]}>{(a) => <input {...a} type="number" className="field" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} />}</Field>
          <Field label="Method">
            {(a) => (
              <select {...a} className="field" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>
                {["upi", "cash", "card", "bank", "other"].map((m) => <option key={m} value={m}>{m.toUpperCase()}</option>)}
              </select>
            )}
          </Field>
          <Field label="Note">{(a) => <input {...a} className="field" value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}</Field>
        </>
      )}
      <div className="sm:col-span-3"><Button type="submit" size="sm" magnetic={false}>Add membership</Button></div>
    </form>
  );
}

export function MembershipStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  return (
    <select
      aria-label="Membership status"
      className="field py-1.5! text-xs"
      defaultValue={status}
      onChange={async (e) => {
        const res = await postJson(`/api/admin/memberships/${id}`, { status: e.target.value }, "PATCH");
        if (!res.ok) window.alert(res.error);
        router.refresh();
      }}
    >
      {["active", "paused", "cancelled"].map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
  );
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ScheduleEditor({ userId, initial }: { userId: string; initial: WeekDay[] }) {
  const router = useRouter();
  const [days, setDays] = useState<WeekDay[]>(DAYS.map((d) => initial.find((x) => x.day === d) ?? { day: d, focus: "", detail: "" }));
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  async function save() {
    const res = await postJson(`/api/admin/customers/${userId}/schedule`, { days: days.filter((d) => d.focus || d.detail) }, "PUT");
    setMsg(res.ok ? { kind: "success", text: "Schedule saved — the member sees it in their dashboard." } : { kind: "error", text: res.error });
    if (res.ok) router.refresh();
  }
  return (
    <div className="space-y-3">
      {msg && <FormAlert kind={msg.kind}>{msg.text}</FormAlert>}
      {days.map((d, i) => (
        <div key={d.day} className="grid gap-2 sm:grid-cols-[60px_1fr_2fr]">
          <span className={cn("pt-3 font-display text-xl font-extrabold", d.focus ? "text-ember" : "text-mute")}>{d.day}</span>
          <input aria-label={`${d.day} focus`} className="field" placeholder="Focus (e.g. Lower strength / Rest)" value={d.focus} onChange={(e) => setDays(days.map((x, j) => (j === i ? { ...x, focus: e.target.value } : x)))} />
          <input aria-label={`${d.day} detail`} className="field" placeholder="Details" value={d.detail} onChange={(e) => setDays(days.map((x, j) => (j === i ? { ...x, detail: e.target.value } : x)))} />
        </div>
      ))}
      <Button size="sm" onClick={save} magnetic={false}>Save schedule</Button>
    </div>
  );
}

export function RoleToggle({ id, role, self }: { id: string; role: "customer" | "admin"; self: boolean }) {
  const router = useRouter();
  if (self) return <span className="text-xs text-mute">You</span>;
  return (
    <button
      type="button"
      onClick={async () => {
        const next = role === "admin" ? "customer" : "admin";
        if (!window.confirm(next === "admin" ? "Give this user full admin access?" : "Remove admin access from this user?")) return;
        const res = await postJson(`/api/admin/customers/${id}`, { role: next }, "PATCH");
        if (!res.ok) window.alert(res.error);
        router.refresh();
      }}
      className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-mute hover:text-ember"
    >
      {role === "admin" ? "Revoke admin" : "Make admin"}
    </button>
  );
}
