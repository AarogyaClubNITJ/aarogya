const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    position: { type: String, required: true, trim: true, maxlength: 120 },
    profilePic: { type: String, trim: true, maxlength: 1000, default: '' },
    cloudinaryPublicId: { type: String, trim: true, maxlength: 300, default: '' },
    objectPos: { type: String, trim: true, maxlength: 40, default: '50% 28%' },
    displayOrder: { type: Number, default: 0, min: 0 },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

teamMemberSchema.index({ isPublic: 1, displayOrder: 1, createdAt: 1 });
teamMemberSchema.index({ name: 1, position: 1 });

module.exports = mongoose.model('TeamMember', teamMemberSchema);
