import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import Note from "../models/Note.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, "../../uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const allowed = new Set([".pdf", ".doc", ".docx", ".ppt", ".pptx"]);
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) =>
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`)
});

const upload = multer({
  storage,
  limits: { fileSize: (Number(process.env.MAX_FILE_SIZE_MB) || 15) * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    allowed.has(path.extname(file.originalname).toLowerCase())
      ? cb(null, true)
      : cb(new Error("Only PDF, DOC, DOCX, PPT and PPTX files are allowed."))
});

const serialize = note => ({
  ...note.toObject(),
  fileUrl: `/uploads/${path.basename(note.filePath)}`
});

router.get("/", async (req, res, next) => {
  try {
    const { search = "", subject = "", semester = "", department = "", mine = "" } = req.query;
    const filter = {};

    if (search.trim()) {
      filter.$or = [
        { title: { $regex: search.trim(), $options: "i" } },
        { subject: { $regex: search.trim(), $options: "i" } },
        { description: { $regex: search.trim(), $options: "i" } }
      ];
    }
    if (subject) filter.subject = subject;
    if (semester) filter.semester = semester;
    if (department) filter.department = department;

    if (mine === "true") {
      if (!req.headers.authorization?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Please log in." });
      }
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      filter.uploadedBy = decoded.id;
    } else {
      // Only verified notes appear in the public feed
      filter.status = "verified";
    }

    const notes = await Note.find(filter)
      .populate("uploadedBy", "name department")
      .sort({ createdAt: -1 })
      .limit(200);

    res.json({ notes: notes.map(serialize) });
  } catch (err) {
    next(err);
  }
});

router.get("/admin/all", protect, adminOnly, async (_req, res, next) => {
  try {
    const notes = await Note.find()
      .populate("uploadedBy", "name email")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });
    res.json({ notes: notes.map(serialize) });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/review", protect, adminOnly, async (req, res, next) => {
  try {
    const { status, reviewNote = "" } = req.body;
    if (!["verified", "flagged"].includes(status)) {
      return res.status(400).json({ message: "Status must be 'verified' or 'flagged'." });
    }
    if (status === "flagged" && !reviewNote.trim()) {
      return res.status(400).json({ message: "Please provide a reason when flagging a note." });
    }

    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });

    note.status = status;
    note.reviewNote = status === "flagged" ? reviewNote.trim() : "";
    note.reviewedBy = req.user._id;
    note.reviewedAt = new Date();
    await note.save();

    const populated = await note.populate("uploadedBy", "name department");
    res.json({ note: serialize(populated) });
  } catch (err) {
    next(err);
  }
});

router.post("/", protect, (req, res, next) => {
  upload.single("file")(req, res, async err => {
    if (err) return res.status(400).json({ message: err.message });
    try {
      if (!req.file) return res.status(400).json({ message: "Please choose a notes file." });

      const { title, subject, description, semester, department } = req.body;
      if (!title?.trim() || !subject?.trim() || !semester?.trim()) {
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ message: "Title, subject and semester are required." });
      }

      const note = await Note.create({
        title: title.trim(),
        subject: subject.trim(),
        description: description || "",
        semester: semester.trim(),
        department: department || req.user.department || "General",
        status: "pending",
        reviewNote: "",
        fileName: req.file.filename,
        originalName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        uploadedBy: req.user._id
      });

      const populated = await note.populate("uploadedBy", "name department");
      res.status(201).json({ note: serialize(populated) });
    } catch (e) {
      next(e);
    }
  });
});

router.get("/:id/download", async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note || !fs.existsSync(note.filePath)) return res.status(404).json({ message: "File not found." });
    note.downloads += 1;
    await note.save();
    res.download(note.filePath, note.originalName);
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", protect, async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: "Note not found." });
    if (note.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own notes." });
    }
    if (fs.existsSync(note.filePath)) fs.unlinkSync(note.filePath);
    await note.deleteOne();
    res.json({ message: "Note deleted successfully." });
  } catch (err) {
    next(err);
  }
});

export default router;