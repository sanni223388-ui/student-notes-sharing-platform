import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  department: { type: String, default: "General", trim: true },
  semester: { type: String, default: "Not specified" },
  role: { type: String, enum: ["student", "admin"], default: "student" }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
