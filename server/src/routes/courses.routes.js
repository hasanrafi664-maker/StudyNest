import { Router } from 'express';
import Course from '../models/Course.js';
import Note from '../models/Note.js';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try { res.json({ courses: await Course.find({ owner: req.user._id }).sort({ updatedAt: -1 }) }); }
  catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, semester, description = '' } = req.body;
    if (!name?.trim() || !semester?.trim()) return res.status(400).json({ message: 'Course name and semester are required.' });
    const course = await Course.create({ owner: req.user._id, name: name.trim(), semester: semester.trim(), description });
    res.status(201).json({ course });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const course = await Course.findOne({ _id: req.params.id, owner: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json({ course });
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const updates = {};
    for (const key of ['name', 'semester', 'description']) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const course = await Course.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, updates, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    res.json({ course });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const course = await Course.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    await Note.deleteMany({ course: course._id, owner: req.user._id });
    await Task.deleteMany({ course: course._id, owner: req.user._id });
    res.json({ message: 'Course and its notes/tasks were deleted.' });
  } catch (error) { next(error); }
});

export default router;
