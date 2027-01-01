const express = require('express');
const { getActivePopup } = require('../controllers/popupController');

const router = express.Router();

router.get('/active', getActivePopup);

module.exports = router;
