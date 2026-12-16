import Link from "next/link";
import { ClawMark } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-6 text-center">
      <div>
        <ClawMark size={56} className="mx-auto text-ember" />
        <p className="display mt-8 text-[clamp(6rem,20vw,14rem)] text-outline">404</p>
        <h1 className="display -mt-4 text-5xl">Off the track.</h1>
        <p className="mx-auto mt-4 max-w-md text-mute">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="bg-ember px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] text-black hover:bg-ember-hot">Back home</Link>
          <Link href="/programs" className="border border-white/25 px-7 py-4 text-xs font-extrabold uppercase tracking-[0.16em] hover:bg-white hover:text-black">View programs</Link>
        </div>
      </div>
    </main>
  );
}
