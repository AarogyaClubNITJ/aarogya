const mongoose = require('mongoose');
const Alumni = require('../models/Alumni');
const { HallOfFame, HALL_OF_FAME_CATEGORIES } = require('../models/HallOfFame');
const { uploadBufferImage } = require('../utils/alumniUpload');
const {
  sanitizeText,
  parseBoolean,
  parseStringArray,
  isValidImageOrHttpUrl,
  normalizeAlumniPayload,
  validateAlumniData,
  serializePublicAlumniProfile,
  formatTenure,
} = require('../utils/alumniValidation');

const handleError = (res, error) => {
  console.error('Hall of Fame API error:', error);
  if (error?.code === 11000) {
    return res.status(409).json({ message: 'This alumnus already has a Hall of Fame entry.' });
  }
  if (error?.name === 'ValidationError') {
    return res.status(400).json({
      message: 'Please review the Hall of Fame fields.',
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }
  if (error?.statusCode) {
    return res.status(error.statusCode).json({ message: error.message });
  }
  return res.status(500).json({ message: 'Unable to process Hall of Fame request.' });
};

const normalizeTenurePhotos = (photos) => {
  if (!Array.isArray(photos)) return [];
  return photos
    .filter((item) => item && typeof item.url === 'string' && isValidImageOrHttpUrl(item.url.trim()))
    .map((item) => ({
      url: item.url.trim(),
      caption: sanitizeText(item.caption, 240) || '',
    }))
    .slice(0, 12);
};

const normalizeHofPayload = (body = {}, { partial = false } = {}) => {
  const result = {};
  if (!partial || body.category !== undefined) {
    result.category = sanitizeText(body.category, 100) || '';
  }
  if (!partial || body.leadershipPosition !== undefined) {
    result.leadershipPosition = sanitizeText(body.leadershipPosition, 160) || '';
  }
  if (!partial || body.achievementTitle !== undefined) {
    result.achievementTitle = sanitizeText(body.achievementTitle, 200) || '';
  }
  if (!partial || body.shortDescription !== undefined) {
    result.shortDescription = sanitizeText(body.shortDescription, 500) || '';
  }
  if (!partial || body.personalIntro !== undefined) {
    result.personalIntro = sanitizeText(body.personalIntro, 3000) || '';
  }
  if (!partial || body.detailedStory !== undefined) {
    result.detailedStory = sanitizeText(body.detailedStory, 6000) || '';
  }
  if (!partial || body.careerHighlights !== undefined) {
    result.careerHighlights = sanitizeText(body.careerHighlights, 3000) || '';
  }
  if (!partial || body.servicePeriod !== undefined) {
    result.servicePeriod = sanitizeText(body.servicePeriod, 100) || '';
  }
  if (!partial || body.majorAchievements !== undefined) {
    result.majorAchievements = parseStringArray(body.majorAchievements, 20, 400);
  }
  if (!partial || body.tenurePhotos !== undefined) {
    result.tenurePhotos = normalizeTenurePhotos(body.tenurePhotos);
  }
  if (!partial || body.displayOrder !== undefined) {
    result.displayOrder = body.displayOrder === '' || body.displayOrder === undefined ? 0 : Number(body.displayOrder);
  }
  if (!partial || body.isFeatured !== undefined) {
    result.isFeatured = parseBoolean(body.isFeatured, false);
  }
  if (!partial || body.isPublished !== undefined) {
    result.isPublished = parseBoolean(body.isPublished, true);
  }
  return result;
};

const validateHofData = (data) => {
  const errors = [];
  if (!HALL_OF_FAME_CATEGORIES.includes(data.category)) {
    errors.push('Please select a valid Hall of Fame category.');
  }
  if (!data.achievementTitle) {
    errors.push('Achievement or contribution title is required.');
  }
  if (!data.shortDescription) {
    errors.push('Short description is required.');
  }
  if (data.displayOrder !== undefined && (!Number.isFinite(data.displayOrder) || data.displayOrder < 0)) {
    errors.push('Display order must be zero or greater.');
  }
  return errors;
};

const serializePublicHofEntry = (entry, includeStoryDetails = false) => {
  const alumnus = entry.alumniId;
  if (!alumnus || alumnus.isDemo || alumnus.status !== 'approved' || !alumnus.isPublic) {
    return null;
  }

  const base = {
    _id: entry._id,
    alumniId: alumnus._id,
    fullName: alumnus.fullName,
    profileImage: alumnus.profileImage || '',
    graduationYear: alumnus.graduationYear || null,
    department: alumnus.department || '',
    category: entry.category,
    leadershipPosition: entry.leadershipPosition || alumnus.formerPosition || '',
    servicePeriod:
      entry.servicePeriod || formatTenure(alumnus.tenureStart, alumnus.tenureEnd, alumnus.tenure),
    achievementTitle: entry.achievementTitle,
    shortDescription: entry.shortDescription,
    isFeatured: Boolean(entry.isFeatured),
    displayOrder: entry.displayOrder || 0,
  };

  if (!includeStoryDetails) return base;

  const publicProfile = serializePublicAlumniProfile(alumnus, entry);
  return {
    ...base,
    personalIntro: entry.personalIntro || alumnus.aboutMe || '',
    detailedStory: entry.detailedStory || alumnus.aarogyaJourney || alumnus.aarogyaResponsibilities || '',
    majorAchievements:
      entry.majorAchievements?.length > 0 ? entry.majorAchievements : alumnus.achievements || [],
    careerHighlights: entry.careerHighlights || alumnus.professionalJourney || '',
    tenurePhotos: Array.isArray(entry.tenurePhotos) ? entry.tenurePhotos : [],
    currentCompany: alumnus.currentCompany || '',
    companyLogo: alumnus.companyLogo || '',
    currentDesignation: alumnus.currentDesignation || '',
    previousExperience: alumnus.previousExperience || '',
    connect: publicProfile.connect,
  };
};

const getHallOfFame = async (req, res) => {
  try {
    const query = { isPublished: true };
    if (req.query.category && HALL_OF_FAME_CATEGORIES.includes(req.query.category)) {
      query.category = req.query.category;
    }
    if (req.query.featured === 'true') {
      query.isFeatured = true;
    }

    const [entries, allPublished] = await Promise.all([
      HallOfFame.find(query)
        .populate('alumniId')
        .sort({ isFeatured: -1, displayOrder: 1, createdAt: -1 })
        .lean(),
      HallOfFame.find({ isPublished: true })
        .populate('alumniId', 'status isPublic isDemo')
        .select('category alumniId')
        .lean(),
    ]);

    const items = entries
      .map((entry) => serializePublicHofEntry(entry, false))
      .filter(Boolean);

    const activeCategorySet = new Set(
      allPublished
        .filter((entry) => entry.alumniId && !entry.alumniId.isDemo && entry.alumniId.status === 'approved' && entry.alumniId.isPublic)
        .map((entry) => entry.category)
    );

    return res.json({
      items,
      categories: HALL_OF_FAME_CATEGORIES,
      activeCategories: HALL_OF_FAME_CATEGORIES.filter((cat) => activeCategorySet.has(cat)),
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getHallOfFameById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Hall of Fame story not found.' });
    }
    const entry = await HallOfFame.findOne({ _id: req.params.id, isPublished: true })
      .populate('alumniId')
      .lean();
    if (!entry) {
      return res.status(404).json({ message: 'Hall of Fame story not found.' });
    }
    const serialized = serializePublicHofEntry(entry, true);
    if (!serialized) {
      return res.status(404).json({ message: 'Hall of Fame story not found.' });
    }
    return res.json({ item: serialized });
  } catch (error) {
    return handleError(res, error);
  }
};

const getAdminHallOfFame = async (_req, res) => {
  try {
    const entries = await HallOfFame.find()
      .populate('alumniId', '-__v -isDemo')
      .sort({ displayOrder: 1, isFeatured: -1, createdAt: -1 })
      .lean();

    const items = entries.filter((entry) => entry.alumniId && !entry.alumniId.isDemo);
    return res.json({ items, categories: HALL_OF_FAME_CATEGORIES });
  } catch (error) {
    return handleError(res, error);
  }
};

const createAdminHallOfFame = async (req, res) => {
  try {
    const body = req.body || {};
    const hofData = normalizeHofPayload(body, { partial: false });
    const hofErrors = validateHofData(hofData);
    if (hofErrors.length) {
      return res.status(400).json({ message: hofErrors[0], errors: hofErrors });
    }

    let alumniDoc = null;
    let createdNewAlumni = false;

    if (body.alumniId) {
      if (!mongoose.Types.ObjectId.isValid(body.alumniId)) {
        return res.status(400).json({ message: 'Please select a valid alumnus.' });
      }
      alumniDoc = await Alumni.findOne({ _id: body.alumniId, isDemo: { $ne: true } });
      if (!alumniDoc) {
        return res.status(404).json({ message: 'Selected alumnus was not found.' });
      }
      const existingHof = await HallOfFame.findOne({ alumniId: alumniDoc._id }).select('_id').lean();
      if (existingHof) {
        return res.status(409).json({ message: 'This alumnus is already in the Hall of Fame.' });
      }
      if (alumniDoc.status !== 'approved' && parseBoolean(body.approveAlumni, false)) {
        alumniDoc.status = 'approved';
        alumniDoc.isPublic = true;
        await alumniDoc.save();
      }
    } else if (body.newAlumni && typeof body.newAlumni === 'object') {
      const alumniPayload = normalizeAlumniPayload(
        {
          ...body.newAlumni,
          formerPosition: body.newAlumni.formerPosition || hofData.leadershipPosition,
          status: 'approved',
          isPublic: true,
        },
        { partial: false, isPublicSubmission: false }
      );
      const alumniErrors = validateAlumniData(alumniPayload, {
        requireProfileImage: false,
        requireEmail: false,
        requireConsent: false,
      });
      if (alumniErrors.length) {
        return res.status(400).json({ message: alumniErrors[0], errors: alumniErrors });
      }
      if (alumniPayload.email) {
        const duplicate = await Alumni.findOne({ email: alumniPayload.email, isDemo: { $ne: true } })
          .select('_id')
          .lean();
        if (duplicate) {
          return res.status(409).json({
            message:
              'An alumni profile with this email already exists. Select them from the existing alumni list instead.',
          });
        }
      } else {
        delete alumniPayload.email;
      }
      alumniDoc = await Alumni.create(alumniPayload);
      createdNewAlumni = true;
    } else {
      return res.status(400).json({ message: 'Please select an existing alumnus or provide alumnus details.' });
    }

    try {
      const created = await HallOfFame.create({
        alumniId: alumniDoc._id,
        ...hofData,
      });
      const populated = await HallOfFame.findById(created._id).populate('alumniId', '-__v -isDemo').lean();
      return res.status(201).json({ item: populated });
    } catch (hofErr) {
      if (createdNewAlumni && alumniDoc?._id) {
        await Alumni.deleteOne({ _id: alumniDoc._id }).catch(() => {});
      }
      throw hofErr;
    }
  } catch (error) {
    return handleError(res, error);
  }
};

const updateAdminHallOfFame = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Hall of Fame entry not found.' });
    }
    const current = await HallOfFame.findById(req.params.id);
    if (!current) {
      return res.status(404).json({ message: 'Hall of Fame entry not found.' });
    }
    const patch = normalizeHofPayload(req.body, { partial: true });
    const merged = { ...current.toObject(), ...patch };
    const errors = validateHofData(merged);
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }
    Object.assign(current, patch);
    await current.save();
    const populated = await HallOfFame.findById(current._id).populate('alumniId', '-__v -isDemo').lean();
    return res.json({ item: populated });
  } catch (error) {
    return handleError(res, error);
  }
};

const toggleHallOfFameFlag = (field) => async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Hall of Fame entry not found.' });
    }
    const value = req.body.value === true || req.body.value === 'true';
    const updated = await HallOfFame.findByIdAndUpdate(
      req.params.id,
      { $set: { [field]: value } },
      { returnDocument: 'after' }
    )
      .populate('alumniId', '-__v -isDemo')
      .lean();
    if (!updated) return res.status(404).json({ message: 'Hall of Fame entry not found.' });
    return res.json({ item: updated });
  } catch (error) {
    return handleError(res, error);
  }
};

const deleteAdminHallOfFame = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Hall of Fame entry not found.' });
    }
    const deleted = await HallOfFame.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Hall of Fame entry not found.' });
    return res.json({ success: true });
  } catch (error) {
    return handleError(res, error);
  }
};

const uploadHallOfFameImage = async (req, res) => {
  try {
    if (Array.isArray(req.files) && req.files.length > 0) {
      const urls = await Promise.all(req.files.map((file) => uploadBufferImage(file, 'hall-of-fame')));
      return res.json({ urls });
    }
    const url = await uploadBufferImage(req.file, 'hall-of-fame');
    return res.json({ url });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getHallOfFame,
  getHallOfFameById,
  getAdminHallOfFame,
  createAdminHallOfFame,
  updateAdminHallOfFame,
  toggleHallOfFameFeatured: toggleHallOfFameFlag('isFeatured'),
  toggleHallOfFamePublished: toggleHallOfFameFlag('isPublished'),
  deleteAdminHallOfFame,
  uploadHallOfFameImage,
};
