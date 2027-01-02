const express = require('express');
const { getPublicTeam } = require('../controllers/teamController');

const router = express.Router();

router.get('/', getPublicTeam);

module.exports = router;
