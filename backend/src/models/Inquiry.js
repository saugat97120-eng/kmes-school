import mongoose from "mongoose";

export const INQUIRY_TYPES = [
  "New Admission",
  "Admission Information",
  "School Fees",
  "Academic Information",
  "Examination",
  "General Inquiry",
  "Other",
];

export const INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "In Progress",
  "Resolved",
  "Archived",
];

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    addedByName: { type: String, default: "Staff" },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const inquirySchema = new mongoose.Schema(
  {
    inquiryId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    guardianName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30,
      index: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: "",
    },
    inquiryType: {
      type: String,
      required: true,
      enum: INQUIRY_TYPES,
      default: "New Admission",
    },
    grade: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    subject: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "Inquiry via Website",
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: INQUIRY_STATUSES,
      default: "New",
      index: true,
    },
    source: {
      type: String,
      default: "website_inquiry",
    },
    consent: {
      type: Boolean,
      default: true,
    },
    whatsappHandoffAt: {
      type: Date,
      default: null,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignedToName: {
      type: String,
      default: "",
    },
    notes: [noteSchema],
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// High-performance composite index for admin listing and status filtering
inquirySchema.index({ status: 1, deletedAt: 1, createdAt: -1 });

export default mongoose.model("Inquiry", inquirySchema);
