import React, { useState } from 'react';
import {
  PackageCheck,
  ShieldCheck,
  QrCode,
  ArrowRight,
  Lock,
  Building2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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
      {/* Left Enterprise Brand Panel */}
      <div className="lg:w-1/2 bg-aubergine text-white p-8 sm:p-14 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-yellow tracking-wide mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>ANTI-COUNTERFEIT &amp; LOYALTY INFRASTRUCTURE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Authentic Packaging. <span className="text-brand-yellow">Verified Rewards.</span>
          </h1>
          <p className="mt-4 text-white/80 text-base sm:text-lg max-w-xl leading-relaxed">
            Every factory-sealed unit carries a cryptographic single-use serial code. Customers
            verify product provenance in seconds and redeem points for direct rewards in ₹ INR.
          </p>

          <div className="mt-10 grid sm:grid-cols-2 gap-4 max-w-xl">
            <div className="bg-aubergine-dark/85 border border-white/15 p-5 rounded-2xl">
              <QrCode className="w-6 h-6 text-brand-yellow mb-2.5" />
              <h3 className="font-bold text-sm">Cryptographic Box Seals</h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed">
                12-character SHA-256 hashed serials with atomic row-level locking prevent duplicate claims.
              </p>
            </div>
            <div className="bg-aubergine-dark/85 border border-white/15 p-5 rounded-2xl">
              <Lock className="w-6 h-6 text-brand-yellow mb-2.5" />
              <h3 className="font-bold text-sm">Factory Batch Governance</h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed">
                Real-time SKU issuance telemetry, instant batch voiding, and brute-force rate limiting.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 text-xs text-white/65 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-brand-yellow" />
            <span>BoxPerk Supply Chain Loyalty Platform</span>
          </div>
          <span>ISO-Grade Audit Trail</span>
        </div>
      </div>

      {/* Right Authentication Panel */}
      <div className="lg:w-1/2 p-8 sm:p-14 flex items-center justify-center bg-white">
        <div className="w-full max-w-md">
          {scannedCode && (
            <div className="mb-6 p-3.5 rounded-xl bg-brand-yellow/20 border border-brand-yellow text-aubergine text-sm font-medium">
              Package serial <span className="font-mono font-bold">{scannedCode}</span> verified in URL. Sign in to credit your loyalty wallet.
            </div>
          )}

          {/* Role Portal Segmented Control */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-gray-100 border border-gray-200 mb-6">
            <button
              type="button"
              onClick={() => {
                setPortalMode('CUSTOMER');
                setError('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                portalMode === 'CUSTOMER'
                  ? 'bg-aubergine text-white shadow-xs'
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
              className={`py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                portalMode === 'OWNER'
                  ? 'bg-aubergine text-white shadow-xs'
                  : 'text-gray-600 hover:text-aubergine'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Factory Operations</span>
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-aubergine">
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
              : 'Sign in to scan package codes and redeem rewards.'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {portalMode === 'CUSTOMER' && isRegister && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1">
                {portalMode === 'OWNER' ? 'Corporate Email' : 'Email Address'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={portalMode === 'OWNER' ? 'operations@boxperk.in' : 'name@company.in'}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-sm cursor-pointer disabled:opacity-60"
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
