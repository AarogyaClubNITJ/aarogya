const mongoose = require('mongoose');
const LinkItem = require('../models/LinkItem');
const { isValidHttpUrl, parseBoolean, sanitizeText } = require('../utils/alumniValidation');

const ALLOWED_ICONS = ['drive', 'linkedin', 'website', 'form', 'instagram', 'youtube', 'telegram', 'link'];

const isValidLinkUrl = (value) => {
  if (!value) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  return isValidHttpUrl(value);
};

const normalizeLinkPayload = (body = {}, { partial = false } = {}) => {
  const result = {};
  const textFields = [
    ['title', 120],
    ['url', 1000],
  ];

  textFields.forEach(([field, maxLength]) => {
    if (!partial || body[field] !== undefined) {
      result[field] = sanitizeText(body[field], maxLength) || '';
    }
  });

  if (!partial || body.icon !== undefined) {
    const icon = sanitizeText(body.icon, 20)?.toLowerCase();
    result.icon = ALLOWED_ICONS.includes(icon) ? icon : 'link';
  }

  if (!partial || body.displayOrder !== undefined) {
    const displayOrder = Number(body.displayOrder);
    result.displayOrder = Number.isFinite(displayOrder) && displayOrder >= 0 ? Math.floor(displayOrder) : 0;
  }

  if (!partial || body.isActive !== undefined) {
    result.isActive = parseBoolean(body.isActive, true);
  }

  return result;
};

const validateLinkPayload = (data) => {
  const errors = [];
  if (!data.title || data.title.length < 2) errors.push('A link title is required.');
  if (!data.url || !isValidLinkUrl(data.url)) {
    errors.push('Link URL must start with /, http://, or https://.');
  }
  return errors;
};

const handleError = (res, error) => {
  console.error('Link API error:', error);
  if (error?.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(error.errors).map((item) => item.message).join(' '),
    });
  }
  return res.status(500).json({ message: 'Unable to process link request right now.' });
};

const getPublicLinks = async (_req, res) => {
  try {
    const items = await LinkItem.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 })
      .select('_id title url icon displayOrder')
      .lean();
    return res.json({ items });
  } catch (error) {
    return handleError(res, error);
  }
};

const getAdminLinks = async (_req, res) => {
  try {
    const items = await LinkItem.find().sort({ displayOrder: 1, createdAt: 1 }).select('-__v').lean();
    return res.json({ items, summary: { total: items.length, active: items.filter((item) => item.isActive).length } });
  } catch (error) {
    return handleError(res, error);
  }
};

const createAdminLink = async (req, res) => {
  try {
    const payload = normalizeLinkPayload(req.body);
    const errors = validateLinkPayload(payload);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    const item = await LinkItem.create(payload);
    return res.status(201).json({ item: item.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAdminLink = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Link not found.' });
    }
    const item = await LinkItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Link not found.' });

    const patch = normalizeLinkPayload(req.body, { partial: true });
    const merged = { ...item.toObject(), ...patch };
    const errors = validateLinkPayload(merged);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    Object.assign(item, patch);
    await item.save();
    return res.json({ item: item.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const toggleAdminLink = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Link not found.' });
    }
    const item = await LinkItem.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: parseBoolean(req.body.value, false) } },
      { returnDocument: 'after' }
    ).select('-__v').lean();
    if (!item) return res.status(404).json({ message: 'Link not found.' });
    return res.json({ item });
  } catch (error) {
    return handleError(res, error);
  }
};

const moveAdminLink = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Link not found.' });
    }
    const direction = req.body.direction === 'down' ? 'down' : 'up';
    const items = await LinkItem.find().sort({ displayOrder: 1, createdAt: 1 });
    const currentIndex = items.findIndex((item) => item._id.toString() === req.params.id);
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

    if (currentIndex === -1) return res.status(404).json({ message: 'Link not found.' });
    if (targetIndex < 0 || targetIndex >= items.length) return res.json({ success: true });

    [items[currentIndex], items[targetIndex]] = [items[targetIndex], items[currentIndex]];
    await Promise.all(items.map((item, index) => LinkItem.updateOne({ _id: item._id }, { $set: { displayOrder: index } })));
    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteAdminLink = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Link not found.' });
    }
    const deleted = await LinkItem.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Link not found.' });
    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getPublicLinks,
  getAdminLinks,
  createAdminLink,
  updateAdminLink,
  toggleAdminLink,
  moveAdminLink,
  deleteAdminLink,
};
