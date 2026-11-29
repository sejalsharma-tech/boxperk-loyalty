import React from 'react';
import { PackageCheck, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-aubergine text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-brand-yellow text-aubergine p-2 rounded-xl shadow-sm">
            <PackageCheck className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight">BoxPerk</span>
            <span className="ml-2 text-xs uppercase tracking-widest bg-aubergine-light text-brand-yellow px-2 py-0.5 rounded-full font-semibold">
              Loyalty Engine
            </span>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-aubergine-dark/70 border border-white/15 px-3.5 py-1.5 rounded-full text-sm">
              {user.role === 'OWNER' ? (
                <ShieldCheck className="w-4 h-4 text-brand-yellow" />
              ) : (
                <UserIcon className="w-4 h-4 text-brand-yellow" />
              )}
              <span className="font-medium text-white">{user.full_name}</span>
              <span className="text-xs px-2 py-0.5 rounded bg-brand-yellow text-aubergine font-bold">
                {user.role === 'OWNER' ? 'FACTORY OWNER' : `${user.points_balance} PTS`}
              </span>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-brand-yellow transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
