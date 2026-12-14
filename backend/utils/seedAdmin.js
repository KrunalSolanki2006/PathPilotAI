import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import config from '../config/env.js';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

const seedAdmin = async () => {
  if (!config.adminEmail || !config.adminPassword) {
    console.error('[SeedAdmin] ADMIN_EMAIL and ADMIN_PASSWORD must be set in environment variables.');
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected) {
    console.error('[SeedAdmin] Failed to connect to MongoDB. Check MONGODB_URI.');
    process.exit(1);
  }

  try {
    const existing = await User.findOne({ email: config.adminEmail.toLowerCase() });
    if (existing) {
      if (existing.role === 'admin') {
        console.log(`[SeedAdmin] Admin account already exists for ${existing.email}`);
      } else {
        console.error(`[SeedAdmin] A non-admin account already exists for ${existing.email}`);
        process.exitCode = 1;
      }
      return;
    }

    const passwordHash = await bcrypt.hash(config.adminPassword, 12);
    const admin = await User.create({
      name: config.adminName,
      email: config.adminEmail.toLowerCase(),
      passwordHash,
      role: 'admin',
      status: 'active',
    });

    console.log(`[SeedAdmin] Created initial admin account: ${admin.email}`);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin().catch((err) => {
  console.error('[SeedAdmin] Unexpected error:', err);
  process.exit(1);
});
