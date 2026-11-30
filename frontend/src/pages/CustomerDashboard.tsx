import React, { useEffect, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Gift,
  History,
  QrCode,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ClaimHistoryItem, ClaimResponse, Redemption, Reward } from '../types';
import { QrScannerModal } from '../components/QrScannerModal';
import { BrandLogo } from '../components/BrandLogo';
import { ToastBanner, ToastItem } from '../components/ToastBanner';

export const CustomerDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [codeInput, setCodeInput] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [claimBanner, setClaimBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [rewards, setRewards] = useState<Reward[]>([]);
  const [claims, setClaims] = useState<ClaimHistoryItem[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);

  const pushToast = (type: 'success' | 'error', title: string, message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, title, message }]);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadData = async () => {
    const [rwRes, clRes, rdRes] = await Promise.all([
      api.get<Reward[]>('/customer/rewards'),
      api.get<ClaimHistoryItem[]>('/customer/claims'),
      api.get<Redemption[]>('/customer/redemptions'),
    ]);
    setRewards(rwRes.data);
    setClaims(clRes.data);
    setRedemptions(rdRes.data);
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qrCode = params.get('code');
    if (qrCode) {
      setCodeInput(qrCode);
    }
    loadData();
  }, []);

  const lifetimeEarned = claims.reduce((sum, item) => sum + item.points_earned, 0);
  const tierInfo =
    lifetimeEarned >= 2500
      ? { name: 'Platinum VIP', nextName: 'Max Tier Reached', progress: 100 }
      : lifetimeEarned >= 1000
      ? {
          name: 'Gold Member',
          nextName: 'Platinum VIP',
          progress: Math.min(100, Math.round(((lifetimeEarned - 1000) / 1500) * 100)),
        }
      : {
          name: 'Silver Member',
          nextName: 'Gold Member',
          progress: Math.min(100, Math.round((lifetimeEarned / 1000) * 100)),
        };

  const submitSerialClaim = async (serialToClaim: string) => {
    if (!serialToClaim.trim()) return;
    setClaiming(true);
    setClaimBanner(null);
    try {
      const res = await api.post<ClaimResponse>('/customer/claim', { code: serialToClaim });
      const msg = `${res.data.message} (${res.data.product_name} • Batch ${res.data.batch_code})`;
      setClaimBanner({ type: 'success', text: msg });
      pushToast('success', 'Authenticity Verified!', msg);
      setCodeInput('');
      window.history.replaceState({}, '', window.location.pathname);
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Unable to verify package serial code.';
      setClaimBanner({ type: 'error', text: errMsg });
      pushToast('error', 'Verification Blocked', errMsg);
    } finally {
      setClaiming(false);
    }
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitSerialClaim(codeInput);
  };

  const handleQrDetected = async (extractedCode: string) => {
    setScannerOpen(false);
    setCodeInput(extractedCode);
    await submitSerialClaim(extractedCode);
  };

  const handleRedeem = async (reward: Reward) => {
    setRedeemingId(reward.id);
    setClaimBanner(null);
    try {
      await api.post(`/customer/rewards/${reward.id}/redeem`);
      const msg = `"${reward.title}" redeemed for ${reward.points_cost} PTS. Awaiting plant dispatch.`;
      setClaimBanner({ type: 'success', text: msg });
      pushToast('success', 'Reward Claimed', msg);
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Redemption could not be processed.';
      setClaimBanner({ type: 'error', text: errMsg });
      pushToast('error', 'Redemption Failed', errMsg);
    } finally {
      setRedeemingId(null);
    }
  };

  const copyVoucher = (id: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    pushToast('success', 'Voucher Copied', `Code ${code} copied to your clipboard.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-up">
      {/* Top Executive Wallet Card + Laser-Sweep Claim Panel */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Skeuomorphic + Glassmorphic Loyalty Membership Card */}
        <div className="lg:col-span-5 bg-aubergine-aurora text-white rounded-3xl p-7 shadow-xl flex flex-col justify-between relative overflow-hidden border border-white/15">
          <div
            className="pointer-events-none absolute -bottom-16 -right-16 w-64 h-64 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #ECB22E 0%, transparent 70%)' }}
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <BrandLogo size={30} variant="light" />
                <span className="text-xs font-extrabold uppercase tracking-widest text-white/80">
                  BoxPerk Pass
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-brand-yellow text-aubergine px-3 py-1 rounded-full shadow-xs">
                <Crown className="w-3.5 h-3.5" />
                <span>{tierInfo.name}</span>
              </div>
            </div>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-brand-yellow tracking-tight">
                {(user?.points_balance ?? 0).toLocaleString('en-IN')}
              </span>
              <span className="text-lg font-semibold text-white/80">PTS</span>
            </div>
            <p className="mt-1.5 text-xs text-white/75">
              Holder: <strong className="text-white">{user?.full_name}</strong> &bull; Verified Boxes:{' '}
              <strong className="text-white">{claims.length}</strong> &bull; Lifetime:{' '}
              <strong className="text-brand-yellow">{lifetimeEarned.toLocaleString('en-IN')} PTS</strong>
            </p>

            {/* Tier Progress Bar */}
            <div className="mt-5 glass-dark rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-white/85 font-medium">
                  {tierInfo.name === 'Platinum VIP'
                    ? 'Maximum VIP Status Unlocked'
                    : `Progress to ${tierInfo.nextName}`}
                </span>
                <span className="text-brand-yellow font-extrabold">{tierInfo.progress}%</span>
              </div>
              <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-yellow rounded-full transition-all duration-700"
                  style={{ width: `${tierInfo.progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-5 pt-4 border-t border-white/15 text-xs text-white/75 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-brand-yellow shrink-0" />
              <span>1 Point = ₹2.00 Reward Value</span>
            </div>
            <span className="font-mono text-[11px] text-white/60">
              ID #{String(user?.id ?? 1).padStart(4, '0')}
            </span>
          </div>
        </div>

        {/* Claim Box Code Form with Interactive Scan Frame */}
        <div className="lg:col-span-7 bg-white border-2 border-aubergine/15 rounded-3xl p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-aubergine">
                <div className="relative w-9 h-9 rounded-xl bg-aubergine/5 border border-aubergine/20 flex items-center justify-center overflow-hidden">
                  <QrCode className="w-5 h-5 text-aubergine" />
                  <div className="absolute left-1 right-1 h-0.5 bg-brand-yellow animate-scan-line" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold leading-tight">
                    Verify &amp; Claim Package Serial
                  </h2>
                  <p className="text-xs text-gray-500">
                    Instant cryptographic check against factory seal ledger
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-aubergine text-white hover:bg-aubergine-light text-xs font-extrabold transition cursor-pointer shadow-xs"
              >
                <Camera className="w-4 h-4 text-brand-yellow" />
                <span>Scan QR with Camera</span>
              </button>
            </div>

            <form onSubmit={handleClaim} className="mt-6 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX"
                className="flex-1 px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-aubergine focus:ring-2 focus:ring-aubergine/10 focus:outline-none font-mono text-base tracking-widest uppercase transition"
              />
              <button
                type="submit"
                disabled={claiming || !codeInput.trim()}
                className="px-6 py-3.5 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 btn-gold-shimmer shadow-xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>{claiming ? 'Verifying...' : 'Verify & Claim'}</span>
              </button>
            </form>

            {claimBanner && (
              <div
                className={`mt-4 p-4 rounded-2xl flex items-start gap-3 text-sm font-medium animate-fade-up ${
                  claimBanner.type === 'success'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-red-50 border border-red-200 text-red-800'
                }`}
              >
                {claimBanner.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                )}
                <span>{claimBanner.text}</span>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-3 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-xs font-extrabold text-aubergine">1. Open Seal</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Locate inner lid QR</div>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-xs font-extrabold text-aubergine">2. Verify Serial</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Instant SHA-256 check</div>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
              <div className="text-xs font-extrabold text-aubergine">3. Redeem in ₹</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Direct factory rewards</div>
            </div>
          </div>
        </div>
      </div>

      {/* Reward Storefront */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-aubergine" />
            <h3 className="text-xl font-extrabold text-aubergine">Factory Reward Catalog (₹ INR)</h3>
          </div>
          <span className="text-xs font-semibold text-gray-500">
            {rewards.length} Active Rewards Available
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {rewards.map((reward) => {
            const canAfford = (user?.points_balance ?? 0) >= reward.points_cost;
            const outOfStock = reward.stock_quantity <= 0;

            return (
              <div
                key={reward.id}
                className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col justify-between card-elevate"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-aubergine text-brand-yellow text-xs font-extrabold">
                      {reward.points_cost.toLocaleString('en-IN')} PTS
                    </span>
                    <span className="text-xs font-semibold text-gray-500">
                      {reward.stock_quantity} units left
                    </span>
                  </div>
                  <h4 className="mt-4 text-lg font-extrabold text-aubergine">{reward.title}</h4>
                  <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{reward.description}</p>
                </div>

                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford || outOfStock || redeemingId === reward.id}
                  className={`mt-6 w-full py-3 px-4 rounded-xl font-extrabold text-sm transition cursor-pointer ${
                    canAfford && !outOfStock
                      ? 'bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine btn-gold-shimmer shadow-2xs'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {outOfStock
                    ? 'Out of Stock'
                    : canAfford
                    ? redeemingId === reward.id
                      ? 'Processing...'
                      : 'Redeem Reward'
                    : `Requires ${(reward.points_cost - (user?.points_balance ?? 0)).toLocaleString('en-IN')} more PTS`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Activity & Voucher Wallet Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-aubergine" />
              <h3 className="text-lg font-extrabold text-aubergine">Verified Box History</h3>
            </div>
            <span className="text-xs font-bold text-gray-400">{claims.length} Total</span>
          </div>

          {claims.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              No product boxes verified yet. Scan a QR code or enter a serial above to earn points.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {claims.map((c) => (
                <div key={c.id} className="py-3.5 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-gray-900">{c.product_name}</div>
                    <div className="text-xs text-gray-500 font-mono mt-0.5">
                      Batch {c.batch_code} &bull; Seal ***{c.code_hint}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-brand-yellow/25 text-aubergine font-extrabold text-xs">
                    +{c.points_earned.toLocaleString('en-IN')} PTS
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-aubergine" />
              <h3 className="text-lg font-extrabold text-aubergine">Reward Fulfillment &amp; Vouchers</h3>
            </div>
            <span className="text-xs font-bold text-gray-400">{redemptions.length} Orders</span>
          </div>

          {redemptions.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">No rewards redeemed yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {redemptions.map((r) => {
                const voucherCode = `BXP-${String(r.id).padStart(4, '0')}`;
                return (
                  <div key={r.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-sm text-gray-900">{r.reward_title}</div>
                      <div className="text-xs text-gray-500 mt-0.5 flex flex-wrap items-center gap-2">
                        <span>{r.points_spent.toLocaleString('en-IN')} PTS redeemed</span>
                        {r.status === 'FULFILLED' && (
                          <button
                            onClick={() => copyVoucher(r.id, voucherCode)}
                            className="inline-flex items-center gap-1 font-mono font-extrabold text-aubergine bg-brand-yellow/35 hover:bg-brand-yellow/60 px-2 py-0.5 rounded transition cursor-pointer"
                            title="Copy Voucher Code"
                          >
                            <span>{voucherCode}</span>
                            {copiedId === r.id ? (
                              <Check className="w-3 h-3 text-emerald-700" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                        r.status === 'FULFILLED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : r.status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Live Camera QR Scanner Modal */}
      {scannerOpen && (
        <QrScannerModal
          onScanSuccess={handleQrDetected}
          onClose={() => setScannerOpen(false)}
        />
      )}

      {/* Floating Toast Notifications */}
      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
