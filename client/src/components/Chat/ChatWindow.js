import React, { useEffect, useRef } from 'react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';

const ChatWindow = () => {
  const { user } = useAuth();
  const { messages, activeChat, typingUsers, onlineUsers } = useChat();
  const bottomRef = useRef(null);

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!activeChat) {
    return (
      <div className="chat-empty">
        <div className="chat-empty-icon">💬</div>
        <h2>Welcome to ChatSphere</h2>
        <p>Select a user or room to start chatting</p>
      </div>
    );
  }

  // Determine typing indicator text
  const isPrivate = activeChat.type === 'private';
  const partnerId = isPrivate ? activeChat.data._id : null;
  const isPartnerTyping = partnerId && typingUsers[partnerId];
  const partnerOnline = isPrivate && onlineUsers.includes(partnerId);

  const chatTitle =
    activeChat.type === 'private'
      ? activeChat.data.username
      : `# ${activeChat.data.name}`;

  const chatSubtitle =
    activeChat.type === 'private'
      ? partnerOnline
        ? '🟢 Online'
        : '⚫ Offline'
      : `${activeChat.data.members?.length || 0} members`;

  return (
    <div className="chat-window">
      {/* ── Chat Header ── */}
      <div className="chat-header">
        <div className="chat-header-info">
          <span className="chat-title">{chatTitle}</span>
          <span className="chat-subtitle">{chatSubtitle}</span>
        </div>
      </div>

      {/* ── Messages ── */}
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Say hello! 👋</p>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg._id} msg={msg} />
          ))
        )}

        {/* Typing indicator */}
        {isPartnerTyping && (
          <div className="typing-indicator">
            <span>{activeChat.data.username} is typing</span>
            <span className="typing-dots">
              <span />
              <span />
              <span />
            </span>
          </div>
        )}

        {/* Scroll anchor */}
        <div ref={bottomRef} />
      </div>

      {/* ── Input ── */}
      <MessageInput activeChat={activeChat} />
    </div>
  );
};

export default ChatWindow;
