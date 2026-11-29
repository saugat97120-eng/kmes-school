import { useState } from "react";
import PageHeader from "../components/common/PageHeader";
import Container from "../components/common/Container";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import { MapPin, Phone, Mail, Share2, Clock, MessageCircle, Send, Sparkles } from "lucide-react";
import { useSiteSettings } from "../context/useSiteSettings";
import { API_BASE } from "../config";
import { isPlaceholder } from "../utils/format";
import WhatsAppInquiryModal from "../components/common/WhatsAppInquiryModal";
import { buildWhatsAppUrl, cleanPhoneNumber, DEFAULT_WHATSAPP_NUMBER } from "../utils/whatsapp";
import TikTokIcon from "../components/common/TikTokIcon";

const FIELD_LIMITS = { name: 100, email: 254, phone: 30, subject: 200, message: 5000 };

export default function Contact() {
  const { settings } = useSiteSettings();
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const [whatsappModalOpen, setWhatsappModalOpen] = useState(false);
  const [errorText, setErrorText] = useState("");

  const phone = !isPlaceholder(settings.phone) ? settings.phone : "+977 9842089044";
  const email = !isPlaceholder(settings.email) ? settings.email : "ivanbhattarai042@gmail.com";
  const address = settings.address || "Belbari-05, Kaseni, Morang, Nepal";
  const rawPhone = phone.split(/[,/]/)[0].trim().replace(/[^0-9+]/g, "");

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setErrorText("");
    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const detail = Array.isArray(data.errors) && data.errors[0]?.msg ? data.errors[0].msg : data.message;
        throw new Error(res.status === 429 || res.status === 400 ? detail || "Failed" : "Failed");
      }
      setStatus("sent");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setErrorText(err.message && err.message !== "Failed" ? err.message : "");
      setStatus("error");
    }
  };

  return (
    <div className="bg-white">
      <PageHeader
        eyebrow="Help Desk & Inquiries"
        title="Contact Our Administration"
        nepaliTitle="सम्पर्क तथा सोधपुछ"
        description="We welcome visits to our school from parents and inquiries regarding admissions, curriculum, bus routes, and fee structures."
      />

      <section className="py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left: Contact Info, WhatsApp Desk & Map (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h3 className="font-display text-xl font-bold text-navy">
                  School Address & Lines
                </h3>
                <p className="mt-1.5 text-xs text-slate-500">
                  Visit the school office during normal working hours or call our direct line.
                </p>
              </div>

              <div className="deck-card divide-y divide-slate-100 p-5 text-sm text-slate-700 space-y-3.5">
                <div className="flex items-start gap-3 pt-2">
                  <MapPin size={18} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-navy block text-xs uppercase tracking-wider">School Location</span>
                    <span className="text-xs">{address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3.5">
                  <Phone size={18} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-navy block text-xs uppercase tracking-wider">Direct Hotline / Office</span>
                    <a href={`tel:${rawPhone}`} className="text-xs text-navy font-bold hover:text-gold transition">
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3.5">
                  <Mail size={18} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-navy block text-xs uppercase tracking-wider">Official Inquiries Email</span>
                    <a href={`mailto:${email}`} className="text-xs text-navy font-medium hover:text-gold transition">
                      {email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-3.5">
                  <Clock size={18} className="text-gold shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-navy block text-xs uppercase tracking-wider">Administration Hours</span>
                    <span className="text-xs">{settings.workingHours || "Sunday – Friday: 9:00 AM – 4:00 PM"}</span>
                  </div>
                </div>

                {(settings.facebookUrl || settings.tiktokUrl) && (
                  <div className="flex items-start gap-3 pt-3.5">
                    <Share2 size={18} className="text-gold shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-navy block text-xs uppercase tracking-wider">Social Channels</span>
                      <div className="flex flex-wrap items-center gap-3 mt-0.5">
                        {settings.facebookUrl && (
                          <a
                            href={settings.facebookUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold text-navy hover:text-gold transition inline-flex items-center gap-1.5"
                          >
                            <span>Official Facebook Page</span>
                          </a>
                        )}
                        {settings.facebookUrl && settings.tiktokUrl && (
                          <span className="text-slate-300">•</span>
                        )}
                        {settings.tiktokUrl && (
                          <a
                            href={settings.tiktokUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-bold text-navy hover:text-gold transition inline-flex items-center gap-1.5"
                          >
                            <TikTokIcon size={13} className="text-slate-900" />
                            <span>Official TikTok</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Official WhatsApp Quick Desk */}
              <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50/40 to-emerald-50 p-6 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs">
                    <MessageCircle size={22} />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-bold text-slate-900">Official WhatsApp Desk</h4>
                    <p className="text-xs text-slate-600">Fast admissions counseling & direct parent support</p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Button
                    variant="whatsapp"
                    size="sm"
                    icon={Send}
                    onClick={() => setWhatsappModalOpen(true)}
                  >
                    Submit WhatsApp Inquiry
                  </Button>

                  <a
                    href={buildWhatsAppUrl(
                      cleanPhoneNumber(settings.phone || DEFAULT_WHATSAPP_NUMBER),
                      "Namaste KMES Administration! I would like to get in touch regarding school information."
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold px-3.5 py-1.5 shadow-2xs transition"
                  >
                    <MessageCircle size={14} />
                    <span>Direct Chat</span>
                  </a>
                </div>
              </div>

              {/* Location Map */}
              <div className="aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs">
                <iframe
                  title="School location"
                  className="h-full w-full"
                  loading="lazy"
                  src="https://www.google.com/maps?q=26.593688,87.396257&z=17&output=embed"
                />
              </div>
            </div>

            {/* Right: Online Contact Form (7 cols) */}
            <div className="lg:col-span-7">
              <div className="deck-card p-7 sm:p-8">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles size={16} className="text-gold" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Send a Message
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-navy">
                  Online Inquiry Form
                </h3>
                <p className="mt-1 text-xs text-slate-500 mb-6">
                  Please fill out the form below. Our administration will respond within 24 hours.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Your Full Name"
                      required
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. Ramesh Sharma"
                      maxLength={FIELD_LIMITS.name}
                    />

                    <Input
                      label="Email Address"
                      required
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="e.g. ramesh@example.com"
                      maxLength={FIELD_LIMITS.email}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Contact Phone"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="e.g. +977 9800000000"
                      maxLength={FIELD_LIMITS.phone}
                    />

                    <Input
                      label="Subject"
                      required
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="e.g. Admission Inquiry for Grade 6"
                      maxLength={FIELD_LIMITS.subject}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
                    >
                      Message / Inquiry Details <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Please write your questions or comments here..."
                      maxLength={FIELD_LIMITS.message}
                      rows={5}
                      className="block w-full rounded-lg border border-slate-300 bg-white p-3.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy focus:border-navy"
                    />
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="navy"
                      size="md"
                      showArrow
                      loading={status === "sending"}
                      className="w-full sm:w-auto"
                    >
                      Send Message
                    </Button>
                  </div>

                  {status === "sent" && (
                    <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-200 text-xs font-semibold text-emerald-800">
                      ✓ Message sent successfully! Our administration will contact you shortly.
                    </div>
                  )}

                  {status === "error" && (
                    <div className="rounded-xl bg-red-50 p-4 border border-red-200 text-xs font-semibold text-red-700">
                      ✕ {errorText || "Could not send message. Please try again or call the office directly."}
                    </div>
                  )}
                </form>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* WhatsApp Inquiry Modal */}
      <WhatsAppInquiryModal
        isOpen={whatsappModalOpen}
        onClose={() => setWhatsappModalOpen(false)}
        defaultType="General Inquiry"
      />
    </div>
  );
}
