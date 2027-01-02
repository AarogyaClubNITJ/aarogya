const mongoose = require('mongoose');
const cloudinary = require('../cloudinary');
const TeamMember = require('../models/TeamMember');
const { isCloudinaryConfigured, uploadBufferImage } = require('../utils/alumniUpload');
const { isValidImageOrHttpUrl, parseBoolean, sanitizeText } = require('../utils/alumniValidation');

const TEAM_ASSET_FOLDER = 'Aarogya/team';

const normalizeObjectPos = (value) => {
  const cleaned = sanitizeText(value, 40);
  if (!cleaned) return '50% 28%';
  if (/^[0-9a-zA-Z%.\s-]+$/.test(cleaned)) return cleaned;
  return '50% 28%';
};

const normalizeTeamPayload = (body = {}, { partial = false } = {}) => {
  const result = {};

  if (!partial || body.name !== undefined) {
    result.name = sanitizeText(body.name, 120) || '';
  }
  if (!partial || body.position !== undefined) {
    result.position = sanitizeText(body.position, 120) || '';
  }
  if (!partial || body.profilePic !== undefined) {
    result.profilePic = sanitizeText(body.profilePic, 1000) || '';
  }
  if (!partial || body.cloudinaryPublicId !== undefined) {
    result.cloudinaryPublicId = sanitizeText(body.cloudinaryPublicId, 300) || '';
  }
  if (!partial || body.objectPos !== undefined) {
    result.objectPos = normalizeObjectPos(body.objectPos);
  }
  if (!partial || body.displayOrder !== undefined) {
    const num = Number(body.displayOrder);
    result.displayOrder = Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0;
  }
  if (!partial || body.isPublic !== undefined) {
    result.isPublic = parseBoolean(body.isPublic, true);
  }

  return result;
};

const validateTeamPayload = (data) => {
  const errors = [];
  if (!data.name || data.name.length < 2) {
    errors.push('Member name is required (at least 2 characters).');
  }
  if (!data.position || data.position.length < 2) {
    errors.push('Position is required (at least 2 characters).');
  }
  if (data.profilePic && !isValidImageOrHttpUrl(data.profilePic)) {
    errors.push('Profile image must be a valid Cloudinary or HTTP(S) URL.');
  }
  if (data.displayOrder !== undefined && (!Number.isFinite(data.displayOrder) || data.displayOrder < 0)) {
    errors.push('Display order must be zero or greater.');
  }
  return errors;
};

const handleError = (res, error) => {
  console.error('Team API error:', error);
  if (error?.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(error.errors).map((item) => item.message).join(' '),
    });
  }
  if (error?.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Unable to process team request right now.' });
};

const destroyTeamAssetIfSafe = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
  } catch (err) {
    console.warn('Warning: unable to delete Cloudinary team asset:', publicId, err?.message || err);
  }
};

const getPublicTeam = async (req, res) => {
  try {
    const filter = { isPublic: true };
    if (req.query.position?.trim()) {
      const escaped = req.query.position.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.position = { $regex: escaped, $options: 'i' };
    }
    const items = await TeamMember.find(filter)
      .sort({ displayOrder: 1, createdAt: 1 })
      .select('_id name position profilePic objectPos displayOrder')
      .lean();
    return res.json({ items });
  } catch (error) {
    return handleError(res, error);
  }
};

const getAdminTeam = async (req, res) => {
  try {
    const filter = {};
    if (req.query.isPublic === 'true') filter.isPublic = true;
    if (req.query.isPublic === 'false') filter.isPublic = false;
    if (req.query.position?.trim()) {
      const escaped = req.query.position.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.position = { $regex: escaped, $options: 'i' };
    }
    if (req.query.search?.trim()) {
      const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { position: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [items, total, publicCount, hiddenCount] = await Promise.all([
      TeamMember.find(filter).sort({ displayOrder: 1, createdAt: 1 }).select('-__v').lean(),
      TeamMember.countDocuments(),
      TeamMember.countDocuments({ isPublic: true }),
      TeamMember.countDocuments({ isPublic: false }),
    ]);

    return res.json({
      items,
      summary: {
        total,
        public: publicCount,
        hidden: hiddenCount,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const reindexTeamMembers = async (docs) => {
  await Promise.all(
    docs.map((doc, idx) =>
      TeamMember.updateOne({ _id: doc._id }, { $set: { displayOrder: idx } })
    )
  );
};

const createAdminTeamMember = async (req, res) => {
  try {
    const payload = normalizeTeamPayload(req.body, { partial: false });
    const errors = validateTeamPayload(payload);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const existing = await TeamMember.find().sort({ displayOrder: 1, createdAt: 1 }).select('_id').lean();
    const hasExplicitOrder = req.body.displayOrder !== undefined && req.body.displayOrder !== '';
    const insertIndex = hasExplicitOrder
      ? Math.max(0, Math.min(payload.displayOrder, existing.length))
      : existing.length;

    payload.displayOrder = insertIndex;
    const created = await TeamMember.create(payload);

    if (insertIndex < existing.length) {
      const nextOrder = [
        ...existing.slice(0, insertIndex),
        { _id: created._id },
        ...existing.slice(insertIndex),
      ];
      await reindexTeamMembers(nextOrder);
    }

    const fresh = await TeamMember.findById(created._id).select('-__v').lean();
    return res.status(201).json({ item: fresh });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAdminTeamMember = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Team member not found.' });
    }
    const current = await TeamMember.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: 'Team member not found.' });
    }

    const previousPublicId = current.cloudinaryPublicId || '';
    const previousOrder = current.displayOrder;
    const patch = normalizeTeamPayload(req.body, { partial: true });
    const merged = { ...current.toObject(), ...patch };
    const errors = validateTeamPayload(merged);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const publicIdChanged =
      patch.cloudinaryPublicId !== undefined &&
      previousPublicId &&
      previousPublicId !== patch.cloudinaryPublicId;

    Object.assign(current, patch);
    await current.save();

    if (patch.displayOrder !== undefined && patch.displayOrder !== previousOrder) {
      const others = await TeamMember.find({ _id: { $ne: current._id } })
        .sort({ displayOrder: 1, createdAt: 1 })
        .select('_id')
        .lean();
      const targetIndex = Math.max(0, Math.min(patch.displayOrder, others.length));
      const nextOrder = [
        ...others.slice(0, targetIndex),
        { _id: current._id },
        ...others.slice(targetIndex),
      ];
      await reindexTeamMembers(nextOrder);
      current.displayOrder = targetIndex;
    }

    if (publicIdChanged) {
      await destroyTeamAssetIfSafe(previousPublicId);
    }

    return res.json({ item: current.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const setTeamBooleanFlag = (field) => async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Team member not found.' });
    }
    const value = req.body.value === true || req.body.value === 'true';
    const item = await TeamMember.findByIdAndUpdate(
      req.params.id,
      { $set: { [field]: value } },
      { returnDocument: 'after' }
    )
      .select('-__v')
      .lean();
    if (!item) return res.status(404).json({ message: 'Team member not found.' });
    return res.json({ item });
  } catch (error) {
    return handleError(res, error);
  }
};

const moveAdminTeamMember = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Team member not found.' });
    }
    const direction = req.body.direction === 'down' ? 'down' : 'up';
    const items = await TeamMember.find().sort({ displayOrder: 1, createdAt: 1 });
    const currentIndex = items.findIndex((item) => item._id.toString() === req.params.id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex === -1) return res.status(404).json({ message: 'Team member not found.' });
    if (targetIndex < 0 || targetIndex >= items.length) return res.json({ success: true });

    [items[currentIndex], items[targetIndex]] = [items[targetIndex], items[currentIndex]];
    await Promise.all(
      items.map((item, index) =>
        TeamMember.updateOne({ _id: item._id }, { $set: { displayOrder: index } })
      )
    );
    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteAdminTeamMember = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Team member not found.' });
    }
    const deleted = await TeamMember.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Team member not found.' });

    if (deleted.cloudinaryPublicId) {
      await destroyTeamAssetIfSafe(deleted.cloudinaryPublicId);
    }

    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

const uploadAdminTeamImage = async (req, res) => {
  try {
    const result = await uploadBufferImage(req.file, {
      assetFolder: TEAM_ASSET_FOLDER,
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
  getPublicTeam,
  getAdminTeam,
  createAdminTeamMember,
  updateAdminTeamMember,
  toggleTeamVisibility: setTeamBooleanFlag('isPublic'),
  moveAdminTeamMember,
  deleteAdminTeamMember,
  uploadAdminTeamImage,
};
