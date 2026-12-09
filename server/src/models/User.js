import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  // Public registration never accepts this field; new accounts are always students.
  role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
