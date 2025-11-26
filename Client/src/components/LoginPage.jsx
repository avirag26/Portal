import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Zap, Lock, BarChart3, Palette, Rocket } from 'lucide-react';
import { login, fetchMe } from '../state/authSlice.js';
import FloatingParticles from './FloatingParticles.jsx';

export default function LoginPage({ isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, status, error } = useSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (token) {
      // Fetch user data first, then redirect
      dispatch(fetchMe()).then(() => {
        navigate('/');
      });
    }
  }, [token, navigate, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ email, password }));
  };

  return (
    <div className={`min-h-screen relative flex items-center justify-center p-4 overflow-hidden ${
      isDark 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-blue-50 via-white to-cyan-50'
    }`}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className={`absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl ${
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
          className={`absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-cyan-600/20' : 'bg-cyan-400/20'
          }`}
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -50, 0],
            y: [0, -30, 0],
          }}
          transition={{ duration: 15, repeat: Infinity }}
        />
      </div>

      <FloatingParticles />

      {/* Theme Toggle Button */}
      <motion.button
        onClick={onToggleTheme}
        className={`fixed top-6 right-6 z-50 p-3 rounded-full backdrop-blur-sm border shadow-lg ${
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

      <div className="relative z-10 w-full max-w-6xl grid md:grid-cols-2 gap-12 items-center">
        {/* Left Side - Info */}
        <motion.div
          className="hidden md:block space-y-6"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-sm border shadow-sm ${
              isDark 
                ? 'bg-slate-800/80 border-slate-700' 
                : 'bg-white/80 border-blue-200'
            }`}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
            <span className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              Live Support System
            </span>
          </motion.div>

          <h1 className={`text-5xl font-bold leading-tight ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
            Welcome to
            <span className="block bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mt-2">
              Brototype Helpdesk
            </span>
          </h1>

          <p className={`text-lg ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Experience modern ticket management with our intuitive platform.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-4">
            {[
              { icon: Zap, label: 'Lightning Fast', desc: 'Instant responses' },
              { icon: Lock, label: 'Secure', desc: 'Protected data' },
              { icon: BarChart3, label: 'Analytics', desc: 'Track everything' },
              { icon: Palette, label: 'Modern UI', desc: 'Beautiful design' },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                className={`p-4 rounded-2xl backdrop-blur-sm border shadow-sm ${
                  isDark 
                    ? 'bg-slate-800/80 border-slate-700' 
                    : 'bg-white/80 border-blue-100'
                }`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + idx * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <div className="mb-2">
                  <feature.icon size={32} className={isDark ? 'text-blue-400' : 'text-blue-600'} />
                </div>
                <h3 className={`font-semibold text-sm ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  {feature.label}
                </h3>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Right Side - Login Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl ${
              isDark 
                ? 'bg-slate-800/90 border-slate-700' 
                : 'bg-white/90 border-blue-100'
            }`}
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            <div className="text-center mb-8">
              <motion.div
                className="inline-flex h-16 w-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 items-center justify-center text-2xl mb-4 shadow-lg shadow-blue-500/30"
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                <Rocket size={32} className="text-white" />
              </motion.div>
              <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Welcome Back
              </h2>
              <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
                Sign in to continue your journey
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                    isDark 
                      ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
                      : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
                  }`}
                  placeholder="your@email.com"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <label className={`block text-sm font-medium mb-2 ${
                  isDark ? 'text-slate-300' : 'text-slate-700'
                }`}>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                    isDark 
                      ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
                      : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
                  }`}
                  placeholder="••••••••"
                />
              </motion.div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm"
                >
                  {error}
                </motion.div>
              )}

              <motion.button
                type="submit"
                disabled={status === 'loading'}
                className="relative w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold shadow-lg shadow-blue-500/30 overflow-hidden group"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <span className="relative z-10">
                  {status === 'loading' ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span
                        className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Signing in...
                    </span>
                  ) : (
                    'Sign In'
                  )}
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                  animate={{ x: ['-200%', '200%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
              </motion.button>

              <div className="text-center space-y-2 pt-4">
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Don't have an account?{' '}
                  <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium">
                    Sign up
                  </Link>
                </p>
                <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Admin?{' '}
                  <Link to="/admin/login" className="text-cyan-600 hover:text-cyan-700 font-medium">
                    Admin login
                  </Link>
                </p>
              </div>
            </form>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
