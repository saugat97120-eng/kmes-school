import { useEffect, useState } from "react";
import { API_BASE } from "../config";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import { useSiteSettings } from "../context/useSiteSettings";
import {
  ShieldCheck,
  Award,
  Sparkles,
  Target,
  Compass,
  CheckCircle2,
  Heart,
  Users2,
} from "lucide-react";

const defaultPage = {
  slug: "about",
  title: "",
  eyebrow: "About KMES",
  description: "Two decades of academic dedication, character building, and progressive English-medium education in Belbari-05, Kaseni, Morang.",
  history: "",
  mission:
    "To provide an inspiring, disciplined, and inclusive English-medium learning environment where every child discovers their intellectual potential, fosters moral character, and builds confidence for lifelong success.",
  vision:
    "To be the premier benchmark model secondary school in eastern Nepal, celebrated for 100% academic board excellence, innovative science & tech facilities, and students who actively enrich society.",
  principalMessage: "",
  directorMessage: "",
};

const values = [
  {
    icon: Heart,
    title: "Moral Integrity",
    description: "Cultivating honesty, accountability, and empathy in every classroom interaction.",
    color: "bg-rose-50 text-rose-600 border-rose-100",
  },
  {
    icon: ShieldCheck,
    title: "Academic Discipline",
    description: "Consistent effort, punctual habits, and dedication to personal and academic growth.",
    color: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    icon: Sparkles,
    title: "Pursuit of Excellence",
    description: "Striving for distinction in examinations, sports, debate, and scientific inquiries.",
    color: "bg-amber-50 text-amber-700 border-amber-100",
  },
  {
    icon: Users2,
    title: "Community Spirit",
    description: "Collaborative teamwork between students, devoted teachers, and supportive guardians.",
    color: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
];

export default function About() {
  const { settings } = useSiteSettings();
  const [page, setPage] = useState(defaultPage);
  const [_loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    const loadPage = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/page-content?slug=about`);
        const data = await res.json();
        if (!ignore && data?.success && data.data) {
          setPage({ ...defaultPage, ...data.data });
        }
      } catch (error) {
        console.error("Failed to load About page content", error);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadPage();
    return () => {
      ignore = true;
    };
  }, []);

  const schoolName = settings.schoolName || "Kaseni Model Secondary English School";
  const establishedYear = settings.establishedYear || "2059 B.S.";
  const dynamicHistory =
    page.history ||
    `${schoolName} was established in ${establishedYear} in Belbari Municipality Ward No. 05, Kaseni, Morang. For over two decades, the institution has provided high-standard English-medium education, instilling both intellectual vigor and moral discipline in hundreds of successful graduates who now serve across Nepal and worldwide.`;

  const dynamicPrincipalMessage =
    page.principalMessage ||
    settings.principalMessage ||
    "Our school is committed to building confident learners, responsible citizens, and compassionate leaders through rigorous academic standards and personalized mentorship.";

  const dynamicDirectorMessage =
    page.directorMessage ||
    settings.directorMessage ||
    "We believe meaningful education blends academic excellence with discipline, creativity, and community spirit to prepare students for the 21st-century world.";

  const principalInitial = (settings.principalName?.trim()?.slice(0, 1) || "P").toUpperCase();
  const directorInitial = (settings.directorName?.trim()?.slice(0, 1) || "D").toUpperCase();

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow={page.eyebrow || defaultPage.eyebrow}
        title={page.title || schoolName}
        nepaliTitle="कासेनी मोडल सेकेन्डरी इङ्लिस स्कुल"
        description={page.description || defaultPage.description}
      />

      {/* 1. School Profile & History Narrative */}
      <section className="py-16 sm:py-20 border-b border-slate-100">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-navy/5 border border-navy/10 px-3 py-1 text-xs font-bold text-navy">
                <Sparkles size={13} className="text-gold" />
                <span>Our Heritage & Identity</span>
              </div>

              <h2 className="mt-4 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-navy">
                Over Two Decades of Educational Excellence
              </h2>

              <p className="mt-5 text-sm sm:text-base leading-relaxed text-slate-700">
                {dynamicHistory}
              </p>

              <div className="mt-6 space-y-3 text-xs sm:text-sm font-semibold text-slate-800">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>Approved by Nepal Ministry of Education & CDC Curriculum</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>100% English-medium instruction from Nursery to Grade 10</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>State-of-the-art Science Lab & Multimedia Computer Facility</span>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-3">
                <Button to="/academics" variant="navy" showArrow size="md">
                  Explore Academic Programs
                </Button>
                <Button to="/admissions" variant="gold" size="md">
                  Admissions 2083
                </Button>
              </div>
            </div>

            {/* Right: Verified Institutional Card */}
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200 shadow-xl bg-slate-100">
                <img
                  src={
                    page.heroImage ||
                    "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=900&q=80"
                  }
                  alt={schoolName}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-transparent to-transparent" />

                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between rounded-2xl bg-white/95 p-4 backdrop-blur-md shadow-lg border border-white/60">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gold">
                      Government Registered Institution
                    </p>
                    <p className="text-xs font-bold text-navy">
                      Belbari Municipality Ward No. 05, Morang
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <ShieldCheck size={20} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Mission & Vision */}
      <section className="bg-slate-50/70 py-16 sm:py-20 border-b border-slate-100">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="deck-card flex flex-col justify-between p-8 bg-white border border-slate-200">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold/20 text-[#8F7015] border border-gold/30">
                    <Target size={24} />
                  </div>
                  <span className="rounded-full bg-gold/15 border border-gold/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8F7015]">
                    Our Mission
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-navy">
                  Intellectual & Moral Foundation
                </h3>
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600">
                  {page.mission || defaultPage.mission}
                </p>
              </div>
            </div>

            <div className="deck-card flex flex-col justify-between p-8 bg-white border border-slate-200">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy/10 text-navy border border-navy/20">
                    <Compass size={24} />
                  </div>
                  <span className="rounded-full bg-navy/10 border border-navy/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy">
                    Our Vision
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-navy">
                  Benchmark Model Institution
                </h3>
                <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600">
                  {page.vision || defaultPage.vision}
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. Leadership Messages */}
      <section id="leadership" className="py-16 sm:py-20 border-b border-slate-100">
        <Container>
          <SectionHeading
            eyebrow="School Leadership"
            title="Messages from Administration"
            description="Our leadership team is dedicated to nurturing every student into a disciplined, high-achieving, and compassionate citizen."
            centered
          />

          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {/* Principal Card */}
            <div className="deck-card flex flex-col justify-between p-7 sm:p-8">
              <div>
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    {settings.principalPhoto ? (
                      <img
                        src={settings.principalPhoto}
                        alt={settings.principalName || "Principal"}
                        className="h-16 w-16 rounded-2xl border-2 border-gold/40 object-cover shadow-xs"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy border-2 border-gold/40 text-xl font-bold text-gold shadow-xs">
                        {principalInitial}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-lg font-bold text-navy sm:text-xl">
                        {settings.principalName || "Ivan Bhattarai"}
                      </h3>
                      <Award size={16} className="text-gold" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500">
                      {settings.principalTitle || "Principal"} • Kaseni Model School
                    </p>
                  </div>
                </div>

                <blockquote className="mt-6 text-xs sm:text-sm leading-relaxed text-slate-600 italic border-l-2 border-gold pl-4">
                  "{dynamicPrincipalMessage}"
                </blockquote>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Principal's Desk</span>
                <span className="text-navy font-bold">Belbari-05 Kaseni</span>
              </div>
            </div>

            {/* Director Card */}
            <div className="deck-card flex flex-col justify-between p-7 sm:p-8">
              <div>
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    {settings.directorPhoto ? (
                      <img
                        src={settings.directorPhoto}
                        alt={settings.directorName || "Director"}
                        className="h-16 w-16 rounded-2xl border-2 border-gold/40 object-cover shadow-xs"
                      />
                    ) : (
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy border-2 border-gold/40 text-xl font-bold text-gold shadow-xs">
                        {directorInitial}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-lg font-bold text-navy sm:text-xl">
                        {settings.directorName || "Director"}
                      </h3>
                      <Sparkles size={16} className="text-gold" />
                    </div>
                    <p className="text-xs font-semibold text-slate-500">
                      {settings.directorTitle || "School Management Committee"}
                    </p>
                  </div>
                </div>

                <blockquote className="mt-6 text-xs sm:text-sm leading-relaxed text-slate-600 italic border-l-2 border-navy pl-4">
                  "{dynamicDirectorMessage}"
                </blockquote>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>Management Committee</span>
                <span className="text-navy font-bold">Governance</span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 4. Core Values */}
      <section className="bg-slate-50/60 py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="Values & Culture"
            title="Core Institutional Pillars"
            description="The guiding ethical principles that shape student conduct, teaching philosophy, and institutional life."
            centered
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div
                key={v.title}
                className="deck-card flex flex-col justify-between p-6 text-center"
              >
                <div>
                  <div
                    className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${v.color}`}
                  >
                    <v.icon size={26} />
                  </div>
                  <h3 className="mt-5 font-display text-base font-bold text-navy">
                    {v.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {v.description}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  KMES Pillar
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </div>
  );
}
