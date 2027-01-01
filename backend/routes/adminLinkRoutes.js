const express = require('express');
const { authenticateAdmin, authorizeRoles } = require('../middleware/authMiddleware');
const {
  getAdminLinks,
  createAdminLink,
  updateAdminLink,
  toggleAdminLink,
  moveAdminLink,
  deleteAdminLink,
} = require('../controllers/linkController');

const router = express.Router();

router.use(authenticateAdmin, authorizeRoles('admin'));
router.get('/', getAdminLinks);
router.post('/', createAdminLink);
router.patch('/:id/move', moveAdminLink);
router.patch('/:id/active', toggleAdminLink);
router.put('/:id', updateAdminLink);
router.delete('/:id', deleteAdminLink);

module.exports = router;
