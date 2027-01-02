const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const Alumni = require('../models/Alumni');
const { CURRENT_ALUMNI_SEED, toAlumniDocument } = require('../data/currentAlumniSeed');
const { isCloudinaryConfigured, uploadBufferImage } = require('../utils/alumniUpload');

const ASSETS_ROOT = path.resolve(__dirname, '..', '..', 'frontend', 'src', 'assets');
const ALUMNI_ASSET_FOLDER = 'Aarogya/alumni';

const mimeFromFilename = (fileName) => {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  return 'image/webp';
};

const seedAlumni = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured.');
  }

  const forceUpdate = process.argv.includes('--force');
  const cloudinaryReady = isCloudinaryConfigured();

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  console.log('MongoDB connected for alumni seeding.');
  if (cloudinaryReady) {
    console.log('Cloudinary detected — uploading latest local alumni photos to Aarogya/alumni.');
  } else {
    console.log('Cloudinary not set — reusing existing Cloudinary URLs from team assets.');
  }

  let insertedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (let index = 0; index < CURRENT_ALUMNI_SEED.length; index += 1) {
    const entry = CURRENT_ALUMNI_SEED[index];
    const email = entry.email.trim().toLowerCase();
    const existing = await Alumni.findOne({ email }).select('_id profileImage').lean();

    if (existing && !forceUpdate) {
      skippedCount += 1;
      console.log(`Skipped (already exists): ${entry.fullName}`);
      continue;
    }

    let profileImage = entry.fallbackCloudinaryUrl;
    if (cloudinaryReady && entry.localFile) {
      const filePath = path.join(ASSETS_ROOT, entry.localFile);
      if (fs.existsSync(filePath)) {
        const buffer = fs.readFileSync(filePath);
        const uploaded = await uploadBufferImage(
          {
            buffer,
            mimetype: mimeFromFilename(entry.localFile),
            originalname: path.basename(entry.localFile),
          },
          { assetFolder: ALUMNI_ASSET_FOLDER, returnFullResult: true }
        );
        profileImage = uploaded.secure_url;
      }
    }

    const doc = toAlumniDocument(entry, index, profileImage);

    if (existing && forceUpdate) {
      await Alumni.updateOne({ _id: existing._id }, { $set: doc }, { runValidators: true });
      updatedCount += 1;
      console.log(`Updated: ${entry.fullName} (${entry.currentCompany})`);
    } else {
      await Alumni.findOneAndUpdate(
        { email },
        { $setOnInsert: doc },
        { returnDocument: 'after', upsert: true, runValidators: true }
      );
      insertedCount += 1;
      console.log(`Added: ${entry.fullName} (${entry.currentCompany})`);
    }
  }

  const totalInDb = await Alumni.countDocuments({ isDemo: { $ne: true } });
  console.log(
    `Alumni seed complete! Added: ${insertedCount}, Updated: ${updatedCount}, Skipped: ${skippedCount}, Total in DB: ${totalInDb}`
  );

  await mongoose.disconnect();
};

seedAlumni().catch(async (error) => {
  console.error('Alumni seed failed:', error.message || error);
  await mongoose.disconnect().catch(() => {});
  process.exitCode = 1;
});
