import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import { Sparkles, BookOpen, FlaskConical, CheckCircle2, Award, Laptop, Users } from "lucide-react";

const programs = [
  {
    icon: Sparkles,
    badge: "Foundational Tier",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    title: "Pre-Primary & Primary",
    grades: "Nursery – Grade 5",
    description:
      "Nurturing early curiosity through play-way learning, phonics, foundational arithmetic, and creative storytelling in English.",
    highlights: [
      "Activity-Based Phonics & English Reading",
      "Interactive Arithmetic & Problem Solving",
      "Creative Arts, Music & Motor Skills",
      "Safe and caring child-friendly environment",
    ],
  },
  {
    icon: BookOpen,
    badge: "Intermediate Tier",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    title: "Lower Secondary Level",
    grades: "Grade 6 – Grade 8",
    description:
      "Transitioning students to analytical thinking, digital literacy in computer labs, science practicals, and structured writing in compliance with CDC guidelines.",
    highlights: [
      "Computer Applications & Multimedia Hub",
      "General Science Laboratory Practicals",
      "Social, Civic & Moral Education",
      "Basic Level Examination (BLE) preparation",
    ],
  },
  {
    icon: FlaskConical,
    badge: "SEE Graduation Tier",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    title: "Secondary Board Level",
    grades: "Grade 9 – Grade 10",
    description:
      "Rigorous preparation for the national Secondary Education Examination (SEE) with model exams, science labs, and personalized faculty mentorship.",
    highlights: [
      "100% Board Pass Record with Distinctions",
      "Compulsory & Optional Science and Mathematics",
      "Regular model examinations & test series",
      "Career counseling and post-SEE guidance",
    ],
  },
];

const features = [
  {
    icon: Award,
    title: "100% English Medium",
    description: "Every subject (except Nepali language and literature) is delivered in fluent English.",
  },
  {
    icon: Laptop,
    title: "Technology Integrated",
    description: "Hands-on computer labs, multimedia-assisted classrooms, and digital learning modules.",
  },
  {
    icon: Users,
    title: "Qualified Faculty",
    description: "Experienced subject specialists committed to individual student attention and care.",
  },
  {
    icon: CheckCircle2,
    title: "CDC Curriculum Aligned",
    description: "Fully compliant with the Curriculum Development Center of Nepal and SEE board standards.",
  },
];

export default function Academics() {
  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Academic Curricula"
        title="Our Academic Programs"
        nepaliTitle="शैक्षिक कार्यक्रम तथा पाठ्यक्रम"
        description="Comprehensive English-medium education from Nursery to Grade 10, structured in compliance with the Nepal Government CDC guidelines."
      />

      {/* 1. Academic Tiers */}
      <section className="py-16 sm:py-20 border-b border-slate-100">
        <Container>
          <SectionHeading
            eyebrow="Academic Framework"
            title="Three Progressive Learning Tiers"
            description="Our curriculum is carefully sequenced to guide every child from early play-based learning to outstanding secondary board examination success."
            centered
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {programs.map((p) => (
              <div
                key={p.title}
                className="deck-card flex flex-col justify-between p-7 transition-all duration-300"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-gold shadow-xs">
                      <p.icon size={22} />
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${p.badgeColor}`}
                    >
                      {p.badge}
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {p.grades}
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-navy">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {p.description}
                    </p>
                  </div>

                  <div className="mt-6 space-y-2 pt-4 border-t border-slate-100">
                    {p.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-center gap-2 text-xs font-medium text-slate-700"
                      >
                        <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Button to="/admissions" variant="outline" size="sm" showArrow className="w-full">
                    Enroll for {p.grades}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. Key Academic Features */}
      <section className="bg-slate-50/70 py-16 sm:py-20 border-b border-slate-100">
        <Container>
          <SectionHeading
            eyebrow="Excellence Standards"
            title="The KMES Pedagogical Advantage"
            description="Our structured teaching methods combine classroom rigor with hands-on discovery and moral guidance."
            centered
          />

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="deck-card p-6 bg-white">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy/10 text-navy mb-4">
                  <f.icon size={22} />
                </div>
                <h3 className="font-display text-base font-bold text-navy">{f.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{f.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* 3. Call to Action */}
      <section className="py-16 bg-navy text-white text-center">
        <Container>
          <div className="mx-auto max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              Ready to Join the KMES Academic Family?
            </h2>
            <p className="mt-4 text-sm text-slate-300">
              Admissions are open for the upcoming academic session from Nursery to Grade 9. Secure your seat today.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Button to="/admissions" variant="gold" size="md" showArrow>
                Apply for Admission 2083
              </Button>
              <Button to="/contact" variant="light" size="md">
                Contact Office
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
