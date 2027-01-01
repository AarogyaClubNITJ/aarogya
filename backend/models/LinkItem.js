const mongoose = require('mongoose');

const linkItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    url: { type: String, required: true, trim: true, maxlength: 1000 },
    icon: {
      type: String,
      enum: ['drive', 'linkedin', 'website', 'form', 'instagram', 'youtube', 'telegram', 'link'],
      default: 'link',
    },
    displayOrder: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

linkItemSchema.index({ isActive: 1, displayOrder: 1, createdAt: 1 });

module.exports = mongoose.model('LinkItem', linkItemSchema);
