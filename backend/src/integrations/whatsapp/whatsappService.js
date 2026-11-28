// KMES WhatsApp Business Integration Service.
//
// Manages:
//   1. Clean phone normalization (Nepal 977 country code).
//   2. Pre-filled inquiry template formatting according to KMES specifications.
//   3. Safe URL generation for WhatsApp Click-to-Chat (https://wa.me/).
//   4. Clean adapter interface for future Meta WhatsApp Cloud API expansion.

export function getWhatsAppConfig() {
  const rawNumber = process.env.WHATSAPP_PHONE_NUMBER || "9779817361024";
  const businessName = process.env.WHATSAPP_BUSINESS_NAME || "Kaseni Model Secondary English School";
  const defaultMsg = process.env.WHATSAPP_DEFAULT_MESSAGE || "Namaste! I would like to inquire about KMES School programs.";

  return {
    rawNumber,
    cleanNumber: cleanPhoneNumber(rawNumber),
    businessName,
    defaultMsg,
    cloudApiToken: process.env.WHATSAPP_CLOUD_API_TOKEN || "",
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
  };
}

/**
 * Normalizes phone numbers to digits only, enforcing Nepal 977 country code when applicable.
 * Accepts: "9817361024", "+977-9817361024", "977 9817361024", "+9779842089044"
 */
export function cleanPhoneNumber(rawPhone) {
  if (!rawPhone || typeof rawPhone !== "string") return "9779817361024";
  let digits = rawPhone.replace(/\D/g, "");

  // If provided as 10-digit mobile number (standard Nepal 98XXXXXXXX or 97XXXXXXXX), prepend 977
  if (digits.length === 10 && (digits.startsWith("98") || digits.startsWith("97"))) {
    digits = `977${digits}`;
  }

  // Fallback to default if too short or invalid
  if (digits.length < 10) {
    return "9779817361024";
  }

  return digits;
}

/**
 * Generates an inquiry message matching the official KMES format.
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
    `Name: ${fullName}`,
  ];

  if (guardianName && guardianName.trim()) {
    lines.push(`Parent / Guardian: ${guardianName.trim()}`);
  }

  lines.push(`Contact Number: ${phone}`);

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
 * Builds a secure, URL-encoded WhatsApp Click-to-Chat URL.
 * https://wa.me/<number>?text=<encoded_text>
 */
export function buildWhatsAppUrl(phoneNumber, message) {
  const number = cleanPhoneNumber(phoneNumber);
  const text = typeof message === "string" ? message : "";
  const encoded = encodeURIComponent(text);
  return `https://wa.me/${number}${encoded ? `?text=${encoded}` : ""}`;
}

/**
 * Cloud API Extensibility: Check if Meta Cloud API is configured.
 */
export function isCloudApiConfigured() {
  const { cloudApiToken, phoneNumberId } = getWhatsAppConfig();
  return Boolean(cloudApiToken && phoneNumberId);
}

/**
 * Cloud API Placeholder: Send automated WhatsApp notifications via Meta Graph API.
 * Ready for future upgrade without modifying existing Click-to-Chat workflow.
 */
export async function sendCloudApiMessage({ to, templateName, components }) {
  if (!isCloudApiConfigured()) {
    return { skipped: true, reason: "WhatsApp Cloud API not configured" };
  }

  const { cloudApiToken, phoneNumberId } = getWhatsAppConfig();
  const url = `https://graph.facebook.com/v21.0/${phoneNumberId}/messages`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cloudApiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: cleanPhoneNumber(to),
        type: "template",
        template: {
          name: templateName,
          language: { code: "en" },
          components: components || [],
        },
      }),
    });

    const data = await res.json();
    return { success: res.ok, data };
  } catch (err) {
    console.error("[whatsapp-cloud-api] Error sending automated message:", err);
    return { success: false, error: err.message };
  }
}
