const express = require('express');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../utils/alumniUpload');
const {
  getAdminTeam,
  createAdminTeamMember,
  updateAdminTeamMember,
  toggleTeamVisibility,
  moveAdminTeamMember,
  deleteAdminTeamMember,
  uploadAdminTeamImage,
} = require('../controllers/teamController');

const router = express.Router();

router.use(authenticateAdmin, authorizeRoles('admin'));
router.get('/', getAdminTeam);
router.post('/', createAdminTeamMember);
router.post('/upload-image', uploadSingleImage, uploadAdminTeamImage);
router.put('/:id', updateAdminTeamMember);
router.patch('/:id/visibility', toggleTeamVisibility);
router.patch('/:id/move', moveAdminTeamMember);
router.delete('/:id', deleteAdminTeamMember);

module.exports = router;
