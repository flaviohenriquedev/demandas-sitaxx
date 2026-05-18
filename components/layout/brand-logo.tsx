import { ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type BrandLogoProps = {
  variant?: "default" | "inverse";
  showSubtitle?: boolean;
  className?: string;
};

export function BrandLogo({
  variant = "default",
  showSubtitle = true,
  className,
}: BrandLogoProps) {
  const inverse = variant === "inverse";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl shadow-md",
          inverse
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "bg-primary text-primary-content shadow-primary/25",
        )}
      >
        <ClipboardList className="size-5" strokeWidth={2.25} />
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            "font-bold text-lg leading-tight tracking-tight",
            inverse ? "text-white" : "text-base-content",
          )}
        >
          Demandas Sittax
        </p>
        {showSubtitle ? (
          <p
            className={cn(
              "text-xs leading-snug truncate",
              inverse ? "text-white/75" : "text-base-content/55",
            )}
          >
            Gestão de chamados · Time de Dados
          </p>
        ) : null}
      </div>
    </div>
  );
}
