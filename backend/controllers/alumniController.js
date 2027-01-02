const mongoose = require('mongoose');
const Alumni = require('../models/Alumni');
const { HallOfFame } = require('../models/HallOfFame');
const { CURRENT_ALUMNI_SEED, toAlumniDocument } = require('../data/currentAlumniSeed');
const { uploadBufferImage } = require('../utils/alumniUpload');
const {
  sanitizeText,
  normalizeAlumniPayload,
  validateAlumniData,
  serializePublicAlumniSummary,
  serializePublicAlumniProfile,
} = require('../utils/alumniValidation');

const PUBLIC_ALUMNI_BASE_FILTER = {
  status: 'approved',
  isPublic: true,
  isDemo: { $ne: true },
};

const REAL_ALUMNI_FILTER = {
  isDemo: { $ne: true },
};

const handleError = (res, error) => {
  console.error('Alumni API error:', error);
  if (error?.code === 11000) {
    return res.status(409).json({ message: 'An alumni profile with this email address already exists.' });
  }
  if (error?.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Please check the submitted fields.',
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }
  if (error?.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Unable to process alumni request right now.' });
};

const getPublicStatsAndFilters = async () => {
  const [totalAlumni, mentorsCount, graduationYears, departments, companies, formerPositions] = await Promise.all([
    Alumni.countDocuments(PUBLIC_ALUMNI_BASE_FILTER),
    Alumni.countDocuments({ ...PUBLIC_ALUMNI_BASE_FILTER, availableForMentorship: true }),
    Alumni.distinct('graduationYear', PUBLIC_ALUMNI_BASE_FILTER),
    Alumni.distinct('department', PUBLIC_ALUMNI_BASE_FILTER),
    Alumni.distinct('currentCompany', PUBLIC_ALUMNI_BASE_FILTER),
    Alumni.distinct('formerPosition', PUBLIC_ALUMNI_BASE_FILTER),
  ]);

  const cleanYears = graduationYears.filter(Boolean).sort((a, b) => b - a);
  const cleanDepartments = departments.filter(Boolean).sort((a, b) => a.localeCompare(b));
  const cleanCompanies = companies.filter(Boolean).sort((a, b) => a.localeCompare(b));
  const cleanPositions = formerPositions.filter(Boolean).sort((a, b) => a.localeCompare(b));

  return {
    stats: {
      totalAlumni,
      batchesCount: cleanYears.length,
      companiesCount: cleanCompanies.length,
      mentorsCount,
    },
    filters: {
      graduationYears: cleanYears,
      departments: cleanDepartments,
      companies: cleanCompanies,
      formerPositions: cleanPositions,
    },
  };
};

const buildPublicQuery = (query = {}) => {
  const filter = { ...PUBLIC_ALUMNI_BASE_FILTER };
  if (query.search?.trim()) {
    const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.fullName = { $regex: escaped, $options: 'i' };
  }
  if (query.graduationYear) {
    const year = Number(query.graduationYear);
    if (Number.isInteger(year)) filter.graduationYear = year;
  }
  if (query.department?.trim()) filter.department = query.department.trim();
  if (query.currentCompany?.trim()) {
    const escapedCompany = query.currentCompany.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.currentCompany = { $regex: escapedCompany, $options: 'i' };
  }
  if (query.formerPosition?.trim()) filter.formerPosition = query.formerPosition.trim();
  if (query.featured === 'true') filter.isFeatured = true;
  return filter;
};

const getAlumni = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
    const filter = buildPublicQuery(req.query);

    const [docs, total, meta] = await Promise.all([
      Alumni.find(filter)
        .sort({ isFeatured: -1, displayOrder: 1, graduationYear: -1, fullName: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Alumni.countDocuments(filter),
      getPublicStatsAndFilters(),
    ]);

    return res.json({
      items: docs.map(serializePublicAlumniSummary),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      stats: meta.stats,
      filters: meta.filters,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getAlumniById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }
    const doc = await Alumni.findOne({ _id: req.params.id, ...PUBLIC_ALUMNI_BASE_FILTER }).lean();
    if (!doc) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }
    const hof = await HallOfFame.findOne({ alumniId: doc._id, isPublished: true })
      .select('_id category')
      .lean();
    return res.json({ item: serializePublicAlumniProfile(doc, hof) });
  } catch (error) {
    return handleError(res, error);
  }
};

const registerAlumni = async (req, res) => {
  try {
    const payload = normalizeAlumniPayload(req.body, { isPublicSubmission: true });
    const hasUploadedFile = Boolean(req.file);

    const errors = validateAlumniData(payload, {
      requireProfileImage: !hasUploadedFile,
      requireEmail: true,
      requireConsent: true,
    });
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const existing = await Alumni.findOne({ email: payload.email, ...REAL_ALUMNI_FILTER })
      .select('_id status')
      .lean();
    if (existing) {
      const statusMsg =
        existing.status === 'pending'
          ? 'A registration with this email address is already awaiting review.'
          : 'An alumni profile with this email address is already registered.';
      return res.status(409).json({ message: statusMsg });
    }

    if (req.file) {
      payload.profileImage = await uploadBufferImage(req.file, 'alumni');
    }

    const created = await Alumni.create(payload);
    return res.status(201).json({
      message:
        'Thank you for submitting your profile. It will be published in the Aarogya Alumni Network after administrative approval.',
      submissionId: created._id,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const buildAdminQuery = (query = {}) => {
  const filter = { ...REAL_ALUMNI_FILTER };
  if (query.status && ['pending', 'approved', 'rejected'].includes(query.status)) {
    filter.status = query.status;
  }
  if (query.isPublic === 'true') filter.isPublic = true;
  if (query.isPublic === 'false') filter.isPublic = false;
  if (query.isFeatured === 'true') filter.isFeatured = true;
  if (query.graduationYear) {
    const year = Number(query.graduationYear);
    if (Number.isInteger(year)) filter.graduationYear = year;
  }
  if (query.department?.trim()) filter.department = query.department.trim();
  if (query.search?.trim()) {
    const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { fullName: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
      { department: { $regex: escaped, $options: 'i' } },
      { currentCompany: { $regex: escaped, $options: 'i' } },
      { formerPosition: { $regex: escaped, $options: 'i' } },
    ];
  }
  return filter;
};

const getAdminAlumni = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 200);
    const filter = buildAdminQuery(req.query);

    const [docs, total, statusCounts, featuredCount, hiddenCount, hofLinks] = await Promise.all([
      Alumni.find(filter)
        .select('-__v -isDemo')
        .sort({ status: 1, displayOrder: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Alumni.countDocuments(filter),
      Alumni.aggregate([
        { $match: REAL_ALUMNI_FILTER },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Alumni.countDocuments({ ...REAL_ALUMNI_FILTER, isFeatured: true }),
      Alumni.countDocuments({ ...REAL_ALUMNI_FILTER, isPublic: false }),
      HallOfFame.find().select('_id alumniId category').lean(),
    ]);

    const hofByAlumniId = new Map(hofLinks.map((entry) => [String(entry.alumniId), entry]));
    const countsByStatus = Object.fromEntries(statusCounts.map((row) => [row._id, row.count]));

    const items = docs.map((item) => {
      const hof = hofByAlumniId.get(String(item._id));
      return {
        ...item,
        hallOfFameId: hof?._id || null,
        hallOfFameCategory: hof?.category || null,
      };
    });

    return res.json({
      items,
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
      summary: {
        total: (countsByStatus.pending || 0) + (countsByStatus.approved || 0) + (countsByStatus.rejected || 0),
        pending: countsByStatus.pending || 0,
        approved: countsByStatus.approved || 0,
        rejected: countsByStatus.rejected || 0,
        featured: featuredCount,
        hidden: hiddenCount,
      },
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const createAdminAlumni = async (req, res) => {
  try {
    const payload = normalizeAlumniPayload(req.body, { partial: false, isPublicSubmission: false });
    if (!payload.status) payload.status = 'approved';
    const errors = validateAlumniData(payload, { requireProfileImage: false, requireEmail: false, requireConsent: false });
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }
    if (payload.email) {
      const duplicate = await Alumni.findOne({ email: payload.email, ...REAL_ALUMNI_FILTER }).select('_id').lean();
      if (duplicate) {
        return res.status(409).json({ message: 'An alumni profile with this email address already exists.' });
      }
    } else {
      delete payload.email;
    }

    const created = await Alumni.create(payload);
    return res.status(201).json({ item: created.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAdminAlumni = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }
    const current = await Alumni.findOne({ _id: req.params.id, ...REAL_ALUMNI_FILTER });
    if (!current) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }

    const patch = normalizeAlumniPayload(req.body, { partial: true, isPublicSubmission: false });
    const merged = { ...current.toObject(), ...patch };
    const errors = validateAlumniData(merged);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    if (patch.email) {
      const duplicate = await Alumni.findOne({
        email: patch.email,
        _id: { $ne: current._id },
        ...REAL_ALUMNI_FILTER,
      })
        .select('_id')
        .lean();
      if (duplicate) {
        return res.status(409).json({ message: 'Another alumni profile already uses this email address.' });
      }
    } else if (patch.email === undefined && req.body.email !== undefined) {
      current.email = undefined;
      delete patch.email;
    }

    Object.assign(current, patch);
    await current.save();
    return res.json({ item: current.toObject() });
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAlumniStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }
    const status = sanitizeText(req.body.status, 20)?.toLowerCase();
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be pending, approved, or rejected.' });
    }
    const updates = { status };
    if (status === 'rejected') {
      updates.rejectionReason = sanitizeText(req.body.rejectionReason, 500) || '';
    } else if (status === 'approved') {
      updates.rejectionReason = '';
    }

    const item = await Alumni.findOneAndUpdate(
      { _id: req.params.id, ...REAL_ALUMNI_FILTER },
      { $set: updates },
      { returnDocument: 'after' }
    )
      .select('-__v -isDemo')
      .lean();
    if (!item) return res.status(404).json({ message: 'Alumni profile not found.' });
    return res.json({ item });
  } catch (error) {
    return handleError(res, error);
  }
};

const setAlumniBooleanFlag = (field) => async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }
    const value = req.body.value === true || req.body.value === 'true';
    const item = await Alumni.findOneAndUpdate(
      { _id: req.params.id, ...REAL_ALUMNI_FILTER },
      { $set: { [field]: value } },
      { returnDocument: 'after' }
    )
      .select('-__v -isDemo')
      .lean();
    if (!item) return res.status(404).json({ message: 'Alumni profile not found.' });
    return res.json({ item });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteAdminAlumni = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Alumni profile not found.' });
    }
    const deleted = await Alumni.findOneAndDelete({ _id: req.params.id, ...REAL_ALUMNI_FILTER });
    if (!deleted) return res.status(404).json({ message: 'Alumni profile not found.' });
    await HallOfFame.deleteMany({ alumniId: deleted._id });
    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

const uploadAdminAlumniImage = async (req, res) => {
  try {
    const url = await uploadBufferImage(req.file, 'alumni');
    return res.json({ url });
  } catch (error) {
    return handleError(res, error);
  }
};

const seedCurrentAlumni = async (_req, res) => {
  try {
    let added = 0;
    let skipped = 0;

    for (let index = 0; index < CURRENT_ALUMNI_SEED.length; index += 1) {
      const entry = CURRENT_ALUMNI_SEED[index];
      const email = entry.email.trim().toLowerCase();
      const existing = await Alumni.findOne({ email }).select('_id').lean();
      if (existing) {
        skipped += 1;
        continue;
      }

      const doc = toAlumniDocument(entry, index);
      await Alumni.findOneAndUpdate(
        { email },
        { $setOnInsert: doc },
        { returnDocument: 'after', upsert: true, runValidators: true }
      );
      added += 1;
    }

    const total = await Alumni.countDocuments(REAL_ALUMNI_FILTER);
    const message =
      added > 0
        ? `Loaded ${added} site ${added === 1 ? 'alumnus' : 'alumni'}${skipped > 0 ? ` (${skipped} already present)` : ''}.`
        : `All ${CURRENT_ALUMNI_SEED.length} site alumni are already in the database.`;

    return res.json({
      success: true,
      added,
      skipped,
      total,
      message,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getAlumni,
  getAlumniById,
  registerAlumni,
  getAdminAlumni,
  createAdminAlumni,
  updateAdminAlumni,
  updateAlumniStatus,
  toggleAlumniVisibility: setAlumniBooleanFlag('isPublic'),
  toggleAlumniFeatured: setAlumniBooleanFlag('isFeatured'),
  deleteAdminAlumni,
  uploadAdminAlumniImage,
  seedCurrentAlumni,
};
