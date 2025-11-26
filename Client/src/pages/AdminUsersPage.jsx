import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Lock, Crown, User, CheckCircle, Ban, MessageSquare, FileText, X, Inbox } from 'lucide-react';
import { fetchMe } from '../state/authSlice.js';
import { usersApi, blockUserApi, unblockUserApi, ticketsApi } from '../services.js';
import AppShell from '../components/AppShell.jsx';

export default function AdminUsersPage({ isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userTickets, setUserTickets] = useState([]);

  useEffect(() => {
    dispatch(fetchMe());
    loadUsers();
  }, [dispatch]);

  const loadUsers = async () => {
    try {
      const res = await usersApi();
      setUsers(res.data || res);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleBlockUser = async (userId) => {
    try {
      await blockUserApi(userId);
      loadUsers();
    } catch (error) {
      console.error('Error blocking user:', error);
      alert('Failed to block user');
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await unblockUserApi(userId);
      loadUsers();
    } catch (error) {
      console.error('Error unblocking user:', error);
      alert('Failed to unblock user');
    }
  };

  const handleViewUserTickets = async (selectedUser) => {
    try {
      const res = await ticketsApi();
      const tickets = res.data || [];
      const filteredTickets = tickets.filter(t => t.createdBy._id === selectedUser._id);
      setUserTickets(filteredTickets);
      setSelectedUser(selectedUser);
    } catch (error) {
      console.error('Error loading user tickets:', error);
      alert('Failed to load user tickets');
    }
  };

  const handleStartChat = async (selectedUser) => {
    try {
      // Create a general support ticket for this user
      const res = await ticketsApi();
      const tickets = res.data || [];
      
      // Check if user already has a general support ticket
      let supportTicket = tickets.find(
        t => t.createdBy._id === selectedUser._id && 
        t.category === 'general' && 
        t.title === 'General Support Chat'
      );

      if (supportTicket) {
        // Navigate to existing chat
        navigate(`/tickets/${supportTicket._id}/chat`);
      } else {
        // Create new general support ticket
        alert('Creating chat session...');
        // This would need a backend endpoint to create ticket on behalf of user
        // For now, show message
        alert('User needs to create a ticket first or you can view their existing tickets');
      }
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  if (user && user.role !== 'admin') {
    return (
      <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
        <div className={`backdrop-blur-xl border rounded-3xl p-12 text-center shadow-lg ${
          isDark 
            ? 'bg-slate-800/80 border-slate-700' 
            : 'bg-white/80 border-blue-100'
        }`}>
          <div className="mb-4 flex justify-center">
            <Lock size={64} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
          </div>
          <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            Access Denied
          </h1>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            This page is only available to administrators
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
            User Management
          </h1>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            View and manage all registered users
          </p>
        </div>

        <div className={`backdrop-blur-xl border rounded-3xl p-6 shadow-lg overflow-x-auto ${
          isDark 
            ? 'bg-slate-800/80 border-slate-700' 
            : 'bg-white/80 border-blue-100'
        }`}>
          <table className="w-full">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-700' : 'border-blue-100'}`}>
                <th className={`text-left py-4 px-4 text-sm font-semibold ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>User</th>
                <th className={`text-left py-4 px-4 text-sm font-semibold ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Email</th>
                <th className={`text-left py-4 px-4 text-sm font-semibold ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Role</th>
                <th className={`text-left py-4 px-4 text-sm font-semibold ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Status</th>
                <th className={`text-left py-4 px-4 text-sm font-semibold ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users && users.length > 0 ? (
                users.map((u) => (
                  <tr
                    key={u._id}
                    className={`border-b transition-colors ${
                      isDark 
                        ? 'border-slate-700 hover:bg-slate-700/50' 
                        : 'border-blue-50 hover:bg-blue-50/50'
                    }`}
                  >
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-semibold">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className={`font-medium ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                          {u.name}
                        </span>
                      </div>
                    </td>
                    <td className={`py-4 px-4 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      {u.email}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        u.role === 'admin'
                          ? 'bg-amber-50 text-amber-600 border border-amber-200'
                          : 'bg-blue-50 text-blue-600 border border-blue-200'
                      } flex items-center gap-1`}>
                        {u.role === 'admin' ? <><Crown size={12} /> Admin</> : <><User size={12} /> User</>}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        u.isBlocked
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      } flex items-center gap-1`}>
                        {u.isBlocked ? <><Ban size={12} /> Blocked</> : <><CheckCircle size={12} /> Active</>}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2 flex-wrap">
                        {u.role !== 'admin' && (
                          <>
                            <motion.button
                              onClick={() => navigate(`/chat/${u._id}`)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              title="Chat with user"
                            >
                              <MessageSquare size={16} />
                            </motion.button>
                            <motion.button
                              onClick={() => handleViewUserTickets(u)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:shadow-lg"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              title="View tickets"
                            >
                              <FileText size={16} />
                            </motion.button>
                          </>
                        )}
                        {u.role !== 'admin' && u._id !== user?._id && (
                          <motion.button
                            onClick={() => u.isBlocked ? handleUnblockUser(u._id) : handleBlockUser(u._id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              u.isBlocked
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-lg'
                                : 'bg-gradient-to-r from-red-500 to-rose-500 text-white hover:shadow-lg'
                            }`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            title={u.isBlocked ? 'Unblock user' : 'Block user'}
                          >
                            {u.isBlocked ? <CheckCircle size={16} /> : <Ban size={16} />}
                          </motion.button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className={`py-12 text-center ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* User Tickets Modal */}
        <AnimatePresence>
          {selectedUser && (
            <>
              <motion.div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedUser(null)}
              />
              <motion.div
                className={`fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl max-h-[80vh] overflow-y-auto rounded-2xl border shadow-2xl z-50 ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100'
                }`}
                initial={{ opacity: 0, scale: 0.9, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
              >
                <div className={`p-6 border-b ${isDark ? 'border-slate-700' : 'border-blue-100'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className={`text-2xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                        {selectedUser.name}'s Tickets
                      </h2>
                      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {selectedUser.email}
                      </p>
                    </div>
                    <motion.button
                      onClick={() => setSelectedUser(null)}
                      className={`p-2 rounded-xl ${
                        isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'
                      }`}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <X size={20} />
                    </motion.button>
                  </div>
                </div>

                <div className="p-6">
                  {userTickets.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="mb-4 flex justify-center">
                        <Inbox size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
                      </div>
                      <p className={`mb-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        This user has no tickets yet
                      </p>
                      <p className={`text-sm mb-6 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                        You can send them a message to start a conversation
                      </p>
                      <motion.button
                        onClick={() => {
                          setSelectedUser(null);
                          alert(`To chat with ${selectedUser.name}, ask them to create a ticket or wait for them to initiate a chat.`);
                        }}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium flex items-center justify-center gap-2"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <MessageSquare size={16} />
                        Notify User to Create Ticket
                      </motion.button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {userTickets.map((ticket) => (
                        <motion.div
                          key={ticket._id}
                          className={`p-4 rounded-xl border ${
                            isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'
                          }`}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  isDark ? 'bg-slate-600 text-slate-300' : 'bg-slate-200 text-slate-600'
                                }`}>
                                  #{ticket.ticketNumber}
                                </span>
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  ticket.status === 'pending'
                                    ? 'bg-yellow-100 text-yellow-700'
                                    : ticket.status === 'open'
                                    ? 'bg-blue-100 text-blue-700'
                                    : ticket.status === 'in-progress'
                                    ? 'bg-amber-100 text-amber-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}>
                                  {ticket.status}
                                </span>
                              </div>
                              <h3 className={`font-semibold mb-1 ${
                                isDark ? 'text-slate-200' : 'text-slate-800'
                              }`}>
                                {ticket.title}
                              </h3>
                              <p className={`text-sm line-clamp-2 ${
                                isDark ? 'text-slate-400' : 'text-slate-600'
                              }`}>
                                {ticket.description}
                              </p>
                            </div>
                            <motion.button
                              onClick={() => navigate(`/tickets/${ticket._id}/chat`)}
                              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium whitespace-nowrap flex items-center gap-2"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <MessageSquare size={16} />
                              Chat
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
