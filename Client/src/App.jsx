import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoginPage from './components/LoginPage.jsx';
import RegisterPage from './components/RegisterPage.jsx';
import AdminLoginPage from './components/AdminLoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import TicketsPage from './pages/TicketsPage.jsx';
import CreateTicketPage from './pages/CreateTicketPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import AdminTicketsPage from './pages/AdminTicketsPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import TicketChatPage from './pages/TicketChatPage.jsx';
import DirectChatPage from './pages/DirectChatPage.jsx';

export default function App() {
  const token = useSelector((s) => s.auth.token);
  const user = useSelector((s) => s.auth.user);
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  const toggleTheme = () => {
    setIsDark((prev) => {
      const newValue = !prev;
      localStorage.setItem('darkMode', JSON.stringify(newValue));
      return newValue;
    });
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          token ? (
            user?.role === 'admin' ? (
              <AdminDashboard isDark={isDark} onToggleTheme={toggleTheme} />
            ) : (
              <TicketsPage isDark={isDark} onToggleTheme={toggleTheme} />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="/login" element={<LoginPage isDark={isDark} onToggleTheme={toggleTheme} />} />
      <Route path="/register" element={<RegisterPage isDark={isDark} onToggleTheme={toggleTheme} />} />
      <Route path="/admin/login" element={<AdminLoginPage isDark={isDark} onToggleTheme={toggleTheme} />} />
      <Route
        path="/admin/dashboard"
        element={token ? <AdminDashboard isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/tickets"
        element={token ? <TicketsPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/tickets/new"
        element={token ? <CreateTicketPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/admin/users"
        element={token ? <AdminUsersPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/admin/tickets"
        element={token ? <AdminTicketsPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/profile"
        element={token ? <ProfilePage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/tickets/:ticketId/chat"
        element={token ? <TicketChatPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/chat"
        element={token ? <DirectChatPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/chat/:userId"
        element={token ? <DirectChatPage isDark={isDark} onToggleTheme={toggleTheme} /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}
