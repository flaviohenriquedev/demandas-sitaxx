import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type LoadingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
  children: ReactNode;
  variant?: "primary" | "ghost";
  size?: "md" | "lg";
};

export function LoadingButton({
  loading,
  children,
  className = "",
  disabled,
  variant = "primary",
  size = "md",
  ...props
}: LoadingButtonProps) {
  return (
    <button
      type={props.type ?? "button"}
      className={cn(
        "btn font-semibold shadow-sm disabled:shadow-none",
        variant === "primary" && "btn-primary",
        variant === "ghost" && "btn-ghost",
        size === "lg" && "btn-lg h-12 min-h-12 px-8",
        size === "md" && "h-11 min-h-11",
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <span className="loading loading-spinner loading-sm" /> : null}
      {children}
    </button>
  );
}
