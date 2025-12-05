import { AuthProvider } from './hooks/useAuth';
import LobbyPage from './pages/LobbyPage';

function AppContent() {
  return <LobbyPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
