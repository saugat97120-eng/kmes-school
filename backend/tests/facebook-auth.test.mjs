// Automated tests for Meta Facebook OAuth Login & Data Deletion
import assert from "node:assert";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

const BACKEND_DIR = path.resolve(import.meta.dirname, "..");

process.env.NODE_ENV = "test";
process.env.PORT = "6388";
process.env.EMAIL_PROVIDER = "mock";
process.env.JWT_SECRET = "test-secret-kmes-facebook-auth-2026-very-secure";
process.env.ALLOWED_ORIGINS = "http://localhost:5173";
process.env.FACEBOOK_APP_ID = "1186746857250346";
process.env.FACEBOOK_APP_SECRET = "baec1b430266091090c02647ee829aeb";

const mongod = await MongoMemoryServer.create();
const uri = mongod.getUri();
process.env.MONGODB_URI = uri;

await mongoose.connect(uri);
const User = (await import(pathToFileURL(path.join(BACKEND_DIR, "src/models/User.js")).href)).default;

// Create existing test users
const existingAdmin = await User.create({
  name: "Existing Admin",
  email: "admin@kmes.edu.np",
  password: "AdminPass#123",
  role: "admin",
  isApproved: true,
});

const existingPending = await User.create({
  name: "Pending Staff",
  email: "pending@kmes.edu.np",
  password: "StaffPass#123",
  role: "editor",
  isApproved: false,
});

const lockedUser = await User.create({
  name: "Locked Staff",
  email: "locked@kmes.edu.np",
  password: "LockedPass#123",
  role: "editor",
  isApproved: true,
  lockUntil: new Date(Date.now() + 60 * 60 * 1000),
});

await mongoose.disconnect();

// Boot backend server
await import(pathToFileURL(path.join(BACKEND_DIR, "src/server.js")).href);

const BASE = "http://localhost:6388";

// Mock global fetch for Meta Graph API calls in tests
const originalFetch = globalThis.fetch;
globalThis.fetch = async (url, options) => {
  const urlStr = String(url);

  // Mock Meta token debug endpoint
  if (urlStr.includes("graph.facebook.com/debug_token")) {
    if (urlStr.includes("invalid_token")) {
      return {
        ok: false,
        json: async () => ({ error: { message: "Invalid OAuth access token" } }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        data: {
          app_id: "1186746857250346",
          type: "USER",
          application: "KMES School Portal",
          is_valid: true,
          user_id: "fb_123456789",
        },
      }),
    };
  }

  // Mock Meta user profile endpoint (/me)
  if (urlStr.includes("graph.facebook.com/v20.0/me") || urlStr.includes("graph.facebook.com/me")) {
    if (urlStr.includes("pending_fb_token")) {
      return {
        ok: true,
        json: async () => ({
          id: "fb_pending_123",
          name: "Pending Staff",
          email: "pending@kmes.edu.np",
          picture: { data: { url: "https://example.com/avatar.jpg" } },
        }),
      };
    }

    if (urlStr.includes("locked_fb_token")) {
      return {
        ok: true,
        json: async () => ({
          id: "fb_locked_123",
          name: "Locked Staff",
          email: "locked@kmes.edu.np",
          picture: { data: { url: "https://example.com/avatar.jpg" } },
        }),
      };
    }

    if (urlStr.includes("new_user_token")) {
      return {
        ok: true,
        json: async () => ({
          id: "fb_new_999",
          name: "Brand New Staff",
          email: "brandnew@kmes.edu.np",
          picture: { data: { url: "https://example.com/avatar-new.jpg" } },
        }),
      };
    }

    // Default: existing admin
    return {
      ok: true,
      json: async () => ({
        id: "fb_admin_001",
        name: "Existing Admin",
        email: "admin@kmes.edu.np",
        picture: { data: { url: "https://example.com/admin.jpg" } },
      }),
    };
  }

  // Pass-through for local server requests
  return originalFetch(url, options);
};

console.log("\n=== FACEBOOK OAUTH INTEGRATION TESTS ===");

// 1. GET /api/auth/facebook/config
const configRes = await originalFetch(`${BASE}/api/auth/facebook/config`);
const configData = await configRes.json();
assert.strictEqual(configRes.status, 200);
assert.strictEqual(configData.success, true);
assert.strictEqual(configData.appId, "1186746857250346");
console.log("  PASS  GET /api/auth/facebook/config returns App ID");

// 2. Missing credentials reject with 400
const emptyRes = await originalFetch(`${BASE}/api/auth/facebook-login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({}),
});
assert.strictEqual(emptyRes.status, 400);
console.log("  PASS  Empty payload rejected with 400");

// 3. Invalid token rejected with 401
const invalidRes = await originalFetch(`${BASE}/api/auth/facebook-login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ accessToken: "invalid_token" }),
});
assert.strictEqual(invalidRes.status, 401);
console.log("  PASS  Invalid Facebook access token rejected with 401");

// 4. Valid token for existing approved admin logs in successfully
const loginRes = await originalFetch(`${BASE}/api/auth/facebook-login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ accessToken: "valid_admin_token" }),
});
const loginData = await loginRes.json();
assert.strictEqual(loginRes.status, 200);
assert.strictEqual(loginData.success, true);
assert.ok(loginData.token);
assert.strictEqual(loginData.user.email, "admin@kmes.edu.np");
assert.strictEqual(loginData.user.role, "admin");
console.log("  PASS  Existing approved admin logs in via Facebook with JWT");

// 5. Account pending approval rejected with 403
const pendingRes = await originalFetch(`${BASE}/api/auth/facebook-login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ accessToken: "pending_fb_token" }),
});
assert.strictEqual(pendingRes.status, 403);
console.log("  PASS  Unapproved user rejected with 403 Forbidden");

// 6. Locked account rejected with 423
const lockedRes = await originalFetch(`${BASE}/api/auth/facebook-login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ accessToken: "locked_fb_token" }),
});
assert.strictEqual(lockedRes.status, 423);
console.log("  PASS  Locked account rejected with 423 Locked");

// 7. New user registration via Facebook creates account pending approval
const newRes = await originalFetch(`${BASE}/api/auth/facebook-login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ accessToken: "new_user_token" }),
});
const newData = await newRes.json();
assert.strictEqual(newRes.status, 201);
assert.strictEqual(newData.pendingApproval, true);
assert.strictEqual(newData.success, false);
console.log("  PASS  New user registration creates account with pending approval");

// 8. Meta Data Deletion callback returns confirmation code & URL
const delRes = await originalFetch(`${BASE}/api/auth/facebook-data-deletion`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({}),
});
const delData = await delRes.json();
assert.strictEqual(delRes.status, 200);
assert.ok(delData.confirmation_code.startsWith("KMES-DEL-"));
assert.ok(delData.url.includes("/data-deletion?code="));
console.log("  PASS  POST /api/auth/facebook-data-deletion conforms to Meta guidelines");

console.log("\n=== ALL FACEBOOK OAUTH TESTS PASSED ===\n");
await mongod.stop();
process.exit(0);
