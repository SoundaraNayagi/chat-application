const express = require('express');
const router = express.Router();
const {
  getRooms,
  createRoom,
  joinRoom,
  leaveRoom,
} = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getRooms);
router.post('/', protect, createRoom);
router.post('/:roomId/join', protect, joinRoom);
router.post('/:roomId/leave', protect, leaveRoom);

module.exports = router;
