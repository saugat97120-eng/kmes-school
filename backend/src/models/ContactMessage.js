import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, default: "", trim: true, maxlength: 254 },
    trackingId: { type: String, unique: true, sparse: true },
    phone: { type: String, trim: true, maxlength: 30 },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 5000 },
    read: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

contactMessageSchema.index({ archived: 1, read: 1, createdAt: -1 });

export default mongoose.model("ContactMessage", contactMessageSchema);
