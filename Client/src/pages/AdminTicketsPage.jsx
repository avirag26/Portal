import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Inbox, MessageSquare, ArrowLeft } from 'lucide-react';
import AppShell from '../components/AppShell.jsx';
import { ticketsApi, updateTicketStatusApi, addCommentApi } from '../services.js';

export default function AdminTicketsPage({ isDark, onToggleTheme }) {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [comment, setComment] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const res = await ticketsApi();
      setTickets(res.data || []);
    } catch (error) {
      console.error('Error loading tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await updateTicketStatusApi(ticketId, newStatus);
      loadTickets();
      if (selectedTicket?._id === ticketId) {
        setSelectedTicket({ ...selectedTicket, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update ticket status');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!comment.trim() || !selectedTicket) return;

    try {
      await addCommentApi(selectedTicket._id, comment);
      setComment('');
      loadTickets();
      // Refresh selected ticket
      const res = await ticketsApi();
      const updated = res.data.find(t => t._id === selectedTicket._id);
      setSelectedTicket(updated);
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Failed to add comment');
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    if (filter === 'all') return true;
    return ticket.status === filter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'from-yellow-500 to-amber-500';
      case 'open':
        return 'from-blue-500 to-cyan-500';
      case 'in-progress':
        return 'from-amber-500 to-orange-500';
      case 'resolved':
        return 'from-emerald-500 to-teal-500';
      default:
        return 'from-slate-500 to-slate-600';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'from-red-500 to-rose-500';
      case 'medium':
        return 'from-amber-500 to-orange-500';
      case 'low':
        return 'from-emerald-500 to-teal-500';
      default:
        return 'from-blue-500 to-cyan-500';
    }
  };

  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
              Manage Tickets
            </h1>
            <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              View and manage all support tickets
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'open', 'in-progress', 'resolved'].map((status) => (
            <motion.button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg'
                  : isDark
                  ? 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {status === 'all' ? 'All Tickets' : status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
              <span className="ml-2 text-xs">
                ({status === 'all' ? tickets.length : tickets.filter(t => t.status === status).length})
              </span>
            </motion.button>
          ))}
        </div>

        {/* Tickets Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Tickets List */}
          <div className="space-y-4">
            {loading ? (
              <div className={`backdrop-blur-xl border rounded-2xl p-12 text-center ${
                isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
              }`}>
                <div className="text-4xl mb-4">⏳</div>
                <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>Loading tickets...</p>
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className={`backdrop-blur-xl border rounded-2xl p-12 text-center ${
                isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
              }`}>
                <div className="mb-4 flex justify-center">
                  <Inbox size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
                </div>
                <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>No tickets found</p>
              </div>
            ) : (
              filteredTickets.map((ticket, idx) => (
                <motion.div
                  key={ticket._id}
                  className={`backdrop-blur-xl border rounded-2xl p-6 cursor-pointer transition-all ${
                    selectedTicket?._id === ticket._id
                      ? 'ring-2 ring-blue-500'
                      : ''
                  } ${
                    isDark ? 'bg-slate-800/80 border-slate-700 hover:bg-slate-800' : 'bg-white/80 border-blue-100 hover:bg-white'
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  onClick={() => setSelectedTicket(ticket)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-lg font-bold mb-1 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                        {ticket.title}
                      </h3>
                      <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        By: {ticket.createdBy?.name || 'Unknown'} • {ticket.createdBy?.email}
                      </p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getPriorityColor(ticket.priority)} text-white`}>
                      {ticket.priority}
                    </div>
                  </div>

                  <p className={`text-sm mb-4 line-clamp-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    {ticket.description}
                  </p>

                  <div className="flex items-center gap-2">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${getStatusColor(ticket.status)} text-white`}>
                      {ticket.status}
                    </div>
                    {ticket.adminComments && ticket.adminComments.length > 0 && (
                      <div className={`px-3 py-1 rounded-full text-xs ${
                        isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'
                      }`}>
                        <MessageSquare size={14} className="inline mr-1" />
                        {ticket.adminComments.length} comment{ticket.adminComments.length !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Ticket Details */}
          <div className="sticky top-6">
            {selectedTicket ? (
              <motion.div
                className={`backdrop-blur-xl border rounded-2xl p-6 ${
                  isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
                }`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                  Ticket Details
                </h2>

                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Title
                    </label>
                    <p className={`mt-1 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                      {selectedTicket.title}
                    </p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Description
                    </label>
                    <p className={`mt-1 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                      {selectedTicket.description}
                    </p>
                  </div>

                  {/* Status Change */}
                  <div>
                    <label className={`text-sm font-semibold mb-2 block ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Change Status
                    </label>
                    <div className="flex gap-2">
                      {['pending', 'open', 'in-progress', 'resolved'].map((status) => (
                        <motion.button
                          key={status}
                          onClick={() => handleStatusChange(selectedTicket._id, status)}
                          className={`flex-1 px-3 py-2 rounded-xl text-sm font-medium ${
                            selectedTicket.status === status
                              ? `bg-gradient-to-r ${getStatusColor(status)} text-white`
                              : isDark
                              ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Chat Button */}
                  <div>
                    <motion.button
                      onClick={() => navigate(`/tickets/${selectedTicket._id}/chat`)}
                      className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium flex items-center justify-center gap-2"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <MessageSquare size={20} />
                      <span>Open Chat with User</span>
                    </motion.button>
                  </div>

                  {/* Comments Section */}
                  <div>
                    <label className={`text-sm font-semibold mb-2 block ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      Admin Comments
                    </label>
                    
                    {/* Existing Comments */}
                    <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
                      {selectedTicket.adminComments && selectedTicket.adminComments.length > 0 ? (
                        selectedTicket.adminComments.map((c, idx) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-xl ${
                              isDark ? 'bg-slate-700/50' : 'bg-slate-50'
                            }`}
                          >
                            <p className={`text-sm ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                              {c.comment}
                            </p>
                            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                              {new Date(c.addedAt).toLocaleString()}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className={`text-sm text-center py-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          No comments yet
                        </p>
                      )}
                    </div>

                    {/* Add Comment Form */}
                    <form onSubmit={handleAddComment} className="space-y-2">
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Add a comment (e.g., 'Will resolve soon', 'Investigating issue')"
                        className={`w-full px-4 py-3 rounded-xl border transition-all ${
                          isDark
                            ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder-slate-400 focus:border-blue-500'
                            : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-blue-500'
                        } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                        rows="3"
                      />
                      <motion.button
                        type="submit"
                        disabled={!comment.trim()}
                        className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                        whileHover={{ scale: comment.trim() ? 1.02 : 1 }}
                        whileTap={{ scale: comment.trim() ? 0.98 : 1 }}
                      >
                        Add Comment
                      </motion.button>
                    </form>
                  </div>

                  {/* Photo */}
                  {selectedTicket.photoUrl && (
                    <div>
                      <label className={`text-sm font-semibold mb-2 block ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                        Attached Photo
                      </label>
                      <img
                        src={`http://localhost:5000${selectedTicket.photoUrl}`}
                        alt="Ticket attachment"
                        className="w-full rounded-xl"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className={`backdrop-blur-xl border rounded-2xl p-12 text-center ${
                isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
              }`}>
                <div className="mb-4 flex justify-center">
                  <ArrowLeft size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
                </div>
                <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                  Select a ticket to view details
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
