import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Note from '../models/Note.js';
import Task from '../models/Task.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();
const uploadDir = path.resolve(process.cwd(), 'uploads');
router.use(requireAuth, requireAdmin);

router.get('/overview', async (req, res, next) => {
  try {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [students, suspendedStudents, admins, courses, notes, tasks, newStudents, recentUsers] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', status: 'suspended' }),
      User.countDocuments({ role: 'admin' }),
      Course.countDocuments(), Note.countDocuments(), Task.countDocuments(),
      User.countDocuments({ role: 'student', createdAt: { $gte: since } }),
      User.find({ role: 'student' }).select('name email role status createdAt').sort({ createdAt: -1 }).limit(6).lean()
    ]);
    res.json({ stats: { students, suspendedStudents, admins, courses, notes, tasks, newStudents }, recentUsers });
  } catch (error) { next(error); }
});

router.get('/users', async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(5, Number.parseInt(req.query.limit, 10) || 10));
    const filter = { role: 'student' };
    if (['active', 'suspended'].includes(req.query.status)) filter.status = req.query.status;
    if (req.query.q?.trim()) {
      const escaped = req.query.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [{ name: new RegExp(escaped, 'i') }, { email: new RegExp(escaped, 'i') }];
    }
    const [users, total] = await Promise.all([
      User.find(filter).select('name email role status createdAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter)
    ]);
    res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

router.patch('/users/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user ID.' });
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) return res.status(400).json({ message: 'Status must be active or suspended.' });
    const target = await User.findById(req.params.id);
    if (!target || target.role !== 'student') return res.status(404).json({ message: 'Student account not found.' });
    if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot change your own account status here.' });
    target.status = status;
    await target.save();
    res.json({ message: `Student account ${status}.`, user: { id: target._id, name: target.name, email: target.email, status: target.status } });
  } catch (error) { next(error); }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid user ID.' });
    const target = await User.findById(req.params.id);
    if (!target || target.role !== 'student') return res.status(404).json({ message: 'Student account not found.' });
    if (String(target._id) === String(req.user._id)) return res.status(400).json({ message: 'You cannot delete your own account here.' });

    const ownedNotes = await Note.find({ owner: target._id }).select('attachments').lean();
    for (const note of ownedNotes) {
      for (const attachment of note.attachments || []) fs.rm(path.join(uploadDir, attachment.filename), { force: true }, () => { });
    }
    await Promise.all([
      Note.deleteMany({ owner: target._id }),
      Task.deleteMany({ owner: target._id }),
      Course.deleteMany({ owner: target._id }),
      Note.updateMany({ 'shares.user': target._id }, { $pull: { shares: { user: target._id } } })
    ]);
    await target.deleteOne();
    res.json({ message: `Account for ${target.email} has been deleted.` });
  } catch (error) { next(error); }
});

router.get('/courses', async (req, res, next) => {
  try {
    const courses = await Course.find().populate('owner', 'name email').sort({ createdAt: -1 }).limit(100).lean();
    res.json({ courses });
  } catch (error) { next(error); }
});

router.get('/notes', async (req, res, next) => {
  try {
    const notes = await Note.find().select('title owner course createdAt updatedAt').populate('owner', 'name email').populate('course', 'name semester').sort({ updatedAt: -1 }).limit(100).lean();
    res.json({ notes });
  } catch (error) { next(error); }
});

export default router;