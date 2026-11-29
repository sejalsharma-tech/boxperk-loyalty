import React, { useEffect, useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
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

export const CustomerDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [codeInput, setCodeInput] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimBanner, setClaimBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [rewards, setRewards] = useState<Reward[]>([]);
  const [claims, setClaims] = useState<ClaimHistoryItem[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);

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

  // Compute Loyalty Tier based on total lifetime points earned from verified boxes
  const lifetimeEarned = claims.reduce((sum, item) => sum + item.points_earned, 0);
  const tierInfo =
    lifetimeEarned >= 2500
      ? { name: 'Platinum VIP', nextName: 'Max Tier Reached', target: 2500, progress: 100 }
      : lifetimeEarned >= 1000
      ? {
          name: 'Gold Member',
          nextName: 'Platinum VIP',
          target: 2500,
          progress: Math.min(100, Math.round(((lifetimeEarned - 1000) / 1500) * 100)),
        }
      : {
          name: 'Silver Member',
          nextName: 'Gold Member',
          target: 1000,
          progress: Math.min(100, Math.round((lifetimeEarned / 1000) * 100)),
        };

  const submitSerialClaim = async (serialToClaim: string) => {
    if (!serialToClaim.trim()) return;
    setClaiming(true);
    setClaimBanner(null);
    try {
      const res = await api.post<ClaimResponse>('/customer/claim', { code: serialToClaim });
      setClaimBanner({
        type: 'success',
        text: `${res.data.message} (${res.data.product_name} • Batch ${res.data.batch_code})`,
      });
      setCodeInput('');
      window.history.replaceState({}, '', window.location.pathname);
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      setClaimBanner({
        type: 'error',
        text: err.response?.data?.detail || 'Unable to verify package serial code.',
      });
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
      setClaimBanner({
        type: 'success',
        text: `Redemption confirmed for "${reward.title}" (${reward.points_cost} PTS). Dispatch status is now Pending.`,
      });
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      setClaimBanner({
        type: 'error',
        text: err.response?.data?.detail || 'Redemption could not be processed.',
      });
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-up">
      {/* Top Hero: Points Wallet + Tier Progress + Serial Claim Panel */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-aubergine text-white rounded-3xl p-7 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/10 text-brand-yellow px-3 py-1 rounded-full">
                <Award className="w-3.5 h-3.5" />
                <span>Verified Wallet</span>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-extrabold bg-brand-yellow text-aubergine px-3 py-1 rounded-full">
                <Crown className="w-3.5 h-3.5" />
                <span>{tierInfo.name}</span>
              </div>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-brand-yellow">
                {(user?.points_balance ?? 0).toLocaleString('en-IN')}
              </span>
              <span className="text-lg font-semibold text-white/80">PTS</span>
            </div>
            <p className="mt-1.5 text-sm text-white/75">
              Authenticated boxes registered: <strong className="text-white">{claims.length}</strong> &bull; Lifetime earned: <strong className="text-white">{lifetimeEarned.toLocaleString('en-IN')} PTS</strong>
            </p>

            {/* Tier Progress Bar */}
            <div className="mt-5 bg-aubergine-dark/80 border border-white/10 rounded-2xl p-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-white/80 font-medium">
                  {tierInfo.name === 'Platinum VIP'
                    ? 'Highest VIP Tier Unlocked'
                    : `Next Tier: ${tierInfo.nextName}`}
                </span>
                <span className="text-brand-yellow font-bold">{tierInfo.progress}%</span>
              </div>
              <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-yellow rounded-full transition-all duration-500"
                  style={{ width: `${tierInfo.progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/15 text-xs text-white/75 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-yellow shrink-0" />
            <span>1 Point = ₹2.00 equivalent value across factory-direct reward tiers</span>
          </div>
        </div>

        {/* Claim Box Code Form with Live QR Camera Scanner */}
        <div className="lg:col-span-7 bg-white border-2 border-aubergine/15 rounded-3xl p-7 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-aubergine">
                <QrCode className="w-6 h-6" />
                <h2 className="text-xl font-extrabold">Verify &amp; Claim Package Serial</h2>
              </div>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-aubergine text-white hover:bg-aubergine-light text-xs font-bold transition cursor-pointer shadow-xs"
              >
                <Camera className="w-4 h-4 text-brand-yellow" />
                <span>Scan QR with Camera</span>
              </button>
            </div>

            <p className="text-sm text-gray-600 mt-1.5">
              Scan the QR code inside your tamper-evident box seal or enter the 12-character serial manually.
            </p>

            <form onSubmit={handleClaim} className="mt-5 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX"
                className="flex-1 px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-aubergine focus:outline-none font-mono text-base tracking-wider uppercase"
              />
              <button
                type="submit"
                disabled={claiming || !codeInput.trim()}
                className="px-6 py-3.5 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{claiming ? 'Verifying...' : 'Verify & Claim'}</span>
              </button>
            </form>

            {claimBanner && (
              <div
                className={`mt-4 p-4 rounded-2xl flex items-start gap-3 text-sm font-medium ${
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
            <div className="p-2.5 rounded-xl bg-gray-50">
              <div className="text-xs font-extrabold text-aubergine">1. Open Seal</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Locate inner lid QR</div>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50">
              <div className="text-xs font-extrabold text-aubergine">2. Verify Serial</div>
              <div className="text-[11px] text-gray-500 mt-0.5">Instant SHA-256 check</div>
            </div>
            <div className="p-2.5 rounded-xl bg-gray-50">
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
                      {reward.stock_quantity} units available
                    </span>
                  </div>
                  <h4 className="mt-4 text-lg font-extrabold text-aubergine">{reward.title}</h4>
                  <p className="mt-1.5 text-sm text-gray-600 leading-relaxed">{reward.description}</p>
                </div>

                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={!canAfford || outOfStock || redeemingId === reward.id}
                  className={`mt-6 w-full py-2.5 px-4 rounded-xl font-bold text-sm transition cursor-pointer ${
                    canAfford && !outOfStock
                      ? 'bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine'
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

      {/* Activity Tables */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-aubergine" />
            <h3 className="text-lg font-extrabold text-aubergine">Verified Box History</h3>
          </div>
          {claims.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              No product boxes verified yet. Scan a QR code or enter a serial above to earn points.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {claims.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-gray-900">{c.product_name}</div>
                    <div className="text-xs text-gray-500 font-mono">
                      Batch {c.batch_code} &bull; Serial ***{c.code_hint}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-brand-yellow/25 text-aubergine font-extrabold text-xs">
                    +{c.points_earned.toLocaleString('en-IN')} PTS
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Ticket className="w-5 h-5 text-aubergine" />
            <h3 className="text-lg font-extrabold text-aubergine">Reward Fulfillment &amp; Vouchers</h3>
          </div>
          {redemptions.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">No rewards redeemed yet.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {redemptions.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-gray-900">{r.reward_title}</div>
                    <div className="text-xs text-gray-500">
                      {r.points_spent.toLocaleString('en-IN')} PTS redeemed
                      {r.status === 'FULFILLED' && (
                        <span className="ml-2 font-mono font-bold text-aubergine bg-brand-yellow/30 px-2 py-0.5 rounded">
                          VOUCHER: BXP-{String(r.id).padStart(4, '0')}
                        </span>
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
              ))}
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
    </div>
  );
};
