"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSite } from "@/components/site/SiteProvider";
import { Button } from "@/components/ui/Button";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (ev: string, cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadCheckout(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/**
 * Secure Razorpay checkout. The amount is always computed on the server from the plan;
 * membership is only activated after the server verifies the payment signature.
 */
export function BuyButton({ planId, months, label = "Buy now", className }: { planId: string; months: number; label?: string; className?: string }) {
  const { user, brandName } = useSite();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "verifying">("idle");
  const [error, setError] = useState("");

  async function buy() {
    setError("");
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      return;
    }
    setState("loading");
    try {
      const res = await fetch("/api/payments/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId, months }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not start checkout.");
      if (!(await loadCheckout()) || !window.Razorpay) throw new Error("Could not load the payment window. Check your connection and try again.");
      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        order_id: data.orderId,
        name: brandName,
        description: data.description,
        prefill: data.prefill,
        theme: { color: "#FF6B00" },
        modal: { ondismiss: () => setState("idle") },
        handler: async (r: RazorpayResponse) => {
          setState("verifying");
          const v = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
          const vd = await v.json().catch(() => ({}));
          if (!v.ok) {
            setState("idle");
            setError(vd.error || "We couldn't verify the payment. If money was debited, contact us with your payment ID: " + r.razorpay_payment_id);
            return;
          }
          router.push("/dashboard/plans?paid=1");
        },
      });
      rzp.on("payment.failed", (resp) => {
        setState("idle");
        setError(resp.error?.description || "Payment failed. No membership was created. Please try again.");
      });
      rzp.open();
    } catch (e) {
      setState("idle");
      setError((e as Error).message);
    }
  }

  return (
    <div className={className}>
      <Button onClick={buy} disabled={state !== "idle"} className="w-full" arrow={state === "idle"}>
        {state === "loading" ? "Opening checkout…" : state === "verifying" ? "Verifying payment…" : label}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
