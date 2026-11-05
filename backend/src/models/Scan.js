import mongoose from "mongoose";

const scanSchema = new mongoose.Schema({
  qrId: { type: String, required: true, index: true },
  scannedAt: { type: Date, default: Date.now, index: true },
  userAgent: { type: String, maxlength: 500 },
  referer: { type: String, maxlength: 1000 }
});
export default mongoose.model("Scan", scanSchema);
