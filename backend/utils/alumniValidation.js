const sanitizeText = (value, maxLength = 3000) => {
  if (value === undefined || value === null) return undefined;
  return String(value)
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
};

const normalizeEmail = (value) => {
  const cleaned = sanitizeText(value, 160);
  return cleaned ? cleaned.toLowerCase() : undefined;
};

const isValidEmail = (value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isValidPhone = (value) => !value || /^[+\d][\d\s()-]{6,20}$/.test(value);

const isValidImageOrHttpUrl = (value) => {
  if (!value) return true;
  if (value.startsWith('/uploads/')) return /^\/uploads\/[a-zA-Z0-9_/-]+\.(jpg|jpeg|png|webp)$/.test(value);
  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch (_) {
    return false;
  }
};

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch (_) {
    return false;
  }
};

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  return String(value).toLowerCase() === 'true' || String(value) === '1';
};

const parseOptionalYear = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  const parsed = Number(value);
  return parsed;
};

const parseStringArray = (value, maxItems = 20, maxItemLen = 400) => {
  let list = [];
  if (Array.isArray(value)) {
    list = value;
  } else if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) list = parsed;
      else list = value.split(/\r?\n/);
    } catch (_) {
      list = value.split(/\r?\n/);
    }
  }
  return list
    .map((item) => sanitizeText(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
};

const formatTenure = (tenureStart, tenureEnd, explicitTenure) => {
  const cleaned = sanitizeText(explicitTenure, 80);
  if (cleaned) return cleaned;
  if (tenureStart && tenureEnd) return `${tenureStart}–${tenureEnd}`;
  if (tenureStart) return `${tenureStart}–Present`;
  return '';
};

const normalizeAlumniPayload = (payload = {}, { partial = false, isPublicSubmission = false } = {}) => {
  const result = {};
  const textFields = [
    ['fullName', 120],
    ['profileImage', 1000],
    ['department', 120],
    ['location', 120],
    ['formerPosition', 120],
    ['tenure', 80],
    ['aarogyaResponsibilities', 2000],
    ['currentCompany', 160],
    ['companyLogo', 1000],
    ['currentDesignation', 160],
    ['industry', 120],
    ['previousExperience', 2000],
    ['aboutMe', 3000],
    ['aarogyaJourney', 3000],
    ['professionalJourney', 3000],
    ['adviceForJuniors', 2000],
    ['mobile', 30],
    ['linkedin', 500],
    ['website', 500],
  ];

  if (!isPublicSubmission) {
    textFields.push(['rejectionReason', 500]);
  }

  textFields.forEach(([field, maxLength]) => {
    if (!partial || payload[field] !== undefined) {
      result[field] = sanitizeText(payload[field], maxLength) || '';
    }
  });

  if (!partial || payload.email !== undefined) {
    result.email = normalizeEmail(payload.email);
  }

  ['graduationYear', 'tenureStart', 'tenureEnd'].forEach((field) => {
    if (!partial || payload[field] !== undefined) {
      result[field] = parseOptionalYear(payload[field]);
    }
  });

  if (!partial || payload.achievements !== undefined) {
    result.achievements = parseStringArray(payload.achievements, 20, 400);
  }

  ['emailPublic', 'mobilePublic', 'linkedinPublic', 'websitePublic', 'availableForMentorship'].forEach((field) => {
    if (!partial || payload[field] !== undefined) {
      result[field] = parseBoolean(payload[field], false);
    }
  });

  if (!partial || payload.tenureStart !== undefined || payload.tenureEnd !== undefined || payload.tenure !== undefined) {
    if (result.tenure !== undefined || result.tenureStart !== undefined || result.tenureEnd !== undefined) {
      result.tenure = formatTenure(result.tenureStart, result.tenureEnd, result.tenure);
    }
  }

  if (isPublicSubmission) {
    result.consentAccepted = parseBoolean(payload.consentAccepted, false);
    result.consentAcceptedAt = result.consentAccepted ? new Date() : undefined;
    result.status = 'pending';
    result.isPublic = true;
    result.isFeatured = false;
    result.displayOrder = 0;
    result.submittedSource = 'public';
    result.isDemo = false;
  } else {
    if (!partial || payload.displayOrder !== undefined) {
      result.displayOrder = payload.displayOrder === '' || payload.displayOrder === undefined ? 0 : Number(payload.displayOrder);
    }
    if (!partial || payload.isPublic !== undefined) {
      result.isPublic = parseBoolean(payload.isPublic, true);
    }
    if (!partial || payload.isFeatured !== undefined) {
      result.isFeatured = parseBoolean(payload.isFeatured, false);
    }
    if (!partial || payload.status !== undefined) {
      const candidate = sanitizeText(payload.status, 20)?.toLowerCase();
      if (candidate) result.status = candidate;
    }
    if (!partial) {
      result.submittedSource = 'admin';
      result.isDemo = false;
    }
  }

  return result;
};

const validateAlumniData = (data, { requireProfileImage = false, requireEmail = false, requireConsent = false } = {}) => {
  const errors = [];
  if (!data.fullName || data.fullName.length < 2) {
    errors.push('Full name is required (at least 2 characters).');
  }
  if (requireProfileImage && !data.profileImage) {
    errors.push('Profile photograph is required.');
  }
  if (!isValidImageOrHttpUrl(data.profileImage)) {
    errors.push('Profile photograph must be a valid image upload or HTTP(S) URL.');
  }
  if (!isValidImageOrHttpUrl(data.companyLogo)) {
    errors.push('Company logo must be a valid image upload or HTTP(S) URL.');
  }
  if (data.graduationYear === undefined || data.graduationYear === null) {
    if (requireProfileImage || requireEmail) errors.push('Graduation year is required.');
  } else if (!Number.isInteger(data.graduationYear) || data.graduationYear < 1980 || data.graduationYear > 2100) {
    errors.push('Graduation year must be between 1980 and 2100.');
  }
  if ((requireProfileImage || requireEmail) && !data.department) {
    errors.push('Department / branch is required.');
  }
  if (data.tenureStart !== undefined && (!Number.isInteger(data.tenureStart) || data.tenureStart < 1980 || data.tenureStart > 2100)) {
    errors.push('Year of joining must be between 1980 and 2100.');
  }
  if (data.tenureEnd !== undefined && (!Number.isInteger(data.tenureEnd) || data.tenureEnd < 1980 || data.tenureEnd > 2100)) {
    errors.push('Year of leaving must be between 1980 and 2100.');
  }
  if (data.tenureStart && data.tenureEnd && data.tenureEnd < data.tenureStart) {
    errors.push('Year of leaving cannot be earlier than year of joining.');
  }
  if (requireEmail && !data.email) {
    errors.push('Email address is required.');
  }
  if (data.email && !isValidEmail(data.email)) {
    errors.push('Please enter a valid email address.');
  }
  if (data.mobile && !isValidPhone(data.mobile)) {
    errors.push('Please enter a valid mobile number.');
  }
  if (data.linkedin && !isValidHttpUrl(data.linkedin)) {
    errors.push('LinkedIn URL must start with http:// or https://.');
  }
  if (data.website && !isValidHttpUrl(data.website)) {
    errors.push('Personal website must start with http:// or https://.');
  }
  if (data.status && !['pending', 'approved', 'rejected'].includes(data.status)) {
    errors.push('Status must be pending, approved, or rejected.');
  }
  if (data.displayOrder !== undefined && (!Number.isFinite(data.displayOrder) || data.displayOrder < 0)) {
    errors.push('Display order must be zero or greater.');
  }
  if (requireConsent && !data.consentAccepted) {
    errors.push('You must agree to the publication consent statement.');
  }
  return errors;
};

const serializePublicAlumniSummary = (doc) => {
  if (!doc) return null;
  const linkedin = doc.linkedin || doc.linkedinUrl || '';
  return {
    _id: doc._id,
    fullName: doc.fullName || doc.name || '',
    profileImage: doc.profileImage || '',
    graduationYear: doc.graduationYear || null,
    department: doc.department || '',
    formerPosition: doc.formerPosition || doc.aarogyaRole || '',
    tenure: formatTenure(doc.tenureStart, doc.tenureEnd, doc.tenure),
    currentCompany: doc.currentCompany || '',
    companyLogo: doc.companyLogo || '',
    currentDesignation: doc.currentDesignation || '',
    isFeatured: Boolean(doc.isFeatured),
    availableForMentorship: Boolean(doc.availableForMentorship),
    linkedin: doc.linkedinPublic && linkedin ? linkedin : '',
    email: doc.emailPublic && doc.email ? doc.email : '',
  };
};

const serializePublicAlumniProfile = (doc, hallOfFameEntry = null) => {
  if (!doc) return null;
  const connect = {
    linkedin: doc.linkedinPublic && doc.linkedin ? doc.linkedin : '',
    email: doc.emailPublic && doc.email ? doc.email : '',
    mobile: doc.mobilePublic && doc.mobile ? doc.mobile : '',
    website: doc.websitePublic && doc.website ? doc.website : '',
  };
  return {
    ...serializePublicAlumniSummary(doc),
    location: doc.location || '',
    tenureStart: doc.tenureStart || null,
    tenureEnd: doc.tenureEnd || null,
    aarogyaResponsibilities: doc.aarogyaResponsibilities || '',
    industry: doc.industry || '',
    previousExperience: doc.previousExperience || '',
    aboutMe: doc.aboutMe || '',
    aarogyaJourney: doc.aarogyaJourney || '',
    professionalJourney: doc.professionalJourney || '',
    adviceForJuniors: doc.adviceForJuniors || '',
    achievements: Array.isArray(doc.achievements) ? doc.achievements : [],
    connect,
    hallOfFameId: hallOfFameEntry?._id || null,
    hallOfFameCategory: hallOfFameEntry?.category || '',
  };
};

module.exports = {
  sanitizeText,
  normalizeEmail,
  isValidEmail,
  isValidPhone,
  isValidHttpUrl,
  isValidImageOrHttpUrl,
  parseBoolean,
  parseStringArray,
  formatTenure,
  normalizeAlumniPayload,
  validateAlumniData,
  serializePublicAlumniSummary,
  serializePublicAlumniProfile,
};
