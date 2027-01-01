const express = require('express');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadGalleryImages } = require('../utils/alumniUpload');
const {
  getAdminGallery,
  uploadAdminGalleryImages,
  deleteAdminGalleryPhoto,
} = require('../controllers/galleryController');

const router = express.Router();

router.use(authenticateAdmin, authorizeRoles('admin'));
router.get('/', getAdminGallery);
router.post('/upload', uploadGalleryImages, uploadAdminGalleryImages);
router.delete('/photo', deleteAdminGalleryPhoto);

module.exports = router;
