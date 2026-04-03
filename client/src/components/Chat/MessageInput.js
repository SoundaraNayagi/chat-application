import React, { useState, useRef, useEffect } from 'react';
import API from '../../utils/api';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

const MessageInput = ({ activeChat }) => {
  const { user } = useAuth();
  const { sendPrivateMessage, sendRoomMessage, emitTypingStart, emitTypingStop } =
    useChat();

  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);

  // Cleanup typing timer on unmount
  useEffect(() => {
    return () => clearTimeout(typingTimerRef.current);
  }, []);

  const handleTyping = (e) => {
    setText(e.target.value);

    // Emit typing start only once until user stops
    if (activeChat?.type === 'private' && !isTypingRef.current) {
      isTypingRef.current = true;
      emitTypingStart(activeChat.data._id);
    }

    // Reset timer: stop typing after 2s of inactivity
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      if (activeChat?.type === 'private') {
        emitTypingStop(activeChat.data._id);
      }
      isTypingRef.current = false;
    }, 2000);
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed && !uploading) return;

    if (activeChat.type === 'private') {
      sendPrivateMessage(activeChat.data._id, trimmed);
    } else {
      sendRoomMessage(activeChat.data.name, trimmed);
    }

    setText('');

    // Stop typing indicator
    if (activeChat.type === 'private') {
      emitTypingStop(activeChat.data._id);
      isTypingRef.current = false;
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await API.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Send message with file metadata
      const fileData = {
        fileUrl: data.fileUrl,
        fileType: data.fileType,
        fileName: data.fileName,
      };

      if (activeChat.type === 'private') {
        sendPrivateMessage(activeChat.data._id, text.trim(), fileData);
      } else {
        sendRoomMessage(activeChat.data.name, text.trim(), fileData);
      }

      setText('');
    } catch (err) {
      setUploadError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      // Reset file input so same file can be re-uploaded
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="message-input-area">
      {uploadError && <div className="upload-error">{uploadError}</div>}

      <div className="input-row">
        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
          accept="image/*,video/*,.pdf,.doc,.docx,.txt,.zip"
        />

        {/* Attach file button */}
        <button
          className="attach-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          title="Attach file"
        >
          {uploading ? '⏳' : '📎'}
        </button>

        {/* Text input */}
        <textarea
          className="msg-textarea"
          placeholder="Type a message... (Enter to send)"
          value={text}
          onChange={handleTyping}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={uploading}
        />

        {/* Send button */}
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!text.trim() || uploading}
          title="Send"
        >
          ➤
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
