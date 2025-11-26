import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { addTicket } from '../state/ticketSlice.js';
import { createTicketApi } from '../services.js';
import AppShell from '../components/AppShell.jsx';
import TicketForm from '../components/TicketForm.jsx';

export default function CreateTicketPage({ isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const [creating, setCreating] = useState(false);

  const handleSubmitTicket = async ({ title, description, status, priority, category, file }) => {
    console.log('Creating ticket with data:', { title, description, status, priority, category, hasFile: !!file });
    
    if (!title.trim() || !description.trim()) {
      alert('Please fill in title and description');
      return;
    }
    
    setCreating(true);
    try {
      const res = await createTicketApi({ title, description, status, priority, category, file });
      console.log('Ticket created successfully:', res);
      dispatch(addTicket(res.data));
      alert('Ticket created successfully!');
      // Redirect to tickets page after creation
      window.location.href = '/';
    } catch (error) {
      console.error('Error creating ticket:', error);
      console.error('Error details:', error.response?.data);
      alert(`Failed to create ticket: ${error.response?.data?.message || error.message}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
            Create New Ticket
          </h1>
          <p className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            Describe your issue and we'll help you resolve it
          </p>
        </div>

        <div className={`backdrop-blur-xl border rounded-3xl p-8 shadow-lg ${
          isDark 
            ? 'bg-slate-800/80 border-slate-700' 
            : 'bg-white/80 border-blue-100'
        }`}>
          <TicketForm initialTicket={null} onSubmit={handleSubmitTicket} loading={creating} isDark={isDark} />
        </div>
      </div>
    </AppShell>
  );
}
