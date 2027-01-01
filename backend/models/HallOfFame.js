const mongoose = require('mongoose');

const HALL_OF_FAME_CATEGORIES = [
  'Distinguished Leaders',
  'Outstanding Contributors',
  'Exceptional Achievers',
  'Legacy Builders',
];

const tenurePhotoSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 1000 },
    caption: { type: String, trim: true, maxlength: 240 },
  },
  { _id: true }
);

const hallOfFameSchema = new mongoose.Schema(
  {
    alumniId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alumni',
      required: true,
      unique: true,
    },
    category: {
      type: String,
      required: true,
      enum: HALL_OF_FAME_CATEGORIES,
    },
    leadershipPosition: { type: String, trim: true, maxlength: 160 },
    achievementTitle: { type: String, required: true, trim: true, maxlength: 200 },
    shortDescription: { type: String, required: true, trim: true, maxlength: 500 },
    personalIntro: { type: String, trim: true, maxlength: 3000 },
    detailedStory: { type: String, trim: true, maxlength: 6000 },
    majorAchievements: [{ type: String, trim: true, maxlength: 400 }],
    careerHighlights: { type: String, trim: true, maxlength: 3000 },
    servicePeriod: { type: String, trim: true, maxlength: 100 },
    tenurePhotos: {
      type: [tenurePhotoSchema],
      validate: {
        validator: (value) => !Array.isArray(value) || value.length <= 12,
        message: 'You can attach up to 12 tenure photographs.',
      },
    },
    displayOrder: { type: Number, default: 0, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

hallOfFameSchema.index({ isPublished: 1, isFeatured: -1, displayOrder: 1, createdAt: -1 });
hallOfFameSchema.index({ category: 1, isPublished: 1, displayOrder: 1 });

module.exports = {
  HallOfFame: mongoose.model('HallOfFame', hallOfFameSchema),
  HALL_OF_FAME_CATEGORIES,
};
