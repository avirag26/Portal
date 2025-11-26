import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle, Crown, User, Edit, Save, Lightbulb } from 'lucide-react';
import { fetchMe, updateProfile } from '../state/authSlice.js';

export default function UserProfile({ isDark }) {
  const dispatch = useDispatch();
  const { user, status } = useSelector((s) => s.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!user) {
      dispatch(fetchMe());
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    setAvatarFile(file || null);
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
    } else {
      setAvatarPreview(null);
    }
  };

  const handleSave = async () => {
    try {
      await dispatch(updateProfile({ name, email })).unwrap();
      setIsEditing(false);
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      alert('Failed to update profile: ' + error);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setName(user?.name || '');
    setEmail(user?.email || '');
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      <motion.div
        className="flex flex-col gap-1"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
          Profile
        </h1>
        <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
          View and edit your account details
        </p>
      </motion.div>

      {/* Success Message */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-700 flex items-center gap-2"
          >
            <CheckCircle size={20} />
            <span className="font-medium">{successMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        className={`relative backdrop-blur-xl rounded-3xl shadow-lg border p-6 flex flex-col md:flex-row gap-6 items-start overflow-hidden group ${
          isDark 
            ? 'bg-slate-800/80 border-slate-700' 
            : 'bg-white/80 border-blue-100'
        }`}
        initial={{ opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        whileHover={{ translateY: -3, scale: 1.01 }}
      >
        {/* Animated background gradient */}
        <motion.div
          className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 ${
            isDark 
              ? 'bg-gradient-to-br from-slate-700/50 via-slate-600/50 to-slate-700/50' 
              : 'bg-gradient-to-br from-blue-50/50 via-cyan-50/50 to-blue-50/50'
          }`}
          initial={false}
        />

        <div className="flex flex-col items-center gap-3 w-full md:w-40 relative z-10">
          <motion.div
            className="relative h-24 w-24 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 border-4 border-white flex items-center justify-center overflow-hidden shadow-xl"
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ duration: 0.3 }}
          >
            {avatarPreview ? (
              <motion.img
                src={avatarPreview}
                alt="Avatar preview"
                className="h-full w-full object-cover"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              />
            ) : (
              <motion.span
                className="text-white text-2xl font-bold"
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || 'U'}
              </motion.span>
            )}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 to-transparent pointer-events-none" />
          </motion.div>

          {isEditing && (
            <motion.label
              className="text-xs font-medium text-blue-600 cursor-pointer hover:text-blue-700 transition-colors relative group/label"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="relative">
                Change photo
                <motion.span
                  className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 origin-left"
                  initial={{ scaleX: 0 }}
                  whileHover={{ scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                />
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </motion.label>
          )}

          <AnimatePresence>
            {avatarFile && (
              <motion.p
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`text-[11px] text-center max-w-[160px] border rounded-lg px-2 py-1.5 ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 text-slate-400' 
                    : 'bg-blue-50 border-blue-100 text-slate-500'
                }`}
              >
                Preview only. Server upload not implemented yet.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 space-y-4 text-sm relative z-10">
          <motion.div
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <label className={`block mb-1.5 text-xs font-semibold ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Name</label>
            <motion.input
              className={`w-full border rounded-xl px-4 py-3 transition-all ${
                isEditing 
                  ? isDark 
                    ? 'bg-slate-700 border-slate-600 text-slate-100' 
                    : 'bg-white border-blue-200 text-slate-800'
                  : isDark 
                    ? 'bg-slate-700/50 border-slate-600 text-slate-300' 
                    : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isEditing}
              whileHover={isEditing ? { scale: 1.01 } : {}}
            />
          </motion.div>

          <motion.div
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            <label className={`block mb-1.5 text-xs font-semibold ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Email</label>
            <motion.input
              className={`w-full border rounded-xl px-4 py-3 transition-all ${
                isEditing 
                  ? isDark 
                    ? 'bg-slate-700 border-slate-600 text-slate-100' 
                    : 'bg-white border-blue-200 text-slate-800'
                  : isDark 
                    ? 'bg-slate-700/50 border-slate-600 text-slate-300' 
                    : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isEditing}
              whileHover={isEditing ? { scale: 1.01 } : {}}
            />
          </motion.div>

          <motion.div
            initial={{ x: -10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <label className={`block mb-1.5 text-xs font-semibold ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}>Role</label>
            <motion.div className="relative">
              <motion.input
                className={`w-full border rounded-xl px-4 py-3 transition-all ${
                  isDark 
                    ? 'bg-gradient-to-r from-slate-700 to-slate-600 border-slate-600 text-slate-300' 
                    : 'bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200 text-slate-600'
                }`}
                value={user?.role || ''}
                disabled
              />
              <motion.span
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-medium uppercase tracking-wide px-3 py-1 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-md flex items-center gap-1"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {user?.role === 'admin' ? <><Crown size={14} /> Admin</> : <><User size={14} /> User</>}
              </motion.span>
            </motion.div>
          </motion.div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            {!isEditing ? (
              <motion.button
                onClick={() => setIsEditing(true)}
                className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium shadow-lg shadow-blue-500/30 flex items-center justify-center gap-2"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Edit size={16} />
                Edit Profile
              </motion.button>
            ) : (
              <>
                <motion.button
                  onClick={handleCancel}
                  className={`flex-1 px-4 py-3 rounded-xl font-medium ${
                    isDark 
                      ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  onClick={handleSave}
                  disabled={status === 'loading'}
                  className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium shadow-lg shadow-blue-500/30 disabled:opacity-50"
                  whileHover={{ scale: status === 'loading' ? 1 : 1.02 }}
                  whileTap={{ scale: status === 'loading' ? 1 : 0.98 }}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  {status === 'loading' ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span
                        className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      />
                      Saving...
                    </span>
                  ) : (
                    <>
                      <Save size={16} />
                      Save Changes
                    </>
                  )}
                </motion.button>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Additional Info Card */}
      <motion.div
        className={`border rounded-2xl p-6 ${
          isDark 
            ? 'bg-gradient-to-br from-slate-800 to-slate-700 border-slate-600' 
            : 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100'
        }`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${
          isDark ? 'text-slate-200' : 'text-slate-800'
        }`}>
          <Lightbulb size={18} />
          <span>Account Information</span>
        </h3>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <p className={isDark ? 'text-slate-400 mb-1' : 'text-slate-500 mb-1'}>Account Type</p>
            <p className={`font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              {user?.role === 'admin' ? 'Administrator' : 'Standard User'}
            </p>
          </div>
          <div>
            <p className={isDark ? 'text-slate-400 mb-1' : 'text-slate-500 mb-1'}>Status</p>
            <p className="font-semibold text-green-600 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
              Active
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
