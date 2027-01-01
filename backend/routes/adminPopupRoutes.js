const express = require('express');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadPosterImage } = require('../utils/alumniUpload');
const {
  getAdminPopups,
  createAdminPopup,
  updateAdminPopup,
  toggleAdminPopupActive,
  deleteAdminPopup,
  uploadAdminPopupPoster,
} = require('../controllers/popupController');

const router = express.Router();

router.use(authenticateAdmin, authorizeRoles('admin'));
router.get('/', getAdminPopups);
router.post('/', createAdminPopup);
router.post('/upload-poster', uploadPosterImage, uploadAdminPopupPoster);
router.put('/:id', updateAdminPopup);
router.patch('/:id/active', toggleAdminPopupActive);
router.delete('/:id', deleteAdminPopup);

module.exports = router;
