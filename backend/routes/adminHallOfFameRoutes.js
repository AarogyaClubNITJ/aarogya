const express = require('express');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadSingleImage, uploadMultipleImages } = require('../utils/alumniUpload');
const {
  getAdminHallOfFame,
  createAdminHallOfFame,
  updateAdminHallOfFame,
  toggleHallOfFameFeatured,
  toggleHallOfFamePublished,
  deleteAdminHallOfFame,
  uploadHallOfFameImage,
} = require('../controllers/hallOfFameController');

const router = express.Router();

router.use(authenticateAdmin, authorizeRoles('admin'));
router.get('/', getAdminHallOfFame);
router.post('/', createAdminHallOfFame);
router.post('/upload-image', uploadSingleImage, uploadHallOfFameImage);
router.post('/upload-images', uploadMultipleImages, uploadHallOfFameImage);
router.put('/:id', updateAdminHallOfFame);
router.patch('/:id/feature', toggleHallOfFameFeatured);
router.patch('/:id/publish', toggleHallOfFamePublished);
router.delete('/:id', deleteAdminHallOfFame);

module.exports = router;
