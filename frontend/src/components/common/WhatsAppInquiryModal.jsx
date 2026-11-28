import { useState } from "react";
import {
  X,
  Send,
  CheckCircle,
  Copy,
  Check,
  AlertCircle,
  MessageCircle,
  Phone,
} from "lucide-react";
import { API_BASE, WHATSAPP_PHONE } from "../../config";
import {
  INQUIRY_TYPES,
  GRADE_OPTIONS,
  buildWhatsAppUrl,
  formatInquiryMessage,
  isValidNepalPhone,
} from "../../utils/whatsapp";

export default function WhatsAppInquiryModal({ isOpen, onClose, defaultType = "New Admission", defaultGrade = "" }) {
  const [formData, setFormData] = useState({
    fullName: "",
    guardianName: "",
    phone: "",
    email: "",
    inquiryType: defaultType,
    grade: defaultGrade,
    subject: "",
    message: "",
    consent: true,
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [successResult, setSuccessResult] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!formData.fullName.trim()) {
      errs.fullName = "Please enter the student or applicant full name.";
    } else if (formData.fullName.trim().length > 100) {
      errs.fullName = "Name must be under 100 characters.";
    }

    if (!formData.phone.trim()) {
      errs.phone = "Please provide a contact phone number.";
    } else if (!isValidNepalPhone(formData.phone.trim())) {
      errs.phone = "Please enter a valid 10-digit mobile number (e.g. 9817361024).";
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = "Please enter a valid email address.";
    }

    if (!formData.message.trim()) {
      errs.message = "Please write your inquiry or question.";
    } else if (formData.message.trim().length < 5) {
      errs.message = "Message must be at least 5 characters.";
    }

    if (!formData.consent) {
      errs.consent = "Please agree to be contacted regarding your inquiry.";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError(null);

    try {
      const res = await fetch(`${API_BASE}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.message || "Failed to submit inquiry. Please try again.");
      }

      const resultData = json.data || {};
      setSuccessResult(resultData);

      // Open WhatsApp Click-to-Chat in a new window/tab
      if (resultData.whatsappUrl) {
        window.open(resultData.whatsappUrl, "_blank", "noopener,noreferrer");
      }

      // Record handoff asynchronously
      if (resultData.id) {
        fetch(`${API_BASE}/api/inquiries/${resultData.id}/handoff`, { method: "POST" }).catch(() => {});
      }
    } catch (err) {
      setServerError(
        err.message || "Something went wrong submitting your inquiry. You can still message us directly on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!successResult?.inquiryId) return;
    navigator.clipboard.writeText(successResult.inquiryId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2500);
  };

  const handleCopyFormattedMessage = () => {
    const textToCopy =
      successResult?.formattedMessage ||
      formatInquiryMessage({
        inquiryId: successResult?.inquiryId || "WEBSITE-INQ",
        ...formData,
      });
    navigator.clipboard.writeText(textToCopy);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  const fallbackWhatsAppUrl = buildWhatsAppUrl(
    WHATSAPP_PHONE,
    formatInquiryMessage({ inquiryId: "WEBSITE-INQUIRY", ...formData })
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-sm transition-all"
    >
      <div className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-navy text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
              <MessageCircle size={22} />
            </div>
            <div>
              <h3 id="inquiry-modal-title" className="font-serif text-lg font-bold text-white leading-tight">
                KMES Official WhatsApp Inquiry
              </h3>
              <p className="text-xs text-gray-300">
                Direct admissions & academic assistance with school administration
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto px-6 py-5 text-gray-800 space-y-4">
          {successResult ? (
            /* Success State */
            <div className="space-y-5 text-center py-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle size={36} />
              </div>

              <div>
                <h4 className="text-xl font-bold text-gray-900">Inquiry Saved & WhatsApp Initiated</h4>
                <p className="mt-1 text-sm text-gray-600">
                  Your inquiry has been securely stored in the KMES administration portal.
                </p>
              </div>

              {/* Inquiry ID badge with copy */}
              <div className="flex items-center justify-between rounded-xl bg-gray-50 border border-gray-200 p-3.5 text-left">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Official Reference ID
                  </div>
                  <div className="text-base font-mono font-bold text-navy">
                    {successResult.inquiryId}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyId}
                  className="flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100 transition"
                >
                  {copiedId ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copiedId ? "Copied" : "Copy ID"}</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <a
                  href={successResult.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 shadow-sm transition"
                >
                  <Send size={18} />
                  <span>Open WhatsApp Chat Now</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyFormattedMessage}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium py-2.5 px-4 text-sm transition"
                >
                  {copiedMessage ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                  <span>{copiedMessage ? "Message Copied to Clipboard" : "Copy Formatted Inquiry Message"}</span>
                </button>
              </div>

              <p className="text-xs text-gray-500 italic">
                Note: WhatsApp Click-to-Chat prepares your pre-filled inquiry. Press Send in WhatsApp to deliver your message to the KMES Admissions Desk.
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-semibold text-navy hover:underline"
                >
                  Done & Return to Website
                </button>
              </div>
            </div>
          ) : (
            /* Inquiry Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              {serverError && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 flex items-start gap-2.5">
                  <AlertCircle size={18} className="mt-0.5 text-amber-600 flex-shrink-0" />
                  <div className="space-y-2">
                    <p className="font-medium">{serverError}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={fallbackWhatsAppUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Send size={13} />
                        Direct WhatsApp Chat
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyFormattedMessage}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
                      >
                        <Copy size={13} />
                        Copy Message
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Full Name & Guardian Name */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inquiry-fullName" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                    Student / Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-fullName"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Suman Bhattarai"
                    className={`w-full rounded-xl border px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                      errors.fullName ? "border-red-400 bg-red-50/30" : "border-gray-200"
                    }`}
                  />
                  {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
                </div>

                <div>
                  <label htmlFor="inquiry-guardianName" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                    Parent / Guardian Name <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="inquiry-guardianName"
                    type="text"
                    name="guardianName"
                    value={formData.guardianName}
                    onChange={handleChange}
                    placeholder="e.g. Ivan Bhattarai"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20"
                  />
                </div>
              </div>

              {/* Phone & Email */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inquiry-phone" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                    Contact Phone (WhatsApp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="98XXXXXXXX"
                    className={`w-full rounded-xl border px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                      errors.phone ? "border-red-400 bg-red-50/30" : "border-gray-200"
                    }`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="inquiry-email" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                    Email Address <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className={`w-full rounded-xl border px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                      errors.email ? "border-red-400 bg-red-50/30" : "border-gray-200"
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                </div>
              </div>

              {/* Inquiry Type & Grade */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="inquiry-type" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                    Inquiry Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="inquiry-type"
                    name="inquiryType"
                    value={formData.inquiryType}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-navy/20"
                  >
                    {INQUIRY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inquiry-grade" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                    Target Class / Grade
                  </label>
                  <select
                    id="inquiry-grade"
                    name="grade"
                    value={formData.grade}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-navy/20"
                  >
                    <option value="">-- Select Grade (Optional) --</option>
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject */}
              <div>
                <label htmlFor="inquiry-subject" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  Subject / Summary
                </label>
                <input
                  id="inquiry-subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="e.g. Seeking admission details for Grade 9"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20"
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="inquiry-message" className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1">
                  Inquiry Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="inquiry-message"
                  name="message"
                  rows={3}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Please describe your questions, child's previous schooling, or requirements..."
                  className={`w-full rounded-xl border px-3.5 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-navy/20 ${
                    errors.message ? "border-red-400 bg-red-50/30" : "border-gray-200"
                  }`}
                />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
              </div>

              {/* Consent checkbox */}
              <div className="flex items-start gap-2.5">
                <input
                  type="checkbox"
                  id="inquiry-consent"
                  name="consent"
                  checked={formData.consent}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-navy focus:ring-navy"
                />
                <label htmlFor="inquiry-consent" className="text-xs text-gray-600">
                  I agree that KMES may contact me via WhatsApp or phone regarding this admission and educational inquiry.
                </label>
              </div>
              {errors.consent && <p className="text-xs text-red-600">{errors.consent}</p>}

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold py-3 px-4 shadow-sm transition text-sm"
                >
                  {submitting ? (
                    <span>Submitting Inquiry...</span>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Submit Inquiry & Open WhatsApp Chat</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-4 text-xs text-gray-500 pt-1">
                <span className="flex items-center gap-1">
                  <Phone size={12} className="text-gray-400" />
                  Direct Hotline: +977-9817361024
                </span>
                <span>•</span>
                <span>Belbari-3, Morang</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
