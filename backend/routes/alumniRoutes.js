const express = require('express');
const rateLimit = require('express-rate-limit');
const { getAlumni, getAlumniById, registerAlumni } = require('../controllers/alumniController');
const { uploadProfileImageOptional } = require('../utils/alumniUpload');

const router = express.Router();

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many registration attempts. Please try again in a few minutes.' },
});

router.get('/', getAlumni);
router.post('/register', registrationLimiter, uploadProfileImageOptional, registerAlumni);
router.get('/:id', getAlumniById);

module.exports = router;
