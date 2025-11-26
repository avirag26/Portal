import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, FileText, MessageSquare, RefreshCw, User, BellOff, Trash2 } from 'lucide-react';
import { useSocket } from '../context/SocketContext.jsx';
import { getNotificationsApi, markNotificationReadApi, markAllNotificationsReadApi, deleteNotificationApi } from '../services.js';
import { useNavigate } from 'react-router-dom';

export default function NotificationBell({ isDark }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const { notifications, unreadCount, setNotifications, setUnreadCount } = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const res = await getNotificationsApi();
      setNotifications(res.data || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationReadApi(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsReadApi();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.isRead) {
      await handleMarkAsRead(notification._id);
    }
    setShowDropdown(false);
    
    // Navigate based on notification type
    if (notification.ticketId) {
      // Navigate to ticket chat page
      navigate(`/tickets/${notification.ticketId}/chat`);
    } else if (notification.type === 'new_message' && notification.relatedUser) {
      // Navigate to direct message chat with the user who sent the message
      navigate(`/chat/${notification.relatedUser}`);
    } else if (notification.type === 'new_message') {
      // Navigate to general direct chat page
      navigate('/chat');
    }
  };

  const handleClearAll = async () => {
    try {
      // Delete all notifications
      for (const notification of notifications) {
        await deleteNotificationApi(notification._id);
      }
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error('Error clearing notifications:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_ticket':
        return <FileText size={20} className="text-blue-500" />;
      case 'new_message':
        return <MessageSquare size={20} className="text-purple-500" />;
      case 'ticket_status':
        return <RefreshCw size={20} className="text-amber-500" />;
      case 'ticket_assigned':
        return <User size={20} className="text-cyan-500" />;
      default:
        return <Bell size={20} className="text-slate-500" />;
    }
  };

  return (
    <div className="relative">
      <motion.button
        onClick={() => setShowDropdown(!showDropdown)}
        className={`relative p-2.5 rounded-full backdrop-blur-sm border shadow-sm ${
          isDark
            ? 'bg-slate-800/80 border-slate-700 hover:bg-slate-700'
            : 'bg-white/80 border-blue-100 hover:bg-blue-50'
        }`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <motion.span
            className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-gradient-to-r from-red-500 to-rose-500 text-white text-xs flex items-center justify-center font-bold shadow-lg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500 }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {showDropdown && (
          <>
            <motion.div
              className="fixed inset-0 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDropdown(false)}
            />
            <motion.div
              className={`absolute right-0 mt-2 w-96 max-h-[500px] overflow-y-auto rounded-2xl border shadow-2xl z-50 ${
                isDark
                  ? 'bg-slate-800/95 border-slate-700'
                  : 'bg-white/95 border-blue-100'
              } backdrop-blur-xl`}
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              {/* Header */}
              <div className={`p-4 border-b ${isDark ? 'border-slate-700' : 'border-blue-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <h3 className={`font-bold text-lg ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                    Notifications
                  </h3>
                  {unreadCount > 0 && (
                    <motion.button
                      onClick={handleMarkAllAsRead}
                      className="text-xs text-blue-500 hover:text-blue-600 font-medium"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Mark all read
                    </motion.button>
                  )}
                </div>
                {notifications.length > 0 && (
                  <motion.button
                    onClick={handleClearAll}
                    className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Trash2 size={14} />
                    <span>Clear all notifications</span>
                  </motion.button>
                )}
              </div>

              {/* Notifications List */}
              <div className="divide-y divide-slate-700">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="mb-4 flex justify-center">
                      <BellOff size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
                    </div>
                    <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      No notifications yet
                    </p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <motion.div
                      key={notification._id}
                      className={`p-4 transition-colors relative group ${
                        !notification.isRead
                          ? isDark
                            ? 'bg-blue-500/10'
                            : 'bg-blue-50'
                          : ''
                      }`}
                    >
                      <div 
                        onClick={() => handleNotificationClick(notification)}
                        className="cursor-pointer"
                      >
                        <div className="flex gap-3">
                          <div className={`flex-shrink-0 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={`text-sm font-semibold ${
                                  isDark ? 'text-slate-100' : 'text-slate-800'
                                }`}
                              >
                                {notification.title}
                              </p>
                              {!notification.isRead && (
                                <div className="h-2 w-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />
                              )}
                            </div>
                            <p
                              className={`text-xs mt-1 line-clamp-2 ${
                                isDark ? 'text-slate-400' : 'text-slate-600'
                              }`}
                            >
                              {notification.message}
                            </p>
                            <p
                              className={`text-xs mt-2 ${
                                isDark ? 'text-slate-500' : 'text-slate-400'
                              }`}
                            >
                              {new Date(notification.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                      {/* Delete button */}
                      <motion.button
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            await deleteNotificationApi(notification._id);
                            setNotifications((prev) => prev.filter((n) => n._id !== notification._id));
                            if (!notification.isRead) {
                              setUnreadCount((prev) => Math.max(0, prev - 1));
                            }
                          } catch (error) {
                            console.error('Error deleting notification:', error);
                          }
                        }}
                        className={`absolute top-2 right-2 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity ${
                          isDark
                            ? 'bg-slate-700 hover:bg-red-600 text-slate-300'
                            : 'bg-slate-100 hover:bg-red-500 text-slate-600 hover:text-white'
                        }`}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        title="Delete notification"
                      >
                        <Trash2 size={14} />
                      </motion.button>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
