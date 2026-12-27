import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "accent" | "dark" | "outline" | "ghost" | "danger" | "whatsapp" | "light";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-brand-blue text-white shadow-sm hover:bg-brand-ink",
  accent: "bg-brand-orange text-brand-ink shadow-[0_10px_24px_-10px_rgb(254_121_20/0.8)] hover:bg-[#ff8a33]",
  dark: "bg-brand-ink text-white shadow-sm hover:bg-brand-blue",
  outline: "border border-slate-300 bg-white text-brand-ink hover:border-brand-ink hover:bg-slate-50",
  ghost: "text-brand-ink hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
  whatsapp: "bg-brand-whatsapp-dark text-white hover:bg-green-800",
  light: "bg-white text-brand-ink shadow-sm hover:bg-slate-100",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px]",
};

/** Class names for a button-looking element (also for <Link>). */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200",
    "disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
    variants[variant],
    sizes[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}
