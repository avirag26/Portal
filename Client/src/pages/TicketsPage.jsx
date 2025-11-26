import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';
import { fetchMe } from '../state/authSlice.js';
import { setTickets, addTicket, updateTicket } from '../state/ticketSlice.js';
import { ticketsApi, createTicketApi, updateTicketStatusApi } from '../services.js';
import AppShell from '../components/AppShell.jsx';
import TicketForm from '../components/TicketForm.jsx';
import TicketList from '../components/TicketList.jsx';

export default function TicketsPage({ isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const tickets = useSelector((s) => s.tickets.list);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchMe());
    ticketsApi().then((res) => {
      dispatch(setTickets(res.data));
    });
  }, [dispatch]);

  const handleSubmitTicket = async ({ title, description, status, file }) => {
    if (!title.trim() || !description.trim()) return;
    setCreating(true);
    try {
      if (editing) {
        const res = await updateTicketStatusApi(editing._id, status || editing.status);
        dispatch(updateTicket({ ...res.data, title, description }));
        setEditing(null);
      } else {
        const res = await createTicketApi({ title, description, status, file });
        dispatch(addTicket(res.data));
      }
    } finally {
      setCreating(false);
    }
  };

  const cycleStatus = (current) => {
    if (current === 'open') return 'in-progress';
    if (current === 'in-progress') return 'closed';
    return 'open';
  };

  const handleStatusClick = async (ticket) => {
    if (user?.role !== 'admin') return;
    const nextStatus = cycleStatus(ticket.status);
    const res = await updateTicketStatusApi(ticket._id, nextStatus);
    dispatch(updateTicket(res.data));
  };

  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
              All Tickets
            </h1>
            <p className={`text-sm md:text-base ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Manage and track all support tickets
            </p>
          </div>
          <motion.div
            className={`px-4 py-2 rounded-full backdrop-blur-sm border shadow-sm ${
              isDark 
                ? 'bg-slate-800/80 border-slate-700' 
                : 'bg-white/80 border-blue-100'
            }`}
            whileHover={{ scale: 1.05 }}
          >
            <span className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              {tickets.length} Total
            </span>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.5fr,1fr] gap-4 md:gap-6">
          <div className={`backdrop-blur-xl border rounded-3xl p-6 shadow-lg ${
            isDark 
              ? 'bg-slate-800/80 border-slate-700' 
              : 'bg-white/80 border-blue-100'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                Ticket List
              </h2>
              {user?.role === 'admin' && (
                <span className="text-xs px-3 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center gap-1">
                  <Crown size={12} />
                  Admin View
                </span>
              )}
            </div>
            <TicketList
              tickets={tickets}
              isAdmin={user?.role === 'admin'}
              onStatusClick={handleStatusClick}
              onEditClick={setEditing}
              isDark={isDark}
            />
          </div>

          <div className={`backdrop-blur-xl border rounded-3xl p-6 shadow-lg ${
            isDark 
              ? 'bg-slate-800/80 border-slate-700' 
              : 'bg-white/80 border-blue-100'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h2 className={`text-xl font-bold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>
                {editing ? 'Edit Ticket' : 'Quick Create'}
              </h2>
              {editing && (
                <motion.button
                  onClick={() => setEditing(null)}
                  className={`text-xs px-3 py-1 rounded-full ${
                    isDark 
                      ? 'bg-slate-700 hover:bg-slate-600 text-slate-200' 
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Cancel
                </motion.button>
              )}
            </div>
            <TicketForm
              initialTicket={editing || null}
              onSubmit={handleSubmitTicket}
              loading={creating}
              isDark={isDark}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
