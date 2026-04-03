const express = require('express');
const router = express.Router();
const path = require('path');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/upload
// @desc    Upload a file
// @access  Private
router.post('/', protect, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Build the public URL for the uploaded file
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    const ext = path.extname(req.file.originalname).toLowerCase();

    // Determine file type for rendering on frontend
    let fileType = 'file';
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
      fileType = 'image';
    } else if (['.mp4', '.mov', '.webm'].includes(ext)) {
      fileType = 'video';
    }

    res.json({
      fileUrl,
      fileType,
      fileName: req.file.originalname,
    });
  } catch (error) {
    console.error('Upload error:', error.message);
    res.status(500).json({ message: 'File upload failed' });
  }
});

module.exports = router;
