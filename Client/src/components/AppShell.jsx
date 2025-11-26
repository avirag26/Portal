import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sun, Moon, LogOut, Crown, Plus, FileText, MessageSquare, 
  User, Users, Ticket, Lightbulb, Menu, X
} from 'lucide-react';
import { logout } from '../state/authSlice.js';
import FloatingParticles from './FloatingParticles.jsx';
import NotificationBell from './NotificationBell.jsx';

export default function AppShell({ children, isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className={`min-h-screen flex flex-col relative overflow-hidden ${
      isDark 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'
    }`}>
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className={`absolute -top-40 -right-40 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-blue-600/20' : 'bg-blue-400/20'
          }`}
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 20, repeat: Infinity }}
        />
        <motion.div
          className={`absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-cyan-600/20' : 'bg-cyan-400/20'
          }`}
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -50, 0],
            y: [0, -30, 0],
          }}
          transition={{ duration: 15, repeat: Infinity }}
        />
        <motion.div
          className={`absolute top-1/2 left-1/2 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-indigo-600/15' : 'bg-indigo-400/15'
          }`}
          animate={{
            scale: [1, 1.3, 1],
            x: [-50, 50, -50],
            y: [-50, 50, -50],
          }}
          transition={{ duration: 25, repeat: Infinity }}
        />
      </div>

      <FloatingParticles />

      {/* Header */}
      <header className={`relative z-20 h-20 backdrop-blur-xl border-b shadow-sm ${
        isDark 
          ? 'bg-slate-900/80 border-slate-700' 
          : 'bg-white/80 border-blue-100'
      }`}>
        <div className="h-full px-6 md:px-8 flex items-center justify-between max-w-7xl mx-auto">
          <motion.div 
            className="flex items-center gap-4"
            whileHover={{ scale: 1.02 }}
          >
            <motion.div
              className="relative h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/30"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <span className="relative z-10">BT</span>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-600 blur-xl opacity-50" />
            </motion.div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                BROTOTYPE
              </h1>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Helpdesk System</p>
            </div>
          </motion.div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className={`md:hidden p-2.5 rounded-full backdrop-blur-sm border shadow-sm ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700 hover:bg-slate-700' 
                  : 'bg-white/80 border-blue-100 hover:bg-blue-50'
              }`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              {showMobileMenu ? <X size={20} /> : <Menu size={20} />}
            </motion.button>

            {/* User Info - Hidden on mobile */}
            <motion.div 
              className={`hidden sm:flex items-center gap-3 px-4 py-2 rounded-full backdrop-blur-sm border shadow-sm ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700' 
                  : 'bg-white/80 border-blue-100'
              }`}
              whileHover={{ scale: 1.05 }}
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-sm font-semibold">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="text-left">
                <p className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  {user?.name || 'Guest'}
                </p>
                <p className={`text-[10px] uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {user?.role || 'user'}
                </p>
              </div>
            </motion.div>

            <NotificationBell isDark={isDark} />

            <motion.button
              onClick={onToggleTheme}
              className={`hidden sm:flex p-2.5 rounded-full backdrop-blur-sm border shadow-sm ${
                isDark 
                  ? 'bg-slate-800/80 border-slate-700 hover:bg-slate-700' 
                  : 'bg-white/80 border-blue-100 hover:bg-blue-50'
              }`}
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </motion.button>

            <motion.button
              onClick={() => setShowLogoutConfirm(true)}
              className="hidden sm:block px-4 py-2 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white text-sm font-medium shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Logout
            </motion.button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {showMobileMenu && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileMenu(false)}
            />
            <motion.div
              className={`fixed top-20 left-0 right-0 bottom-0 z-40 md:hidden overflow-y-auto ${
                isDark ? 'bg-slate-900' : 'bg-white'
              }`}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            >
              <div className="p-6 space-y-4">
                {/* Mobile User Info */}
                <div className={`p-4 rounded-2xl border ${
                  isDark ? 'bg-slate-800 border-slate-700' : 'bg-blue-50 border-blue-100'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white text-lg font-semibold">
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                        {user?.name || 'Guest'}
                      </p>
                      <p className={`text-xs uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {user?.role || 'user'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Mobile Navigation */}
                <nav className="space-y-2">
                  {user?.role === 'admin' && (
                    <Link to="/" onClick={() => setShowMobileMenu(false)}>
                      <motion.div
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                          location.pathname === '/' || location.pathname === '/admin/dashboard'
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                            : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-blue-50 text-slate-700'
                        }`}
                        whileTap={{ scale: 0.98 }}
                      >
                        <Crown size={20} />
                        <span className="font-medium">Dashboard</span>
                      </motion.div>
                    </Link>
                  )}
                  
                  {[
                    ...(user?.role !== 'admin' ? [{ to: '/tickets/new', icon: Plus, label: 'Create Ticket' }] : []),
                    ...(user?.role !== 'admin' ? [{ to: '/', icon: Ticket, label: 'My Tickets' }] : []),
                    ...(user?.role !== 'admin' ? [{ to: '/chat', icon: MessageSquare, label: 'Chat with Admin' }] : []),
                    { to: '/profile', icon: User, label: 'Profile' },
                  ].map((item) => (
                    <Link key={item.to} to={item.to} onClick={() => setShowMobileMenu(false)}>
                      <motion.div
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                          location.pathname === item.to
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                            : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-blue-50 text-slate-700'
                        }`}
                        whileTap={{ scale: 0.98 }}
                      >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                      </motion.div>
                    </Link>
                  ))}

                  {user?.role === 'admin' && (
                    <>
                      <div className={`px-3 text-xs font-bold uppercase tracking-wider mt-4 mb-2 ${
                        isDark ? 'text-blue-400' : 'text-blue-600'
                      }`}>Admin</div>
                      <Link to="/admin/tickets" onClick={() => setShowMobileMenu(false)}>
                        <motion.div
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                            location.pathname === '/admin/tickets'
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                              : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-blue-50 text-slate-700'
                          }`}
                          whileTap={{ scale: 0.98 }}
                        >
                          <FileText size={20} />
                          <span className="font-medium">Manage Tickets</span>
                        </motion.div>
                      </Link>
                      <Link to="/admin/users" onClick={() => setShowMobileMenu(false)}>
                        <motion.div
                          className={`flex items-center gap-3 px-4 py-3 rounded-xl ${
                            location.pathname === '/admin/users'
                              ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                              : isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-blue-50 text-slate-700'
                          }`}
                          whileTap={{ scale: 0.98 }}
                        >
                          <Users size={20} />
                          <span className="font-medium">Manage Users</span>
                        </motion.div>
                      </Link>
                    </>
                  )}
                </nav>

                {/* Mobile Actions */}
                <div className="space-y-2 pt-4 border-t border-slate-700">
                  <motion.button
                    onClick={() => {
                      onToggleTheme();
                      setShowMobileMenu(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl ${
                      isDark ? 'bg-slate-800 text-slate-300' : 'bg-blue-50 text-slate-700'
                    }`}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    <span className="font-medium">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => {
                      setShowMobileMenu(false);
                      setShowLogoutConfirm(true);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-red-500 to-rose-500 text-white"
                    whileTap={{ scale: 0.98 }}
                  >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-1 min-h-0 relative z-10 max-w-7xl mx-auto w-full">
        {/* Sidebar - Desktop Only */}
        <aside className={`hidden md:flex w-80 backdrop-blur-xl border-r flex-col p-6 gap-6 ${
          isDark 
            ? 'bg-slate-900/60 border-slate-700' 
            : 'bg-white/60 border-blue-100'
        }`}>
          <nav className="space-y-2">
            <p className={`px-3 text-xs font-bold uppercase tracking-wider mb-4 ${
              isDark ? 'text-blue-400' : 'text-blue-600'
            }`}>
              Navigation
            </p>
            
            {/* Admin Dashboard Link (only for admins) */}
            {user?.role === 'admin' && (
              <div>
                <Link to="/">
                  <motion.div
                    className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${
                      location.pathname === '/' || location.pathname === '/admin/dashboard'
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                        : isDark
                          ? 'hover:bg-slate-800 text-slate-300'
                          : 'hover:bg-blue-50 text-slate-700'
                    }`}
                    whileHover={{ x: 5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className={`h-10 w-10 rounded-xl ${
                      location.pathname === '/' || location.pathname === '/admin/dashboard'
                        ? 'bg-white/20' 
                        : 'bg-gradient-to-br from-amber-500 to-orange-500'
                    } flex items-center justify-center shadow-md`}>
                      <Crown size={20} className="text-white" />
                    </div>
                    <span className="font-medium">Dashboard</span>
                    <motion.div
                      className="ml-auto opacity-0 group-hover:opacity-100"
                      initial={false}
                    >
                      →
                    </motion.div>
                  </motion.div>
                </Link>
              </div>
            )}
            
            {[
              ...(user?.role !== 'admin' ? [{ to: '/tickets/new', icon: Plus, label: 'Create Ticket', gradient: 'from-blue-500 to-cyan-500' }] : []),
              ...(user?.role !== 'admin' ? [{ to: '/', icon: Ticket, label: 'My Tickets', gradient: 'from-cyan-500 to-blue-500' }] : []),
              ...(user?.role !== 'admin' ? [{ to: '/chat', icon: MessageSquare, label: 'Chat with Admin', gradient: 'from-purple-500 to-pink-500' }] : []),
              { to: '/profile', icon: User, label: 'Profile', gradient: 'from-indigo-500 to-blue-500' },
            ].map((item) => (
              <div key={item.to}>
                <Link to={item.to}>
                  <motion.div
                    className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${
                      location.pathname === item.to
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                        : isDark
                          ? 'hover:bg-slate-800 text-slate-300'
                          : 'hover:bg-blue-50 text-slate-700'
                    }`}
                    whileHover={{ x: 5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className={`h-10 w-10 rounded-xl ${
                      location.pathname === item.to 
                        ? 'bg-white/20' 
                        : `bg-gradient-to-br ${item.gradient}`
                    } flex items-center justify-center shadow-md`}>
                      <item.icon size={20} className="text-white" />
                    </div>
                    <span className="font-medium">{item.label}</span>
                    <motion.div
                      className="ml-auto opacity-0 group-hover:opacity-100"
                      initial={false}
                    >
                      →
                    </motion.div>
                  </motion.div>
                </Link>
              </div>
            ))}

            {user?.role === 'admin' && (
              <div className="mt-6">
                <p className={`px-3 text-xs font-bold uppercase tracking-wider mb-4 ${
                  isDark ? 'text-blue-400' : 'text-blue-600'
                }`}>Admin</p>
                <Link to="/admin/tickets">
                  <motion.div
                    className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all mb-2 ${
                      location.pathname === '/admin/tickets'
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                        : isDark
                          ? 'hover:bg-slate-800 text-slate-300'
                          : 'hover:bg-blue-50 text-slate-700'
                    }`}
                    whileHover={{ x: 5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className={`h-10 w-10 rounded-xl ${
                      location.pathname === '/admin/tickets'
                        ? 'bg-white/20'
                        : 'bg-gradient-to-br from-blue-500 to-cyan-500'
                    } flex items-center justify-center shadow-md`}>
                      <FileText size={20} className="text-white" />
                    </div>
                    <span className="font-medium">Manage Tickets</span>
                    <motion.div
                      className="ml-auto opacity-0 group-hover:opacity-100"
                      initial={false}
                    >
                      →
                    </motion.div>
                  </motion.div>
                </Link>
                <Link to="/admin/users">
                  <motion.div
                    className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all ${
                      location.pathname === '/admin/users'
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30'
                        : isDark
                          ? 'hover:bg-slate-800 text-slate-300'
                          : 'hover:bg-blue-50 text-slate-700'
                    }`}
                    whileHover={{ x: 5, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className={`h-10 w-10 rounded-xl ${
                      location.pathname === '/admin/users'
                        ? 'bg-white/20'
                        : 'bg-gradient-to-br from-purple-500 to-pink-500'
                    } flex items-center justify-center shadow-md`}>
                      <Users size={20} className="text-white" />
                    </div>
                    <span className="font-medium">Manage Users</span>
                    <motion.div className="ml-auto opacity-0 group-hover:opacity-100">→</motion.div>
                  </motion.div>
                </Link>
              </div>
            )}
          </nav>

          {/* Decorative Card */}
          <div className={`mt-auto p-4 rounded-2xl border ${
            isDark 
              ? 'bg-gradient-to-br from-slate-800 to-slate-700 border-slate-600' 
              : 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100'
          }`}>
            <p className={`text-xs font-semibold mb-1 flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
              <Lightbulb size={14} />
              <span>Pro Tip</span>
            </p>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Use keyboard shortcuts for faster navigation
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 overflow-auto">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowLogoutConfirm(false)}
          >
            <motion.div
              className={`rounded-3xl p-8 w-full max-w-md shadow-2xl border ${
                isDark 
                  ? 'bg-slate-800 border-slate-700' 
                  : 'bg-white border-blue-100'
              }`}
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center">
                <div className="h-16 w-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <LogOut size={32} className="text-white" />
                </div>
                <h2 className={`text-2xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                  Sign Out?
                </h2>
                <p className={`mb-6 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Are you sure you want to logout?
                </p>
                <div className="flex gap-3">
                  <motion.button
                    onClick={() => setShowLogoutConfirm(false)}
                    className={`flex-1 px-4 py-3 rounded-xl font-medium ${
                      isDark 
                        ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancel
                  </motion.button>
                  <motion.button
                    onClick={handleConfirmLogout}
                    className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium shadow-lg shadow-blue-500/30"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Logout
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
