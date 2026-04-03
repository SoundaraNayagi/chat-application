import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import socket from '../utils/socket';
import API from '../utils/api';
import { useAuth } from './AuthContext';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();

  const [messages, setMessages] = useState([]); // active chat messages
  const [onlineUsers, setOnlineUsers] = useState([]); // list of online userIds
  const [unreadCounts, setUnreadCounts] = useState({}); // { userId: count }
  const [notifications, setNotifications] = useState([]); // toast notifications
  const [typingUsers, setTypingUsers] = useState({}); // { userId: bool }
  const [activeChat, setActiveChat] = useState(null); // { type: 'private'|'room', data: user|room }

  // ─── SOCKET EVENT LISTENERS ────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;

    // Online user list updated
    socket.on('users:online', (userIds) => {
      setOnlineUsers(userIds);
    });

    // Incoming private message
    socket.on('message:receive', (msg) => {
      const senderId = msg.sender._id || msg.sender;

      // If the message is from the active private chat partner, add it
      if (
        activeChat?.type === 'private' &&
        (senderId === activeChat.data._id || senderId === user._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      } else if (senderId !== user._id) {
        // Otherwise increment unread count and show notification
        setUnreadCounts((prev) => ({
          ...prev,
          [senderId]: (prev[senderId] || 0) + 1,
        }));
        addNotification(`New message from ${msg.sender.username}`);
      }
    });

    // Incoming room message
    socket.on('message:room:receive', (msg) => {
      if (activeChat?.type === 'room' && activeChat.data.name === msg.room) {
        setMessages((prev) => [...prev, msg]);
      } else {
        addNotification(`New message in #${msg.room}`);
      }
    });

    // Typing indicators
    socket.on('typing:start', ({ senderId }) => {
      setTypingUsers((prev) => ({ ...prev, [senderId]: true }));
    });

    socket.on('typing:stop', ({ senderId }) => {
      setTypingUsers((prev) => ({ ...prev, [senderId]: false }));
    });

    return () => {
      socket.off('users:online');
      socket.off('message:receive');
      socket.off('message:room:receive');
      socket.off('typing:start');
      socket.off('typing:stop');
    };
  }, [user, activeChat]);

  // ─── LOAD MESSAGES FOR ACTIVE CHAT ────────────────────────────────────────
  const loadMessages = useCallback(async (chat) => {
    try {
      setActiveChat(chat);
      setMessages([]);

      if (chat.type === 'private') {
        const { data } = await API.get(`/api/messages/${chat.data._id}`);
        setMessages(data);
        // Clear unread count for this user
        setUnreadCounts((prev) => ({ ...prev, [chat.data._id]: 0 }));
      } else if (chat.type === 'room') {
        const { data } = await API.get(`/api/messages/room/${chat.data.name}`);
        setMessages(data);
        // Join the socket room
        socket.emit('room:join', chat.data.name);
      }
    } catch (err) {
      console.error('loadMessages error:', err.message);
    }
  }, []);

  // ─── SEND PRIVATE MESSAGE ─────────────────────────────────────────────────
  const sendPrivateMessage = useCallback(
    (receiverId, message, fileData = null) => {
      if (!user) return;
      socket.emit('message:private', {
        senderId: user._id,
        receiverId,
        message,
        ...fileData,
      });
    },
    [user]
  );

  // ─── SEND ROOM MESSAGE ────────────────────────────────────────────────────
  const sendRoomMessage = useCallback(
    (roomName, message, fileData = null) => {
      if (!user) return;
      socket.emit('message:room', {
        senderId: user._id,
        roomName,
        message,
        ...fileData,
      });
    },
    [user]
  );

  // ─── TYPING EMITTERS ──────────────────────────────────────────────────────
  const emitTypingStart = useCallback(
    (receiverId) => {
      socket.emit('typing:start', { senderId: user._id, receiverId });
    },
    [user]
  );

  const emitTypingStop = useCallback(
    (receiverId) => {
      socket.emit('typing:stop', { senderId: user._id, receiverId });
    },
    [user]
  );

  // ─── NOTIFICATIONS ────────────────────────────────────────────────────────
  const addNotification = (message) => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message }]);
    // Auto-remove after 4 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <ChatContext.Provider
      value={{
        messages,
        onlineUsers,
        unreadCounts,
        notifications,
        typingUsers,
        activeChat,
        loadMessages,
        sendPrivateMessage,
        sendRoomMessage,
        emitTypingStart,
        emitTypingStop,
        dismissNotification,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
