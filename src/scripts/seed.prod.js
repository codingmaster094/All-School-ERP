import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { School } from '../models/School.js';
import { User } from '../models/User.js';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function seedProd() {
  loadEnvLocal();
  const MONGODB_URI = process.env.MONGODB_URI;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!MONGODB_URI) throw new Error('MONGODB_URI is required');
  if (!adminPassword || adminPassword.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD (min 8 chars) is required for production seed');
  }

  await mongoose.connect(MONGODB_URI, { bufferCommands: false });

  const school = await School.findOneAndUpdate(
    { code: 'VIDYA-001' },
    { code: 'VIDYA-001', name: 'VidyaERP Public School', status: 'Active' },
    { upsert: true, returnDocument: 'after' }
  );

  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await User.findOneAndUpdate(
    { schoolId: school._id, loginId: 'ADM-1001' },
    {
      schoolId: school._id,
      loginId: 'ADM-1001',
      passwordHash,
      role: 'admin',
      mustChangePassword: true,
      status: 'Active',
    },
    { upsert: true, returnDocument: 'after' }
  );

  console.log('Production seed completed: 1 school, 1 admin (ADM-1001).');
  await mongoose.disconnect();
}

seedProd().catch((err) => {
  console.error('Production seed failed:', err.message);
  process.exit(1);
});
