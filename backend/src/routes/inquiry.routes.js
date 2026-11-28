import express from "express";
import crypto from "node:crypto";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import Inquiry, { INQUIRY_TYPES, INQUIRY_STATUSES } from "../models/Inquiry.js";
import { requireAuth } from "../middleware/auth.js";
import { requirePermission, PERMISSIONS } from "../middleware/roles.js";
import { logActivity } from "../utils/logActivity.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import {
  getWhatsAppConfig,
  formatInquiryMessage,
  buildWhatsAppUrl,
  cleanPhoneNumber,
} from "../integrations/whatsapp/whatsappService.js";

const router = express.Router();

// Dedicated rate limiter for public inquiry submissions: 10 inquiries per IP per 15 mins
const inquirySubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many inquiries submitted from this connection. Please try again after 15 minutes or contact the school directly.",
  },
});

/**
 * POST /api/inquiries
 * Public endpoint: Submit an admission or general inquiry and receive a pre-filled WhatsApp link.
 */
router.post(
  "/",
  inquirySubmitLimiter,
  [
    body("fullName")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Full Name is required.")
      .isLength({ max: 100 })
      .withMessage("Name must be under 100 characters."),
    body("guardianName")
      .optional({ values: "falsy" })
      .isString()
      .trim()
      .isLength({ max: 100 }),
    body("phone")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Contact phone number is required.")
      .isLength({ min: 7, max: 30 })
      .withMessage("Please enter a valid phone number."),
    body("email")
      .optional({ values: "falsy" })
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email address.")
      .isLength({ max: 254 }),
    body("inquiryType")
      .optional()
      .isIn(INQUIRY_TYPES)
      .withMessage("Invalid inquiry type."),
    body("grade")
      .optional({ values: "falsy" })
      .isString()
      .trim()
      .isLength({ max: 80 }),
    body("subject")
      .optional({ values: "falsy" })
      .isString()
      .trim()
      .isLength({ max: 200 }),
    body("message")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Message is required.")
      .isLength({ min: 5, max: 5000 })
      .withMessage("Message must be between 5 and 5,000 characters."),
    body("consent")
      .optional()
      .isBoolean(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: "Please correct the form errors.",
          errors: errors.array(),
        });
      }

      const {
        fullName,
        guardianName = "",
        phone,
        email = "",
        inquiryType = "New Admission",
        grade = "",
        subject = "Inquiry via Website",
        message,
        consent = true,
      } = req.body;

      // Generate a clean, human-readable unique inquiry ID
      const year = new Date().getFullYear();
      const randomSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
      const inquiryId = `INQ-${year}-${randomSuffix}`;

      // Save inquiry to MongoDB
      const doc = await Inquiry.create({
        inquiryId,
        fullName: fullName.trim(),
        guardianName: guardianName ? guardianName.trim() : "",
        phone: phone.trim(),
        email: email ? email.trim().toLowerCase() : "",
        inquiryType,
        grade: grade ? grade.trim() : "",
        subject: subject ? subject.trim() : "Website Inquiry",
        message: message.trim(),
        consent: Boolean(consent),
        source: "website_inquiry",
        status: "New",
      });

      // Format WhatsApp pre-filled message
      const formattedMessage = formatInquiryMessage({
        inquiryId,
        fullName: doc.fullName,
        guardianName: doc.guardianName,
        phone: doc.phone,
        email: doc.email,
        inquiryType: doc.inquiryType,
        grade: doc.grade,
        subject: doc.subject,
        message: doc.message,
      });

      const config = getWhatsAppConfig();
      const whatsappUrl = buildWhatsAppUrl(config.cleanNumber, formattedMessage);

      res.status(201).json({
        success: true,
        message: "Inquiry saved successfully.",
        data: {
          id: doc._id,
          inquiryId,
          whatsappUrl,
          formattedMessage,
          schoolWhatsApp: config.cleanNumber,
          businessName: config.businessName,
          createdAt: doc.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/inquiries/stats
 * Admin overview KPI statistics
 */
router.get(
  "/stats",
  requireAuth,
  requirePermission(PERMISSIONS.MESSAGES_VIEW),
  async (_req, res, next) => {
    try {
      const [total, newCount, inProgressCount, resolvedCount, archivedCount] =
        await Promise.all([
          Inquiry.countDocuments({ deletedAt: null }),
          Inquiry.countDocuments({ status: "New", deletedAt: null }),
          Inquiry.countDocuments({ status: "In Progress", deletedAt: null }),
          Inquiry.countDocuments({ status: "Resolved", deletedAt: null }),
          Inquiry.countDocuments({ status: "Archived", deletedAt: null }),
        ]);

      res.json({
        success: true,
        data: {
          total,
          newCount,
          inProgressCount,
          resolvedCount,
          archivedCount,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/inquiries
 * Admin-protected list with search, filtering, and server-side pagination
 */
router.get(
  "/",
  requireAuth,
  requirePermission(PERMISSIONS.MESSAGES_VIEW),
  async (req, res, next) => {
    try {
      const {
        q,
        status,
        inquiryType,
        grade,
        page = 1,
        limit = 20,
      } = req.query;

      const filter = { deletedAt: null };

      if (status && INQUIRY_STATUSES.includes(status)) {
        filter.status = status;
      }

      if (inquiryType && INQUIRY_TYPES.includes(inquiryType)) {
        filter.inquiryType = inquiryType;
      }

      if (grade) {
        filter.grade = grade;
      }

      if (q && typeof q === "string" && q.trim()) {
        const escaped = escapeRegex(q.trim());
        filter.$or = [
          { fullName: { $regex: escaped, $options: "i" } },
          { guardianName: { $regex: escaped, $options: "i" } },
          { phone: { $regex: escaped, $options: "i" } },
          { inquiryId: { $regex: escaped, $options: "i" } },
          { subject: { $regex: escaped, $options: "i" } },
        ];
      }

      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

      const [items, total] = await Promise.all([
        Inquiry.find(filter)
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum)
          .lean(),
        Inquiry.countDocuments(filter),
      ]);

      res.json({
        success: true,
        count: items.length,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        data: items,
      });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/inquiries/:id
 * Retrieve a single inquiry record
 */
router.get(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.MESSAGES_VIEW),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const isObjectId = /^[0-9a-f]{24}$/i.test(id);
      const query = isObjectId ? { _id: id } : { inquiryId: id };

      const inquiry = await Inquiry.findOne({ ...query, deletedAt: null }).lean();
      if (!inquiry) {
        return res.status(404).json({ success: false, message: "Inquiry not found." });
      }

      res.json({ success: true, data: inquiry });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/inquiries/:id
 * Update status, assignment, or append staff note
 */
router.patch(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.MESSAGES_MANAGE),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const inquiry = await Inquiry.findById(id);
      if (!inquiry || inquiry.deletedAt) {
        return res.status(404).json({ success: false, message: "Inquiry not found." });
      }

      const { status, assignedTo, assignedToName, note } = req.body;

      if (status && INQUIRY_STATUSES.includes(status)) {
        inquiry.status = status;
      }

      if (assignedTo !== undefined) {
        inquiry.assignedTo = assignedTo || null;
        inquiry.assignedToName = assignedToName || "";
      }

      if (note && typeof note === "string" && note.trim()) {
        inquiry.notes.push({
          text: note.trim(),
          addedBy: req.user?.id || null,
          addedByName: req.user?.name || "Staff",
          addedAt: new Date(),
        });
      }

      await inquiry.save();

      await logActivity({
        req,
        action: "update",
        resource: "inquiries",
        resourceId: inquiry._id.toString(),
        resourceLabel: `${inquiry.inquiryId} - ${inquiry.fullName}`,
      });

      res.json({ success: true, message: "Inquiry updated successfully.", data: inquiry });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/inquiries/:id/handoff
 * Record that user initiated the WhatsApp Click-to-Chat handoff
 */
router.post("/:id/handoff", async (req, res, next) => {
  try {
    const { id } = req.params;
    const isObjectId = /^[0-9a-f]{24}$/i.test(id);
    const query = isObjectId ? { _id: id } : { inquiryId: id };

    await Inquiry.updateOne(query, { whatsappHandoffAt: new Date() });
    res.json({ success: true, message: "Handoff recorded." });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/inquiries/:id
 * Soft delete or remove inquiry record
 */
router.delete(
  "/:id",
  requireAuth,
  requirePermission(PERMISSIONS.MESSAGES_MANAGE),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const inquiry = await Inquiry.findById(id);
      if (!inquiry) {
        return res.status(404).json({ success: false, message: "Inquiry not found." });
      }

      inquiry.deletedAt = new Date();
      await inquiry.save();

      await logActivity({
        req,
        action: "delete",
        resource: "inquiries",
        resourceId: inquiry._id.toString(),
        resourceLabel: `${inquiry.inquiryId} - ${inquiry.fullName}`,
      });

      res.json({ success: true, message: "Inquiry deleted successfully." });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
