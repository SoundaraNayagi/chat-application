const Message = require('../models/Message');

// @route   GET /api/messages/:userId
// @desc    Get private messages between current user and another user
// @access  Private
const getPrivateMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user._id;

    // Fetch messages between two users sorted by time
    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
      messageType: 'private',
    })
      .populate('sender', 'username avatar')
      .populate('receiver', 'username avatar')
      .sort({ createdAt: 1 }); // Oldest first

    // Mark messages as read
    await Message.updateMany(
      { sender: userId, receiver: currentUserId, isRead: false },
      { isRead: true }
    );

    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error.message);
    res.status(500).json({ message: 'Error fetching messages' });
  }
};

// @route   GET /api/messages/room/:roomName
// @desc    Get messages for a group/room
// @access  Private
const getRoomMessages = async (req, res) => {
  try {
    const { roomName } = req.params;

    const messages = await Message.find({ room: roomName, messageType: 'group' })
      .populate('sender', 'username avatar')
      .sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error('Get room messages error:', error.message);
    res.status(500).json({ message: 'Error fetching room messages' });
  }
};

// @route   GET /api/messages/unread/count
// @desc    Get unread message counts per sender for current user
// @access  Private
const getUnreadCounts = async (req, res) => {
  try {
    const counts = await Message.aggregate([
      {
        $match: {
          receiver: req.user._id,
          isRead: false,
          messageType: 'private',
        },
      },
      {
        $group: {
          _id: '$sender',
          count: { $sum: 1 },
        },
      },
    ]);

    // Convert to { senderId: count } map
    const result = {};
    counts.forEach((item) => {
      result[item._id.toString()] = item.count;
    });

    res.json(result);
  } catch (error) {
    console.error('Get unread counts error:', error.message);
    res.status(500).json({ message: 'Error fetching unread counts' });
  }
};

module.exports = { getPrivateMessages, getRoomMessages, getUnreadCounts };
