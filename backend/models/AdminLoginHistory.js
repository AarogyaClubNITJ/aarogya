const mongoose = require('mongoose');

const adminLoginHistorySchema = new mongoose.Schema(
  {
    username: { type: String, trim: true, lowercase: true, maxlength: 80 },
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    success: { type: Boolean, required: true },
    failureReason: { type: String, trim: true, maxlength: 80 },
    ipAddress: { type: String, trim: true, maxlength: 120 },
    userAgent: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

adminLoginHistorySchema.index({ createdAt: -1 });

module.exports = mongoose.model('AdminLoginHistory', adminLoginHistorySchema);
