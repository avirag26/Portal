import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, File, Tag, Zap, BarChart3, Paperclip, Check, Save, Sparkles } from 'lucide-react';

export default function TicketForm({ initialTicket, onSubmit, loading, isDark, isAdmin }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('open');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('general');
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (initialTicket) {
      setTitle(initialTicket.title || '');
      setDescription(initialTicket.description || '');
      setStatus(initialTicket.status || 'open');
      setPriority(initialTicket.priority || 'medium');
      setCategory(initialTicket.category || 'general');
    }
  }, [initialTicket]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, description, status, priority, category, file });
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="space-y-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Title Input */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.05 }}
      >
        <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 ${
          isDark ? 'text-slate-300' : 'text-slate-700'
        }`}>
          <FileText size={16} />
          <span>Title</span>
        </label>
        <motion.input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none ${
            isDark 
              ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
              : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
          }`}
          placeholder="Brief description of your issue..."
          whileFocus={{ scale: 1.01 }}
          required
        />
      </motion.div>

      {/* Description Textarea */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 ${
          isDark ? 'text-slate-300' : 'text-slate-700'
        }`}>
          <File size={16} />
          <span>Description</span>
        </label>
        <motion.textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none resize-none ${
            isDark 
              ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
              : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
          }`}
          placeholder="Provide detailed information about your issue..."
          whileFocus={{ scale: 1.01 }}
          required
        />
      </motion.div>

      {/* Category, Priority and Status Grid */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
      >
        {/* Category Select */}
        <div>
          <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 ${
            isDark ? 'text-slate-300' : 'text-slate-700'
          }`}>
            <Tag size={16} />
            <span>Category</span>
          </label>
          <motion.select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none cursor-pointer ${
              isDark 
                ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
                : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
            }`}
            whileTap={{ scale: 0.98 }}
          >
            <option value="general">General</option>
            <option value="technical">Technical</option>
            <option value="billing">Billing</option>
            <option value="bug">Bug Report</option>
            <option value="feature">Feature Request</option>
          </motion.select>
        </div>

        {/* Priority Select */}
        <div>
          <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 ${
            isDark ? 'text-slate-300' : 'text-slate-700'
          }`}>
            <Zap size={16} />
            <span>Priority</span>
          </label>
          <motion.select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none cursor-pointer ${
              isDark 
                ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
                : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
            }`}
            whileTap={{ scale: 0.98 }}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </motion.select>
        </div>

        {/* Status Select (only for admin editing) */}
        <AnimatePresence>
          {initialTicket && isAdmin && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}>
                <BarChart3 size={16} />
                <span>Status</span>
              </label>
              <motion.select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl border focus:ring-2 transition-all outline-none cursor-pointer ${
                  isDark 
                    ? 'bg-slate-700 border-slate-600 focus:border-blue-500 focus:ring-blue-500/20 text-slate-100' 
                    : 'bg-white border-blue-200 focus:border-blue-500 focus:ring-blue-200 text-slate-800'
                }`}
                whileTap={{ scale: 0.98 }}
              >
                <option value="pending">Pending</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </motion.select>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* File Upload */}
      <motion.div
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <label className={`block text-sm font-semibold mb-2 flex items-center gap-2 ${
          isDark ? 'text-slate-300' : 'text-slate-700'
        }`}>
          <Paperclip size={16} />
          <span>Attachment (optional)</span>
        </label>
        <motion.div className="relative" whileHover={{ scale: 1.01 }}>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className={`w-full px-4 py-3 rounded-xl border transition-all outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-blue-500 file:to-cyan-500 file:text-white hover:file:from-blue-600 hover:file:to-cyan-600 cursor-pointer ${
              isDark 
                ? 'bg-slate-700 border-slate-600 text-slate-100' 
                : 'bg-white border-blue-200 text-slate-800'
            }`}
          />
        </motion.div>

        <AnimatePresence>
          {file && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`mt-3 p-3 rounded-xl border flex items-center gap-2 ${
                isDark 
                  ? 'bg-slate-700 border-slate-600' 
                  : 'bg-blue-50 border-blue-200'
              }`}
            >
              <Check size={18} className="text-green-500" />
              <span className={`text-sm font-medium flex-1 ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                {file.name}
              </span>
              <motion.button
                type="button"
                onClick={() => setFile(null)}
                className={`text-xs px-2 py-1 rounded-full border ${
                  isDark 
                    ? 'bg-slate-600 border-slate-500 hover:border-red-400 hover:bg-red-900/30 text-slate-200' 
                    : 'bg-white border-blue-200 hover:border-red-300 hover:bg-red-50 text-slate-700'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Remove
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Submit Button */}
      <motion.button
        type="submit"
        disabled={loading}
        className="relative w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold shadow-lg shadow-blue-500/30 overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
        whileHover={!loading ? { scale: 1.02, y: -2 } : {}}
        whileTap={!loading ? { scale: 0.98 } : {}}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.25 }}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {loading ? (
            <>
              <motion.span
                className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              />
              <span>Saving...</span>
            </>
          ) : (
            <>
              {initialTicket ? <Save size={18} /> : <Sparkles size={18} />}
              <span>{initialTicket ? 'Update Ticket' : 'Create Ticket'}</span>
            </>
          )}
        </span>

        {!loading && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
            animate={{ x: ['-200%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </motion.button>
    </motion.form>
  );
}
