import logoSrc from "@/renderer/shared/assets/logo.png";
import { cn } from "@/renderer/shared/utils/cn";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const iconSizes = {
  sm: "size-5",
  md: "size-7",
  lg: "size-12",
};

const wordmarkSizes = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-3xl",
};

export function Logo({
  size = "md",
  showWordmark = true,
  className,
}: LogoProps) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <img
        src={logoSrc}
        alt="Dott"
        className={cn(iconSizes[size], "shrink-0")}
      />
      {showWordmark && (
        <span className={cn("font-bold tracking-tight", wordmarkSizes[size])}>
          Dott
        </span>
      )}
    </div>
  );
}
