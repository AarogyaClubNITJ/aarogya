const express = require('express');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Admin = require('../models/Admin');
const AdminLoginHistory = require('../models/AdminLoginHistory');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const { hashPassword, verifyPassword } = require('../utils/password');
const gameState = require('../utils/gameState');
const socketModule = require('../utils/socket');

const router = express.Router();

const getClientIp = (req) => {
  const forwardedFor = req.headers['x-forwarded-for'];
  if (typeof forwardedFor === 'string' && forwardedFor.trim()) {
    return forwardedFor.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'Unknown';
};

const saveLoginHistory = async ({ req, username, adminId, success, failureReason }) => {
  try {
    await AdminLoginHistory.create({
      username,
      ...(adminId ? { admin: adminId } : {}),
      success,
      ...(failureReason ? { failureReason } : {}),
      ipAddress: getClientIp(req),
      userAgent: req.get('user-agent') || 'Unknown',
    });
  } catch (historyError) {
    // Login should still work if history storage has a temporary problem.
    console.error('Unable to save admin login history:', historyError.message);
  }
};

// Admin Login (MongoDB Admin account)
router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const normalizedUsername = String(username || '').trim().toLowerCase();
    if (typeof password !== 'string' || !password) {
      await saveLoginHistory({
        req,
        username: normalizedUsername,
        success: false,
        failureReason: 'missing_password',
      });
      return res.status(400).json({ success: false, error: 'Username and password are required.' });
    }

    const admin = await Admin.findOne({
      ...(normalizedUsername ? { username: normalizedUsername } : {}),
      isActive: true,
    }).select('+passwordHash');

    if (!admin || !verifyPassword(password, admin.passwordHash)) {
      await saveLoginHistory({
        req,
        username: normalizedUsername,
        success: false,
        failureReason: 'invalid_credentials',
      });
      return res.status(401).json({ success: false, error: 'Invalid username or password.' });
    }

    admin.lastLoginAt = new Date();
    await admin.save();
    await saveLoginHistory({
      req,
      username: admin.username,
      adminId: admin._id,
      success: true,
    });

    const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
    const token = jwt.sign({ sub: admin._id.toString(), role: admin.role }, JWT_SECRET, { expiresIn: '1d' });
    return res.json({ success: true, token, role: admin.role });
  } catch (error) {
    return next(error);
  }
});

// Admin Login History
router.get('/login-history', authenticateAdmin, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(requestedLimit)
      ? Math.min(Math.max(requestedLimit, 1), 200)
      : 50;

    const items = await AdminLoginHistory.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.json({ items });
  } catch (error) {
    return next(error);
  }
});

// Change Admin Password
router.post('/change-password', authenticateAdmin, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (typeof oldPassword !== 'string' || typeof newPassword !== 'string' || !oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Old and new passwords are required.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    }

    const admin = await Admin.findById(req.user.sub).select('+passwordHash');
    if (!admin || !admin.isActive || !verifyPassword(oldPassword, admin.passwordHash)) {
      return res.status(401).json({ error: 'The old password is incorrect.' });
    }

    admin.passwordHash = hashPassword(newPassword);
    await admin.save();
    return res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    return next(error);
  }
});

// Generate QR Token for orientation quiz (Admin Only)
let qrInterval = null;

router.get('/qr/generate', authenticateAdmin, (req, res) => {
  const generateAndBroadcast = () => {
    const newQRToken = uuidv4();
    gameState.addQRToken(newQRToken);

    try {
      const io = socketModule.getIO();
      io.emit('qr_updated', { token: newQRToken });
    } catch (err) {
      console.error('Socket emit failed', err);
    }
    return newQRToken;
  };

  const initialToken = generateAndBroadcast();

  if (!qrInterval) {
    qrInterval = setInterval(generateAndBroadcast, 2000);
  }

  res.json({ token: initialToken });
});

module.exports = router;
