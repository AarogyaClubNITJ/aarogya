const mongoose = require('mongoose');

const alumniSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    profileImage: { type: String, trim: true, maxlength: 1000 },
    graduationYear: { type: Number, min: 1980, max: 2100 },
    department: { type: String, trim: true, maxlength: 120 },
    location: { type: String, trim: true, maxlength: 120 },
    formerPosition: { type: String, trim: true, maxlength: 120 },
    tenureStart: { type: Number, min: 1980, max: 2100 },
    tenureEnd: { type: Number, min: 1980, max: 2100 },
    tenure: { type: String, trim: true, maxlength: 80 },
    aarogyaResponsibilities: { type: String, trim: true, maxlength: 2000 },
    currentCompany: { type: String, trim: true, maxlength: 160 },
    companyLogo: { type: String, trim: true, maxlength: 1000 },
    currentDesignation: { type: String, trim: true, maxlength: 160 },
    industry: { type: String, trim: true, maxlength: 120 },
    previousExperience: { type: String, trim: true, maxlength: 2000 },
    aboutMe: { type: String, trim: true, maxlength: 3000 },
    aarogyaJourney: { type: String, trim: true, maxlength: 3000 },
    professionalJourney: { type: String, trim: true, maxlength: 3000 },
    adviceForJuniors: { type: String, trim: true, maxlength: 2000 },
    achievements: [{ type: String, trim: true, maxlength: 400 }],
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    emailPublic: { type: Boolean, default: false },
    mobile: { type: String, trim: true, maxlength: 30 },
    mobilePublic: { type: Boolean, default: false },
    linkedin: { type: String, trim: true, maxlength: 500 },
    linkedinPublic: { type: Boolean, default: false },
    website: { type: String, trim: true, maxlength: 500 },
    websitePublic: { type: Boolean, default: false },
    consentAccepted: { type: Boolean, default: false },
    consentAcceptedAt: { type: Date },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    isPublic: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    availableForMentorship: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0, min: 0 },
    rejectionReason: { type: String, trim: true, maxlength: 500 },
    submittedSource: {
      type: String,
      enum: ['public', 'admin'],
      default: 'public',
    },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

alumniSchema.index({ status: 1, isPublic: 1, isFeatured: -1, displayOrder: 1, graduationYear: -1 });
alumniSchema.index({ graduationYear: 1, department: 1, currentCompany: 1, formerPosition: 1 });
alumniSchema.index(
  { email: 1 },
  { unique: true, partialFilterExpression: { email: { $type: 'string' } } }
);

module.exports = mongoose.model('Alumni', alumniSchema);
