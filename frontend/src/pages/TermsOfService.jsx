import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import { BookOpen, CheckCircle, AlertCircle, Scale } from "lucide-react";
import { useSiteSettings } from "../context/useSiteSettings";

export default function TermsOfService() {
  const { settings } = useSiteSettings();
  const schoolName = settings.schoolName || "Kaseni Model Secondary English School";
  const email = settings.email || "ivanbhattarai042@gmail.com";

  return (
    <div className="bg-white min-h-screen">
      <PageHeader
        eyebrow="Institutional Guidelines"
        title="Terms of Service"
        nepaliTitle="सेवाका सर्तहरू"
        description="Terms and conditions governing the use of the Kaseni Model English School portal and digital services."
      />

      <section className="py-16 sm:py-20">
        <Container>
          <div className="mx-auto max-w-4xl space-y-10 text-slate-700 leading-relaxed text-sm sm:text-base">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 sm:p-8">
              <div className="flex items-center gap-3 text-navy font-display font-bold text-lg">
                <Scale className="text-gold shrink-0" size={24} />
                <span>Agreement to Terms</span>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                By accessing or using the website and online administrative services of {schoolName} (&quot;KMES&quot;), you agree to comply with and be bound by these Terms of Service.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <BookOpen size={20} className="text-gold" />
                1. Permitted Use of School Portal
              </h2>
              <p>
                The KMES website provides educational notices, academic calendars, curriculum decks, admission inquiries, and administrative management tools. You agree to use the site only for lawful educational purposes and in a manner that does not infringe the rights of students, teachers, or administrators.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <CheckCircle size={20} className="text-gold" />
                2. User Authentication & Staff Accounts
              </h2>
              <ul className="list-disc pl-6 space-y-2 text-sm text-slate-600">
                <li>Staff and administrator accounts are restricted to verified faculty and authorized school personnel.</li>
                <li>When using third-party login (e.g. Facebook Login), you are responsible for maintaining the confidentiality of your credentials.</li>
                <li>New accounts created via third-party login require manual administrator approval before access to editorial tools is granted.</li>
                <li>You agree to immediately notify the school administration of any unauthorized use or security compromise.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <AlertCircle size={20} className="text-gold" />
                3. Intellectual Property & Academic Content
              </h2>
              <p>
                All photographs, curriculum guides, student achievements, school logos, and published content are the proprietary property of {schoolName} and protected by applicable copyright laws. Reproduction without written consent is prohibited.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-xl font-bold text-navy flex items-center gap-2">
                <Scale size={20} className="text-gold" />
                4. Governing Law & Contact
              </h2>
              <p>
                These terms are governed by the laws of Nepal and educational policies established by the Ministry of Education, Science and Technology (MoEST) and local Belbari Municipality guidelines.
              </p>
              <p className="text-sm">
                For questions regarding these terms, contact us at: <a href={`mailto:${email}`} className="text-navy font-bold hover:text-gold transition">{email}</a>.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
