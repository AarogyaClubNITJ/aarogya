const express = require('express');
const { getHallOfFame, getHallOfFameById } = require('../controllers/hallOfFameController');

const router = express.Router();

router.get('/', getHallOfFame);
router.get('/:id', getHallOfFameById);

module.exports = router;
