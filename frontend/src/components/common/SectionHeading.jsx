export default function SectionHeading({
  eyebrow,
  title,
  nepaliTitle,
  description,
  centered = false,
  dark = false,
  className = "",
  titleClassName = "",
  eyebrowClassName = "",
}) {
  return (
    <div
      className={`${
        centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"
      } ${className}`}
    >
      {eyebrow && (
        <div className={`flex items-center gap-2 ${centered ? "justify-center" : ""}`}>
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" />
          <p
            className={`text-xs sm:text-sm font-bold uppercase tracking-[0.18em] text-gold ${eyebrowClassName}`}
          >
            {eyebrow}
          </p>
        </div>
      )}

      <h2
        className={`mt-2.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl ${
          dark ? "text-white" : "text-navy"
        } ${titleClassName}`}
      >
        {title}
      </h2>

      {nepaliTitle && (
        <p
          className={`mt-1 font-devanagari text-sm font-medium ${
            dark ? "text-slate-300" : "text-slate-500"
          }`}
        >
          {nepaliTitle}
        </p>
      )}

      {description && (
        <p
          className={`mt-3.5 text-base leading-relaxed sm:text-lg ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
