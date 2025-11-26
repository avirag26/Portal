import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Crown, Paperclip, X } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { getMessagesApi, ticketsApi, uploadChatFileApi } from '../services.js';
import { useSelector } from 'react-redux';

export default function TicketChatPage({ isDark, onToggleTheme }) {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { socket, joinTicket, leaveTicket, sendMessage, startTyping, stopTyping } = useSocket();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    loadTicketAndMessages();
    joinTicket(ticketId);

    return () => {
      leaveTicket(ticketId);
    };
  }, [ticketId]);

  useEffect(() => {
    if (socket) {
      socket.on('new_message', (message) => {
        if (message.ticketId === ticketId) {
          setMessages((prev) => [...prev, message]);
          scrollToBottom();
        }
      });

      socket.on('user_typing', (data) => {
        if (data.ticketId === ticketId && data.userName !== user?.name) {
          setTyping(true);
          setTypingUser(data.userName);
        }
      });

      socket.on('user_stop_typing', (data) => {
        if (data.ticketId === ticketId) {
          setTyping(false);
          setTypingUser('');
        }
      });

      socket.on('ticket_updated', (updatedTicket) => {
        if (updatedTicket._id === ticketId) {
          setTicket(updatedTicket);
        }
      });

      return () => {
        socket.off('new_message');
        socket.off('user_typing');
        socket.off('user_stop_typing');
        socket.off('ticket_updated');
      };
    }
  }, [socket, ticketId, user]);

  const loadTicketAndMessages = async () => {
    try {
      const [ticketRes, messagesRes] = await Promise.all([
        ticketsApi(),
        getMessagesApi(ticketId),
      ]);

      const foundTicket = ticketRes.data.find((t) => t._id === ticketId);
      if (!foundTicket) {
        navigate('/');
        return;
      }

      setTicket(foundTicket);
      setMessages(messagesRes.data || []);
      scrollToBottom();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!newMessage.trim() && !selectedFile) return;

    try {
      if (selectedFile) {
        setUploading(true);
        const fileData = await uploadChatFileApi(selectedFile);
        sendMessage(ticketId, newMessage, fileData.data.fileUrl, fileData.data.fileName, fileData.data.fileType, fileData.data.fileSize);
        setSelectedFile(null);
        setUploading(false);
      } else {
        sendMessage(ticketId, newMessage);
      }
      
      setNewMessage('');
      stopTyping(ticketId);
    } catch (error) {
      console.error('Error sending message:', error);
      setUploading(false);
      alert('Failed to send message');
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    if (!typingTimeoutRef.current) {
      startTyping(ticketId);
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping(ticketId);
      typingTimeoutRef.current = null;
    }, 1000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'from-emerald-500 to-teal-500';
      case 'in-progress':
        return 'from-amber-500 to-orange-500';
      case 'resolved':
        return 'from-slate-500 to-slate-600';
      default:
        return 'from-blue-500 to-cyan-500';
    }
  };

  if (loading) {
    return (
      <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
        <div className={`backdrop-blur-xl border rounded-2xl p-12 text-center ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
        }`}>
          <div className="text-4xl mb-4">⏳</div>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Loading chat...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <div className="flex flex-col h-[calc(100vh-10rem)]">
        {/* Chat Header */}
        <div className={`backdrop-blur-xl border rounded-2xl p-4 mb-4 ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <motion.button
                  onClick={() => navigate(-1)}
                  className={`p-2 rounded-xl ${
                    isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  ←
                </motion.button>
                <div>
                  <h2 className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                    {ticket?.title}
                  </h2>
                  <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Chat with {user?.role === 'admin' ? ticket?.createdBy?.name : 'Admin'}
                  </p>
                </div>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getStatusColor(ticket?.status)} text-white`}>
              {ticket?.status}
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className={`flex-1 backdrop-blur-xl border rounded-2xl p-4 overflow-y-auto mb-4 ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
        }`}>
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="mb-4 flex justify-center">
                  <MessageSquare size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
                </div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No messages yet. Start the conversation!
                </p>
              </div>
            ) : (
              messages.map((message, idx) => {
                const isOwn = message.sender._id === user?._id;
                return (
                  <motion.div
                    key={message._id}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-semibold ${
                          isDark ? 'text-slate-400' : 'text-slate-600'
                        } flex items-center gap-1`}>
                          {message.sender.name}
                          {message.senderRole === 'admin' && <Crown size={12} />}
                        </span>
                        <span className={`text-xs ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                          {new Date(message.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <div
                        className={`px-4 py-3 rounded-2xl ${
                          isOwn
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                            : isDark
                            ? 'bg-slate-700 text-slate-100'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {message.fileUrl && (
                          <div className="mb-2">
                            {message.fileType?.startsWith('image/') ? (
                              <img
                                src={message.fileUrl.startsWith('http') ? message.fileUrl : `http://localhost:5000${message.fileUrl}`}
                                alt={message.fileName}
                                className="max-w-xs rounded-lg"
                              />
                            ) : (
                              <a
                                href={message.fileUrl.startsWith('http') ? message.fileUrl : `http://localhost:5000${message.fileUrl}`}
                                download={message.fileName}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 p-2 rounded bg-white/10 hover:bg-white/20"
                              >
                                <Paperclip size={14} />
                                <span className="text-sm">{message.fileName}</span>
                                <span className="text-xs opacity-75">({(message.fileSize / 1024).toFixed(1)}KB)</span>
                              </a>
                            )}
                          </div>
                        )}
                        {message.message && (
                          <p className="text-sm whitespace-pre-wrap break-words">{message.message}</p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
            
            {/* Typing Indicator */}
            <AnimatePresence>
              {typing && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                >
                  <div className={`px-4 py-3 rounded-2xl ${
                    isDark ? 'bg-slate-700' : 'bg-slate-100'
                  }`}>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        {typingUser} is typing
                      </span>
                      <div className="flex gap-1">
                        <motion.div
                          className={`h-2 w-2 rounded-full ${isDark ? 'bg-slate-500' : 'bg-slate-400'}`}
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                        />
                        <motion.div
                          className={`h-2 w-2 rounded-full ${isDark ? 'bg-slate-500' : 'bg-slate-400'}`}
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                        />
                        <motion.div
                          className={`h-2 w-2 rounded-full ${isDark ? 'bg-slate-500' : 'bg-slate-400'}`}
                          animate={{ y: [0, -5, 0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className={`backdrop-blur-xl border rounded-2xl p-4 ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
        }`}>
          {selectedFile && (
            <div className={`mb-3 p-3 rounded-xl flex items-center justify-between ${
              isDark ? 'bg-slate-700' : 'bg-slate-100'
            }`}>
              <div className="flex items-center gap-2">
                <Paperclip size={16} />
                <span className="text-sm">{selectedFile.name}</span>
                <span className="text-xs opacity-75">({(selectedFile.size / 1024).toFixed(1)}KB)</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="text-red-500 hover:text-red-600"
              >
                <X size={16} />
              </button>
            </div>
          )}
          <div className="flex gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept="image/*,.pdf,.doc,.docx,.txt"
            />
            <motion.button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`px-4 py-3 rounded-xl border ${
                isDark
                  ? 'bg-slate-700 border-slate-600 hover:bg-slate-600'
                  : 'bg-white border-slate-200 hover:bg-slate-50'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Attach file"
            >
              <Paperclip size={20} />
            </motion.button>
            <input
              type="text"
              value={newMessage}
              onChange={handleTyping}
              placeholder="Type your message..."
              className={`flex-1 px-4 py-3 rounded-xl border transition-all ${
                isDark
                  ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-blue-500'
                  : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
            />
            <motion.button
              type="submit"
              disabled={(!newMessage.trim() && !selectedFile) || uploading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: (newMessage.trim() || selectedFile) && !uploading ? 1.05 : 1 }}
              whileTap={{ scale: (newMessage.trim() || selectedFile) && !uploading ? 0.95 : 1 }}
            >
              {uploading ? '⏳' : 'Send'}
            </motion.button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
