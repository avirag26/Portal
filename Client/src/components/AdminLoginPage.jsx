import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Crown } from 'lucide-react';
import { login, fetchMe } from '../state/authSlice.js';
import FloatingParticles from './FloatingParticles.jsx';

export default function AdminLoginPage({ isDark, onToggleTheme }) {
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
        : 'bg-gradient-to-br from-blue-50 via-white to-indigo-50'
    }`}>
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className={`absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-indigo-600/20' : 'bg-indigo-400/20'
          }`}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 18, repeat: Infinity }}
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
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </motion.button>

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <motion.div 
          className={`backdrop-blur-xl border rounded-3xl p-8 shadow-2xl ${
            isDark 
              ? 'bg-slate-800/90 border-slate-700' 
              : 'bg-white/90 border-blue-100'
          }`}
          whileHover={{ scale: 1.02 }}
        >
          <div className="text-center mb-8">
            <motion.div
              className="inline-flex h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 items-center justify-center text-2xl mb-4 shadow-lg shadow-indigo-500/30"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <Crown size={32} className="text-white" />
            </motion.div>
            <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
              Admin Access
            </h2>
            <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              Restricted area for administrators
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 focus:border-indigo-500 focus:ring-indigo-500/20 text-slate-100' 
                    : 'bg-white border-blue-200 focus:border-indigo-500 focus:ring-indigo-200 text-slate-800'
                }`}
                placeholder="admin@brototype.com"
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 focus:border-indigo-500 focus:ring-indigo-500/20 text-slate-100' 
                    : 'bg-white border-blue-200 focus:border-indigo-500 focus:ring-indigo-200 text-slate-800'
                }`}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={status === 'loading'}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-semibold shadow-lg shadow-indigo-500/30"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {status === 'loading' ? 'Authenticating...' : 'Admin Login'}
            </motion.button>

            <p className={`text-center text-sm pt-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Not an admin?{' '}
              <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
                User login
              </Link>
            </p>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}
