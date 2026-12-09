import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
  originalName: { type: String, required: true },
  filename: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true }
}, { _id: true });

const shareSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  permission: { type: String, enum: ['view', 'edit'], default: 'view' }
}, { _id: true });

const noteSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  title: { type: String, trim: true, maxlength: 200, default: 'Untitled note' },
  content: { type: String, default: '' },
  tags: [{ type: String, trim: true, maxlength: 40 }],
  attachments: [attachmentSchema],
  shares: [shareSchema]
}, { timestamps: true });

noteSchema.index({ owner: 1, updatedAt: -1 });
export default mongoose.model('Note', noteSchema);
