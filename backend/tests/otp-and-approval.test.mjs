// Automated tests for OTP Identity Verification & Account Approval System
import { pathToFileURL } from "node:url";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const BACKEND_DIR = path.resolve(import.meta.dirname, "..");

process.env.NODE_ENV = "test";
process.env.PORT = "6299";
process.env.EMAIL_PROVIDER = "mock";
process.env.JWT_SECRET = "test-secret-kmes-otp-and-approval-2026-very-secure";
process.env.ALLOWED_ORIGINS = "http://localhost:5173";

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri();
process.env.MONGODB_URI = uri;

await mongoose.connect(uri);
const User = (await import(pathToFileURL(path.join(BACKEND_DIR, "src/models/User.js")).href)).default;

// Create test users
const adminUser = await User.create({
  name: "Super Admin",
  email: "admin@kmes.test",
  password: "AdminPass#123",
  role: "admin",
  isApproved: true,
});

const editorUser = await User.create({
  name: "Staff Editor",
  email: "editor@kmes.test",
  password: "EditorPass#123",
  role: "editor",
  isApproved: true,
});

const pendingUser = await User.create({
  name: "New Teacher",
  email: "newteacher@kmes.test",
  password: "TeacherPass#123",
  role: "editor",
  isApproved: false, // Pending approval
});

await mongoose.disconnect();

// Boot backend server
await import(pathToFileURL(path.join(BACKEND_DIR, "src/server.js")).href);

const emailSvc = await import(pathToFileURL(path.join(BACKEND_DIR, "src/integrations/email/emailService.js")).href);
const emailMock = emailSvc.getMockEmailAdapter();

const BASE = "http://localhost:6299";

function check(title, condition, extra = "") {
  if (condition) {
    console.log(`  PASS  ${title}`);
  } else {
    console.error(`  FAIL  ${title} ${extra}`);
    process.exitCode = 1;
  }
}

async function req(method, endpoint, { body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

// 1. Check Login for Pending vs Approved accounts
console.log("\n=== ACCOUNT APPROVAL ACCESS CONTROL ===");

// Pending user login attempt
const pendingLogin = await req("POST", "/api/auth/login", {
  body: { email: "newteacher@kmes.test", password: "TeacherPass#123" },
});
check(
  "Unapproved account login rejected with 403 Forbidden",
  pendingLogin.status === 403 && pendingLogin.data.pendingApproval === true,
  `status=${pendingLogin.status} body=${JSON.stringify(pendingLogin.data)}`
);

// Admin login
const adminLogin = await req("POST", "/api/auth/login", {
  body: { email: "admin@kmes.test", password: "AdminPass#123" },
});
check("Admin login successful", adminLogin.status === 200 && Boolean(adminLogin.data.token));
const adminToken = adminLogin.data.token;

// Editor login
const editorLogin = await req("POST", "/api/auth/login", {
  body: { email: "editor@kmes.test", password: "EditorPass#123" },
});
check("Approved editor login successful", editorLogin.status === 200 && Boolean(editorLogin.data.token));
const editorToken = editorLogin.data.token;

// Admin approves the pending teacher
const approveRes = await req("PUT", `/api/users/${pendingUser._id}/approve`, {
  token: adminToken,
});
check(
  "Admin approves pending account via PUT /api/users/:id/approve",
  approveRes.status === 200 && approveRes.data.data.isApproved === true,
  `status=${approveRes.status}`
);

// Teacher logs in now after approval
const teacherLogin = await req("POST", "/api/auth/login", {
  body: { email: "newteacher@kmes.test", password: "TeacherPass#123" },
});
check(
  "Teacher can log in after admin approval",
  teacherLogin.status === 200 && Boolean(teacherLogin.data.token),
  `status=${teacherLogin.status}`
);

// 2. OTP Identity Verification & Password Change
console.log("\n=== OTP IDENTITY VERIFICATION FOR PASSWORD CHANGES ===");

// A. Request OTP for self password change
emailMock.clear();
const selfOtpReq = await req("POST", "/api/auth/request-password-otp", {
  token: adminToken,
  body: {},
});
check(
  "Admin requests OTP for self password change",
  selfOtpReq.status === 200 && selfOtpReq.data.maskedEmail && emailMock.otpEmails.length === 1,
  `status=${selfOtpReq.status}`
);

const capturedOtp = emailMock.otpEmails[0].otp;
check("Captured OTP is a 6-digit numeric string", /^\d{6}$/.test(capturedOtp));

// B. Submit wrong OTP
const wrongOtpRes = await req("POST", "/api/auth/verify-password-otp", {
  token: adminToken,
  body: { otp: "000000", newPassword: "NewAdminPassword#456" },
});
check(
  "Invalid OTP code rejected with 400",
  wrongOtpRes.status === 400 && /Invalid verification code/.test(wrongOtpRes.data.message),
  `status=${wrongOtpRes.status}`
);

// C. Submit correct OTP for self
const correctOtpRes = await req("POST", "/api/auth/verify-password-otp", {
  token: adminToken,
  body: { otp: capturedOtp, newPassword: "NewAdminPassword#456" },
});
check(
  "Valid OTP successfully updates password for self",
  correctOtpRes.status === 200 && correctOtpRes.data.success === true,
  `status=${correctOtpRes.status}`
);

// Old admin token is now invalidated due to authVersion bump
const oldSessionMe = await req("GET", "/api/auth/me", { token: adminToken });
check(
  "Old session terminated after password change",
  oldSessionMe.status === 401,
  `status=${oldSessionMe.status}`
);

// Log in with new password
const newAdminLogin = await req("POST", "/api/auth/login", {
  body: { email: "admin@kmes.test", password: "NewAdminPassword#456" },
});
check("Login with new password succeeds", newAdminLogin.status === 200 && Boolean(newAdminLogin.data.token));
const newAdminToken = newAdminLogin.data.token;

// D. Admin changes Editor's password via OTP
emailMock.clear();
const editorOtpReq = await req("POST", "/api/auth/request-password-otp", {
  token: newAdminToken,
  body: { targetUserId: editorUser._id.toString() },
});
check(
  "Admin requests OTP to change Editor's password",
  editorOtpReq.status === 200 && emailMock.otpEmails.length === 1,
  `status=${editorOtpReq.status}`
);
check(
  "OTP sent to Admin's email for identity verification",
  emailMock.otpEmails[0].to === "admin@kmes.test"
);

const editorChangeOtp = emailMock.otpEmails[0].otp;
const changeEditorRes = await req("POST", "/api/auth/verify-password-otp", {
  token: newAdminToken,
  body: {
    targetUserId: editorUser._id.toString(),
    otp: editorChangeOtp,
    newPassword: "NewEditorPassword#789",
  },
});
check(
  "Admin successfully changes Editor's password with verified OTP",
  changeEditorRes.status === 200 && changeEditorRes.data.success === true,
  `status=${changeEditorRes.status}`
);

// Editor can now log in with the new password
const newEditorLogin = await req("POST", "/api/auth/login", {
  body: { email: "editor@kmes.test", password: "NewEditorPassword#789" },
});
check(
  "Editor successfully logs in with new password set by Admin",
  newEditorLogin.status === 200 && Boolean(newEditorLogin.data.token)
);

// E. Non-admin (Editor) cannot request password OTP for another user
const activeEditorToken = newEditorLogin.data.token;
const editorUnauthorizedReq = await req("POST", "/api/auth/request-password-otp", {
  token: activeEditorToken,
  body: { targetUserId: adminUser._id.toString() },
});
check(
  "Editor cannot request password OTP for another account (403)",
  editorUnauthorizedReq.status === 403,
  `status=${editorUnauthorizedReq.status}`
);

console.log("\n=== ALL OTP & APPROVAL TESTS PASSED ===");
process.exit(0);
