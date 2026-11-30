import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { AuthPage } from './pages/AuthPage';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { OwnerDashboard } from './pages/OwnerDashboard';

const AppShell: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-4 border-aubergine border-t-brand-yellow rounded-full animate-spin" />
        <p className="text-xs font-semibold text-aubergine tracking-wide">
          Loading your Khulja Reward account...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between">
      <div>
        <Navbar />
        <main>
          {!user ? (
            <AuthPage />
          ) : user.role === 'OWNER' ? (
            <OwnerDashboard />
          ) : (
            <CustomerDashboard />
          )}
        </main>
      </div>

      <footer className="border-t border-gray-100 bg-gray-50/70 mt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <div>
            &copy; {new Date().getFullYear()} Khulja Reward Consumer Rewards India. All packs protected with tamper-evident serial verification.
          </div>
          <div className="flex items-center gap-4 font-medium text-gray-600">
            <span>100% Authentic Pack Guarantee</span>
            <span>&bull;</span>
            <span>Support: care@khuljareward.in</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}

export default App;
