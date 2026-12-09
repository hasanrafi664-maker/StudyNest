import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Course from './models/Course.js';
import Note from './models/Note.js';
import Task from './models/Task.js';

await connectDB();
const email = 'demo@studynest.local';
let user = await User.findOne({ email });
if (!user) user = await User.create({ name: 'StudyNest Demo', email, passwordHash: await bcrypt.hash('StudyNest@123', 12) });
let course = await Course.findOne({ owner: user._id, name: 'Software Engineering' });
if (!course) course = await Course.create({ owner: user._id, name: 'Software Engineering', semester: 'Fall 2026', description: 'CSE412 course notebook' });
let note = await Note.findOne({ owner: user._id, course: course._id, title: 'Welcome to StudyNest' });
if (!note) note = await Note.create({
  owner: user._id,
  course: course._id,
  title: 'Welcome to StudyNest',
  content: 'Use this notebook to organize your lectures.\n\nYou can write in English, Bangla, or mix both languages in the same note.\n\nExample: Software Engineering focuses on systematic software development.',
  tags: ['welcome', 'cse412']
});
const taskExists = await Task.findOne({ owner: user._id, title: 'Review project requirements' });
if (!taskExists) await Task.create({ owner: user._id, course: course._id, note: note._id, title: 'Review project requirements', kind: 'assignment', dueDate: new Date(Date.now() + 7 * 86400000) });
console.log('Demo data ready. Login: demo@studynest.local / StudyNest@123');
process.exit(0);
