const express = require('express');
const router = express.Router();
const { getUsers, searchUsers } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getUsers);
router.get('/search', protect, searchUsers);

module.exports = router;
