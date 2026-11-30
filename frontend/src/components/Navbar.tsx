import React from 'react';
import { LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-aubergine text-white shadow-md sticky top-0 z-40 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 group cursor-pointer">
          <BrandLogo size={38} variant="light" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight">Khulja Reward</span>
              <span className="text-[10px] uppercase tracking-widest bg-aubergine-light border border-brand-yellow/30 text-brand-yellow px-2 py-0.5 rounded-full font-bold">
                India
              </span>
            </div>
            <p className="text-[11px] text-white/70 hidden sm:block leading-none mt-0.5">
              Genuine Pack Verification &amp; Rewards
            </p>
          </div>
        </div>

        {user && (
          <div className="flex items-center gap-4 animate-fade-up">
            <div className="hidden sm:flex items-center gap-2.5 bg-aubergine-dark/80 border border-white/15 px-3.5 py-1.5 rounded-full text-sm">
              {user.role === 'OWNER' ? (
                <ShieldCheck className="w-4 h-4 text-brand-yellow" />
              ) : (
                <UserIcon className="w-4 h-4 text-brand-yellow" />
              )}
              <span className="font-medium text-white">{user.full_name}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-yellow text-aubergine font-extrabold">
                {user.role === 'OWNER'
                  ? 'Factory Admin'
                  : `${user.points_balance.toLocaleString('en-IN')} pts`}
              </span>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 text-sm font-semibold text-white/90 hover:text-brand-yellow transition-colors duration-200 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
