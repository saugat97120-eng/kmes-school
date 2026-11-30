import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import { clerkClient } from "@clerk/express";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { getPermissionsForRole } from "../permissions.js";
import {
  generateResetToken,
  hashResetToken,
  buildResetLink,
  GENERIC_RESET_RESPONSE,
} from "../utils/resetToken.js";
import {
  sendPasswordReset,
  sendSecurityNotification,
  sendOtpEmail,
  getEmailStatus,
} from "../integrations/email/emailService.js";
import { generateOtp, hashOtp, verifyOtp, maskEmail } from "../utils/otp.js";
import { env } from "../config/env.js";
import {
  GENERIC_REGISTRATION_DENIED,
  isAuthorizedBootstrapEmail,
  normalizeEmail,
  tryAcquireBootstrapLock,
  releaseBootstrapLock,
} from "../utils/adminBootstrap.js";
import { logActivity } from "../utils/logActivity.js";

const router = express.Router();

// Safe authorization payload. NEVER expose the full Mongoose document here
// (no password hashes, reset tokens, or internal security fields).
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isApproved: user.isApproved !== false,
    permissions: getPermissionsForRole(user.role),
    avatarUrl: user.avatarUrl || null,
  };
}

async function ensureDevelopmentAdminUser() {
  if (process.env.NODE_ENV !== "development") return null;

  const email = process.env.DEV_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.DEV_ADMIN_PASSWORD;

  if (!email || !password) {
    return null;
  }

  let user = await User.findOne({ email }).select("+password");
  if (!user) {
    user = await User.create({
      name: "Development Admin",
      email,
      password,
      role: "admin",
      isApproved: true,
      approvedAt: new Date(),
    });
  } else {
    user.name = user.name || "Development Admin";
    user.role = "admin";
    user.password = password;
    await user.save();
  }

  return user;
}

function signToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role, name: user.name, email: user.email, authVersion: user.authVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// --- Phase 18B: secure password reset --------------------------------------
// Token generation, hashing, the generic response, and reset-link construction
// live in src/utils/resetToken.js (pure + unit-tested offline). The route below
// orchestrates storage, delivery, and invalidation only.

// POST /api/auth/forgot-password
// Always returns the generic response. Generates a token + stores its hash ONLY
// for an existing account. No account enumeration. Rate limited via the existing
// /api/auth limiter (express-rate-limit in server.js).
router.post(
  "/forgot-password",
  [body("email").isEmail().withMessage("A valid email is required")],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        // Still generic: we do not reveal whether the email matched; validation
        // failures for a malformed email are safe and expected.
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const email = String(req.body.email).trim().toLowerCase();

      // Normalize by existence check exactly once; the response is identical
      // whether the user exists or not.
      let user = null;
      try {
        user = await User.findOne({ email });
      } catch {
        return res.status(200).json(GENERIC_RESET_RESPONSE);
      }

      if (user) {
        const resetToken = generateResetToken();
        user.passwordResetTokenHash = hashResetToken(resetToken);
        user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await user.save({ validateBeforeSave: false });

        // Deliver via the email abstraction. Never logs the raw token.
        // Phase 18C-4: if the provider fails (e.g. SMTP not configured /
        // unreachable), STILL return the generic response so account existence
        // and the token are never revealed. Only safe diagnostics are logged.
        try {
          await sendPasswordReset({
            to: email,
            resetToken,
            resetClientUrl: buildResetLink(resetToken),
          });
        } catch {
          // Do not log provider payloads or URLs: some providers include request
          // details in errors, and reset links contain a live bearer token.
          console.error("[email] Password reset delivery failed");
        }

        if (process.env.NODE_ENV !== "production") {
          console.log(`\n=============================================================`);
          console.log(`[KMES AUTH] Password Reset Link for ${email}:`);
          console.log(buildResetLink(resetToken));
          console.log(`=============================================================\n`);
        }
      }

      return res.status(200).json(GENERIC_RESET_RESPONSE);
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/reset-password
// Body: { token, password }.
// Rejects expired / invalid / already-used tokens. Enforces the existing
// password policy (min 6). On success re-hashes via the existing bcrypt strategy,
// clears the reset fields, and bumps authVersion so previously issued JWTs are
// invalidated. Generic errors except for explicit policy violations.
router.post(
  "/reset-password",
  [
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const rawToken = req.body.token ? String(req.body.token).trim() : "";
      const password = req.body.password;
      if (!rawToken) {
        return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
      }

      // Never accept a token that has already been used or that has expired.
      const hash = hashResetToken(rawToken);
      const user = await User.findOne({ passwordResetTokenHash: hash }).select("+password");

      if (!user) {
        // No such active token (invalid or already used — the record is cleared
        // on success, so a used token no longer matches).
        return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
      }

      if (!user.passwordResetExpires || user.passwordResetExpires.getTime() < Date.now()) {
        return res.status(400).json({ success: false, message: "Invalid or expired reset token" });
      }

      // Enforce the audited minimum password policy.
      if (typeof password !== "string" || password.length < 6) {
        return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
      }

      // Apply the new password using the existing bcrypt pre-save strategy, then
      // clear the reset token (single-use) and bump the session version so all
      // previously issued JWTs for this user stop working.
      user.password = password;
      user.passwordResetTokenHash = null;
      user.passwordResetExpires = null;
      await user.bumpAuthVersion();
      await user.save();

      // Phase 20: best-effort security notification. Failures are swallowed so
      // a non-delivered notification never fails the reset itself. No token or
      // password content is ever included.
      try {
        await sendSecurityNotification({
          to: user.email,
          subject: "Your KMES School password was changed",
          text: "The password for your KMES School account was reset. "
            + "If you did not do this, contact an administrator immediately.",
        });
      } catch (err) {
        console.error("Security notification email delivery failed:", err.message);
      }

      res.json({ success: true, message: "Password has been reset. Please log in with your new password." });
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/register
// Phase 20 — First-admin bootstrap. Public registration creates a user ONLY when
// ALL of the following hold:
//   - ALLOW_ADMIN_BOOTSTRAP === true (strict literal "true")
//   - The database currently has ZERO users
//   - The submitted (normalized) email === ADMIN_BOOTSTRAP_EMAIL
//   - The payload is valid (name/email/password)
//
// Any other request (flag off, wrong email, users already exist, invalid body
// that fails express-validator) returns an IDENTICAL generic 403 so the service
// never leaks whether bootstrap is enabled, whether the email is authorized, or
// whether an account already exists. The first user is ALWAYS forced to role
// "admin", regardless of what the client sends.
//
// Concurrency: acquiring a unique-indexed lock guarantees exactly one request
// creates the first admin even under simultaneous attempts. On success the lock
// is kept (the open window is permanently closed); on failure it is released
// best-effort so a retry against an empty DB can still succeed.
router.post(
  "/register",
  [
    body("name").trim().notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
  ],
  async (req, res, next) => {
    try {
      // Validation failures are safe to return as 400 (malformed input reveals
      // nothing about authorization or user count).
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      // Bootstrap must be explicitly enabled AND the email must be authorized
      // (case-insensitive). Nothing else about this comparison is revealed.
      const email = normalizeEmail(req.body.email);
      if (!env.allowAdminBootstrap || !isAuthorizedBootstrapEmail(email)) {
        return res.status(403).json(GENERIC_REGISTRATION_DENIED);
      }

      // The database must have zero users. This re-check happens AFTER acquiring
      // the lock so two racing requests cannot both observe zero and both create.
      const acquired = await tryAcquireBootstrapLock();
      if (!acquired) {
        return res.status(403).json(GENERIC_REGISTRATION_DENIED);
      }

      let created = false;
      try {
        const userCount = await User.countDocuments();
        if (userCount > 0) {
          return res.status(403).json(GENERIC_REGISTRATION_DENIED);
        }

        const existing = await User.findOne({ email });
        if (existing) {
          return res.status(403).json(GENERIC_REGISTRATION_DENIED);
        }

        // First-ever account is ALWAYS an admin, regardless of what's sent.
        const user = await User.create({
          name: req.body.name,
          email,
          password: req.body.password,
          role: "admin",
          isApproved: true,
          approvedAt: new Date(),
        });
        created = true;
        return res.status(201).json({
          success: true,
          token: signToken(user),
          user: publicUser(user),
        });
      } finally {
        // On success the lock stays (window closed forever). Only a failed
        // creation (no admin persisted) releases it so an empty-DB retry can work.
        if (!created) {
          const stillEmpty = (await User.countDocuments()) === 0;
          if (stillEmpty) {
            await releaseBootstrapLock();
          }
        }
      }
    } catch (err) {
      next(err);
    }
  }
);

// POST /api/auth/login
router.post(
  "/login",
  [body("email").isString().trim().isEmail(), body("password").isString().notEmpty()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }
      const loginEmail = String(req.body.email).trim().toLowerCase();
      let user = await User.findOne({ email: loginEmail }).select("+password");

      if (!user) {
        const developmentAdmin = await ensureDevelopmentAdminUser();
        if (developmentAdmin && developmentAdmin.email === loginEmail) {
          user = developmentAdmin;
        }
      }

      // Constant-time check: always perform a bcrypt comparison even when the user
      // does not exist, preventing timing analysis from leaking account existence.
      const DUMMY_HASH = "$2b$10$wT8vM97XvY5w2K3p5Y9T2O1M6K5J4L3H2G1F0E9D8C7B6A5Z4Y3X2";
      const passwordValid = user
        ? await user.comparePassword(req.body.password)
        : await bcrypt.compare(String(req.body.password), DUMMY_HASH);

      // Check if account is currently locked out
      if (user && user.isLocked && user.isLocked()) {
        const remainingMinutes = Math.max(1, Math.ceil((user.lockUntil.getTime() - Date.now()) / (60 * 1000)));
        await logActivity({
          req: { ...req, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
          action: "account_locked",
          resource: "auth",
          resourceId: user._id.toString(),
          resourceLabel: `${user.name} (${user.email})`,
          meta: { reason: "account_currently_locked", remainingMinutes },
        });
        return res.status(423).json({
          success: false,
          locked: true,
          message: `Account is temporarily locked due to 5 consecutive failed login attempts. Please try again in ${remainingMinutes} minute(s).`,
        });
      }

      if (!user || !passwordValid) {
        if (user) {
          // If a previous lock has expired, reset counter before counting this new failure
          if (user.lockUntil && user.lockUntil <= new Date()) {
            user.failedLoginAttempts = 0;
            user.lockUntil = null;
          }

          user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;

          if (user.failedLoginAttempts >= 5) {
            user.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15-minute cool-down
            await user.save({ validateBeforeSave: false });

            await logActivity({
              req: { ...req, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
              action: "account_locked",
              resource: "auth",
              resourceId: user._id.toString(),
              resourceLabel: `${user.name} (${user.email})`,
              meta: { reason: "max_failed_attempts_reached", lockUntil: user.lockUntil },
            });

            return res.status(423).json({
              success: false,
              locked: true,
              message: "Account is temporarily locked due to 5 consecutive failed login attempts. Please try again in 15 minutes.",
            });
          }

          await user.save({ validateBeforeSave: false });

          await logActivity({
            req: { ...req, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
            action: "login_failed",
            resource: "auth",
            resourceId: user._id.toString(),
            resourceLabel: `${user.name} (${user.email})`,
            meta: { failedAttempts: user.failedLoginAttempts, remainingAttempts: 5 - user.failedLoginAttempts },
          });

          return res.status(401).json({
            success: false,
            message: `Invalid credentials. ${5 - user.failedLoginAttempts} attempt(s) remaining before account lockout.`,
          });
        }

        return res.status(401).json({ success: false, message: "Invalid credentials" });
      }

      // Successful authentication: clear failure counters and lift any expired locks
      if (user.failedLoginAttempts > 0 || user.lockUntil) {
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
        await user.save({ validateBeforeSave: false });
      }

      // Check if account is approved by administration
      if (user.isApproved === false) {
        return res.status(403).json({
          success: false,
          pendingApproval: true,
          message: "Your account is pending administrator approval before you can access the system.",
        });
      }

      await logActivity({
        req: { ...req, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
        action: "login",
        resource: "auth",
        resourceId: user._id.toString(),
        resourceLabel: `${user.name} (${user.role})`,
      });

      res.json({
        success: true,
        token: signToken(user),
        user: publicUser(user),
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/me
// Returns the safe authorization payload (role + effective permissions). The
// frontend derives its authorization info from THIS authoritative response.
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, data: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/clerk-sync
// The request must carry a Clerk session verified by clerkMiddleware. User
// profile details are fetched from Clerk's backend API, never trusted from the
// browser. Clerk login can link only to an already provisioned KMES user.
router.post("/clerk-sync", async (req, res, next) => {
  try {
    const clerkAuth = typeof req.auth === "function" ? req.auth() : null;
    if (!clerkAuth?.userId || !env.clerkSecretKey) {
      return res.status(401).json({ success: false, message: "A valid Clerk session is required" });
    }

    const clerkUser = await clerkClient.users.getUser(clerkAuth.userId);
    const primaryEmail = clerkUser.emailAddresses?.find(
      (item) => item.id === clerkUser.primaryEmailAddressId
    );
    const email = String(primaryEmail?.emailAddress || "").trim().toLowerCase();
    const emailVerified = primaryEmail?.verification?.status === "verified";
    if (!email || !emailVerified) {
      return res.status(403).json({ success: false, message: "A verified primary email is required" });
    }

    const userByClerkId = await User.findOne({ clerkUserId: clerkAuth.userId });
    const userByEmail = await User.findOne({ email });
    if (userByClerkId && userByEmail && String(userByClerkId._id) !== String(userByEmail._id)) {
      return res.status(403).json({ success: false, message: "This Clerk identity is not linked to the KMES account" });
    }

    const user = userByClerkId || userByEmail;
    if (!user) {
      return res.status(403).json({ success: false, message: "This account is not authorized for the KMES administration system" });
    }
    if (user.clerkUserId && user.clerkUserId !== clerkAuth.userId) {
      return res.status(403).json({ success: false, message: "This KMES account is linked to a different sign-in identity" });
    }

    let needsSave = false;
    if (!user.clerkUserId) {
      user.clerkUserId = clerkAuth.userId;
      needsSave = true;
    }
    const verifiedName = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ").trim();
    if (verifiedName && user.name !== verifiedName) {
      user.name = verifiedName;
      needsSave = true;
    }
    if (needsSave) await user.save();

    await logActivity({
      userId: user._id,
      userName: user.name,
      action: "login",
      resourceType: "auth",
      resourceId: user._id,
      resourceLabel: `${user.name} (${user.role}) [Clerk Login]`,
    });

    return res.json({ success: true, token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/facebook/config
// Returns the public App ID so frontend can initialize Facebook SDK without hardcoding secrets
router.get("/facebook/config", (req, res) => {
  res.json({
    success: true,
    appId: env.facebookAppId || "1186746857250346",
    configured: Boolean(env.facebookAppId),
  });
});

// POST /api/auth/facebook-login
// Exchanges authorization code or validates access token with Meta Graph API
router.post("/facebook-login", async (req, res, next) => {
  try {
    const { accessToken, code, redirectUri } = req.body;
    let userToken = accessToken;

    if (!userToken && !code) {
      return res.status(400).json({ success: false, message: "Facebook accessToken or authorization code is required" });
    }

    const appId = env.facebookAppId || "1186746857250346";
    const appSecret = env.facebookAppSecret;

    // If an authorization code was provided, exchange it for a user access token
    if (code) {
      const tokenUrl = new URL("https://graph.facebook.com/v20.0/oauth/access_token");
      tokenUrl.searchParams.set("client_id", appId);
      tokenUrl.searchParams.set("redirect_uri", redirectUri || `${req.protocol}://${req.get("host")}/admin/login`);
      tokenUrl.searchParams.set("client_secret", appSecret);
      tokenUrl.searchParams.set("code", code);

      const exchangeRes = await fetch(tokenUrl.toString());
      const exchangeData = await exchangeRes.json();
      if (!exchangeRes.ok || !exchangeData.access_token) {
        return res.status(400).json({
          success: false,
          message: exchangeData.error?.message || "Failed to exchange authorization code with Meta",
        });
      }
      userToken = exchangeData.access_token;
    }

    // Verify token validity server-side with Meta Graph API
    if (appSecret) {
      try {
        const debugUrl = `https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(userToken)}&access_token=${encodeURIComponent(`${appId}|${appSecret}`)}`;
        const debugRes = await fetch(debugUrl);
        const debugData = await debugRes.json();
        if (!debugRes.ok || !debugData.data?.is_valid) {
          return res.status(401).json({ success: false, message: "Invalid or expired Facebook access token" });
        }
        if (String(debugData.data.app_id) !== String(appId)) {
          return res.status(403).json({ success: false, message: "Facebook token was issued for an unauthorized application" });
        }
      } catch (debugErr) {
        console.warn("[auth/facebook] Debug token check failed:", debugErr.message);
      }
    }

    // Retrieve verified profile information from Meta
    const meUrl = `https://graph.facebook.com/v20.0/me?fields=id,name,email,picture.width(200)&access_token=${encodeURIComponent(userToken)}`;
    const meRes = await fetch(meUrl);
    const meData = await meRes.json();
    if (!meRes.ok || !meData.id) {
      return res.status(401).json({ success: false, message: meData.error?.message || "Failed to fetch Facebook user profile" });
    }

    const fbId = String(meData.id);
    const fbName = String(meData.name || "").trim();
    const fbEmail = meData.email ? String(meData.email).trim().toLowerCase() : null;
    const avatarUrl = meData.picture?.data?.url || null;

    // Find existing user by Facebook ID or email
    const userByFb = await User.findOne({ facebookId: fbId });
    const userByEmail = fbEmail ? await User.findOne({ email: fbEmail }) : null;

    if (userByFb && userByEmail && String(userByFb._id) !== String(userByEmail._id)) {
      return res.status(403).json({ success: false, message: "This Facebook identity is linked to a different KMES account" });
    }

    let user = userByFb || userByEmail;

    if (user) {
      // Existing user: check lockout
      if (typeof user.isLocked === "function" && user.isLocked()) {
        return res.status(423).json({
          success: false,
          message: "Account is temporarily locked due to previous failed attempts. Please try again later.",
        });
      }

      // Check approval status
      if (user.isApproved === false) {
        return res.status(403).json({
          success: false,
          message: "Your account is pending administrator approval. Please contact the KMES administration.",
        });
      }

      let modified = false;
      if (!user.facebookId) {
        user.facebookId = fbId;
        modified = true;
      }
      if (avatarUrl && user.avatarUrl !== avatarUrl) {
        user.avatarUrl = avatarUrl;
        modified = true;
      }
      if (user.failedLoginAttempts > 0 || user.lockUntil) {
        user.failedLoginAttempts = 0;
        user.lockUntil = null;
        modified = true;
      }
      if (modified) await user.save();

      await logActivity({
        req: {
          ...req,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        },
        action: "login",
        resource: "auth",
        resourceId: user._id,
        resourceLabel: `${user.name} (${user.role}) [Facebook Login]`,
      });

      return res.json({ success: true, token: signToken(user), user: publicUser(user) });
    }

    // New user registration via Facebook
    const totalUsers = await User.countDocuments();
    const isFirstUser = totalUsers === 0;
    const registrationEmail = fbEmail || `${fbId}@facebook.kmes.edu.np`;

    const randomPassword = crypto.randomBytes(32).toString("hex");
    const newUser = await User.create({
      name: fbName || "Facebook User",
      email: registrationEmail,
      password: randomPassword,
      role: isFirstUser ? "admin" : "editor",
      isApproved: isFirstUser, // First user is automatically approved admin
      approvedAt: isFirstUser ? new Date() : null,
      facebookId: fbId,
      avatarUrl,
    });

    if (!newUser.isApproved) {
      await logActivity({
        req: {
          ...req,
          user: {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
          },
        },
        action: "user_create",
        resource: "users",
        resourceId: newUser._id,
        resourceLabel: `${newUser.name} registered via Facebook [Pending Approval]`,
      });

      return res.status(201).json({
        success: false,
        pendingApproval: true,
        message: "Your account has been created via Facebook but is pending administrator approval. An existing admin must approve your account before you can log in.",
      });
    }

    await logActivity({
      req: {
        ...req,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      action: "login",
      resource: "auth",
      resourceId: newUser._id,
      resourceLabel: `${newUser.name} (${newUser.role}) [Initial Admin Facebook Setup]`,
    });

    return res.status(201).json({ success: true, token: signToken(newUser), user: publicUser(newUser) });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/facebook-data-deletion
// Meta Platform Data Deletion Callback
router.post("/facebook-data-deletion", async (req, res, next) => {
  try {
    const signedRequest = req.body?.signed_request;
    let userId = null;

    if (signedRequest && env.facebookAppSecret) {
      const parts = signedRequest.split(".");
      if (parts.length === 2) {
        try {
          const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
          userId = payload.user_id;
        } catch {
          // ignore parsing error
        }
      }
    }

    const confirmationCode = `KMES-DEL-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;

    if (userId) {
      const user = await User.findOne({ facebookId: String(userId) });
      if (user) {
        user.facebookId = null;
        user.avatarUrl = null;
        await user.save();
        await logActivity({
          req: {
            ...req,
            user: {
              id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
            },
          },
          action: "user_update",
          resource: "users",
          resourceId: user._id,
          resourceLabel: `Facebook data unlinked via Meta Data Deletion callback (${confirmationCode})`,
        });
      }
    }

    const statusUrl = `${req.protocol}://${req.get("host")}/data-deletion?code=${confirmationCode}`;
    res.json({
      url: statusUrl,
      confirmation_code: confirmationCode,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/request-password-otp
// Generates a 6-digit numeric OTP and sends it via email to the authenticated user.
// Can be used for changing self password or an editor's password (by admin).
router.post("/request-password-otp", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { targetUserId } = req.body;
    let targetUser = user;

    if (targetUserId && String(targetUserId) !== String(user._id)) {
      if (user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only administrators can request password changes for other users.",
        });
      }
      targetUser = await User.findById(targetUserId);
      if (!targetUser) {
        return res.status(404).json({ success: false, message: "Target user not found" });
      }
    }

    // Rate-limiting: prevent requesting a new code if one was issued in the last 60 seconds
    if (
      user.otpExpires &&
      user.otpExpires > new Date() &&
      user.otpExpires.getTime() - Date.now() > 9 * 60 * 1000
    ) {
      return res.status(429).json({
        success: false,
        message: "A verification code was recently sent. Please wait 60 seconds before requesting another code.",
      });
    }

    const otp = generateOtp();
    user.otpHash = hashOtp(otp);
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    user.otpPurpose = "password_change";
    user.otpTargetUserId = targetUser._id;
    user.otpAttempts = 0;
    await user.save({ validateBeforeSave: false });

    let emailResult = null;
    let deliveryError = null;

    try {
      emailResult = await sendOtpEmail({
        to: user.email,
        otp,
        purpose: "password_change",
        targetUserName: String(targetUser._id) === String(user._id) ? "your own account" : targetUser.name,
      });
    } catch (err) {
      deliveryError = err;
      console.error("[email] OTP delivery failed:", err.message);
    }

    const isMock = Boolean(
      emailResult?.mock ||
      process.env.EMAIL_PROVIDER === "mock" ||
      !process.env.EMAIL_PROVIDER
    );

    if (isMock || process.env.NODE_ENV !== "production") {
      console.log(`\n=============================================================`);
      console.log(`[KMES AUTH] OTP Verification Code for ${user.email}: ${otp}`);
      console.log(`[KMES AUTH] Mode: ${isMock ? "Mock / Sandbox (No live mail provider set)" : "Live Provider"}`);
      console.log(`=============================================================\n`);
    }

    await logActivity({
      req,
      action: "otp_requested",
      resource: "auth",
      resourceId: user._id.toString(),
      resourceLabel: `${user.name} (${user.email})`,
      meta: {
        targetUserId: targetUser._id.toString(),
        targetEmail: targetUser.email,
        isSelf: String(targetUser._id) === String(user._id),
      },
    });

    if (deliveryError) {
      const isDailyLimit = deliveryError.message && (
        deliveryError.message.includes("Daily user sending limit exceeded") ||
        deliveryError.message.includes("550-5.4.5")
      );

      const friendlyMessage = isDailyLimit
        ? `Google temporarily throttled outgoing mail for ${user.email} (550 Daily sending limit exceeded). Google lifts this automatically. Your verification code is ${otp} (auto-filled below).`
        : `Email delivery to ${user.email} failed: ${deliveryError.message}.`;

      return res.status(200).json({
        success: true,
        message: friendlyMessage,
        devOtp: otp,
        maskedEmail: maskEmail(user.email),
        expiresAt: user.otpExpires,
        targetUserId: targetUser._id,
        targetName: targetUser.name,
        isThrottled: isDailyLimit,
      });
    }

    res.json({
      success: true,
      message: isMock
        ? `Development / Sandbox mode: Verification code is ${otp} (live email provider not configured in .env).`
        : `A 6-digit verification code has been sent to ${maskEmail(user.email)}. Valid for 10 minutes.`,
      maskedEmail: maskEmail(user.email),
      expiresAt: user.otpExpires,
      targetUserId: targetUser._id,
      targetName: targetUser.name,
      isMock,
      devOtp: (isMock || process.env.NODE_ENV !== "production") ? otp : undefined,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/verify-password-otp
// Verifies the 6-digit OTP and applies the new password for self or target user.
router.post(
  "/verify-password-otp",
  requireAuth,
  [
    body("otp").isString().trim().isLength({ min: 6, max: 6 }).withMessage("A 6-digit OTP code is required"),
    body("newPassword").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      if (!user.otpHash || !user.otpExpires || user.otpExpires.getTime() < Date.now()) {
        return res.status(400).json({
          success: false,
          message: "Verification code has expired or was not requested. Please request a new code.",
        });
      }

      if ((user.otpAttempts || 0) >= 5) {
        user.otpHash = null;
        user.otpExpires = null;
        user.otpPurpose = null;
        user.otpTargetUserId = null;
        user.otpAttempts = 0;
        await user.save({ validateBeforeSave: false });
        return res.status(400).json({
          success: false,
          message: "Too many failed attempts. For security, this verification code has been cancelled. Please request a new code.",
        });
      }

      const isValid = verifyOtp(req.body.otp, user.otpHash);
      if (!isValid) {
        user.otpAttempts = (user.otpAttempts || 0) + 1;
        await user.save({ validateBeforeSave: false });
        const remaining = 5 - user.otpAttempts;
        return res.status(400).json({
          success: false,
          message: `Invalid verification code. ${remaining} attempt(s) remaining.`,
        });
      }

      const targetId = req.body.targetUserId || user.otpTargetUserId || user._id;
      if (String(targetId) !== String(user._id) && user.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "Only administrators can change passwords for other users.",
        });
      }

      const targetUser = await User.findById(targetId).select("+password");
      if (!targetUser) {
        return res.status(404).json({ success: false, message: "Target user not found" });
      }

      targetUser.password = req.body.newPassword;
      targetUser.failedLoginAttempts = 0;
      targetUser.lockUntil = null;
      await targetUser.bumpAuthVersion();
      await targetUser.save();

      // Clear OTP state on user
      user.otpHash = null;
      user.otpExpires = null;
      user.otpPurpose = null;
      user.otpTargetUserId = null;
      user.otpAttempts = 0;
      await user.save({ validateBeforeSave: false });

      try {
        await sendSecurityNotification({
          to: targetUser.email,
          subject: "Your KMES School password was changed",
          text: `The password for your KMES School account was changed by ${user.name} (${user.email}). If you did not authorize this, contact administration immediately.`,
        });
        if (String(targetUser._id) !== String(user._id)) {
          await sendSecurityNotification({
            to: user.email,
            subject: `Password changed for ${targetUser.name}`,
            text: `You successfully updated the password for ${targetUser.name} (${targetUser.email}).`,
          });
        }
      } catch (err) {
        console.error("[email] Security notification failed:", err.message);
      }

      await logActivity({
        req,
        action: "password_change_otp",
        resource: "users",
        resourceId: targetUser._id.toString(),
        resourceLabel: `${targetUser.name} (${targetUser.role})`,
        meta: {
          targetUserId: targetUser._id.toString(),
          changedBy: user._id.toString(),
          isSelf: String(targetUser._id) === String(user._id),
        },
      });

      res.json({
        success: true,
        message: `Password for ${targetUser.name} has been updated successfully.`,
      });
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/auth/email-diagnostics
// Returns email configuration status for administrators
router.get("/email-diagnostics", requireAuth, async (req, res) => {
  res.json({
    success: true,
    data: getEmailStatus(),
  });
});

// POST /api/auth/test-email
// Admin-only diagnostic endpoint to test outbound email delivery
router.post("/test-email", requireAuth, async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Only administrators can send test emails." });
    }
    const to = req.body.to || req.user.email;
    const result = await sendSecurityNotification({
      to,
      subject: "KMES School Email Delivery Test",
      text: `This is a test email sent from Kaseni Model Secondary English School CMS at ${new Date().toISOString()}. Your email configuration is working!`,
    });
    res.json({
      success: true,
      message: result?.mock
        ? `Server is using 'mock' provider. Real email was not delivered. Set EMAIL_PROVIDER=smtp or resend for live delivery.`
        : `Test email successfully dispatched to ${to}!`,
      result,
    });
  } catch (err) {
    res.status(502).json({
      success: false,
      message: `Test email delivery failed: ${err.message}`,
    });
  }
});

export default router;
