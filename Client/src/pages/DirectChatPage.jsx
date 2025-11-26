import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Crown, User, MessageSquare, Paperclip, X } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { useSelector } from 'react-redux';
import { useSocket } from '../context/SocketContext.jsx';
import { getDirectConversationApi, getDirectConversationByUserApi, sendDirectMessageApi, markDirectMessagesReadApi, uploadChatFileApi } from '../services.js';

export default function DirectChatPage({ isDark, onToggleTheme }) {
  const { userId } = useParams(); // For admin viewing specific user
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { socket } = useSocket();
  const [conversation, setConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    loadConversation();
  }, [userId]);

  // Listen for real-time messages
  useEffect(() => {
    if (!conversation || !socket) return;

    const handleNewMessage = (data) => {
      if (data.conversationId === conversation._id) {
        loadConversation();
      }
    };

    socket.on('new_direct_message', handleNewMessage);
    
    return () => {
      if (socket) {
        socket.off('new_direct_message', handleNewMessage);
      }
    };
  }, [conversation, socket]);

  const loadConversation = async () => {
    try {
      let res;
      if (userId && user?.role === 'admin') {
        // Admin viewing specific user's conversation
        res = await getDirectConversationByUserApi(userId);
      } else {
        // User or admin viewing their own conversation
        res = await getDirectConversationApi();
      }
      setConversation(res.data);
      scrollToBottom();
      
      // Mark as read
      if (res.data) {
        await markDirectMessagesReadApi(res.data._id);
      }
    } catch (error) {
      console.error('Error loading conversation:', error);
    } finally {
      setLoading(false);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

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
      let fileData = {};
      
      if (selectedFile) {
        setUploading(true);
        console.log('📎 Uploading file:', selectedFile.name);
        
        const uploadRes = await uploadChatFileApi(selectedFile);
        console.log('✅ Upload response:', uploadRes);
        
        // uploadRes.data contains the file information
        fileData = uploadRes.data || {};
        console.log('📤 File data to send:', fileData);
        
        setSelectedFile(null);
        setUploading(false);
      }

      console.log('💬 Sending message with file data:', fileData);
      // Send message (can be empty if there's a file)
      await sendDirectMessageApi(conversation._id, newMessage || '', fileData);
      setNewMessage('');
      loadConversation();
    } catch (error) {
      console.error('❌ Error sending message:', error);
      console.error('Error details:', error.response?.data || error.message);
      setUploading(false);
      alert(`Failed to send message: ${error.response?.data?.message || error.message}`);
    }
  };

  const getOtherParticipant = () => {
    if (!conversation) return null;
    return conversation.participants.find(p => p._id !== user?._id);
  };

  const otherUser = getOtherParticipant();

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
              <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-semibold text-lg">
                {otherUser?.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h2 className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                  {otherUser?.name || 'Admin Support'}
                </h2>
                <p className={`text-sm flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {otherUser?.role === 'admin' ? <><Crown size={14} /> Admin</> : <><User size={14} /> User</>}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className={`flex-1 backdrop-blur-xl border rounded-2xl p-4 overflow-y-auto mb-4 ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
        }`}>
          <div className="space-y-4">
            {!conversation || conversation.messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="mb-4 flex justify-center">
                  <MessageSquare size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
                </div>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No messages yet. Start the conversation!
                </p>
              </div>
            ) : (
              conversation.messages.map((message, idx) => {
                const isOwn = message.sender === user?._id;
                const sender = conversation.participants.find(p => p._id === message.sender);
                
                return (
                  <motion.div
                    key={idx}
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
                          {sender?.name}
                          {sender?.role === 'admin' && <Crown size={12} />}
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
            >
              <Paperclip size={20} />
            </motion.button>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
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
