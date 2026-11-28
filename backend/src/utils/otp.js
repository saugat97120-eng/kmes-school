// KMES School — Cryptographic OTP utilities for identity verification
// Used for high-security in-page administrative actions (password changes, sensitive updates).
import crypto from "node:crypto";

// Generate a cryptographically secure 6-digit numeric OTP (100000 - 999999).
export function generateOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

// SHA-256 hash of the 6-digit OTP code. Raw code is NEVER persisted in database.
export function hashOtp(otp) {
  if (!otp) return "";
  return crypto.createHash("sha256").update(String(otp).trim()).digest("hex");
}

// Timing-safe constant-time comparison to prevent side-channel timing analysis.
export function verifyOtp(candidateOtp, storedHash) {
  if (!candidateOtp || !storedHash) return false;
  const candidateHash = hashOtp(candidateOtp);
  const a = Buffer.from(candidateHash, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Safely masks email for human display (e.g. "admin@kmes.edu.np" -> "ad***@kmes.edu.np")
export function maskEmail(email) {
  if (!email || typeof email !== "string") return "";
  const parts = email.trim().toLowerCase().split("@");
  if (parts.length !== 2) return email;
  const [name, domain] = parts;
  if (name.length <= 2) {
    return `${name[0]}***@${domain}`;
  }
  const visiblePrefix = name.slice(0, 2);
  return `${visiblePrefix}***@${domain}`;
}
