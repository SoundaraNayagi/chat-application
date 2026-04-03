import { io } from 'socket.io-client';

const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

// Create a single socket instance reused across the app
const socket = io(SOCKET_URL, {
  autoConnect: false, // We connect manually after login
  withCredentials: true,
});

export default socket;
