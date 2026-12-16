import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = (size = 18) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true });

export function WhatsAppIcon({ size = 20, ...p }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" {...p}>
      <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 6.9L3 29l6.5-2c1.9 1 4.1 1.6 6.5 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.3c-2.1 0-4.1-.6-5.8-1.7l-.4-.2-3.9 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.9 9.9 5.1 16 5.1S27 9.9 27 15.8s-4.9 10.5-11 10.5z" />
      <path d="M12.1 10.2c-.3-.6-.5-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.8 5.9 5.2 2.9 1.1 3.5.9 4.1.8.6-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.1-.3-.2-.7-.4l-2.3-1.1c-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.3-.8.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.6-.7c.2-.2.2-.4.3-.6.1-.2 0-.5 0-.7l-1-2.4z" />
    </svg>
  );
}

export function ArrowRight({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
export function ArrowUpRight({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}
export function Plus({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
export function Check({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="m5 12 5 5 9-10" />
    </svg>
  );
}
export function Close({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
export function Menu({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}
export function Calendar({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}
export function Shield({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
export function ChevronDown({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
export function Logout({ size, ...p }: P) {
  return (
    <svg {...base(size)} {...p}>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
    </svg>
  );
}

/** Brand mark — three claw strikes. */
export function ClawMark({ size = 28, ...p }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" {...p}>
      <g fill="currentColor">
        <path d="M14 54 L28 8 L34 8 L21 54 Z" />
        <path d="M26 56 L40 10 L46 10 L33 56 Z" />
        <path d="M38 54 L51 13 L56 15 L45 54 Z" />
      </g>
    </svg>
  );
}
