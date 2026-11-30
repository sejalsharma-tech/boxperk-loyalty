import React, { useState } from 'react';
import { LogOut, ShieldCheck, Sparkles, User as UserIcon, Volume2, VolumeX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';
import { isSoundEnabled, playChime, toggleSound } from '../utils/sound';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const [muted, setMuted] = useState(!isSoundEnabled());

  const handleToggleSound = () => {
    const enabled = toggleSound();
    setMuted(!enabled);
    if (enabled) playChime('success');
  };

  return (
    <header className="sticky top-0 z-40 bg-aubergine text-white shadow-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BrandLogo size={38} variant="light" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight leading-none">
                Khulja Reward
              </span>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-brand-yellow">
                INDIA
              </span>
            </div>
            <p className="text-[11px] text-white/75 leading-tight mt-0.5">
              Genuine Bottle Verification &amp; Rewards
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Interactive Sound Effects Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            title={muted ? 'Unmute verification chimes' : 'Mute verification chimes'}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/85 hover:text-brand-yellow transition cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-brand-yellow" />}
          </button>

          {user && (
            <>
              {user.role === 'CUSTOMER' ? (
                <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-sm border border-white/15">
                  <UserIcon className="w-4 h-4 text-brand-yellow" />
                  <span className="font-medium">{user.full_name}</span>
                  <span className="bg-brand-yellow text-aubergine font-extrabold px-2.5 py-0.5 rounded-full text-xs">
                    {user.points_balance.toLocaleString('en-IN')} pts
                  </span>
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2 bg-white/10 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-brand-yellow border border-white/15">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Factory Operations &bull; {user.full_name}</span>
                </div>
              )}

              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </>
          )}

          {!user && (
            <div className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-brand-yellow bg-white/10 px-3 py-1.5 rounded-full border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              <span>100% Authentic Pack Rewards</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
