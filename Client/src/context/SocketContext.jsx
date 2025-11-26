import { createContext, useContext, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { io } from 'socket.io-client';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);

  useEffect(() => {
    if (token && user) {
      const newSocket = io('http://localhost:5000', {
        auth: { token },
      });

      newSocket.on('connect', () => {
        console.log('Socket connected');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setConnected(false);
      });

      newSocket.on('new_notification', (notification) => {
        setNotifications((prev) => [notification, ...prev]);
        setUnreadCount((prev) => prev + 1);
        
        // Show browser notification if permitted
        if (Notification.permission === 'granted') {
          new Notification(notification.title, {
            body: notification.message,
            icon: '/favicon.ico',
          });
        }
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        setConnected(false);
      });

      setSocket(newSocket);
      
      // Make socket available globally for components that need it
      window.socket = newSocket;

      return () => {
        newSocket.close();
        window.socket = null;
      };
    }
  }, [token, user]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const joinTicket = (ticketId) => {
    if (socket) {
      socket.emit('join_ticket', ticketId);
    }
  };

  const leaveTicket = (ticketId) => {
    if (socket) {
      socket.emit('leave_ticket', ticketId);
    }
  };

  const sendMessage = (ticketId, message, fileUrl, fileName, fileType, fileSize) => {
    if (socket) {
      socket.emit('send_message', { ticketId, message, fileUrl, fileName, fileType, fileSize });
    }
  };

  const markMessagesRead = (ticketId) => {
    if (socket) {
      socket.emit('mark_messages_read', ticketId);
    }
  };

  const startTyping = (ticketId) => {
    if (socket) {
      socket.emit('typing', { ticketId });
    }
  };

  const stopTyping = (ticketId) => {
    if (socket) {
      socket.emit('stop_typing', { ticketId });
    }
  };

  const value = {
    socket,
    connected,
    notifications,
    unreadCount,
    setNotifications,
    setUnreadCount,
    joinTicket,
    leaveTicket,
    sendMessage,
    markMessagesRead,
    startTyping,
    stopTyping,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
