import AppShell from '../components/AppShell.jsx';
import UserProfile from '../components/UserProfile.jsx';

export default function ProfilePage({ isDark, onToggleTheme }) {
  return (
    <AppShell isDark={isDark} onToggleTheme={onToggleTheme}>
      <UserProfile isDark={isDark} />
    </AppShell>
  );
}
