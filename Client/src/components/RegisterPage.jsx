import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sun, Moon, Sparkles } from 'lucide-react';
import { register, fetchMe } from '../state/authSlice.js';
import FloatingParticles from './FloatingParticles.jsx';

export default function RegisterPage({ isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, status, error } = useSelector((s) => s.auth);
  const [name, setName] = useState('');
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
    dispatch(register({ name, email, password }));
  };

  return (
    <div className={`min-h-screen relative flex items-center justify-center p-4 overflow-hidden ${
      isDark 
        ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900' 
        : 'bg-gradient-to-br from-cyan-50 via-white to-blue-50'
    }`}>
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className={`absolute top-0 right-1/4 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-cyan-600/20' : 'bg-cyan-400/20'
          }`}
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 0] }}
          transition={{ duration: 20, repeat: Infinity }}
        />
        <motion.div
          className={`absolute bottom-0 left-1/4 w-96 h-96 rounded-full blur-3xl ${
            isDark ? 'bg-blue-600/20' : 'bg-blue-400/20'
          }`}
          animate={{ scale: [1.2, 1, 1.2], rotate: [180, 0, 180] }}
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
      >
        {isDark ? <Sun size={20} /> : <Moon size={20} />}
      </motion.button>

      <motion.div
        className="relative z-10 w-full max-w-md"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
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
              className="inline-flex h-16 w-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 items-center justify-center text-2xl mb-4 shadow-lg shadow-cyan-500/30"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles size={32} className="text-white" />
            </motion.div>
            <h2 className={`text-3xl font-bold mb-2 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
              Create Account
            </h2>
            <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              Join us and start your journey
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 focus:border-cyan-500 focus:ring-cyan-500/20 text-slate-100' 
                    : 'bg-white border-blue-200 focus:border-cyan-500 focus:ring-cyan-200 text-slate-800'
                }`}
                placeholder="John Doe"
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 focus:border-cyan-500 focus:ring-cyan-500/20 text-slate-100' 
                    : 'bg-white border-blue-200 focus:border-cyan-500 focus:ring-cyan-200 text-slate-800'
                }`}
                placeholder="your@email.com"
              />
            </motion.div>

            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
              <label className={`block text-sm font-medium mb-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 focus:border-cyan-500 focus:ring-cyan-500/20 text-slate-100' 
                    : 'bg-white border-blue-200 focus:border-cyan-500 focus:ring-cyan-200 text-slate-800'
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
              className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-lg shadow-cyan-500/30"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {status === 'loading' ? 'Creating Account...' : 'Sign Up'}
            </motion.button>

            <p className={`text-center text-sm pt-4 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Already have an account?{' '}
              <Link to="/login" className="text-cyan-600 hover:text-cyan-700 font-medium">
                Sign in
              </Link>
            </p>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}
