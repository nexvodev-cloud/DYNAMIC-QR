import { Router } from "express";
import QR from "../models/QRCode.js";
import Scan from "../models/Scan.js";

export const redirectRouter = Router();

redirectRouter.get("/:qrId", async (req, res, next) => {
  try {
    const item = await QR.findOne({ qrId: req.params.qrId, isActive: true }).lean();
    if (!item) return res.status(404).send("This QR code is unavailable.");
    // Best-effort analytics: do not block a valid redirect if logging fails.
    Scan.create({
      qrId: item.qrId,
      userAgent: String(req.get("user-agent") || "").slice(0, 500),
      referer: String(req.get("referer") || "").slice(0, 1000)
    }).catch(error => console.error("Scan logging failed:", error.message));
    return res.redirect(302, item.destinationUrl);
  } catch (error) { next(error); }
});
