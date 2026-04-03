const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    receiver: {
      // null if it's a group message
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    room: {
      // null if it's a private message
      type: String,
      default: null,
    },
    message: {
      type: String,
      default: '',
    },
    fileUrl: {
      type: String,
      default: null, // URL to uploaded file
    },
    fileType: {
      type: String,
      default: null, // 'image', 'video', 'file'
    },
    fileName: {
      type: String,
      default: null,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    messageType: {
      type: String,
      enum: ['private', 'group'],
      default: 'private',
    },
  },
  { timestamps: true }
);

// Index for faster queries on private message history
messageSchema.index({ sender: 1, receiver: 1 });
messageSchema.index({ room: 1 });

module.exports = mongoose.model('Message', messageSchema);
