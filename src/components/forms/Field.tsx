"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/format";

export function Field({
  label,
  error,
  hint,
  required,
  children,
  className,
  id: idProp,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
  className?: string;
  id?: string;
}) {
  const auto = useId();
  const id = idProp ?? auto;
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
        {required && <span className="ml-1 text-ember">*</span>}
      </label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-mute">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function CheckField({
  checked,
  onChange,
  error,
  children,
  className,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          className="mt-1 h-4 w-4 shrink-0 accent-[#ff6b00]"
        />
        <span className={cn(error ? "text-red-300" : "text-white/85")}>{children}</span>
      </label>
      {error && (
        <p role="alert" className="mt-1 pl-7 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormAlert({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "border px-4 py-3 text-sm",
        kind === "error" && "border-red-500/40 bg-red-500/10 text-red-200",
        kind === "success" && "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
        kind === "info" && "border-white/15 bg-white/5 text-mute",
      )}
    >
      {children}
    </div>
  );
}

/** POST JSON helper with uniform error handling. */
export async function postJson<T = unknown>(url: string, body: unknown, method = "POST"): Promise<{ ok: true; data: T } | { ok: false; error: string; fields?: Record<string, string> }> {
  try {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: data.error || `Request failed (${res.status})`, fields: data.fields };
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, error: "Network error — please check your connection and try again." };
  }
}
