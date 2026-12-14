import { Router } from "express";
import { nanoid } from "nanoid";
import QRCode from "qrcode";
import { z } from "zod";
import QR from "../models/QRCode.js";
import Scan from "../models/Scan.js";
import { requireAuth } from "../middleware/auth.js";
import { validateDestination } from "../utils/urls.js";

export const qrRouter = Router();
qrRouter.use(requireAuth);

const createSchema = z.object({
  title: z.string().trim().min(1).max(100),
  type: z.enum(["url", "google-review", "whatsapp", "custom"]).default("url"),
  destinationUrl: z.string().min(8).max(2048)
});

qrRouter.get("/", async (req, res, next) => {
  try {
    const items = await QR.find({ ownerId: req.userId }).sort({ createdAt: -1 }).lean();
    const ids = items.map(x => x.qrId);
    const counts = await Scan.aggregate([{ $match: { qrId: { $in: ids } } }, { $group: { _id: "$qrId", count: { $sum: 1 } } }]);
    const countMap = Object.fromEntries(counts.map(x => [x._id, x.count]));
    res.json({ success: true, data: items.map(x => ({ ...x, totalScans: countMap[x.qrId] || 0 })) });
  } catch (error) { next(error); }
});

qrRouter.post("/", async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0].message });
    if (!validateDestination(parsed.data.destinationUrl)) return res.status(400).json({ success: false, message: "Destination must be a valid http or https URL." });
    const item = await QR.create({ ...parsed.data, ownerId: req.userId, qrId: nanoid(10) });
    const publicBase = (process.env.PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
    const shortUrl = `${publicBase}/q/${item.qrId}`;
    const image = await QRCode.toDataURL(shortUrl, { errorCorrectionLevel: "H", margin: 2, width: 480 });
    res.status(201).json({ success: true, data: { ...item.toObject(), shortUrl, image } });
  } catch (error) { next(error); }
});

qrRouter.patch("/:id", async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.title !== undefined) {
      if (typeof req.body.title !== "string" || !req.body.title.trim() || req.body.title.length > 100) return res.status(400).json({ success: false, message: "Invalid title." });
      updates.title = req.body.title.trim();
    }
    if (req.body.destinationUrl !== undefined) {
      if (!validateDestination(req.body.destinationUrl)) return res.status(400).json({ success: false, message: "Destination must be a valid http or https URL." });
      updates.destinationUrl = req.body.destinationUrl;
    }
    if (req.body.isActive !== undefined) {
      if (typeof req.body.isActive !== "boolean") return res.status(400).json({ success: false, message: "Invalid active status." });
      updates.isActive = req.body.isActive;
    }
    const item = await QR.findOneAndUpdate({ _id: req.params.id, ownerId: req.userId }, { $set: updates },{ returnDocument: 'after', runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: "QR not found." });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
});

qrRouter.get("/:id/analytics", async (req, res, next) => {
  try {
    const item = await QR.findOne({ _id: req.params.id, ownerId: req.userId });
    if (!item) return res.status(404).json({ success: false, message: "QR not found." });
    const [total, recent] = await Promise.all([
      Scan.countDocuments({ qrId: item.qrId }),
      Scan.find({ qrId: item.qrId }).sort({ scannedAt: -1 }).limit(20).select("scannedAt userAgent referer").lean()
    ]);
    res.json({ success: true, data: { totalScans: total, recent } });
  } catch (error) { next(error); }
});
