import type { ComponentProps } from "react";
import Icon, { type IconName } from "./Icon";

interface ButtonProps extends ComponentProps<"button"> {
  variant?: "primary" | "soft" | "danger";
  icon?: IconName;
}

const VARIANTS = {
  primary: "bg-linear-to-b from-(--btn-from) to-(--btn-to) text-on-btn shadow-btn hover:brightness-108",
  soft: "bg-brand-soft text-brand-ink hover:brightness-96 dark:hover:brightness-120",
  danger: "bg-red-soft text-red hover:brightness-96 dark:hover:brightness-120",
};

export default function Button({ variant = "primary", icon, className = "", children, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 font-semibold transition-[scale,filter] duration-150 ease-out active:scale-97 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
