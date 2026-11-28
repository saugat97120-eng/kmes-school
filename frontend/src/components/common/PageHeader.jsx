import Container from "./Container";

export default function PageHeader({
  eyebrow,
  title,
  nepaliTitle,
  description,
  children,
  breadcrumbs,
  className = "",
}) {
  return (
    <section
      className={`relative overflow-hidden bg-gradient-to-b from-navy via-[#0A1D36] to-navy py-14 text-white sm:py-18 lg:py-20 border-b border-navy-light/40 ${className}`}
    >
      {/* Subtle background academic texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(#C9A227 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
        aria-hidden="true"
      />

      {/* Decorative ambient gold glow */}
      <div
        className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
        aria-hidden="true"
      />

      <Container className="relative z-10">
        {breadcrumbs && <div className="mb-4 text-xs sm:text-sm text-slate-400">{breadcrumbs}</div>}

        {eyebrow && (
          <div className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-gold" />
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-gold">
              {eyebrow}
            </p>
          </div>
        )}

        <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-3xl">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>

            {nepaliTitle && (
              <p className="mt-2 font-devanagari text-base font-medium text-gold/90 sm:text-lg">
                {nepaliTitle}
              </p>
            )}

            {description && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {description}
              </p>
            )}
          </div>

          {children && <div className="flex shrink-0 items-center gap-3">{children}</div>}
        </div>
      </Container>
    </section>
  );
}
