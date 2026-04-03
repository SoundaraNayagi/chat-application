const Room = require('../models/Room');

// @route   GET /api/rooms
// @desc    Get all rooms
// @access  Private
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate('createdBy', 'username')
      .populate('members', 'username avatar isOnline')
      .sort({ createdAt: -1 });

    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching rooms' });
  }
};

// @route   POST /api/rooms
// @desc    Create a new room
// @access  Private
const createRoom = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Room name is required' });
    }

    const exists = await Room.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: 'Room name already exists' });
    }

    const room = await Room.create({
      name,
      description,
      createdBy: req.user._id,
      members: [req.user._id], // Creator auto-joins
    });

    const populated = await room.populate('createdBy', 'username');
    res.status(201).json(populated);
  } catch (error) {
    console.error('Create room error:', error.message);
    res.status(500).json({ message: 'Error creating room' });
  }
};

// @route   POST /api/rooms/:roomId/join
// @desc    Join a room
// @access  Private
const joinRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    if (!room.members.includes(req.user._id)) {
      room.members.push(req.user._id);
      await room.save();
    }

    res.json({ message: 'Joined room successfully', room });
  } catch (error) {
    res.status(500).json({ message: 'Error joining room' });
  }
};

// @route   POST /api/rooms/:roomId/leave
// @desc    Leave a room
// @access  Private
const leaveRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    room.members = room.members.filter(
      (m) => m.toString() !== req.user._id.toString()
    );
    await room.save();

    res.json({ message: 'Left room successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error leaving room' });
  }
};

module.exports = { getRooms, createRoom, joinRoom, leaveRoom };
