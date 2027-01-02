const mongoose = require('mongoose');
const Popup = require('../models/Popup');
const cloudinary = require('../cloudinary');
const { isCloudinaryConfigured, uploadBufferImage } = require('../utils/alumniUpload');
const {
  sanitizeText,
  parseBoolean,
  isValidHttpUrl,
  isValidImageOrHttpUrl,
} = require('../utils/alumniValidation');

const isValidPopupLinkUrl = (value) => {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  return isValidHttpUrl(value);
};

const normalizePopupPayload = (body = {}, { partial = false } = {}) => {
  const result = {};
  const textFields = [
    ['title', 160],
    ['badge', 60],
    ['text', 2000],
    ['posterUrl', 1000],
    ['posterPublicId', 300],
    ['linkUrl', 1000],
    ['linkLabel', 60],
  ];

  textFields.forEach(([field, maxLength]) => {
    if (!partial || body[field] !== undefined) {
      result[field] = sanitizeText(body[field], maxLength) || '';
    }
  });

  if (result.linkUrl && !result.linkLabel && (!partial || body.linkLabel !== undefined)) {
    result.linkLabel = 'Learn More';
  }

  if (!partial || body.isActive !== undefined) {
    result.isActive = parseBoolean(body.isActive, false);
  }

  return result;
};

const validatePopupPayload = (data) => {
  const errors = [];
  if (!data.title && !data.text && !data.posterUrl) {
    errors.push('Please provide at least a title, message text, or poster image.');
  }
  if (!isValidImageOrHttpUrl(data.posterUrl)) {
    errors.push('Poster image must be a valid Cloudinary upload or HTTP(S) URL.');
  }
  if (!isValidPopupLinkUrl(data.linkUrl)) {
    errors.push('Link URL must start with /, http://, or https://.');
  }
  return errors;
};

const findOtherActivePopup = async (excludeId = null) => {
  const filter = { isActive: true };
  if (excludeId) filter._id = { $ne: excludeId };
  return Popup.findOne(filter).select('_id title').lean();
};

const activeConflictMessage = (existing) =>
  `"${existing?.title || 'Poster Announcement'}" is already active. Please deactivate it first before activating another popup.`;

const cleanupCloudinaryPoster = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    const resource = await cloudinary.api.resource(publicId, { resource_type: 'image' });
    const folderPath = resource?.asset_folder || resource?.folder || '';
    if (folderPath === 'Aarogya/popup' || publicId.startsWith('Aarogya/popup')) {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
    }
  } catch {
    // Ignore missing or external assets
  }
};

const handleError = (res, error) => {
  console.error('Popup API error:', error);
  if (error?.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(error.errors)
        .map((item) => item.message)
        .join(' '),
    });
  }
  if (error?.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Unable to process popup request right now.' });
};

const getActivePopup = async (_req, res) => {
  try {
    const doc = await Popup.findOne({ isActive: true })
      .sort({ updatedAt: -1 })
      .select('_id title badge text posterUrl linkUrl linkLabel updatedAt')
      .lean();
    return res.json({ popup: doc || null });
  } catch (error) {
    return handleError(res, error);
  }
};

const getAdminPopups = async (_req, res) => {
  try {
    const items = await Popup.find()
      .sort({ isActive: -1, updatedAt: -1 })
      .select('-__v')
      .lean();
    const activeCount = items.filter((item) => item.isActive).length;
    return res.json({
      items,
      cloudinaryConfigured: isCloudinaryConfigured(),
      summary: {
        total: items.length,
        active: activeCount,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createAdminPopup = async (req, res) => {
  try {
    const payload = normalizePopupPayload(req.body, { partial: false });
    if (!payload.linkLabel && payload.linkUrl) payload.linkLabel = 'Learn More';
    const errors = validatePopupPayload(payload);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    if (payload.isActive) {
      const existingActive = await findOtherActivePopup();
      if (existingActive) {
        return res.status(409).json({
          message: activeConflictMessage(existingActive),
          activePopupId: existingActive._id,
        });
      }
    }

    const created = await Popup.create(payload);
    return res.status(201).json({ item: created.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAdminPopup = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Popup entry not found.' });
    }
    const current = await Popup.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: 'Popup entry not found.' });
    }

    const previousPublicId = current.posterPublicId;
    const patch = normalizePopupPayload(req.body, { partial: true });
    const merged = { ...current.toObject(), ...patch };
    if (merged.linkUrl && !merged.linkLabel) merged.linkLabel = 'Learn More';

    const errors = validatePopupPayload(merged);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    if (merged.isActive) {
      const existingActive = await findOtherActivePopup(current._id);
      if (existingActive) {
        return res.status(409).json({
          message: activeConflictMessage(existingActive),
          activePopupId: existingActive._id,
        });
      }
    }

    Object.assign(current, patch);
    if (current.linkUrl && !current.linkLabel) current.linkLabel = 'Learn More';
    await current.save();

    if (previousPublicId && previousPublicId !== current.posterPublicId) {
      await cleanupCloudinaryPoster(previousPublicId);
    }

    return res.json({ item: current.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const toggleAdminPopupActive = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Popup entry not found.' });
    }
    const nextActive = req.body.value === true || req.body.value === 'true';
    if (nextActive) {
      const existingActive = await findOtherActivePopup(req.params.id);
      if (existingActive) {
        return res.status(409).json({
          message: activeConflictMessage(existingActive),
          activePopupId: existingActive._id,
        });
      }
    }

    const item = await Popup.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: nextActive } },
      { returnDocument: 'after' }
    )
      .select('-__v')
      .lean();
    if (!item) {
      return res.status(404).json({ message: 'Popup entry not found.' });
    }
    return res.json({ item });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteAdminPopup = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Popup entry not found.' });
    }
    const deleted = await Popup.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ message: 'Popup entry not found.' });
    }
    if (deleted.posterPublicId) {
      await cleanupCloudinaryPoster(deleted.posterPublicId);
    }
    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

const uploadAdminPopupPoster = async (req, res) => {
  try {
    const result = await uploadBufferImage(req.file, {
      folder: 'popup',
      returnFullResult: true,
    });
    return res.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getActivePopup,
  getAdminPopups,
  createAdminPopup,
  updateAdminPopup,
  toggleAdminPopupActive,
  deleteAdminPopup,
  uploadAdminPopupPoster,
};
