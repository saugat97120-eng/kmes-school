import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";

export default function Button({
  children,
  to,
  variant = "primary",
  size = "md",
  showArrow = false,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  icon: Icon = null,
  className = "",
  ariaLabel,
  target,
  rel,
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center font-semibold transition-all duration-200 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2";

  const sizeClasses = {
    sm: "min-h-[36px] px-3.5 py-1.5 text-xs rounded-lg gap-1.5",
    md: "min-h-[44px] px-5 py-2.5 text-sm rounded-xl gap-2",
    lg: "min-h-[48px] px-6 py-3 text-base rounded-xl gap-2.5",
  };

  const variants = {
    primary: "bg-navy text-white hover:bg-navy-light shadow-xs active:scale-[0.99]",
    navy: "bg-navy text-white hover:bg-navy-light shadow-xs active:scale-[0.99]",
    gold: "bg-gold text-navy font-bold hover:bg-gold-light hover:text-navy shadow-xs active:scale-[0.99]",
    outline: "border border-slate-300 bg-white text-navy hover:bg-slate-50 hover:border-slate-400 shadow-xs active:scale-[0.99]",
    light: "border border-white/30 bg-white/10 text-white backdrop-blur-xs hover:bg-white hover:text-navy shadow-xs active:scale-[0.99]",
    ghost: "text-slate-700 hover:bg-slate-100 hover:text-navy active:scale-[0.99]",
    whatsapp: "bg-[#25D366] text-white hover:bg-[#20BA5A] shadow-xs active:scale-[0.99]",
    destructive: "bg-red-600 text-white hover:bg-red-700 shadow-xs active:scale-[0.99]",
  };

  const chosenSize = sizeClasses[size] || sizeClasses.md;
  const chosenVariant = variants[variant] || variants.primary;

  const fullClassName = `${base} ${chosenSize} ${chosenVariant} ${className}${
    disabled || loading ? " opacity-60 cursor-not-allowed pointer-events-none" : ""
  }`.trim();

  const content = (
    <>
      {loading ? (
        <Loader2 size={size === "sm" ? 14 : 18} className="animate-spin" />
      ) : Icon ? (
        <Icon size={size === "sm" ? 14 : 18} />
      ) : null}
      <span>{children}</span>
      {showArrow && !loading && (
        <ArrowRight size={size === "sm" ? 14 : 18} className="transition-transform group-hover:translate-x-0.5" />
      )}
    </>
  );

  if (to) {
    // If external link
    if (to.startsWith("http://") || to.startsWith("https://") || to.startsWith("mailto:") || to.startsWith("tel:")) {
      return (
        <a
          href={to}
          className={fullClassName}
          target={target || (to.startsWith("http") ? "_blank" : undefined)}
          rel={rel || (to.startsWith("http") ? "noopener noreferrer" : undefined)}
          aria-label={ariaLabel}
          {...rest}
        >
          {content}
        </a>
      );
    }

    return (
      <Link to={to} className={fullClassName} aria-label={ariaLabel} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      className={fullClassName}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      {...rest}
    >
      {content}
    </button>
  );
}
