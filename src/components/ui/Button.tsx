"use client";

import Link from "next/link";
import { forwardRef, useRef, type ReactNode } from "react";
import { cn } from "@/lib/format";
import { useSite } from "@/components/site/SiteProvider";
import { waHref } from "@/lib/whatsapp";
import { ArrowRight, WhatsAppIcon } from "./icons";

type Variant = "primary" | "ghost" | "dark" | "link";
type Size = "md" | "lg" | "sm";

const styles: Record<Variant, string> = {
  primary:
    "bg-ember text-black hover:bg-ember-hot shadow-[0_0_0_0_rgba(255,107,0,0.5)] hover:shadow-[0_10px_40px_-10px_rgba(255,107,0,0.65)]",
  ghost: "border border-white/25 text-white hover:border-white hover:bg-white hover:text-black",
  dark: "bg-white text-black hover:bg-bone",
  link: "text-white hover:text-ember px-0! py-0!",
};
const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[0.7rem]",
  md: "h-12 px-6 text-[0.75rem]",
  lg: "h-14 px-8 text-[0.8rem]",
};

export interface ButtonProps {
  href?: string;
  external?: boolean;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
  magnetic?: boolean;
  "aria-label"?: string;
}

/** Magnetic pull toward the cursor (pointer: fine only). */
function useMagnet(enabled: boolean) {
  const ref = useRef<HTMLElement | null>(null);
  const onMove = (e: React.PointerEvent) => {
    if (!enabled || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.18;
    const y = (e.clientY - r.top - r.height / 2) * 0.3;
    ref.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return { ref, onMove, onLeave };
}

export const Button = forwardRef<HTMLElement, ButtonProps>(function Button(
  { href, external, variant = "primary", size = "md", arrow, icon, className, children, type = "button", disabled, onClick, magnetic = true, ...rest },
  _ref,
) {
  const m = useMagnet(magnetic && variant !== "link");
  const cls = cn(
    "group relative inline-flex items-center justify-center gap-3 whitespace-nowrap font-extrabold uppercase tracking-[0.16em] transition-[background,color,border,box-shadow,transform] duration-300 ease-[var(--ease-expo)] will-change-transform disabled:pointer-events-none disabled:opacity-50 rounded-[2px]",
    styles[variant],
    sizes[size],
    className,
  );
  const inner = (
    <>
      {icon}
      <span>{children}</span>
      {arrow && <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />}
    </>
  );
  const common = {
    className: cls,
    onPointerMove: m.onMove,
    onPointerLeave: m.onLeave,
    "aria-label": rest["aria-label"],
  };
  if (href) {
    if (external)
      return (
        <a ref={m.ref as React.Ref<HTMLAnchorElement>} href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} {...common}>
          {inner}
        </a>
      );
    return (
      <Link ref={m.ref as React.Ref<HTMLAnchorElement>} href={href} onClick={onClick} {...common}>
        {inner}
      </Link>
    );
  }
  return (
    <button ref={m.ref as React.Ref<HTMLButtonElement>} type={type} disabled={disabled} onClick={onClick} {...common}>
      {inner}
    </button>
  );
});

/** Opens WhatsApp (app when installed, otherwise WhatsApp Web) with a prefilled message. */
export function WhatsAppButton({
  message,
  children = "Enquire on WhatsApp",
  variant = "ghost",
  size = "md",
  className,
}: {
  message: string;
  children?: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
}) {
  const { whatsapp } = useSite();
  return (
    <Button href={waHref(whatsapp, message)} external variant={variant} size={size} className={className} icon={<WhatsAppIcon size={18} />}>
      {children}
    </Button>
  );
}

export function WhatsAppLink({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  const { whatsapp } = useSite();
  return (
    <a href={waHref(whatsapp, message)} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}
