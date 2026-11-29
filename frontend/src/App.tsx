import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { AuthPage } from './pages/AuthPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { OwnerDashboard } from './pages/OwnerDashboard';

const MainRouter: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-aubergine font-bold">
        Loading BoxPerk...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {!user ? (
        <AuthPage />
      ) : user.role === 'OWNER' ? (
        <OwnerDashboard />
      ) : (
        <CustomerDashboard />
      )}
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <MainRouter />
    </AuthProvider>
  );
}

export default App;
