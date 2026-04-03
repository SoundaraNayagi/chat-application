const express = require('express');
const router = express.Router();
const {
  getPrivateMessages,
  getRoomMessages,
  getUnreadCounts,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');

router.get('/unread/count', protect, getUnreadCounts);
router.get('/room/:roomName', protect, getRoomMessages);
router.get('/:userId', protect, getPrivateMessages);

module.exports = router;
