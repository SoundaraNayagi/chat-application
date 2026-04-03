import React from 'react';

// Generates a color from username string for consistent avatar colors
const stringToColor = (str = '') => {
  const colors = [
    '#6366f1','#8b5cf6','#ec4899','#14b8a6',
    '#f59e0b','#ef4444','#10b981','#3b82f6',
  ];
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const Avatar = ({ username = '', size = 36, isOnline = false }) => {
  const initial = username.charAt(0).toUpperCase();
  const bg = stringToColor(username);

  return (
    <div className="avatar-wrapper" style={{ width: size, height: size }}>
      <div
        className="avatar"
        style={{
          width: size,
          height: size,
          background: bg,
          fontSize: size * 0.4,
        }}
      >
        {initial}
      </div>
      {isOnline && <span className="online-dot" />}
    </div>
  );
};

export default Avatar;
