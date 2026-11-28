// KMES WhatsApp Business & Inquiry Helper Utilities

export const DEFAULT_WHATSAPP_NUMBER = "9779817361024";
export const SECONDARY_WHATSAPP_NUMBER = "9779842089044";
export const SCHOOL_BUSINESS_NAME = "Kaseni Model Secondary English School";

export const INQUIRY_TYPES = [
  "New Admission",
  "Admission Information",
  "School Fees",
  "Academic Information",
  "Examination",
  "General Inquiry",
  "Other",
];

export const GRADE_OPTIONS = [
  "Playgroup / Nursery",
  "LKG / UKG",
  "Grade 1",
  "Grade 2",
  "Grade 3",
  "Grade 4",
  "Grade 5",
  "Grade 6",
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10 (SEE)",
  "+2 Science",
  "+2 Management",
  "+2 Education / Humanities",
  "Other / General",
];

/**
 * Normalizes phone numbers to digits only, enforcing Nepal 977 country code.
 */
export function cleanPhoneNumber(rawPhone) {
  if (!rawPhone || typeof rawPhone !== "string") return DEFAULT_WHATSAPP_NUMBER;
  let digits = rawPhone.replace(/\D/g, "");

  // If provided as 10-digit mobile number (standard Nepal 98XXXXXXXX or 97XXXXXXXX), prepend 977
  if (digits.length === 10 && (digits.startsWith("98") || digits.startsWith("97"))) {
    digits = `977${digits}`;
  }

  // Fallback to default if too short or invalid
  if (digits.length < 10) {
    return DEFAULT_WHATSAPP_NUMBER;
  }

  return digits;
}

/**
 * Formats inquiry message to match KMES standard inquiry template.
 */
export function formatInquiryMessage({
  inquiryId,
  fullName,
  guardianName,
  phone,
  email,
  inquiryType,
  grade,
  subject,
  message,
}) {
  const lines = [
    "Hello Kaseni Model English School,",
    "I would like to make an inquiry through your official website.",
    "",
    "INQUIRY DETAILS",
    `Inquiry ID: ${inquiryId || "PENDING"}`,
    `Name: ${fullName || ""}`,
  ];

  if (guardianName && guardianName.trim()) {
    lines.push(`Parent / Guardian: ${guardianName.trim()}`);
  }

  lines.push(`Contact Number: ${phone || ""}`);

  if (email && email.trim()) {
    lines.push(`Email: ${email.trim()}`);
  }

  lines.push(`Inquiry Type: ${inquiryType || "General Inquiry"}`);

  if (grade && grade.trim()) {
    lines.push(`Interested Class: ${grade.trim()}`);
  }

  lines.push("");
  lines.push("SUBJECT:");
  lines.push(subject && subject.trim() ? subject.trim() : "Website Inquiry");
  lines.push("");
  lines.push("MESSAGE:");
  lines.push(message && message.trim() ? message.trim() : "Hello, I am interested in KMES.");
  lines.push("");
  lines.push("Thank you.");
  lines.push("I look forward to hearing from you.");
  lines.push("KMES Website Inquiry");

  return lines.join("\n");
}

/**
 * Builds a valid wa.me URL for WhatsApp Click-to-Chat.
 */
export function buildWhatsAppUrl(phoneNumber, message) {
  const number = cleanPhoneNumber(phoneNumber);
  const text = typeof message === "string" ? message : "";
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${number}${encoded ? `?text=${encoded}` : ""}`;
}

/**
 * Validates a Nepali phone number: 10 digits starting with 98 or 97, or with +977 prefix.
 */
export function isValidNepalPhone(phone) {
  if (!phone || typeof phone !== "string") return false;
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10 && (digits.startsWith("98") || digits.startsWith("97"))) return true;
  if (digits.length === 13 && digits.startsWith("977") && (digits.startsWith("97798") || digits.startsWith("97797"))) return true;
  return digits.length >= 7 && digits.length <= 15;
}
