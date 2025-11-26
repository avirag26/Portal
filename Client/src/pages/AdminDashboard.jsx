import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FileText, Users, Bell, Eye, Clock, CheckCircle, 
  AlertCircle, TrendingUp, Settings as SettingsIcon, Crown, Lock, Clipboard, UserCog, User
} from 'lucide-react';
import { fetchMe } from '../state/authSlice.js';
import { ticketsApi, usersApi } from '../services.js';
import AppShell from '../components/AppShell.jsx';

export default function AdminDashboard({ isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchMe());
    loadData();
  }, [dispatch]);

  const loadData = async () => {
    try {
      const [ticketsRes, usersRes] = await Promise.all([
        ticketsApi(),
        usersApi()
      ]);
      setTickets(ticketsRes.data || []);
      setUsers(usersRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = {
    totalTickets: tickets.length,
    pendingTickets: tickets.filter(t => t.status === 'pending').length,
    openTickets: tickets.filter(t => t.status === 'open').length,
    inProgressTickets: tickets.filter(t => t.status === 'in-progress').length,
    resolvedTickets: tickets.filter(t => t.status === 'resolved').length,
    totalUsers: users.length,
    adminUsers: users.filter(u => u.role === 'admin').length,
    regularUsers: users.filter(u => u.role === 'user').length,
    highPriority: tickets.filter(t => t.priority === 'high').length,
    mediumPriority: tickets.filter(t => t.priority === 'medium').length,
    lowPriority: tickets.filter(t => t.priority === 'low').length,
  };

  // Recent tickets
  const recentTickets = tickets.slice(0, 5);

  // Recent users
  const recentUsers = users.slice(0, 5);

  if (user && user.role !== 'admin') {
    return (
      <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
        <div className={`backdrop-blur-xl border rounded-3xl p-12 text-center shadow-lg ${
          isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
        }`}>
          <div className="mb-4 flex justify-center">
            <Lock size={64} className={isDark ? 'text-slate-600' : 'text-slate-300'} />
          </div>
          <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            Access Denied
          </h1>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            This dashboard is only available to administrators
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
              Admin Dashboard
            </h1>
            <p className={`text-sm md:text-base ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Overview of all system activities
            </p>
          </div>
          <motion.div
            className="px-4 py-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
          >
            <Crown size={16} />
            <span className="text-sm font-semibold">Admin Panel</span>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Tickets */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                <FileText size={24} className="text-white" />
              </div>
              <span className={`text-3xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {stats.totalTickets}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Total Tickets
            </h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              All support requests
            </p>
          </motion.div>

          {/* Pending Tickets */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-yellow-500 to-amber-500 flex items-center justify-center shadow-lg">
                <Bell size={24} className="text-white" />
              </div>
              <span className={`text-3xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {stats.pendingTickets}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Pending Tickets
            </h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Not opened yet
            </p>
          </motion.div>

          {/* In Progress */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg">
                <Clock size={24} className="text-white" />
              </div>
              <span className={`text-3xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {stats.inProgressTickets}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              In Progress
            </h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Being worked on
            </p>
          </motion.div>

          {/* Total Users */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.02, y: -4 }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
                <Users size={24} className="text-white" />
              </div>
              <span className={`text-3xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {stats.totalUsers}
              </span>
            </div>
            <h3 className={`text-sm font-semibold ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
              Total Users
            </h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Registered accounts
            </p>
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Ticket Status Chart */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
              Ticket Status Distribution
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <Bell size={16} /> Pending
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.pendingTickets} ({stats.totalTickets > 0 ? Math.round((stats.pendingTickets / stats.totalTickets) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-yellow-500 to-amber-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.pendingTickets / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.6 }}
                  />
                </div>
              </div>
              
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <Eye size={16} /> Open
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.openTickets} ({stats.totalTickets > 0 ? Math.round((stats.openTickets / stats.totalTickets) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.openTickets / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.65 }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <Clock size={16} /> In Progress
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.inProgressTickets} ({stats.totalTickets > 0 ? Math.round((stats.inProgressTickets / stats.totalTickets) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.inProgressTickets / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.7 }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <CheckCircle size={16} /> Resolved
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.resolvedTickets} ({stats.totalTickets > 0 ? Math.round((stats.resolvedTickets / stats.totalTickets) * 100) : 0}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.resolvedTickets / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.8 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Priority Distribution */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
              Priority Distribution
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <AlertCircle size={16} className="text-red-500" />
                    High Priority
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.highPriority}
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-red-500 to-rose-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.highPriority / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.6 }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <TrendingUp size={16} className="text-amber-500" />
                    Medium Priority
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.mediumPriority}
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.mediumPriority / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.7 }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm flex items-center gap-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                    <CheckCircle size={16} className="text-emerald-500" />
                    Low Priority
                  </span>
                  <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                    {stats.lowPriority}
                  </span>
                </div>
                <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.totalTickets > 0 ? (stats.lowPriority / stats.totalTickets) * 100 : 0}%` }}
                    transition={{ duration: 1, delay: 0.8 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {/* Recent Tickets */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Recent Tickets
              </h3>
              <Link to="/admin/tickets">
                <motion.button
                  className="text-xs px-3 py-1 rounded-full bg-blue-500 text-white"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Manage All
                </motion.button>
              </Link>
            </div>
            <div className="space-y-3">
              {recentTickets.length > 0 ? (
                recentTickets.map((ticket, idx) => (
                  <motion.div
                    key={ticket._id}
                    className={`p-3 rounded-xl border ${
                      isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + idx * 0.1 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          isDark ? 'text-slate-200' : 'text-slate-800'
                        }`}>
                          {ticket.title}
                        </p>
                        <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {ticket.status} • {ticket.priority}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        ticket.status === 'open' 
                          ? 'bg-emerald-100 text-emerald-700'
                          : ticket.status === 'in-progress'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <p className={`text-sm text-center py-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No tickets yet
                </p>
              )}
            </div>
          </motion.div>

          {/* Recent Users */}
          <motion.div
            className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Recent Users
              </h3>
              <Link to="/admin/users">
                <motion.button
                  className="text-xs px-3 py-1 rounded-full bg-purple-500 text-white"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  View All
                </motion.button>
              </Link>
            </div>
            <div className="space-y-3">
              {recentUsers.length > 0 ? (
                recentUsers.map((user, idx) => (
                  <motion.div
                    key={user._id}
                    className={`p-3 rounded-xl border ${
                      isDark ? 'bg-slate-700/50 border-slate-600' : 'bg-slate-50 border-slate-200'
                    }`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + idx * 0.1 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-semibold">
                        {user.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${
                          isDark ? 'text-slate-200' : 'text-slate-800'
                        }`}>
                          {user.name}
                        </p>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {user.email}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full flex items-center ${
                        user.role === 'admin'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role === 'admin' ? <Crown size={12} /> : <User size={12} />}
                      </span>
                    </div>
                  </motion.div>
                ))
              ) : (
                <p className={`text-sm text-center py-8 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  No users yet
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          className={`backdrop-blur-xl border rounded-2xl p-6 shadow-lg ${
            isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-white/80 border-blue-100'
          }`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <Link to="/admin/tickets">
              <motion.button
                className="w-full p-4 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-sm font-medium shadow-lg"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Clipboard size={24} className="mb-2" />
                Manage Tickets
              </motion.button>
            </Link>
            <Link to="/admin/users">
              <motion.button
                className="w-full p-4 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white text-sm font-medium shadow-lg"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <UserCog size={24} className="mb-2" />
                Manage Users
              </motion.button>
            </Link>
            <Link to="/profile">
              <motion.button
                className="w-full p-4 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white text-sm font-medium shadow-lg"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <SettingsIcon size={24} className="mb-2" />
                Settings
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
