const multer = require('multer');
const cloudinary = require('../cloudinary');

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_GALLERY_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_REGEX = /^image\/(jpeg|jpg|png|webp)$/;

const createUploadMiddleware = (maxBytes) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, callback) => {
      if (!ALLOWED_MIME_REGEX.test(file.mimetype)) {
        const error = new Error('Only JPG, PNG, and WebP images are allowed.');
        error.statusCode = 400;
        return callback(error);
      }
      return callback(null, true);
    },
  });

const handleMulterUpload = (middleware, maxMbLabel = '5 MB') => (req, res, next) => {
  middleware(req, res, (err) => {
    if (!err) return next();
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: `Each image must be ${maxMbLabel} or smaller.` });
    }
    return res.status(err.statusCode || 400).json({ message: err.message || 'Invalid image upload.' });
  });
};

const detectImageSignature = (buffer) => {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
};

const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_URL?.trim() ||
      (process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
        process.env.CLOUDINARY_API_KEY?.trim() &&
        process.env.CLOUDINARY_API_SECRET?.trim())
  );

const streamToCloudinary = (buffer, options) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(buffer);
  });

const uploadBufferImage = async (file, folderOrOptions = 'alumni') => {
  if (!file || !file.buffer) {
    const error = new Error('Please choose an image file to upload.');
    error.statusCode = 400;
    throw error;
  }

  const signature = detectImageSignature(file.buffer);
  if (!signature) {
    const error = new Error('Uploaded file is not a valid JPG, PNG, or WebP image.');
    error.statusCode = 400;
    throw error;
  }

  if (!isCloudinaryConfigured()) {
    const error = new Error(
      'Cloudinary is not configured yet. Please add your Cloudinary credentials on the backend before uploading images.'
    );
    error.statusCode = 503;
    throw error;
  }

  const opts = typeof folderOrOptions === 'string' ? { folder: folderOrOptions } : folderOrOptions || {};
  let targetAssetFolder = '';

  if (opts.assetFolder) {
    targetAssetFolder = String(opts.assetFolder)
      .split('/')
      .map((part) => part.trim())
      .filter((part) => part && part !== '.' && part !== '..')
      .join('/');
  } else {
    const safeSubFolder = String(opts.folder || 'alumni').replace(/[^a-zA-Z0-9_-]/g, '') || 'alumni';
    targetAssetFolder = `Aarogya/${safeSubFolder}`;
  }

  let result;
  try {
    result = await streamToCloudinary(file.buffer, {
      asset_folder: targetAssetFolder,
      resource_type: 'image',
    });
  } catch (err) {
    // Fallback cleanly for legacy Cloudinary Fixed Folder Mode accounts
    if (/asset_folder/i.test(err?.message || '')) {
      result = await streamToCloudinary(file.buffer, {
        folder: targetAssetFolder,
        resource_type: 'image',
      });
    } else {
      throw err;
    }
  }

  return opts.returnFullResult ? result : result.secure_url;
};

const alumniUpload = createUploadMiddleware(MAX_IMAGE_BYTES);
const galleryUpload = createUploadMiddleware(MAX_GALLERY_IMAGE_BYTES);

module.exports = {
  MAX_IMAGE_BYTES,
  MAX_GALLERY_IMAGE_BYTES,
  isCloudinaryConfigured,
  uploadSingleImage: handleMulterUpload(alumniUpload.single('image'), '5 MB'),
  uploadProfileImageOptional: handleMulterUpload(alumniUpload.single('profileImageFile'), '5 MB'),
  uploadMultipleImages: handleMulterUpload(alumniUpload.array('images', 8), '5 MB'),
  uploadGalleryImages: handleMulterUpload(galleryUpload.array('images', 20), '10 MB'),
  uploadPosterImage: handleMulterUpload(galleryUpload.single('poster'), '10 MB'),
  detectImageSignature,
  uploadBufferImage,
};
