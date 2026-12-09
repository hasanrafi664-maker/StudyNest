import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  note: { type: mongoose.Schema.Types.ObjectId, ref: 'Note', default: null },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  kind: { type: String, enum: ['assignment', 'exam', 'other'], default: 'assignment' },
  dueDate: { type: Date, required: true },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

taskSchema.index({ owner: 1, dueDate: 1 });
export default mongoose.model('Task', taskSchema);
