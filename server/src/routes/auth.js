import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/auth.js";

const router = Router();
const makeToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const safeUser = user => ({
  id: user._id, name: user.name, email: user.email,
  department: user.department, semester: user.semester, role: user.role
});

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, department, semester } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ message: "Password must contain at least 8 characters." });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "This email is already registered." });
    const hashed = await bcrypt.hash(password, 12);
    const isAdmin = normalizedEmail === (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
    const user = await User.create({
      name: name.trim(), email: normalizedEmail, password: hashed,
      department: department || "General", semester: semester || "Not specified",
      role: isAdmin ? "admin" : "student"
    });
    res.status(201).json({ token: makeToken(user._id), user: safeUser(user) });
  } catch (err) { next(err); }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
      return res.status(401).json({ message: "Invalid email or password." });
    res.json({ token: makeToken(user._id), user: safeUser(user) });
  } catch (err) { next(err); }
});

router.get("/me", protect, (req, res) => res.json({ user: safeUser(req.user) }));

router.patch("/me", protect, async (req, res, next) => {
  try {
    const { name, department, semester } = req.body;
    if (name !== undefined) req.user.name = name.trim();
    if (department !== undefined) req.user.department = department.trim();
    if (semester !== undefined) req.user.semester = semester.trim();
    await req.user.save();
    res.json({ user: safeUser(req.user) });
  } catch (err) { next(err); }
});

export default router;
