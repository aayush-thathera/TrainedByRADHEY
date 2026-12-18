import { Counter, Reveal } from "@/components/ui/motion";
import type { Stat } from "@/lib/types";

/**
 * Shows verified achievements when the owner adds them in Admin › Settings.
 * Until then it shows factual numbers about the offering itself (never invented claims).
 */
export function Stats({ stats }: { stats: (Stat & { display?: string })[] }) {
  return (
    <section aria-label="By the numbers" data-athlete="none" className="relative border-y border-white/[0.07] bg-coal/80 backdrop-blur-sm">
      <div className="container-x grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal
            key={s.label}
            delay={i * 0.08}
            className="flex flex-col gap-3 border-white/[0.07] py-12 pr-4 odd:border-r lg:border-r lg:px-10 lg:py-16 lg:first:pl-0 lg:last:border-r-0"
          >
            <span className="display text-[clamp(3.4rem,7vw,6.5rem)] leading-none text-white">
              {s.display ?? <Counter value={s.value} suffix={s.suffix} />}
            </span>
            <span className="max-w-[14rem] text-xs font-bold uppercase tracking-[0.2em] text-mute">{s.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
