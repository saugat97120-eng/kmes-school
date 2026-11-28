export default function Badge({
  children,
  variant = "default",
  size = "md",
  className = "",
  dot = false,
  icon: Icon = null,
}) {
  const sizeClasses = {
    sm: "text-[11px] px-2 py-0.5 font-medium",
    md: "text-xs px-2.5 py-1 font-semibold",
    lg: "text-sm px-3 py-1.5 font-semibold",
  };

  const variants = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    gold: "bg-gold/15 text-[#8A6D14] border-gold/30 font-bold",
    navy: "bg-navy/10 text-navy border-navy/20",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    destructive: "bg-red-50 text-red-700 border-red-200",
    info: "bg-sky-50 text-sky-700 border-sky-200",
  };

  const dotColors = {
    default: "bg-slate-500",
    gold: "bg-gold",
    navy: "bg-navy",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    destructive: "bg-red-500",
    info: "bg-sky-500",
  };

  const chosenSize = sizeClasses[size] || sizeClasses.md;
  const chosenVariant = variants[variant] || variants.default;
  const chosenDotColor = dotColors[variant] || dotColors.default;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border tracking-wide uppercase ${chosenSize} ${chosenVariant} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${chosenDotColor}`} />}
      {Icon && <Icon size={size === "sm" ? 11 : 13} />}
      <span>{children}</span>
    </span>
  );
}
