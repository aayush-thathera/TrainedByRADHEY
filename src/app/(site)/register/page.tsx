import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/forms/AuthForm";
import { ClawMark } from "@/components/ui/icons";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create Account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, user] = await Promise.all([searchParams, getCurrentUser().catch(() => null)]);
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");
  return (
    <section data-athlete="sprint" data-athlete-pos="right" data-athlete-intensity="0.7" className="relative flex min-h-[80svh] items-center py-20">
      <div className="container-x">
        <div className="max-w-md border border-white/10 bg-coal/85 p-8 backdrop-blur-md sm:p-10">
          <ClawMark size={36} className="text-ember" />
          <h1 className="display mt-6 text-5xl">Create account</h1>
          <p className="mt-2 mb-8 text-sm text-mute">Members can buy plans online, track progress and manage bookings. Ages 18+; under-18s join via a parent enquiry.</p>
          <AuthForm mode="register" next={next} />
        </div>
      </div>
    </section>
  );
}
