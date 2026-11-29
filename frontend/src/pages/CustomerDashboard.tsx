import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Gift,
  History,
  QrCode,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ClaimHistoryItem, ClaimResponse, Redemption, Reward } from '../types';

export const CustomerDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [codeInput, setCodeInput] = useState('');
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

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setClaiming(true);
    setClaimBanner(null);
    try {
      const res = await api.post<ClaimResponse>('/customer/claim', { code: codeInput });
      setClaimBanner({
        type: 'success',
        text: `${res.data.message} (${res.data.product_name} • Batch ${res.data.batch_code})`,
      });
      setCodeInput('');
      // Clear ?code= query param after claiming
      window.history.replaceState({}, '', window.location.pathname);
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      setClaimBanner({
        type: 'error',
        text: err.response?.data?.detail || 'Unable to verify box code.',
      });
    } finally {
      setClaiming(false);
    }
  };

  const handleRedeem = async (reward: Reward) => {
    setRedeemingId(reward.id);
    setClaimBanner(null);
    try {
      await api.post(`/customer/rewards/${reward.id}/redeem`);
      setClaimBanner({
        type: 'success',
        text: `Redeemed "${reward.title}" for ${reward.points_cost} points! Factory fulfillment is now pending.`,
      });
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      setClaimBanner({
        type: 'error',
        text: err.response?.data?.detail || 'Redemption failed.',
      });
    } finally {
      setRedeemingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Hero: Points Wallet + Box Code Claim Box */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Wallet Card */}
        <div className="lg:col-span-5 bg-aubergine text-white rounded-3xl p-7 shadow-lg flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-white/10 text-brand-yellow px-3 py-1 rounded-full">
              <Award className="w-3.5 h-3.5" />
              <span>Available Loyalty Balance</span>
            </div>
            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold text-brand-yellow">
                {user?.points_balance ?? 0}
              </span>
              <span className="text-lg font-semibold text-white/80">PTS</span>
            </div>
            <p className="mt-2 text-sm text-white/75">
              Verified boxes claimed: <strong className="text-white">{claims.length}</strong>
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-white/15 text-xs text-white/75">
            Starter test codes available: <span className="font-mono text-brand-yellow">DEMO-BOX1-1001</span>,{' '}
            <span className="font-mono text-brand-yellow">DEMO-BOX2-1002</span>
          </div>
        </div>

        {/* Claim Box Code Form */}
        <div className="lg:col-span-7 bg-white border-2 border-aubergine/15 rounded-3xl p-7 shadow-sm">
          <div className="flex items-center gap-2.5 text-aubergine">
            <QrCode className="w-6 h-6" />
            <h2 className="text-xl font-extrabold">Claim Your Product Box Code</h2>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Enter the 12-character code printed inside the factory box seal (dashes optional).
          </p>

          <form onSubmit={handleClaim} className="mt-5 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              placeholder="e.g. DEMO-BOX1-1001"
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
      </div>

      {/* Reward Storefront */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <Gift className="w-5 h-5 text-aubergine" />
          <h3 className="text-xl font-extrabold text-aubergine">Reward Catalog</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {rewards.map((reward) => {
            const canAfford = (user?.points_balance ?? 0) >= reward.points_cost;
            const outOfStock = reward.stock_quantity <= 0;

            return (
              <div
                key={reward.id}
                className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col justify-between hover:border-aubergine/40 transition shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-aubergine text-brand-yellow text-xs font-extrabold">
                      {reward.points_cost} PTS
                    </span>
                    <span className="text-xs font-semibold text-gray-500">
                      {reward.stock_quantity} left
                    </span>
                  </div>
                  <h4 className="mt-4 text-lg font-extrabold text-aubergine">{reward.title}</h4>
                  <p className="mt-1.5 text-sm text-gray-600">{reward.description}</p>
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
                      ? 'Redeeming...'
                      : 'Redeem Reward'
                    : `Need ${reward.points_cost - (user?.points_balance ?? 0)} more pts`}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Activity Tables: Claimed Boxes + Reward Redemptions */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Verified Box Claims */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-5 h-5 text-aubergine" />
            <h3 className="text-lg font-extrabold text-aubergine">Verified Box History</h3>
          </div>
          {claims.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              No boxes claimed yet. Enter a box code above to earn your first points!
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {claims.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-gray-900">{c.product_name}</div>
                    <div className="text-xs text-gray-500 font-mono">
                      Batch {c.batch_code} &bull; Code ***{c.code_hint}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-brand-yellow/25 text-aubergine font-extrabold text-xs">
                    +{c.points_earned} PTS
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Reward Redemptions */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Gift className="w-5 h-5 text-aubergine" />
            <h3 className="text-lg font-extrabold text-aubergine">My Reward Redemptions</h3>
          </div>
          {redemptions.length === 0 ? (
            <p className="text-sm text-gray-500 py-6 text-center">
              No rewards redeemed yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {redemptions.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-gray-900">{r.reward_title}</div>
                    <div className="text-xs text-gray-500">Spent {r.points_spent} PTS</div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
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
    </div>
  );
};
