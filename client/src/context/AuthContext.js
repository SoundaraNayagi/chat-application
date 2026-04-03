import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../utils/api';
import socket from '../utils/socket';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // checking localStorage on mount

  // On mount: restore session from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('userInfo');
    if (stored) {
      setUser(JSON.parse(stored));
    }
    setLoading(false);
  }, []);

  // When user changes: connect/disconnect socket
  useEffect(() => {
    if (user) {
      // Connect socket and announce online status
      socket.connect();
      socket.emit('user:online', user._id);
    } else {
      socket.disconnect();
    }
  }, [user]);

  const login = async (email, password) => {
    const { data } = await API.post('/api/auth/login', { email, password });
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (username, email, password) => {
    const { data } = await API.post('/api/auth/register', {
      username,
      email,
      password,
    });
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for consuming auth context
export const useAuth = () => useContext(AuthContext);
