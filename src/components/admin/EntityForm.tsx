"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import type { ZodType } from "zod";
import { FormAlert } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/format";

/* ─────────────────────────── field definitions ─────────────────────────── */

type Base = { name: string; label: string; hint?: string; half?: boolean };
export type SimpleField =
  | (Base & { kind: "text" | "email" | "url" | "date"; placeholder?: string })
  | (Base & { kind: "textarea"; rows?: number; placeholder?: string })
  | (Base & { kind: "number"; nullable?: boolean; placeholder?: string })
  | (Base & { kind: "checkbox" })
  | (Base & { kind: "select"; options: { value: string; label: string }[] });
export type FieldDef =
  | SimpleField
  | (Base & { kind: "image" })
  | (Base & { kind: "list"; placeholder?: string })
  | (Base & { kind: "objects"; fields: SimpleField[]; itemLabel: string })
  | { kind: "section"; title: string; description?: string; name?: undefined };

type Obj = Record<string, unknown>;

function getPath(o: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, k) => (acc && typeof acc === "object" ? (acc as Obj)[k] : undefined), o);
}
function setPath<T>(o: T, path: string, v: unknown): T {
  const [k, ...rest] = path.split(".");
  const base = (o && typeof o === "object" ? o : {}) as Obj;
  return { ...base, [k]: rest.length ? setPath(base[k], rest.join("."), v) : v } as T;
}

/* ─────────────────────────────── inputs ─────────────────────────────── */

function SimpleInput({ f, value, onChange, error, id }: { f: SimpleField; value: unknown; onChange: (v: unknown) => void; error?: string; id: string }) {
  const common = { id, "aria-invalid": !!error, className: "field" };
  switch (f.kind) {
    case "textarea":
      return <textarea {...common} rows={f.rows ?? 3} placeholder={f.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "number":
      return (
        <input
          {...common}
          type="number"
          placeholder={f.placeholder ?? (f.nullable ? "Not set" : undefined)}
          value={value === null || value === undefined ? "" : String(value)}
          onChange={(e) => onChange(e.target.value === "" ? (f.nullable ? null : 0) : Number(e.target.value))}
        />
      );
    case "checkbox":
      return (
        <label className="flex cursor-pointer items-center gap-3 text-sm">
          <input id={id} type="checkbox" className="h-4 w-4 accent-[#ff6b00]" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
          {f.label}
        </label>
      );
    case "select":
      return (
        <select {...common} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
    default:
      return <input {...common} type={f.kind} placeholder={f.placeholder} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

function RowControls({ i, len, move, remove }: { i: number; len: number; move: (from: number, to: number) => void; remove: (i: number) => void }) {
  const btn = "grid h-8 w-8 place-items-center border border-white/10 text-xs text-mute hover:border-white/40 hover:text-white disabled:opacity-30";
  return (
    <div className="flex gap-1">
      <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Move up">↑</button>
      <button type="button" className={btn} disabled={i === len - 1} onClick={() => move(i, i + 1)} aria-label="Move down">↓</button>
      <button type="button" className={cn(btn, "hover:border-red-400 hover:text-red-400")} onClick={() => remove(i)} aria-label="Remove">✕</button>
    </div>
  );
}

function ListInput({ value, onChange, placeholder }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const list = value ?? [];
  const move = (a: number, b: number) => {
    const n = [...list];
    [n[a], n[b]] = [n[b], n[a]];
    onChange(n);
  };
  return (
    <div className="space-y-2">
      {list.map((v, i) => (
        <div key={i} className="flex gap-2">
          <input className="field" value={v} placeholder={placeholder} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
          <RowControls i={i} len={list.length} move={move} remove={(j) => onChange(list.filter((_, k) => k !== j))} />
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, ""])} className="text-xs font-bold uppercase tracking-[0.14em] text-ember hover:underline">
        + Add item
      </button>
    </div>
  );
}

function ObjectsInput({ value, onChange, fields, itemLabel, errors, path }: { value: Obj[]; onChange: (v: Obj[]) => void; fields: SimpleField[]; itemLabel: string; errors: Record<string, string>; path: string }) {
  const list = value ?? [];
  const move = (a: number, b: number) => {
    const n = [...list];
    [n[a], n[b]] = [n[b], n[a]];
    onChange(n);
  };
  const blank = () => Object.fromEntries(fields.map((f) => [f.name, f.kind === "checkbox" ? false : f.kind === "number" ? 0 : ""]));
  return (
    <div className="space-y-3">
      {list.map((item, i) => (
        <div key={i} className="border border-white/10 bg-ink/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[0.65rem] font-bold uppercase tracking-[0.18em] text-mute">
              {itemLabel} {i + 1}
            </span>
            <RowControls i={i} len={list.length} move={move} remove={(j) => onChange(list.filter((_, k) => k !== j))} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map((f) => {
              const err = errors[`${path}.${i}.${f.name}`];
              const id = `${path}-${i}-${f.name}`;
              return (
                <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
                  {f.kind !== "checkbox" && <label htmlFor={id} className="label">{f.label}</label>}
                  <SimpleInput id={id} f={f} value={item[f.name]} error={err} onChange={(v) => onChange(list.map((x, j) => (j === i ? { ...x, [f.name]: v } : x)))} />
                  {err && <p className="mt-1 text-xs text-red-400">{err}</p>}
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...list, blank()])} className="text-xs font-bold uppercase tracking-[0.14em] text-ember hover:underline">
        + Add {itemLabel.toLowerCase()}
      </button>
    </div>
  );
}

export function ImageInput({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  async function upload(file: File) {
    setErr("");
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) return setErr(data?.error || "Upload failed.");
    onChange(data.url);
  }
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div className="relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden border border-white/10 bg-ink">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-[0.6rem] uppercase tracking-[0.16em] text-mute">No image</span>
        )}
      </div>
      <div className="flex-1 space-y-2">
        <input id={id} className="field" placeholder="Image URL (or upload)" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] hover:border-ember">
            {busy ? "Uploading…" : "Upload image"}
          </button>
          {value && (
            <button type="button" onClick={() => onChange("")} className="border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-mute hover:border-red-400 hover:text-red-400">
              Remove
            </button>
          )}
        </div>
        {err && <p className="text-xs text-red-400">{err}</p>}
        <p className="text-xs text-mute">JPG, PNG, WebP or AVIF · max 8 MB</p>
      </div>
    </div>
  );
}

/* ─────────────────────────────── form ─────────────────────────────── */

export function EntityForm<T extends Obj>({
  fields,
  initial,
  schema,
  endpoint,
  method,
  submitLabel = "Save changes",
  deleteEndpoint,
  deleteConfirm = "Delete permanently? This cannot be undone.",
  afterDelete,
  afterCreate,
  extraActions,
}: {
  fields: FieldDef[];
  initial: T;
  schema: ZodType<unknown>;
  endpoint: string;
  method: "POST" | "PUT";
  submitLabel?: string;
  deleteEndpoint?: string;
  deleteConfirm?: string;
  afterDelete?: string;
  afterCreate?: (doc: Obj) => string;
  extraActions?: ReactNode;
}) {
  const router = useRouter();
  const [value, setValue] = useState<T>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (path: string, v: unknown) => setValue((s) => setPath(s, path, v));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const r = schema.safeParse(value);
    if (!r.success) {
      const errs: Record<string, string> = {};
      r.error.issues.forEach((i) => (errs[i.path.join(".")] ??= i.message));
      setErrors(errs);
      setMsg({ kind: "error", text: `Please fix ${Object.keys(errs).length} field(s): ${Object.keys(errs).slice(0, 3).join(", ")}` });
      return;
    }
    setErrors({});
    setBusy(true);
    const res = await fetch(endpoint, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(r.data) }).catch(() => null);
    const data = await res?.json().catch(() => ({}));
    setBusy(false);
    if (!res?.ok) {
      if (data?.fields) setErrors(data.fields);
      return setMsg({ kind: "error", text: data?.error || "Could not save." });
    }
    setMsg({ kind: "success", text: "Saved." });
    if (method === "POST" && afterCreate) router.push(afterCreate(data));
    else router.refresh();
  }

  async function remove() {
    if (!deleteEndpoint || !window.confirm(deleteConfirm)) return;
    setBusy(true);
    const res = await fetch(deleteEndpoint, { method: "DELETE" }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setMsg({ kind: "error", text: "Could not delete." });
    if (afterDelete) router.push(afterDelete);
    router.refresh();
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {msg && <FormAlert kind={msg.kind}>{msg.text}</FormAlert>}
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f, idx) => {
          if (f.kind === "section")
            return (
              <div key={`s${idx}`} className="border-t border-white/10 pt-6 sm:col-span-2">
                <h3 className="font-display text-xl font-extrabold uppercase">{f.title}</h3>
                {f.description && <p className="mt-1 text-xs text-mute">{f.description}</p>}
              </div>
            );
          const err = errors[f.name];
          const id = `ef-${f.name}`;
          return (
            <div key={f.name} className={f.half ? "" : "sm:col-span-2"}>
              {f.kind !== "checkbox" && (
                <label htmlFor={id} className="label">
                  {f.label}
                </label>
              )}
              {f.kind === "image" ? (
                <ImageInput id={id} value={(getPath(value, f.name) as string) ?? ""} onChange={(v) => set(f.name, v)} />
              ) : f.kind === "list" ? (
                <ListInput value={(getPath(value, f.name) as string[]) ?? []} onChange={(v) => set(f.name, v)} placeholder={f.placeholder} />
              ) : f.kind === "objects" ? (
                <ObjectsInput value={(getPath(value, f.name) as Obj[]) ?? []} onChange={(v) => set(f.name, v)} fields={f.fields} itemLabel={f.itemLabel} errors={errors} path={f.name} />
              ) : (
                <SimpleInput id={id} f={f} value={getPath(value, f.name)} error={err} onChange={(v) => set(f.name, v)} />
              )}
              {err ? <p className="mt-1.5 text-xs text-red-400">{err}</p> : f.hint ? <p className="mt-1.5 text-xs text-mute">{f.hint}</p> : null}
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-0 -mx-6 flex flex-wrap items-center gap-3 border-t border-white/10 bg-coal/95 px-6 py-4 backdrop-blur">
        <Button type="submit" disabled={busy} magnetic={false}>
          {busy ? "Saving…" : submitLabel}
        </Button>
        {extraActions}
        {deleteEndpoint && (
          <button type="button" onClick={remove} disabled={busy} className="ml-auto text-xs font-bold uppercase tracking-[0.14em] text-mute hover:text-red-400">
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
