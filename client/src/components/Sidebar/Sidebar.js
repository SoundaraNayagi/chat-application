import React, { useState, useEffect, useCallback } from 'react';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import Avatar from '../UI/Avatar';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { onlineUsers, unreadCounts, loadMessages, activeChat } = useChat();

  const [tab, setTab] = useState('users'); // 'users' | 'rooms'
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [roomError, setRoomError] = useState('');

  // Load all users on mount
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await API.get('/api/users');
        setUsers(data);
      } catch (err) {
        console.error('Fetch users error:', err.message);
      }
    };
    fetchUsers();
  }, []);

  // Load all rooms on mount
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await API.get('/api/rooms');
        setRooms(data);
      } catch (err) {
        console.error('Fetch rooms error:', err.message);
      }
    };
    fetchRooms();
  }, []);

  // Debounced user search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const { data } = await API.get(`/api/users/search?q=${searchQuery}`);
        setSearchResults(data);
      } catch (err) {
        console.error('Search error:', err.message);
      } finally {
        setIsSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelectUser = (u) => {
    loadMessages({ type: 'private', data: u });
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleSelectRoom = (room) => {
    loadMessages({ type: 'room', data: room });
  };

  const handleCreateRoom = async () => {
    if (!newRoomName.trim()) return;
    setRoomError('');
    try {
      const { data } = await API.post('/api/rooms', { name: newRoomName.trim() });
      setRooms((prev) => [data, ...prev]);
      setNewRoomName('');
      setShowCreateRoom(false);
      loadMessages({ type: 'room', data });
    } catch (err) {
      setRoomError(err.response?.data?.message || 'Failed to create room');
    }
  };

  const handleJoinRoom = async (room) => {
    try {
      await API.post(`/api/rooms/${room._id}/join`);
      handleSelectRoom(room);
    } catch (err) {
      console.error('Join room error:', err.message);
    }
  };

  const displayUsers = searchQuery ? searchResults : users;

  return (
    <aside className="sidebar">
      {/* ── Header ── */}
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <span>💬</span>
          <span className="brand-name">ChatSphere</span>
        </div>
        <button className="logout-btn" onClick={logout} title="Logout">
          ⎋
        </button>
      </div>

      {/* ── Current user info ── */}
      <div className="sidebar-me">
        <Avatar username={user?.username} isOnline={true} />
        <div className="sidebar-me-info">
          <span className="me-name">{user?.username}</span>
          <span className="me-status">● Online</span>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="sidebar-tabs">
        <button
          className={`tab-btn ${tab === 'users' ? 'active' : ''}`}
          onClick={() => setTab('users')}
        >
          👤 Direct
        </button>
        <button
          className={`tab-btn ${tab === 'rooms' ? 'active' : ''}`}
          onClick={() => setTab('rooms')}
        >
          🏠 Rooms
        </button>
      </div>

      {/* ── Users Tab ── */}
      {tab === 'users' && (
        <>
          <div className="search-box">
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {isSearching && <span className="search-spinner">⏳</span>}
          </div>

          <div className="user-list">
            {displayUsers.length === 0 && searchQuery ? (
              <p className="empty-state">No users found</p>
            ) : (
              displayUsers.map((u) => {
                const isOnline = onlineUsers.includes(u._id);
                const unread = unreadCounts[u._id] || 0;
                const isActive =
                  activeChat?.type === 'private' &&
                  activeChat.data._id === u._id;

                return (
                  <div
                    key={u._id}
                    className={`user-item ${isActive ? 'active' : ''}`}
                    onClick={() => handleSelectUser(u)}
                  >
                    <Avatar username={u.username} isOnline={isOnline} />
                    <div className="user-item-info">
                      <span className="user-item-name">{u.username}</span>
                      <span className={`user-status ${isOnline ? 'online' : 'offline'}`}>
                        {isOnline ? 'Online' : 'Offline'}
                      </span>
                    </div>
                    {unread > 0 && (
                      <span className="unread-badge">{unread}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* ── Rooms Tab ── */}
      {tab === 'rooms' && (
        <>
          <div className="rooms-header">
            <button
              className="create-room-btn"
              onClick={() => setShowCreateRoom((v) => !v)}
            >
              + New Room
            </button>
          </div>

          {showCreateRoom && (
            <div className="create-room-form">
              <input
                type="text"
                placeholder="Room name..."
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateRoom()}
              />
              <button onClick={handleCreateRoom}>Create</button>
              {roomError && <p className="room-error">{roomError}</p>}
            </div>
          )}

          <div className="user-list">
            {rooms.map((room) => {
              const isActive =
                activeChat?.type === 'room' &&
                activeChat.data.name === room.name;
              const isMember = room.members?.some(
                (m) => (m._id || m) === user?._id
              );

              return (
                <div
                  key={room._id}
                  className={`user-item ${isActive ? 'active' : ''}`}
                  onClick={() =>
                    isMember ? handleSelectRoom(room) : handleJoinRoom(room)
                  }
                >
                  <div className="room-icon">#</div>
                  <div className="user-item-info">
                    <span className="user-item-name">{room.name}</span>
                    <span className="user-status">
                      {room.members?.length || 0} members
                    </span>
                  </div>
                  {!isMember && (
                    <span className="join-badge">Join</span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
