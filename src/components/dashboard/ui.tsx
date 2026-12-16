import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/format";

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="display text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-mute">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className, title, action }: { children: ReactNode; className?: string; title?: string; action?: ReactNode }) {
  return (
    <section className={cn("border border-white/10 bg-coal p-6", className)}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && <h2 className="font-display text-xl font-extrabold uppercase tracking-wide">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center border border-dashed border-white/15 px-6 py-14 text-center">
      <p className="font-display text-2xl font-extrabold uppercase">{title}</p>
      {text && <p className="mt-2 max-w-md text-sm text-mute">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

const TONES: Record<string, string> = {
  active: "bg-emerald-500/15 text-emerald-300",
  paid: "bg-emerald-500/15 text-emerald-300",
  completed: "bg-emerald-500/15 text-emerald-300",
  scheduled: "bg-sky-500/15 text-sky-300",
  upcoming: "bg-sky-500/15 text-sky-300",
  contacted: "bg-amber-500/15 text-amber-300",
  new: "bg-ember/20 text-ember",
  created: "bg-white/10 text-mute",
  paused: "bg-white/10 text-mute",
  expired: "bg-white/10 text-mute",
  cancelled: "bg-red-500/15 text-red-300",
  failed: "bg-red-500/15 text-red-300",
};

export function Badge({ status }: { status: string }) {
  return <span className={cn("inline-block rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]", TONES[status] ?? "bg-white/10 text-mute")}>{status}</span>;
}

export function Stat({ label, value, hint, href }: { label: string; value: ReactNode; hint?: string; href?: string }) {
  const inner = (
    <>
      <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-mute">{label}</p>
      <p className="display mt-3 text-5xl">{value}</p>
      {hint && <p className="mt-2 text-xs text-mute">{hint}</p>}
    </>
  );
  return href ? (
    <Link href={href} className="block border border-white/10 bg-coal p-6 transition-colors hover:border-ember/50">
      {inner}
    </Link>
  ) : (
    <div className="border border-white/10 bg-coal p-6">{inner}</div>
  );
}

export function Table({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) {
  return (
    <div className="overflow-x-auto border border-white/10 bg-coal">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/10">
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-mute">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:px-4 [&_td]:py-3 [&_tr]:border-b [&_tr]:border-white/[0.06]">{children}</tbody>
      </table>
      {empty && <p className="p-8 text-center text-sm text-mute">Nothing here yet.</p>}
    </div>
  );
}
