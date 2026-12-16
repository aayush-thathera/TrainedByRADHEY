"use client";

import { useEffect } from "react";
import { ClawMark } from "@/components/ui/icons";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-6 text-center">
      <div>
        <ClawMark size={56} className="mx-auto text-ember" />
        <h1 className="display mt-8 text-6xl">Something went wrong.</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">An unexpected error occurred. Please try again — or message us on WhatsApp if it keeps happening.</p>
        {error.digest && <p className="mt-2 font-mono text-xs text-mute">Ref: {error.digest}</p>}
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <button onClick={reset} className="bg-ember px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] text-black hover:bg-ember-hot">Try again</button>
          <a href="/" className="border border-white/25 px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] hover:bg-white hover:text-black">Back home</a>
        </div>
      </div>
    </main>
  );
}
