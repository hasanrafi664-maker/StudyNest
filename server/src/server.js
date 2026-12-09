import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import User from './models/User.js';

const port = process.env.PORT || 5000;

connectDB()
  .then(async () => {
    // Safe one-time compatibility migration: existing accounts remain students and active.
    await User.updateMany({ role: { $exists: false } }, { $set: { role: 'student' } });
    await User.updateMany({ status: { $exists: false } }, { $set: { status: 'active' } });
    app.listen(port, () => console.log(`StudyNest API listening on port ${port}`));
  })
  .catch(error => {
    console.error('Unable to start StudyNest API:', error.message);
    process.exit(1);
  });
