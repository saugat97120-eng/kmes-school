import Container from "../common/Container";
import Button from "../common/Button";
import { useSiteSettings } from "../../context/useSiteSettings";
import { useIStudent } from "../../context/useIStudent";
import { cssUrl } from "../../utils/format";
import { GraduationCap, CheckCircle2 } from "lucide-react";

export default function HeroSection() {
  const { settings } = useSiteSettings();
  const { openPortal } = useIStudent();

  const heroImage =
    settings.heroImage ||
    "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&q=80";

  const session = settings.academicSession || "2081/2082";
  const establishedYear = settings.establishedYear || "2059 B.S.";

  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-28 lg:py-32">
      {/* Background Image with Dark Contrast Overlay */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-15"
        style={{
          backgroundImage: cssUrl(heroImage),
        }}
      />
      {/* Deep Rich Gradient Overlay for 100% Text Legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-navy/95 via-navy/90 to-navy" />

      {/* Subtle background academic texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(#C9A227 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden="true"
      />

      {/* Decorative Ambient Gold Glow */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-96 rounded-full bg-gold/10 blur-3xl pointer-events-none" />

      <Container className="relative z-10">
        <div className="max-w-3xl">
          {/* Eyebrow & Bilingual Status Badge */}
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-gold/40 bg-navy-light/90 px-4 py-1.5 backdrop-blur-md shadow-xs">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-gold">
              Est. {establishedYear}
            </span>
            <span className="text-slate-400 text-xs">•</span>
            <span className="font-devanagari text-xs font-semibold text-white">
              सत्र: {session} भर्ना खुला
            </span>
            <span className="text-slate-400 text-xs">•</span>
            <span className="text-xs font-medium text-slate-300">
              {settings.address || "Belbari-05, Kaseni, Morang"}
            </span>
          </div>

          {/* Main Title - High-Contrast Editorial Heading */}
          <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl sm:leading-tight">
            {settings.heroTitle || "Nurturing Academic Excellence, Inspiring Tomorrow"}
          </h1>

          {/* Subtitle / Description */}
          <p className="mt-5 max-w-2xl text-base font-normal leading-relaxed text-slate-200 sm:text-lg">
            {settings.heroDescription ||
              "Committed to quality English-medium education, moral discipline, and technological literacy from Nursery to Grade 10 SEE in Belbari-05, Kaseni, Morang."}
          </p>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Button
              to="/admissions"
              variant="gold"
              size="lg"
              showArrow
              className="shadow-md shadow-gold/20"
            >
              Apply for Admission 2083
            </Button>

            <Button
              to="/academics"
              variant="light"
              size="lg"
            >
              Explore Academics
            </Button>

            <button
              type="button"
              onClick={openPortal}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-navy cursor-pointer shadow-xs"
            >
              <GraduationCap size={18} className="text-gold" />
              <span>iStudent Hub</span>
            </button>
          </div>

          {/* Institutional Trust Pillars Dock */}
          <div className="mt-12 grid grid-cols-2 gap-3 pt-6 border-t border-white/15 sm:grid-cols-4 text-xs font-semibold text-white">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>English Medium Standard</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>Nursery – Grade 10 SEE</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>100% Board Success</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>Science & Tech Labs</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
