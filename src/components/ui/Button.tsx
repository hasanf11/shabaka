import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-[transform,background-color,box-shadow,border-color,color] duration-300 ease-out-expo active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "text-white bg-[linear-gradient(180deg,#2fa9f5,#1270bb)] shadow-[0_0_0_1px_rgb(150_214_255/0.35)_inset,0_10px_30px_-10px_rgb(47_169_245/0.75)] hover:shadow-[0_0_0_1px_rgb(150_214_255/0.55)_inset,0_14px_40px_-8px_rgb(72_227_250/0.65)] hover:-translate-y-0.5",
  secondary:
    "text-silver-50 border border-brand-200/15 bg-ink-800/60 backdrop-blur hover:border-brand-200/35 hover:bg-ink-700/70 hover:-translate-y-0.5",
  ghost: "text-silver-100 hover:text-white",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[15px] sm:text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type LinkButtonProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function LinkButton({ variant = "primary", size = "md", className = "", children, ...props }: LinkButtonProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}

type ExternalButtonProps = Omit<ComponentProps<"a">, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export function ExternalButton({ variant = "primary", size = "md", className = "", children, ...props }: ExternalButtonProps) {
  return (
    <a className={buttonClass(variant, size, className)} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
