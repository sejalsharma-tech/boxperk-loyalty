import React, { useState } from 'react';
import { PackageCheck, ShieldAlert, QrCode, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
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
      if (isRegister) {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (demoEmail: string, demoPass: string) => {
    setError('');
    setSubmitting(true);
    try {
      await login(demoEmail, demoPass);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Demo login failed. Ensure FastAPI backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white flex flex-col lg:flex-row">
      {/* Left Brand Showcase Panel */}
      <div className="lg:w-1/2 bg-aubergine text-white p-8 sm:p-14 flex flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-yellow mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            <span>VERIFIED FACTORY-TO-CUSTOMER LOYALTY</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Every Box Unlocks <span className="text-brand-yellow">Verified Rewards.</span>
          </h1>
          <p className="mt-4 text-white/80 text-base sm:text-lg max-w-xl leading-relaxed">
            Scan the tamper-evident QR code printed inside your product box to verify authenticity,
            earn loyalty points, and redeem exclusive factory-direct rewards.
          </p>

          <div className="mt-10 grid sm:grid-cols-2 gap-4 max-w-xl">
            <div className="bg-aubergine-dark/80 border border-white/15 p-4 rounded-2xl">
              <QrCode className="w-6 h-6 text-brand-yellow mb-2" />
              <h3 className="font-bold text-sm">Single-Use Box Seals</h3>
              <p className="text-xs text-white/75 mt-1">
                Cryptographic 12-character codes locked atomically upon first claim.
              </p>
            </div>
            <div className="bg-aubergine-dark/80 border border-white/15 p-4 rounded-2xl">
              <ShieldAlert className="w-6 h-6 text-brand-yellow mb-2" />
              <h3 className="font-bold text-sm">Real-Time Anti-Fraud</h3>
              <p className="text-xs text-white/75 mt-1">
                Automated brute-force throttling, batch voiding, and audit telemetry.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/15 text-xs text-white/65 flex items-center gap-2">
          <PackageCheck className="w-4 h-4 text-brand-yellow" />
          <span>BoxPerk Manufacturing Loyalty Platform &bull; MySQL 8.0 + FastAPI + React</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="lg:w-1/2 p-8 sm:p-14 flex items-center justify-center bg-white">
        <div className="w-full max-w-md">
          {scannedCode && (
            <div className="mb-6 p-3.5 rounded-xl bg-brand-yellow/20 border border-brand-yellow text-aubergine text-sm font-medium">
              Box code <span className="font-mono font-bold">{scannedCode}</span> detected! Sign in or create an account to claim your points.
            </div>
          )}

          <h2 className="text-2xl font-extrabold text-aubergine">
            {isRegister ? 'Create Customer Account' : 'Sign In to BoxPerk'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {isRegister
              ? 'Register to start claiming points from your purchased boxes.'
              : 'Access your rewards wallet or the Factory Owner console.'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Sejal Sharma"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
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
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-sm cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError('');
              }}
              className="text-sm font-semibold text-aubergine hover:underline cursor-pointer"
            >
              {isRegister ? 'Already have an account? Sign in' : 'New customer? Create an account'}
            </button>
          </div>

          {/* One-click Demo Credentials */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">
              Instant Demo Access
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => quickLogin('customer@boxperk.io', 'Customer123!')}
                className="p-3 rounded-xl border-2 border-aubergine/20 hover:border-aubergine text-left transition cursor-pointer"
              >
                <div className="text-xs font-extrabold text-aubergine">Customer Demo</div>
                <div className="text-[11px] text-gray-500 mt-0.5">Claim boxes & redeem</div>
              </button>
              <button
                type="button"
                onClick={() => quickLogin('owner@boxperk.io', 'Owner123!')}
                className="p-3 rounded-xl border-2 border-brand-yellow bg-brand-yellow/10 hover:bg-brand-yellow/25 text-left transition cursor-pointer"
              >
                <div className="text-xs font-extrabold text-aubergine">Factory Owner Demo</div>
                <div className="text-[11px] text-gray-700 mt-0.5">Mint batches & monitor</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
