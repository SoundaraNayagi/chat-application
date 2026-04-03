import React from 'react';
import { useAuth } from '../../context/AuthContext';

// Format timestamp for display
const formatTime = (ts) => {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const MessageBubble = ({ msg }) => {
  const { user } = useAuth();
  const senderId = msg.sender?._id || msg.sender;
  const isMine = senderId === user?._id;

  return (
    <div className={`message-row ${isMine ? 'mine' : 'theirs'}`}>
      {/* Show avatar only for received messages */}
      {!isMine && (
        <div className="msg-avatar">
          {(msg.sender?.username || '?').charAt(0).toUpperCase()}
        </div>
      )}

      <div className={`bubble ${isMine ? 'bubble-mine' : 'bubble-theirs'}`}>
        {/* Show sender name in group chats or received messages */}
        {!isMine && (
          <span className="bubble-sender">{msg.sender?.username}</span>
        )}

        {/* Text message */}
        {msg.message && <p className="bubble-text">{msg.message}</p>}

        {/* Image attachment */}
        {msg.fileType === 'image' && msg.fileUrl && (
          <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer">
            <img
              src={msg.fileUrl}
              alt={msg.fileName || 'attachment'}
              className="bubble-image"
              onError={(e) => (e.target.style.display = 'none')}
            />
          </a>
        )}

        {/* Video attachment */}
        {msg.fileType === 'video' && msg.fileUrl && (
          <video controls className="bubble-video">
            <source src={msg.fileUrl} />
          </video>
        )}

        {/* Generic file attachment */}
        {msg.fileType === 'file' && msg.fileUrl && (
          <a
            href={msg.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bubble-file"
          >
            📎 {msg.fileName || 'Download file'}
          </a>
        )}

        <span className="bubble-time">{formatTime(msg.createdAt)}</span>
      </div>
    </div>
  );
};

export default MessageBubble;
