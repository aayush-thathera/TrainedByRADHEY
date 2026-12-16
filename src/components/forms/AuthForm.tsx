"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { loginSchema, registerSchema } from "@/lib/validators";
import { Field, FormAlert, postJson } from "./Field";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "";
  const set = (k: keyof typeof f, v: string) => {
    setF((s) => ({ ...s, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const body = mode === "login" ? { email: f.email, password: f.password } : f;
    const r = (mode === "login" ? loginSchema : registerSchema).safeParse(body);
    if (!r.success) {
      const errs: Record<string, string> = {};
      for (const i of r.error.issues) errs[i.path.join(".")] ??= i.message;
      setErrors(errs);
      return;
    }
    setBusy(true);
    const res = await postJson<{ role: "admin" | "customer" }>(`/api/auth/${mode}`, body);
    if (!res.ok) {
      setBusy(false);
      setError(res.error);
      if (res.fields) setErrors(res.fields);
      return;
    }
    // Full navigation so the server re-renders with the new session.
    window.location.assign(safeNext || (res.data.role === "admin" ? "/admin" : "/dashboard"));
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {error && <FormAlert kind="error">{error}</FormAlert>}
      {mode === "register" && (
        <>
          <Field label="Full name" required error={errors.name}>
            {(a) => <input {...a} className="field" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} />}
          </Field>
          <Field label="Phone" required error={errors.phone}>
            {(a) => <input {...a} className="field" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={f.phone} onChange={(e) => set("phone", e.target.value)} />}
          </Field>
        </>
      )}
      <Field label="Email" required error={errors.email}>
        {(a) => <input {...a} className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} />}
      </Field>
      <Field label="Password" required error={errors.password} hint={mode === "register" ? "At least 8 characters" : undefined}>
        {(a) => (
          <input
            {...a}
            className="field"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={f.password}
            onChange={(e) => set("password", e.target.value)}
          />
        )}
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={busy} arrow={!busy}>
        {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
      </Button>
      <p className="text-center text-sm text-mute">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href={`/register${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`} className="font-bold text-ember hover:underline">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already a member?{" "}
            <Link href={`/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ""}`} className="font-bold text-ember hover:underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
