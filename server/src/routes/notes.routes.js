import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import Course from '../models/Course.js';
import Note from '../models/Note.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
const uploadDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});
const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const upload = multer({
  storage,
  limits: { fileSize: (Number(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024 },
  fileFilter: (req, file, cb) => allowedTypes.includes(file.mimetype) ? cb(null, true) : cb(new Error('Unsupported file type'))
});

async function findAccessibleNote(noteId, userId) {
  return Note.findOne({ _id: noteId, $or: [{ owner: userId }, { 'shares.user': userId }] })
    .populate('course', 'name semester')
    .populate('owner', 'name email')
    .populate('shares.user', 'name email');
}
function isOwner(note, userId) { return String(note.owner?._id || note.owner) === String(userId); }
function canEdit(note, userId) {
  if (isOwner(note, userId)) return true;
  const share = note.shares.find(item => String(item.user?._id || item.user) === String(userId));
  return share?.permission === 'edit';
}

router.get('/', async (req, res, next) => {
  try {
    const filter = { $or: [{ owner: req.user._id }, { 'shares.user': req.user._id }] };
    if (req.query.courseId) filter.course = req.query.courseId;
    if (req.query.tag) filter.tags = req.query.tag;
    if (req.query.updatedFrom || req.query.updatedTo) {
      filter.updatedAt = {};
      if (req.query.updatedFrom) filter.updatedAt.$gte = new Date(`${req.query.updatedFrom}T00:00:00.000Z`);
      if (req.query.updatedTo) filter.updatedAt.$lte = new Date(`${req.query.updatedTo}T23:59:59.999Z`);
    }
    if (req.query.q?.trim()) {
      const expression = new RegExp(req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$and = [{ $or: [{ title: expression }, { content: expression }] }];
    }
    const notes = await Note.find(filter).populate('course', 'name semester').populate('owner', 'name email').sort({ updatedAt: -1 });
    res.json({ notes });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { courseId, title = 'Untitled note' } = req.body;
    const course = await Course.findOne({ _id: courseId, owner: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    const note = await Note.create({ owner: req.user._id, course: course._id, title });
    res.status(201).json({ note: await findAccessibleNote(note._id, req.user._id) });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user._id);
    if (!note) return res.status(404).json({ message: 'Note not found or you do not have access.' });
    res.json({ note });
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user._id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    if (!canEdit(note, req.user._id)) return res.status(403).json({ message: 'This note is shared as view-only.' });
    for (const key of ['title', 'content', 'tags']) if (req.body[key] !== undefined) note[key] = req.body[key];
    await note.save();
    res.json({ note: await findAccessibleNote(note._id, req.user._id) });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, owner: req.user._id });
    if (!note) return res.status(404).json({ message: 'Only the note owner can delete this note.' });
    for (const attachment of note.attachments) fs.rm(path.join(uploadDir, attachment.filename), { force: true }, () => {});
    await note.deleteOne();
    res.json({ message: 'Note deleted.' });
  } catch (error) { next(error); }
});

router.post('/:id/share', async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, owner: req.user._id });
    if (!note) return res.status(404).json({ message: 'Only the note owner can manage sharing.' });
    const { email, permission = 'view' } = req.body;
    if (!email?.trim() || !['view', 'edit'].includes(permission)) return res.status(400).json({ message: 'Enter an email and a valid permission.' });
    const recipient = await User.findOne({ email: email.trim().toLowerCase() });
    if (!recipient) return res.status(404).json({ message: 'No StudyNest account exists for that email yet.' });
    if (String(recipient._id) === String(req.user._id)) return res.status(400).json({ message: 'You already own this note.' });
    const existing = note.shares.find(item => String(item.user) === String(recipient._id));
    if (existing) existing.permission = permission;
    else note.shares.push({ user: recipient._id, permission });
    await note.save();
    res.json({ note: await findAccessibleNote(note._id, req.user._id) });
  } catch (error) { next(error); }
});

router.delete('/:id/share/:userId', async (req, res, next) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, owner: req.user._id });
    if (!note) return res.status(404).json({ message: 'Only the note owner can manage sharing.' });
    note.shares = note.shares.filter(item => String(item.user) !== String(req.params.userId));
    await note.save();
    res.json({ note: await findAccessibleNote(note._id, req.user._id) });
  } catch (error) { next(error); }
});

router.post('/:id/attachments', upload.single('file'), async (req, res, next) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user._id);
    if (!note) { if (req.file) fs.rm(req.file.path, { force: true }, () => {}); return res.status(404).json({ message: 'Note not found.' }); }
    if (!canEdit(note, req.user._id)) { if (req.file) fs.rm(req.file.path, { force: true }, () => {}); return res.status(403).json({ message: 'You cannot attach files to a view-only note.' }); }
    if (!req.file) return res.status(400).json({ message: 'Choose a PDF or image file.' });
    note.attachments.push({ originalName: req.file.originalname, filename: req.file.filename, mimeType: req.file.mimetype, size: req.file.size });
    await note.save();
    res.status(201).json({ note: await findAccessibleNote(note._id, req.user._id) });
  } catch (error) { next(error); }
});

router.get('/:id/attachments/:filename', async (req, res, next) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user._id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    const attachment = note.attachments.find(item => item.filename === path.basename(req.params.filename));
    if (!attachment) return res.status(404).json({ message: 'Attachment not found.' });
    res.type(attachment.mimeType).sendFile(path.join(uploadDir, attachment.filename));
  } catch (error) { next(error); }
});

router.delete('/:id/attachments/:attachmentId', async (req, res, next) => {
  try {
    const note = await findAccessibleNote(req.params.id, req.user._id);
    if (!note) return res.status(404).json({ message: 'Note not found.' });
    if (!canEdit(note, req.user._id)) return res.status(403).json({ message: 'You cannot remove attachments from this note.' });
    const attachment = note.attachments.id(req.params.attachmentId);
    if (!attachment) return res.status(404).json({ message: 'Attachment not found.' });
    fs.rm(path.join(uploadDir, attachment.filename), { force: true }, () => {});
    attachment.deleteOne();
    await note.save();
    res.json({ note: await findAccessibleNote(note._id, req.user._id) });
  } catch (error) { next(error); }
});

export default router;
