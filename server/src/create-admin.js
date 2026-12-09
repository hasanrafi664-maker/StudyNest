import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';

const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SUPER_ADMIN_PASSWORD;
const name = process.env.SUPER_ADMIN_NAME?.trim() || 'StudyNest Super Admin';

if (!email || !password) {
  console.error('Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD in server/.env before running npm run admin:create.');
  process.exit(1);
}
if (password.length < 12) {
  console.error('SUPER_ADMIN_PASSWORD must contain at least 12 characters.');
  process.exit(1);
}

try {
  await connectDB();
  const existing = await User.findOne({ email });
  if (existing) {
    console.error('An account with this email already exists. For safety, this script will not promote or overwrite an existing account. Choose a new admin email.');
    process.exitCode = 1;
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ name, email, passwordHash, role: 'admin', status: 'active' });
    console.log(`Super Admin created successfully for ${email}. Remove SUPER_ADMIN_PASSWORD from server/.env after creation.`);
  }
} catch (error) {
  console.error('Unable to create Super Admin:', error.message);
  process.exitCode = 1;
} finally {
  const mongoose = await import('mongoose');
  await mongoose.default.disconnect().catch(() => {});
}
