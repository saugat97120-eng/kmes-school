// Offline unit tests for WhatsApp Business service and URL formatting.
import assert from "node:assert";
import {
  cleanPhoneNumber,
  formatInquiryMessage,
  buildWhatsAppUrl,
  isCloudApiConfigured,
  getWhatsAppConfig,
} from "../src/integrations/whatsapp/whatsappService.js";

let totals = { pass: 0, fail: 0 };
function check(name, fn) {
  try {
    fn();
    totals.pass += 1;
    console.log(`  PASS  ${name}`);
  } catch (e) {
    totals.fail += 1;
    console.log(`  FAIL  ${name} :: ${e.message}`);
  }
}

console.log("\n=== KMES WHATSAPP SERVICE UNIT TESTS ===");

check("cleanPhoneNumber prepends 977 to 10-digit Nepal mobile starting with 98", () => {
  assert.strictEqual(cleanPhoneNumber("9817361024"), "9779817361024");
});

check("cleanPhoneNumber prepends 977 to 10-digit Nepal mobile starting with 97", () => {
  assert.strictEqual(cleanPhoneNumber("9741234567"), "9779741234567");
});

check("cleanPhoneNumber strips +, dashes, and spaces from full international number", () => {
  assert.strictEqual(cleanPhoneNumber("+977-981-736-1024"), "9779817361024");
  assert.strictEqual(cleanPhoneNumber("+977 9842089044"), "9779842089044");
});

check("cleanPhoneNumber falls back to default on invalid or empty input", () => {
  assert.strictEqual(cleanPhoneNumber(""), "9779817361024");
  assert.strictEqual(cleanPhoneNumber(null), "9779817361024");
  assert.strictEqual(cleanPhoneNumber("123"), "9779817361024");
});

check("formatInquiryMessage formats official KMES template text", () => {
  const msg = formatInquiryMessage({
    inquiryId: "INQ-2026-TEST01",
    fullName: "Aayush Sharma",
    guardianName: "Bishal Sharma",
    phone: "9817361024",
    email: "aayush@example.com",
    inquiryType: "New Admission",
    grade: "Grade 9",
    subject: "Class 9 Admission Query",
    message: "Seeking admission for academic year 2026/27.",
  });

  assert.match(msg, /Hello Kaseni Model English School/);
  assert.match(msg, /Inquiry ID: INQ-2026-TEST01/);
  assert.match(msg, /Name: Aayush Sharma/);
  assert.match(msg, /Parent \/ Guardian: Bishal Sharma/);
  assert.match(msg, /Contact Number: 9817361024/);
  assert.match(msg, /Email: aayush@example\.com/);
  assert.match(msg, /Inquiry Type: New Admission/);
  assert.match(msg, /Interested Class: Grade 9/);
  assert.match(msg, /Class 9 Admission Query/);
  assert.match(msg, /Seeking admission for academic year 2026\/27\./);
});

check("buildWhatsAppUrl generates valid wa.me link with URL-encoded text", () => {
  const url = buildWhatsAppUrl("9817361024", "Hello & Welcome to KMES!");
  assert.strictEqual(
    url,
    "https://wa.me/9779817361024?text=Hello%20%26%20Welcome%20to%20KMES!"
  );
});

check("isCloudApiConfigured reports false when tokens are unset", () => {
  process.env.WHATSAPP_CLOUD_API_TOKEN = "";
  process.env.WHATSAPP_PHONE_NUMBER_ID = "";
  assert.strictEqual(isCloudApiConfigured(), false);
});

check("isCloudApiConfigured reports true when credentials exist", () => {
  process.env.WHATSAPP_CLOUD_API_TOKEN = "EAAG...";
  process.env.WHATSAPP_PHONE_NUMBER_ID = "1098234857";
  assert.strictEqual(isCloudApiConfigured(), true);
  // cleanup
  process.env.WHATSAPP_CLOUD_API_TOKEN = "";
  process.env.WHATSAPP_PHONE_NUMBER_ID = "";
});

console.log(`\nTotals: ${totals.pass} passed, ${totals.fail} failed\n`);
if (totals.fail > 0) process.exit(1);
