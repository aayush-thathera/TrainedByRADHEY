import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/forms/AuthForm";
import { ClawMark } from "@/components/ui/icons";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Member Login", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, user] = await Promise.all([searchParams, getCurrentUser().catch(() => null)]);
  if (user) redirect(user.role === "admin" ? "/admin" : "/dashboard");
  return (
    <section data-athlete="hybrid" data-athlete-pos="right" data-athlete-intensity="0.7" className="relative flex min-h-[80svh] items-center py-20">
      <div className="container-x">
        <div className="max-w-md border border-white/10 bg-coal/85 p-8 backdrop-blur-md sm:p-10">
          <ClawMark size={36} className="text-ember" />
          <h1 className="display mt-6 text-5xl">Member login</h1>
          <p className="mt-2 mb-8 text-sm text-mute">Access your plans, schedule, progress and bookings.</p>
          <AuthForm mode="login" next={next} />
        </div>
      </div>
    </section>
  );
}
