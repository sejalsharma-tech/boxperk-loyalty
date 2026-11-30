import React, { useState } from 'react';
import {
  PackageCheck,
  ShieldCheck,
  QrCode,
  ArrowRight,
  Lock,
  Building2,
  UserCheck,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const [portalMode, setPortalMode] = useState<'CUSTOMER' | 'OWNER'>('CUSTOMER');
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const scannedCode = new URLSearchParams(window.location.search).get('code');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (portalMode === 'CUSTOMER' && isRegister) {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white flex flex-col lg:flex-row">
      {/* Left Enterprise Showcase Panel with Aurora Mesh & Floating Seal Card */}
      <div className="lg:w-1/2 bg-aubergine-aurora text-white p-8 sm:p-14 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative radial glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #ECB22E 0%, transparent 70%)' }}
        />

        <div className="relative z-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 glass-dark px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-yellow tracking-wide mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ANTI-COUNTERFEIT &amp; LOYALTY INFRASTRUCTURE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
            Authentic Packaging. <br />
            <span className="text-brand-yellow">Verified Rewards.</span>
          </h1>
          <p className="mt-4 text-white/80 text-base sm:text-lg max-w-xl leading-relaxed">
            Every factory-sealed unit carries a cryptographic single-use serial code. Customers
            verify product provenance in seconds and redeem points for direct rewards in ₹ INR.
          </p>

          {/* Floating Tamper-Evident Box Seal Visual Card */}
          <div className="mt-8 glass-dark rounded-2xl p-5 max-w-md animate-float-slow shadow-xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={32} variant="light" />
                <div>
                  <div className="text-xs font-extrabold tracking-wider uppercase text-brand-yellow">
                    Tamper-Evident Inner Seal
                  </div>
                  <div className="text-[11px] text-white/70">SHA-256 Single-Use Verification</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                GENUINE
              </span>
            </div>

            <div className="mt-3.5 flex items-center justify-between text-xs">
              <div>
                <div className="text-white/60 uppercase text-[10px] font-bold">Serial Format</div>
                <div className="font-mono font-extrabold text-sm tracking-widest text-white mt-0.5">
                  XXXX-XXXX-XXXX
                </div>
              </div>
              <div className="text-right">
                <div className="text-white/60 uppercase text-[10px] font-bold">Reward Value</div>
                <div className="font-extrabold text-sm text-brand-yellow mt-0.5">
                  +250 to 500 PTS
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid sm:grid-cols-2 gap-4 max-w-xl">
            <div className="glass-dark p-4 rounded-2xl">
              <QrCode className="w-5 h-5 text-brand-yellow mb-2" />
              <h3 className="font-bold text-sm">Atomic Row Locking</h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed">
                MySQL row-level locking blocks concurrent duplicate claims in real time.
              </p>
            </div>
            <div className="glass-dark p-4 rounded-2xl">
              <Lock className="w-5 h-5 text-brand-yellow mb-2" />
              <h3 className="font-bold text-sm">Factory Batch Governance</h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed">
                Live SKU scan telemetry, instant batch voiding, and brute-force lockout protection.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/15 text-xs text-white/65 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-brand-yellow" />
            <span>BoxPerk Supply Chain Loyalty Platform</span>
          </div>
          <span>INR (₹) Enterprise Edition</span>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:w-1/2 p-8 sm:p-14 flex items-center justify-center bg-white">
        <div className="w-full max-w-md animate-fade-up">
          {scannedCode && (
            <div className="mb-6 p-3.5 rounded-xl bg-brand-yellow/20 border border-brand-yellow text-aubergine text-sm font-medium">
              Package serial <span className="font-mono font-bold">{scannedCode}</span> detected! Sign in to credit your loyalty wallet.
            </div>
          )}

          {/* Role Portal Segmented Control */}
          <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-gray-100 border border-gray-200 mb-6">
            <button
              type="button"
              onClick={() => {
                setPortalMode('CUSTOMER');
                setError('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                portalMode === 'CUSTOMER'
                  ? 'bg-aubergine text-white shadow-sm'
                  : 'text-gray-600 hover:text-aubergine'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Customer Portal</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPortalMode('OWNER');
                setIsRegister(false);
                setError('');
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                portalMode === 'OWNER'
                  ? 'bg-aubergine text-white shadow-sm'
                  : 'text-gray-600 hover:text-aubergine'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Factory Operations</span>
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-aubergine tracking-tight">
            {portalMode === 'OWNER'
              ? 'Factory Operations Sign In'
              : isRegister
              ? 'Register Customer Account'
              : 'Customer Wallet Sign In'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {portalMode === 'OWNER'
              ? 'Authorized plant personnel only. Manage SKU batches, rewards, and security telemetry.'
              : isRegister
              ? 'Create your loyalty profile to claim points from verified factory boxes.'
              : 'Sign in to scan package QR codes and redeem rewards in ₹ INR.'}
          </p>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {portalMode === 'CUSTOMER' && isRegister && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine focus:ring-2 focus:ring-aubergine/15 transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1.5">
                {portalMode === 'OWNER' ? 'Corporate Email' : 'Email Address'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={portalMode === 'OWNER' ? 'operations@boxperk.in' : 'name@example.com'}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine focus:ring-2 focus:ring-aubergine/15 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine focus:ring-2 focus:ring-aubergine/15 transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-sm cursor-pointer disabled:opacity-60 btn-gold-shimmer"
            >
              <span>
                {submitting
                  ? 'Authenticating...'
                  : portalMode === 'OWNER'
                  ? 'Access Factory Console'
                  : isRegister
                  ? 'Create Loyalty Account'
                  : 'Sign In'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {portalMode === 'CUSTOMER' && (
            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setError('');
                }}
                className="text-sm font-semibold text-aubergine hover:underline cursor-pointer"
              >
                {isRegister
                  ? 'Already registered? Sign in to your wallet'
                  : 'New customer? Register for a loyalty wallet'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
