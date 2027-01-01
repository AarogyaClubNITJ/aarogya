const mongoose = require('mongoose');

const popupSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 160, default: '' },
    badge: { type: String, trim: true, maxlength: 60, default: '' },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    posterUrl: { type: String, trim: true, maxlength: 1000, default: '' },
    posterPublicId: { type: String, trim: true, maxlength: 300, default: '' },
    linkUrl: { type: String, trim: true, maxlength: 1000, default: '' },
    linkLabel: { type: String, trim: true, maxlength: 60, default: 'Learn More' },
    isActive: { type: Boolean, default: false },
  },
  { timestamps: true }
);

popupSchema.index({ isActive: -1, updatedAt: -1 });

module.exports = mongoose.model('Popup', popupSchema);
