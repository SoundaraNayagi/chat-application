const User = require('../models/User');

// @route   GET /api/users
// @desc    Get all users except current user
// @access  Private
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } })
      .select('-password')
      .sort({ username: 1 });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error.message);
    res.status(500).json({ message: 'Error fetching users' });
  }
};

// @route   GET /api/users/search?q=username
// @desc    Search users by username
// @access  Private
const searchUsers = async (req, res) => {
  try {
    const query = req.query.q;
    if (!query) {
      return res.json([]);
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      username: { $regex: query, $options: 'i' }, // Case-insensitive search
    })
      .select('-password')
      .limit(10);

    res.json(users);
  } catch (error) {
    console.error('Search users error:', error.message);
    res.status(500).json({ message: 'Error searching users' });
  }
};

module.exports = { getUsers, searchUsers };
