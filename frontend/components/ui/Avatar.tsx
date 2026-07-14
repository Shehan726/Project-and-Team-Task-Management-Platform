import { getAvatarColor, getInitials, cn } from "@/lib/utils";

const sizeClasses = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-8 w-8 text-[11px]",
  md: "h-9 w-9 text-xs",
  lg: "h-11 w-11 text-sm",
  xl: "h-16 w-16 text-xl",
};

export function Avatar({
  name,
  size = "sm",
  className,
}: {
  name: string;
  size?: keyof typeof sizeClasses;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-shrink-0 items-center justify-center rounded-full font-display font-bold text-white",
        sizeClasses[size],
        className
      )}
      style={{ backgroundColor: getAvatarColor(name) }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}
