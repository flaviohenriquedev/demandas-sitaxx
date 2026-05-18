import { cn } from "@/lib/utils/cn";

type UserAvatarProps = {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const sizeMap = {
  sm: "size-8 text-[11px]",
  md: "size-10 text-xs",
  lg: "size-14 text-sm",
};

export function UserAvatar({ name, size = "md", className }: UserAvatarProps) {
  return (
    <div className={cn("avatar placeholder shrink-0", className)} aria-hidden>
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-primary/15 text-primary font-semibold ring-2 ring-primary/20 leading-none",
          sizeMap[size],
        )}
      >
        <span className="flex h-full w-full items-center justify-center">
          {initialsFromName(name)}
        </span>
      </div>
    </div>
  );
}
