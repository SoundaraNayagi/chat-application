const Message = require('../models/Message');
const User = require('../models/User');

// Map to track: userId -> socketId (for private messaging)
const onlineUsers = new Map();

const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 New socket connected: ${socket.id}`);

    // ─── USER COMES ONLINE ───────────────────────────────────────────────────
    socket.on('user:online', async (userId) => {
      try {
        // Map userId to this socket
        onlineUsers.set(userId, socket.id);
        socket.userId = userId; // Attach to socket for cleanup on disconnect

        // Update user's online status in DB
        await User.findByIdAndUpdate(userId, { isOnline: true });

        // Broadcast updated online user list to all clients
        io.emit('users:online', Array.from(onlineUsers.keys()));
        console.log(`✅ User ${userId} is now online`);
      } catch (err) {
        console.error('user:online error:', err.message);
      }
    });

    // ─── PRIVATE MESSAGE ─────────────────────────────────────────────────────
    socket.on('message:private', async (data) => {
      try {
        const { senderId, receiverId, message, fileUrl, fileType, fileName } = data;

        // Save message to database
        const newMessage = await Message.create({
          sender: senderId,
          receiver: receiverId,
          message,
          fileUrl: fileUrl || null,
          fileType: fileType || null,
          fileName: fileName || null,
          messageType: 'private',
        });

        // Populate sender info before emitting
        const populated = await newMessage.populate('sender', 'username avatar');

        // Send to receiver if they're online
        const receiverSocketId = onlineUsers.get(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('message:receive', populated);
        }

        // Also send back to sender to confirm delivery
        socket.emit('message:receive', populated);
      } catch (err) {
        console.error('message:private error:', err.message);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // ─── JOIN ROOM ───────────────────────────────────────────────────────────
    socket.on('room:join', (roomName) => {
      socket.join(roomName);
      socket.currentRoom = roomName;
      console.log(`👥 Socket ${socket.id} joined room: ${roomName}`);
      // Notify others in the room
      socket.to(roomName).emit('room:userJoined', {
        userId: socket.userId,
        roomName,
      });
    });

    // ─── LEAVE ROOM ──────────────────────────────────────────────────────────
    socket.on('room:leave', (roomName) => {
      socket.leave(roomName);
      console.log(`👋 Socket ${socket.id} left room: ${roomName}`);
      socket.to(roomName).emit('room:userLeft', {
        userId: socket.userId,
        roomName,
      });
    });

    // ─── GROUP/ROOM MESSAGE ──────────────────────────────────────────────────
    socket.on('message:room', async (data) => {
      try {
        const { senderId, roomName, message, fileUrl, fileType, fileName } = data;

        const newMessage = await Message.create({
          sender: senderId,
          room: roomName,
          message,
          fileUrl: fileUrl || null,
          fileType: fileType || null,
          fileName: fileName || null,
          messageType: 'group',
        });

        const populated = await newMessage.populate('sender', 'username avatar');

        // Broadcast to everyone in the room (including sender)
        io.to(roomName).emit('message:room:receive', populated);
      } catch (err) {
        console.error('message:room error:', err.message);
        socket.emit('error', { message: 'Failed to send room message' });
      }
    });

    // ─── TYPING INDICATORS ───────────────────────────────────────────────────
    socket.on('typing:start', ({ senderId, receiverId }) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:start', { senderId });
      }
    });

    socket.on('typing:stop', ({ senderId, receiverId }) => {
      const receiverSocketId = onlineUsers.get(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('typing:stop', { senderId });
      }
    });

    // ─── DISCONNECT ──────────────────────────────────────────────────────────
    socket.on('disconnect', async () => {
      try {
        const userId = socket.userId;
        if (userId) {
          onlineUsers.delete(userId);
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date(),
          });
          // Broadcast updated online list
          io.emit('users:online', Array.from(onlineUsers.keys()));
          console.log(`❌ User ${userId} went offline`);
        }
      } catch (err) {
        console.error('disconnect error:', err.message);
      }
    });
  });
};

module.exports = socketHandler;
