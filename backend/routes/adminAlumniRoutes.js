const express = require('express');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../utils/alumniUpload');
const {
  getAdminAlumni,
  createAdminAlumni,
  updateAdminAlumni,
  updateAlumniStatus,
  toggleAlumniVisibility,
  toggleAlumniFeatured,
  deleteAdminAlumni,
  uploadAdminAlumniImage,
  seedCurrentAlumni,
} = require('../controllers/alumniController');

const router = express.Router();

router.use(authenticateAdmin, authorizeRoles('admin'));
router.get('/', getAdminAlumni);
router.post('/', createAdminAlumni);
router.post('/seed-current', seedCurrentAlumni);
router.post('/upload-image', uploadSingleImage, uploadAdminAlumniImage);
router.put('/:id', updateAdminAlumni);
router.patch('/:id/status', updateAlumniStatus);
router.patch('/:id/visibility', toggleAlumniVisibility);
router.patch('/:id/publish', toggleAlumniVisibility);
router.patch('/:id/feature', toggleAlumniFeatured);
router.delete('/:id', deleteAdminAlumni);

module.exports = router;
