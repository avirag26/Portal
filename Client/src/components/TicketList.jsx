import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Flame, Zap, CheckCircle, Bell, Eye, Clock, MessageSquare, Edit, Inbox } from 'lucide-react';

export default function TicketList({ tickets, isAdmin, onStatusClick, onEditClick, isDark }) {
  const navigate = useNavigate();
  if (!tickets || tickets.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-16"
      >
        <motion.div
          className={`inline-flex h-24 w-24 rounded-3xl items-center justify-center text-4xl mb-4 shadow-lg ${
            isDark 
              ? 'bg-gradient-to-br from-slate-700 to-slate-600' 
              : 'bg-gradient-to-br from-blue-100 to-cyan-100'
          }`}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <Inbox size={48} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
        </motion.div>
        <h3 className={`text-lg font-semibold mb-2 ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
          No tickets yet
        </h3>
        <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
          Create your first ticket to get started
        </p>
      </motion.div>
    );
  }

  const priorityConfig = {
    high: { bg: 'from-red-500 to-rose-500', text: 'text-white', icon: Flame },
    medium: { bg: 'from-amber-500 to-orange-500', text: 'text-white', icon: Zap },
    low: { bg: 'from-emerald-500 to-teal-500', text: 'text-white', icon: CheckCircle },
  };

  const statusConfig = {
    pending: { bg: 'from-yellow-500 to-amber-500', text: 'text-white', icon: Bell },
    open: { bg: 'from-blue-500 to-cyan-500', text: 'text-white', icon: Eye },
    'in-progress': { bg: 'from-amber-500 to-orange-500', text: 'text-white', icon: Clock },
    resolved: { bg: 'from-emerald-500 to-teal-500', text: 'text-white', icon: CheckCircle },
    closed: { bg: 'from-slate-500 to-slate-600', text: 'text-white', icon: CheckCircle },
  };

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {tickets.map((t, idx) => {
          const priority = priorityConfig[t.priority || 'medium'];
          const status = statusConfig[t.status || 'open'];

          return (
            <motion.div
              key={t._id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{
                duration: 0.3,
                delay: idx * 0.05,
                type: 'spring',
                stiffness: 100,
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              className={`group relative backdrop-blur-sm border rounded-2xl p-4 shadow-sm hover:shadow-lg transition-all overflow-hidden ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700' 
                  : 'bg-white/80 border-blue-100'
              }`}
            >
              {/* Animated gradient background on hover */}
              <motion.div
                className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                  isDark 
                    ? 'bg-gradient-to-r from-slate-700/50 via-slate-600/50 to-slate-700/50' 
                    : 'bg-gradient-to-r from-blue-50/50 via-cyan-50/50 to-blue-50/50'
                }`}
                initial={false}
              />

              <div className="relative z-10 flex gap-4">
                {/* Ticket Image */}
                {t.photoUrl && (
                  <motion.div
                    className="flex-shrink-0"
                    whileHover={{ scale: 1.1, rotate: 3 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="relative h-16 w-16 rounded-xl overflow-hidden shadow-md border border-blue-100">
                      <img
                        src={`http://localhost:5000${t.photoUrl}`}
                        alt="ticket"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                    </div>
                  </motion.div>
                )}

                {/* Ticket Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className={`font-semibold text-base line-clamp-1 ${
                      isDark ? 'text-slate-200' : 'text-slate-800'
                    }`}>{t.title}</h3>
                    <motion.span
                      className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${priority.bg} ${priority.text} shadow-md flex items-center gap-1`}
                      whileHover={{ scale: 1.05 }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: idx * 0.05 + 0.2 }}
                    >
                      <priority.icon size={14} />
                      <span className="capitalize">{t.priority || 'medium'}</span>
                    </motion.span>
                  </div>

                  <p className={`text-sm line-clamp-2 mb-3 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.description}
                  </p>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <motion.button
                      onClick={() => onStatusClick?.(t)}
                      disabled={!isAdmin}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r ${status.bg} ${status.text} shadow-md flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed`}
                      whileHover={isAdmin ? { scale: 1.05 } : {}}
                      whileTap={isAdmin ? { scale: 0.95 } : {}}
                    >
                      <status.icon size={14} />
                      <span className="capitalize">{t.status?.replace('-', ' ')}</span>
                    </motion.button>

                    <motion.button
                      onClick={() => navigate(`/tickets/${t._id}/chat`)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-md flex items-center gap-1.5`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <MessageSquare size={14} />
                      <span>Chat</span>
                    </motion.button>

                    <motion.button
                      onClick={() => onEditClick?.(t)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 shadow-sm ${
                        isDark 
                          ? 'bg-slate-700 border-slate-600 hover:border-slate-500 hover:bg-slate-600 text-slate-200' 
                          : 'bg-white border-blue-200 hover:border-blue-400 hover:bg-blue-50 text-slate-700'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Edit size={14} />
                      <span>Edit</span>
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Decorative corner gradient */}
              <div className={`absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
                isDark 
                  ? 'bg-gradient-to-br from-slate-700/30 to-transparent' 
                  : 'bg-gradient-to-br from-blue-100/30 to-transparent'
              }`} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
