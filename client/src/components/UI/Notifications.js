import React from 'react';
import { useChat } from '../../context/ChatContext';

const Notifications = () => {
  const { notifications, dismissNotification } = useChat();

  if (!notifications.length) return null;

  return (
    <div className="notifications-container">
      {notifications.map((n) => (
        <div key={n.id} className="notification-toast">
          <span className="notif-icon">🔔</span>
          <span className="notif-msg">{n.message}</span>
          <button
            className="notif-close"
            onClick={() => dismissNotification(n.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default Notifications;
