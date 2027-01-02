const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
require('dotenv').config();
const Admin = require('../models/Admin');
const { hashPassword } = require('../utils/password');

const mongoUri = process.env.MONGO_URI;
const email = (process.env.ADMIN_EMAIL || 'aarogyaclub@nitj.ac.in').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('ADMIN_EMAIL must be a valid email address.');
}

if (!password || password.length < 8) {
  throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
}

const seedAdmin = async () => {
  await mongoose.connect(mongoUri);

  const admin = await Admin.findOneAndUpdate(
    { email },
    {
      $set: {
        email,
        passwordHash: hashPassword(password),
        role: 'admin',
        isActive: true,
      },
    },
    { new: true, upsert: true, runValidators: true }
  );

  console.log(`Admin account ready: ${admin.email}`);
  await mongoose.disconnect();
};

seedAdmin().catch(async (error) => {
  console.error('Admin seed failed:', error.message);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
