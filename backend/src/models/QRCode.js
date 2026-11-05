import mongoose from "mongoose";

const qrSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  qrId: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: ["url", "google-review", "whatsapp", "custom"], default: "url" },
  destinationUrl: { type: String, required: true, maxlength: 2048 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model("QRCode", qrSchema);
