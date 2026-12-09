import { Router } from 'express';
import Course from '../models/Course.js';
import Note from '../models/Note.js';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = { owner: req.user._id };
    if (req.query.courseId) filter.course = req.query.courseId;
    const tasks = await Task.find(filter).populate('course', 'name semester').populate('note', 'title').sort({ completed: 1, dueDate: 1 });
    res.json({ tasks });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, courseId, noteId = null, dueDate, kind = 'assignment' } = req.body;
    if (!title?.trim() || !courseId || !dueDate) return res.status(400).json({ message: 'Title, course and due date are required.' });
    const course = await Course.findOne({ _id: courseId, owner: req.user._id });
    if (!course) return res.status(404).json({ message: 'Course not found.' });
    if (noteId) {
      const note = await Note.findOne({ _id: noteId, owner: req.user._id, course: courseId });
      if (!note) return res.status(400).json({ message: 'The selected note is not in this course.' });
    }
    const task = await Task.create({ owner: req.user._id, course: courseId, note: noteId, title: title.trim(), dueDate, kind });
    res.status(201).json({ task: await task.populate('course', 'name semester') });
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const updates = {};
    for (const key of ['title', 'dueDate', 'kind', 'completed']) if (req.body[key] !== undefined) updates[key] = req.body[key];
    const task = await Task.findOneAndUpdate({ _id: req.params.id, owner: req.user._id }, updates, { new: true, runValidators: true }).populate('course', 'name semester').populate('note', 'title');
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task deleted.' });
  } catch (error) { next(error); }
});

export default router;
