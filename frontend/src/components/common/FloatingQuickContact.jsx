import { useState } from "react";
import { MessageCircle, Phone, Mail, Clock, X, ChevronUp, Send, FileText } from "lucide-react";
import { useSiteSettings } from "../../context/useSiteSettings";
import { isPlaceholder } from "../../utils/format";
import { buildWhatsAppUrl, cleanPhoneNumber, DEFAULT_WHATSAPP_NUMBER } from "../../utils/whatsapp";
import WhatsAppInquiryModal from "./WhatsAppInquiryModal";

function FloatingQuickContact() {
  const { settings } = useSiteSettings();
  const [open, setOpen] = useState(false);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);

  const phone = !isPlaceholder(settings.phone) ? settings.phone : "+977-9817361024";
  const primaryPhone = phone.split(/[,/]/)[0].trim();
  const rawDigits = primaryPhone.replace(/[^0-9+]/g, "");
  const targetWhatsApp = cleanPhoneNumber(rawDigits || DEFAULT_WHATSAPP_NUMBER);
  const email = !isPlaceholder(settings.email) ? settings.email : "ivanbhattarai042@gmail.com";
  const hours = settings.workingHours || "Sun - Fri: 9:00 AM - 4:00 PM";

  const directWhatsAppUrl = buildWhatsAppUrl(
    targetWhatsApp,
    "Namaste! I would like to inquire about KMES School admissions, academics, and programs."
  );

  return (
    <>
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 print:hidden">
        {/* Expanded Quick Contact Card */}
        {open && (
          <div className="mb-3 w-[calc(100vw-2rem)] sm:w-80 max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl transition-all duration-200">
            <div className="bg-navy p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-serif text-base font-bold">KMES Support Desk</h4>
                  <p className="text-xs text-gray-300">Quick inquiries & admissions assistance</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1 text-gray-300 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close contact card"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="space-y-3 p-4 text-sm">
              {/* WhatsApp Inquiry Form Trigger */}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setInquiryModalOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 font-medium text-emerald-900 transition hover:bg-emerald-100 text-left"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white shrink-0 shadow-sm">
                  <FileText size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Official Inquiry</div>
                  <div className="text-sm font-semibold">Admissions & Info Form</div>
                </div>
              </button>

              {/* Direct WhatsApp Chat */}
              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-3 font-medium text-green-800 transition hover:bg-green-100"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-green-500 text-white shrink-0 shadow-sm">
                  <Send size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-green-700">WhatsApp Chat</div>
                  <div className="text-sm font-semibold">Message Administration</div>
                </div>
              </a>

              {/* Direct Phone */}
              <a
                href={`tel:${primaryPhone.replace(/[^0-9+]/g, "")}`}
                className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 text-gray-700 transition hover:bg-gray-100 hover:text-navy"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-white shrink-0">
                  <Phone size={16} />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase text-gray-500">Call Office</div>
                  <div className="font-medium text-gray-900">{primaryPhone}</div>
                </div>
              </a>

              {/* Email */}
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3 text-gray-700 transition hover:bg-gray-100 hover:text-navy"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-white shrink-0">
                  <Mail size={16} />
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase text-gray-500">Email Us</div>
                  <div className="font-medium text-gray-900 truncate max-w-[180px]">{email}</div>
                </div>
              </a>

              {/* Office Hours */}
              <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                <Clock size={14} className="text-gold shrink-0" />
                <span>{hours}</span>
              </div>
            </div>
          </div>
        )}

        {/* Floating Action Trigger Button */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl transition-all duration-200 hover:scale-105 hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-300"
          aria-label="Open quick contact menu"
        >
          {open ? <ChevronUp size={24} /> : <MessageCircle size={26} />}
        </button>
      </div>

      {/* Inquiry Modal */}
      <WhatsAppInquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        defaultType="General Inquiry"
      />
    </>
  );
}

export default FloatingQuickContact;
