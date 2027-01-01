const express = require('express');
const { getPublicLinks } = require('../controllers/linkController');

const router = express.Router();

router.get('/', getPublicLinks);

module.exports = router;
