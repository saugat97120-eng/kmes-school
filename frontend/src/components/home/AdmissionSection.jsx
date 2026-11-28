import { useState } from "react";
import Container from "../common/Container";
import Button from "../common/Button";
import WhatsAppInquiryModal from "../common/WhatsAppInquiryModal";
import { useSiteSettings } from "../../context/useSiteSettings";
import { Sparkles, PhoneCall, CheckCircle, MessageCircle } from "lucide-react";

export default function AdmissionSection() {
  const { settings } = useSiteSettings();
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);

  const schoolName = settings.schoolName || "Kaseni Model Secondary English School";
  const phone = settings.phone || "+977 9842089044";
  const rawPhone = phone.split(/[,/]/)[0].trim().replace(/[^0-9+]/g, "");

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-navy via-navy-light to-navy py-20 text-center text-white border-t border-navy-light">
      {/* Decorative Circles */}
      <div className="absolute top-0 right-1/4 h-72 w-72 rounded-full bg-gold/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

      <Container className="relative z-10">
        <div className="mx-auto max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-4 py-1 backdrop-blur-md">
            <Sparkles size={14} className="text-gold" />
            <span className="text-xs font-bold uppercase tracking-wider text-gold">
              Admissions Desk 2083
            </span>
          </div>

          <h2 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl text-white">
            Enroll Your Child for Academic Excellence
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            {settings.admissionsStatus ? (
              <>
                Admissions are currently{" "}
                <span className="text-gold font-bold">{settings.admissionsStatus}</span>
                {settings.academicSession ? ` for the upcoming session.` : "."} We welcome prospective students from Nursery to Grade 9 to join {schoolName}.
              </>
            ) : (
              `For current seat availability and admission criteria from Nursery to Grade 9, contact the school administration office.`
            )}
          </p>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-wrap justify-center items-center gap-3.5">
            <Button
              to="/admissions"
              variant="gold"
              size="md"
              showArrow
              className="shadow-lg shadow-gold/20"
            >
              Fill Online Admission Form
            </Button>

            <Button
              variant="whatsapp"
              size="md"
              icon={MessageCircle}
              onClick={() => setInquiryModalOpen(true)}
            >
              WhatsApp Quick Inquiry
            </Button>

            <a
              href={`tel:${rawPhone}`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <PhoneCall size={14} className="text-gold" />
              <span>Call Office: {phone}</span>
            </a>
          </div>

          {/* Quick Trust Pillars */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-400" />
              <span>Entrance Assessment</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-400" />
              <span>English Medium Standard</span>
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle size={14} className="text-emerald-400" />
              <span>Belbari-05 Kaseni, Morang</span>
            </span>
          </div>
        </div>
      </Container>

      {/* WhatsApp Inquiry Modal */}
      <WhatsAppInquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        defaultType="New Admission"
      />
    </section>
  );
}
