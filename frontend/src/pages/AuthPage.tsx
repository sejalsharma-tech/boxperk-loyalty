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
  Eye,
  EyeOff,
  Sparkles,
  X,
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
  const [showPassword, setShowPassword] = useState(false);
  const [legalModal, setLegalModal] = useState<'TERMS' | 'PRIVACY' | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const scannedCode = new URLSearchParams(window.location.search).get('code');

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (val.toLowerCase().includes('operations@') && portalMode !== 'OWNER') {
      setPortalMode('OWNER');
      setIsRegister(false);
    }
  };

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
      setError(err.response?.data?.detail || 'Incorrect email or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white flex flex-col lg:flex-row">
      {/* Left Brand Showcase Panel */}
      <div className="lg:w-1/2 bg-aubergine-aurora text-white p-8 sm:p-14 flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #ECB22E 0%, transparent 70%)' }}
        />

        <div className="relative z-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 glass-dark px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-yellow tracking-wide mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% ORIGINAL PACK VERIFICATION</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
            Unbox Original. <br />
            <span className="text-brand-yellow">Earn Real Rewards.</span>
          </h1>
          <p className="mt-4 text-white/85 text-base sm:text-lg max-w-xl leading-relaxed">
            Every sealed product box carries a unique 12-character code inside the lid. Scan the QR
            code to confirm your pack is 100% genuine and collect points redeemable for cashback
            vouchers and gifts in ₹.
          </p>

          {/* Floating Inner Lid Seal Preview */}
          <div className="mt-8 glass-dark rounded-2xl p-5 max-w-md animate-float-slow shadow-xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={32} variant="light" />
                <div>
                  <div className="text-xs font-extrabold tracking-wider uppercase text-brand-yellow">
                    Inside Box Seal Sticker
                  </div>
                  <div className="text-[11px] text-white/75">Valid for one-time customer claim</div>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                ORIGINAL
              </span>
            </div>

            <div className="mt-3.5 flex items-center justify-between text-xs">
              <div>
                <div className="text-white/60 uppercase text-[10px] font-bold">Pack Code</div>
                <div className="font-mono font-extrabold text-sm tracking-widest text-white mt-0.5">
                  XXXX-XXXX-XXXX
                </div>
              </div>
              <div className="text-right">
                <div className="text-white/60 uppercase text-[10px] font-bold">Instant Credit</div>
                <div className="font-extrabold text-sm text-brand-yellow mt-0.5">
                  +250 to 500 pts
                </div>
              </div>
            </div>
          </div>

          {/* Live Program Highlights */}
          <div className="mt-8 grid grid-cols-3 gap-3 max-w-md text-center">
            <div className="glass-dark rounded-2xl p-3">
              <div className="text-lg font-extrabold text-brand-yellow">100%</div>
              <div className="text-[11px] text-white/75 mt-0.5">Tamper-Proof</div>
            </div>
            <div className="glass-dark rounded-2xl p-3">
              <div className="text-lg font-extrabold text-brand-yellow">1 pt = ₹2</div>
              <div className="text-[11px] text-white/75 mt-0.5">Direct Value</div>
            </div>
            <div className="glass-dark rounded-2xl p-3">
              <div className="text-lg font-extrabold text-brand-yellow">Instant</div>
              <div className="text-[11px] text-white/75 mt-0.5">Wallet Credit</div>
            </div>
          </div>

          <div className="mt-6 grid sm:grid-cols-2 gap-4 max-w-xl">
            <div className="glass-dark p-4 rounded-2xl">
              <QrCode className="w-5 h-5 text-brand-yellow mb-2" />
              <h3 className="font-bold text-sm">Instant QR Check</h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed">
                Scan with your phone or laptop camera—points reflect in your wallet immediately.
              </p>
            </div>
            <div className="glass-dark p-4 rounded-2xl">
              <Lock className="w-5 h-5 text-brand-yellow mb-2" />
              <h3 className="font-bold text-sm">Single-Use Protection</h3>
              <p className="text-xs text-white/75 mt-1 leading-relaxed">
                Once claimed, a pack code is permanently locked so duplicates can never be reused.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/15 text-xs text-white/70 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-brand-yellow" />
            <span>Official Brand Loyalty &amp; Anti-Counterfeit Portal</span>
          </div>
          <span>All rewards in ₹ INR</span>
        </div>
      </div>

      {/* Right Sign-In / Registration Panel */}
      <div className="lg:w-1/2 p-8 sm:p-14 flex items-center justify-center bg-white">
        <div className="w-full max-w-md animate-fade-up">
          {scannedCode && (
            <div className="mb-6 p-3.5 rounded-xl bg-brand-yellow/20 border border-brand-yellow text-aubergine text-sm font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-aubergine shrink-0" />
              <span>
                Pack code <span className="font-mono font-bold">{scannedCode}</span> is ready to claim! Log in to add points to your account.
              </span>
            </div>
          )}

          {/* Account Type Switcher */}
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
              <span>Customer Login</span>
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
              <span>Factory Staff</span>
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-aubergine tracking-tight">
            {portalMode === 'OWNER'
              ? 'Factory Operations Login'
              : isRegister
              ? 'Create your Khulja Reward account'
              : 'Welcome back'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {portalMode === 'OWNER'
              ? 'Sign in with your factory operations ID to generate pack codes and approve reward orders.'
              : isRegister
              ? 'Join free to verify your product boxes and redeem points for vouchers and gifts.'
              : 'Log in to register a newly opened box or redeem your reward points.'}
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
                  Your Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sejal Sharma"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine focus:ring-2 focus:ring-aubergine/15 transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-aubergine mb-1.5">
                {portalMode === 'OWNER' ? 'Work Email' : 'Email Address'}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                placeholder={portalMode === 'OWNER' ? 'operations@boxperk.in' : 'you@gmail.com'}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine focus:ring-2 focus:ring-aubergine/15 transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-aubergine">
                  Password
                </label>
                {portalMode === 'CUSTOMER' && !isRegister && (
                  <span className="text-[11px] text-gray-400">Min. 6 characters</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-4 pr-11 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-aubergine focus:ring-2 focus:ring-aubergine/15 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-aubergine transition cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-sm cursor-pointer disabled:opacity-60 btn-gold-shimmer"
            >
              <span>
                {submitting
                  ? 'Signing in...'
                  : portalMode === 'OWNER'
                  ? 'Open Factory Dashboard'
                  : isRegister
                  ? 'Create Free Account'
                  : 'Continue to My Wallet'}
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
                  ? 'Already have an account? Log in'
                  : "Don't have an account? Sign up free"}
              </button>
            </div>
          )}

          {/* Authentic Legal & Trust Footer Note */}
          <p className="mt-6 pt-4 border-t border-gray-100 text-[11px] text-center text-gray-400 leading-relaxed">
            By continuing, you agree to Khulja Reward&apos;s{' '}
            <button
              type="button"
              onClick={() => setLegalModal('TERMS')}
              className="text-aubergine font-semibold hover:underline cursor-pointer"
            >
              Program Terms
            </button>{' '}
            and{' '}
            <button
              type="button"
              onClick={() => setLegalModal('PRIVACY')}
              className="text-aubergine font-semibold hover:underline cursor-pointer"
            >
              Privacy Policy
            </button>
            .
          </p>
        </div>
      </div>

      {/* Terms / Privacy Info Modal */}
      {legalModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-up">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-aubergine/20">
            <div className="bg-aubergine text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-base">
                {legalModal === 'TERMS' ? 'Khulja Reward Program Terms' : 'Privacy & Data Protection'}
              </h3>
              <button
                onClick={() => setLegalModal(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 text-xs text-gray-600 space-y-3 leading-relaxed">
              {legalModal === 'TERMS' ? (
                <>
                  <p>
                    1. Each 12-character pack code printed inside a sealed product box is valid for a single redemption by a verified customer account.
                  </p>
                  <p>
                    2. Loyalty points carry an equivalent value of ₹2.00 per point toward listed ₹ INR cashback vouchers and physical gift hampers.
                  </p>
                  <p>
                    3. Suspected automated brute-force guessing or tampered codes are automatically blocked to protect genuine buyers.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Your name, email address, and box redemption history are used solely to maintain your Khulja Pass balance and deliver approved rewards.
                  </p>
                  <p>
                    All pack serial numbers are stored using one-way SHA-256 cryptographic hashing and are never shared with third-party advertisers.
                  </p>
                </>
              )}
              <button
                onClick={() => setLegalModal(null)}
                className="mt-2 w-full py-2.5 rounded-xl bg-aubergine text-white font-bold text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
