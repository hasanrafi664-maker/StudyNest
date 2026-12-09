import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  semester: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 500, default: '' }
}, { timestamps: true });

courseSchema.index({ owner: 1, semester: 1, name: 1 });
export default mongoose.model('Course', courseSchema);
