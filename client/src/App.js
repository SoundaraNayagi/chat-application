import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChatProvider } from './context/ChatContext';
import AuthPage from './components/Auth/AuthPage';
import Sidebar from './components/Sidebar/Sidebar';
import ChatWindow from './components/Chat/ChatWindow';
import Notifications from './components/UI/Notifications';
import './App.css';

// Inner app - shown only when user is authenticated
const AppLayout = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">💬</div>
        <p>Loading ChatSphere...</p>
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <ChatProvider>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <ChatWindow />
        </main>
        <Notifications />
      </div>
    </ChatProvider>
  );
};

const App = () => (
  <AuthProvider>
    <AppLayout />
  </AuthProvider>
);

export default App;
