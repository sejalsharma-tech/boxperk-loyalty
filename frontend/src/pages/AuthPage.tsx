import React, { useEffect, useState } from 'react';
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
  Star,
  Award,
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
  const [demoUnboxed, setDemoUnboxed] = useState(false);

  // Clean any leftover dashboard hash (#customer-telemetry, #dispatch-queue, etc.) on landing
  useEffect(() => {
    if (window.location.hash) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
  }, []);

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
    <div className="min-h-[calc(100vh-4rem)] bg-white flex flex-col lg:flex-row relative overflow-hidden">
      {/* Left Brand Showcase Panel with Floating Animated Bottles in Background */}
      <div className="lg:w-1/2 bg-aubergine-aurora text-white p-8 sm:p-14 flex flex-col justify-between relative overflow-hidden">
        {/* Ambient Radial Glow */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #ECB22E 0%, transparent 70%)' }}
        />

        {/* Animated Floating Bottle & Flask Artwork in Background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0 select-none" aria-hidden="true">
          {/* Floating Copper Bottle Silhouette (Top Right) */}
          <svg
            width="150"
            height="150"
            viewBox="0 0 96 96"
            fill="none"
            className="absolute top-12 right-6 opacity-[0.14] animate-product-float"
          >
            <rect x="39" y="12" width="18" height="9" rx="3" fill="#ECB22E" />
            <path d="M41 21H55L58 30H38L41 21Z" fill="#E08544" />
            <rect x="35" y="30" width="26" height="52" rx="7" fill="#E08544" stroke="#ECB22E" strokeWidth="1.5" />
          </svg>

          {/* Floating Vacuum Flask Silhouette (Center Right) */}
          <svg
            width="135"
            height="135"
            viewBox="0 0 96 96"
            fill="none"
            className="absolute top-1/2 right-12 opacity-[0.12] animate-float-slow"
          >
            <rect x="37" y="13" width="22" height="10" rx="3.5" fill="#ECB22E" />
            <rect x="34" y="25" width="28" height="56" rx="6" fill="#FFFFFF" fillOpacity="0.2" stroke="#ECB22E" strokeWidth="1.8" />
            <rect x="34" y="34" width="28" height="3" fill="#ECB22E" />
          </svg>

          {/* Floating Glass Sipper Silhouette (Bottom Left) */}
          <svg
            width="125"
            height="125"
            viewBox="0 0 96 96"
            fill="none"
            className="absolute bottom-14 left-6 opacity-[0.11] animate-product-float"
          >
            <rect x="38" y="13" width="20" height="9" rx="3" fill="#ECB22E" />
            <rect x="36" y="22" width="24" height="60" rx="6" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeWidth="1.5" />
            <rect x="36" y="42" width="24" height="24" fill="#ECB22E" fillOpacity="0.45" />
          </svg>
        </div>

        <div className="relative z-10 animate-fade-up">
          <div className="inline-flex items-center gap-2 glass-dark px-3.5 py-1.5 rounded-full text-xs font-semibold text-brand-yellow tracking-wide mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% ORIGINAL BOTTLE &amp; FLASK VERIFICATION</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12]">
            Unbox Original. <br />
            <span className="text-brand-yellow">Earn Real Rewards.</span>
          </h1>
          <p className="mt-4 text-white/85 text-base sm:text-lg max-w-xl leading-relaxed">
            Every sealed Khulja bottle box carries a unique 12-character code inside the lid. Scan
            the QR code to verify your bottle is 100% genuine and redeem points for pure copper
            bottles, insulated flasks, and ₹ cashback vouchers.
          </p>

          {/* Floating Inner Lid Seal Preview */}
          <div className="mt-7 glass-dark rounded-2xl p-5 max-w-md animate-float-slow shadow-xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={32} variant="light" />
                <div>
                  <div className="text-xs font-extrabold tracking-wider uppercase text-brand-yellow">
                    Inside Bottle Box Seal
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
                <div className="font-mono font-extrabold text-sm tracking-widest text-white mt-0.5 flex items-center gap-2">
                  <span>{demoUnboxed ? "KLJ9-8842-BOTL" : "XXXX-XXXX-XXXX"}</span>
                  <button type="button" onClick={() => setDemoUnboxed(!demoUnboxed)} className="text-[10px] font-sans font-extrabold bg-brand-yellow text-aubergine px-2 py-0.5 rounded-md hover:bg-brand-yellow-hover transition cursor-pointer">
                    {demoUnboxed ? "Hide Seal" : "Preview Unbox"}
                  </button>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white/60 uppercase text-[10px] font-bold">Instant Credit</div>
                <div className="font-extrabold text-sm text-brand-yellow mt-0.5">
                  {demoUnboxed ? "+450 pts Verified!" : "+250 to 500 pts"}
                </div>
              </div>
            </div>
          </div>

          {/* Featured Bottle Collection Preview Strip */}
          <div className="mt-6 max-w-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/70 mb-2.5 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-brand-yellow" />
              <span>Popular Rewards You Can Unlock</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {/* Mini Card 1: Copper Bottle */}
              <div className="glass-dark rounded-xl p-2.5 text-center border border-white/10">
                <svg width="36" height="36" viewBox="0 0 96 96" fill="none" className="mx-auto">
                  <rect x="39" y="12" width="18" height="9" rx="3" fill="#ECB22E" />
                  <rect x="35" y="24" width="26" height="58" rx="7" fill="#E08544" />
                </svg>
                <div className="text-[11px] font-extrabold text-white mt-1 truncate">Copper 1L</div>
                <div className="text-[10px] text-brand-yellow font-bold">450 pts</div>
              </div>

              {/* Mini Card 2: Vacuum Flask */}
              <div className="glass-dark rounded-xl p-2.5 text-center border border-white/10">
                <svg width="36" height="36" viewBox="0 0 96 96" fill="none" className="mx-auto">
                  <rect x="37" y="13" width="22" height="10" rx="3.5" fill="#ECB22E" />
                  <rect x="34" y="25" width="28" height="56" rx="6" fill="#FFFFFF" fillOpacity="0.25" stroke="#ECB22E" strokeWidth="2" />
                </svg>
                <div className="text-[11px] font-extrabold text-white mt-1 truncate">Vacuum Flask</div>
                <div className="text-[10px] text-brand-yellow font-bold">600 pts</div>
              </div>

              {/* Mini Card 3: Glass Sipper */}
              <div className="glass-dark rounded-xl p-2.5 text-center border border-white/10">
                <svg width="36" height="36" viewBox="0 0 96 96" fill="none" className="mx-auto">
                  <rect x="38" y="13" width="20" height="9" rx="3" fill="#D4A359" />
                  <rect x="36" y="23" width="24" height="58" rx="6" fill="#E0F2FE" fillOpacity="0.8" />
                  <rect x="36" y="42" width="24" height="22" fill="#ECB22E" />
                </svg>
                <div className="text-[11px] font-extrabold text-white mt-1 truncate">Glass Sipper</div>
                <div className="text-[10px] text-brand-yellow font-bold">750 pts</div>
              </div>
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

      {/* Right Sign-In / Registration Panel with Subtle Floating Background Motifs */}
      <div className="lg:w-1/2 p-8 sm:p-14 flex items-center justify-center bg-white relative overflow-hidden">
        {/* Soft Floating Bottle Watermark on White Panel */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-0 opacity-[0.045]" aria-hidden="true">
          <svg
            width="160"
            height="160"
            viewBox="0 0 96 96"
            fill="none"
            className="absolute -bottom-6 right-6 animate-product-float"
          >
            <rect x="37" y="13" width="22" height="10" rx="3.5" fill="#ECB22E" />
            <rect x="34" y="25" width="28" height="56" rx="6" fill="#4A154B" />
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-md animate-fade-up">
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
              ? 'Join free to verify your bottle boxes and redeem points for copperware, flasks, and vouchers.'
              : 'Log in to register a newly opened bottle box or redeem your reward points.'}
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

          {/* Verified Buyer Social Proof Strip */}
          <div className="mt-6 p-3.5 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-extrabold text-aubergine ml-1">4.9/5</span>
            </div>
            <span className="text-gray-500 font-medium">Trusted across 18,000+ bottle unboxings</span>
          </div>

          <p className="mt-5 pt-4 border-t border-gray-100 text-[11px] text-center text-gray-400 leading-relaxed">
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
                    1. Each 12-character pack code printed inside a sealed bottle box is valid for a single redemption by a verified customer account.
                  </p>
                  <p>
                    2. Loyalty points carry an equivalent value of ₹2.00 per point toward listed ₹ INR cashback vouchers, copper bottles, and vacuum flasks.
                  </p>
                  <p>
                    3. Suspected automated brute-force guessing or tampered codes are automatically blocked to protect genuine buyers.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Your name, email address, and bottle redemption history are used solely to maintain your Khulja Pass balance and deliver approved rewards.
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
