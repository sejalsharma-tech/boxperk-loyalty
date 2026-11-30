import { playChime } from "../utils/sound";
import { BottleCertificateModal } from "../components/BottleCertificateModal";
import React, { useEffect, useState } from 'react';
import {
  Camera, Check, CheckCircle2, ClipboardPaste, Copy, Crown, Download,
  Gift, History, QrCode, AlertTriangle, Sparkles, ShieldCheck, Ticket,
  X, HelpCircle, Truck, Star,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ClaimHistoryItem, ClaimResponse, Redemption, Reward } from '../types';
import { QrScannerModal } from '../components/QrScannerModal';
import { BrandLogo } from '../components/BrandLogo';
import { ToastBanner, ToastItem } from '../components/ToastBanner';
import { CelebrationBurst } from '../components/CelebrationBurst';
import { IndianProductCardVisual } from '../components/IndianProductArt';
import { FloatingBottlesBg } from '../components/FloatingBottlesBg';

function formatSerialCode(raw: string): string {
  const clean = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  const parts = clean.match(/.{1,4}/g);
  return parts ? parts.join('-') : '';
}

export const CustomerDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [codeInput, setCodeInput] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [spinUnlocked, setSpinUnlocked] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [spinPrize, setSpinPrize] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [rewardFilter, setRewardFilter] = useState<'ALL' | 'AFFORDABLE'>('ALL');
  const [activeVoucher, setActiveVoucher] = useState<Redemption | null>(null);
  const [selectedCert, setSelectedCert] = useState<{ productName: string; codeHint: string; pointsEarned: number; verifiedDate: string } | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [displayPoints, setDisplayPoints] = useState(0);
  const [claimBanner, setClaimBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [rewards, setRewards] = useState<Reward[]>([]);
  const [claims, setClaims] = useState<ClaimHistoryItem[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);

  const pushToast = (type: 'success' | 'error', title: string, message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, title, message }]);
  };
  const dismissToast = (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const loadData = async () => {
    try {
      const [rwRes, clRes, rdRes] = await Promise.all([
        api.get<Reward[]>('/customer/rewards'),
        api.get<ClaimHistoryItem[]>('/customer/claims'),
        api.get<Redemption[]>('/customer/redemptions'),
      ]);
      setRewards(rwRes.data);
      setClaims(clRes.data);
      setRedemptions(rdRes.data);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    const qrCode = new URLSearchParams(window.location.search).get('code');
    if (qrCode) setCodeInput(formatSerialCode(qrCode));
    loadData();
  }, []);

  useEffect(() => {
    const target = user?.points_balance ?? 0;
    let frame = 0;
    const totalFrames = 24;
    const start = displayPoints;
    const timer = setInterval(() => {
      frame += 1;
      const eased = 1 - Math.pow(1 - Math.min(frame / totalFrames, 1), 3);
      setDisplayPoints(Math.round(start + (target - start) * eased));
      if (frame >= totalFrames) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [user?.points_balance]);

  const lifetimeEarned = claims.reduce((sum, item) => sum + item.points_earned, 0);
  const tierInfo =
    lifetimeEarned >= 2500
      ? { name: 'Platinum VIP', subtitle: 'Highest status unlocked — free express delivery & VIP bottle sets', perk: 'VIP Priority Dispatch + Limited Edition Bottles', progress: 100 }
      : lifetimeEarned >= 1000
      ? { name: 'Gold Member', subtitle: `Earn ${(2500 - lifetimeEarned).toLocaleString('en-IN')} more pts to unlock Platinum VIP`, perk: 'Free Courier Shipping on All Bottles', progress: Math.min(100, Math.round(((lifetimeEarned - 1000) / 1500) * 100)) }
      : { name: 'Silver Member', subtitle: `Earn ${(1000 - lifetimeEarned).toLocaleString('en-IN')} more pts to upgrade to Gold`, perk: 'Instant ₹ Cashback Vouchers & Pack Verification', progress: Math.min(100, Math.round((lifetimeEarned / 1000) * 100)) };

  const submitSerialClaim = async (serialToClaim: string) => {
    if (!serialToClaim.trim()) return;
    setClaiming(true);
    setClaimBanner(null);
    try {
      const res = await api.post<ClaimResponse>('/customer/claim', { code: serialToClaim });
      const msg = `${res.data.message} Confirmed authentic: ${res.data.product_name}.`;
      setClaimBanner({ type: 'success', text: msg });
      pushToast('success', 'Points Added to Your Wallet!', msg);
      playChime('success');
      setCelebrate(true);
      setSpinUnlocked(true);
      setTimeout(() => setCelebrate(false), 2000);
      setCodeInput('');
      window.history.replaceState({}, '', window.location.pathname);
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'That pack code could not be verified. Please double-check the characters inside your box.';
      setClaimBanner({ type: 'error', text: errMsg });
      playChime('error');
      pushToast('error', 'Code Could Not Be Claimed', errMsg);
    } finally {
      setClaiming(false);
    }
  };

  
  const handleSpinBonus = () => {
    if (spinning) return;
    setSpinning(true);
    playChime('spin');
    const prizes = [
      'Free Priority Courier Upgrade on Next Bottle!',
      '2X Eco-Impact Multiplier Unlocked!',
      'VIP Early Access: Limited Edition Copper Carafe!',
      '₹100 Extra Festive Bonus Code: KHULJA100',
    ];
    setTimeout(() => {
      const won = prizes[Math.floor(Math.random() * prizes.length)];
      setSpinPrize(won);
      setSpinning(false);
      playChime('success');
      pushToast('success', 'Bonus Perk Unlocked!', won);
    }, 1100);
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitSerialClaim(codeInput);
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setCodeInput(formatSerialCode(text));
    } catch {
      pushToast('error', 'Paste Ready', 'Click inside the code field and press Cmd+V to paste.');
    }
  };

  const handleQrDetected = async (extractedCode: string) => {
    setScannerOpen(false);
    const formatted = formatSerialCode(extractedCode);
    setCodeInput(formatted);
    await submitSerialClaim(formatted);
  };

  const handleRedeem = async (reward: Reward) => {
    if (!window.confirm(`Use ${reward.points_cost} points to claim "${reward.title}"?`)) return;
    setRedeemingId(reward.id);
    setClaimBanner(null);
    try {
      await api.post(`/customer/rewards/${reward.id}/redeem`);
      const msg = `We received your request for "${reward.title}" (${reward.points_cost} pts). Your voucher/dispatch will be approved shortly.`;
      setClaimBanner({ type: 'success', text: msg });
      playChime('success');
      pushToast('success', 'Reward Claimed!', msg);
      await Promise.all([refreshUser(), loadData()]);
    } catch (err: any) {
      const errMsg = err.response?.data?.detail || 'Could not complete your reward claim right now.';
      setClaimBanner({ type: 'error', text: errMsg });
      pushToast('error', 'Unable to Redeem', errMsg);
    } finally {
      setRedeemingId(null);
    }
  };

  const copyVoucher = (id: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    pushToast('success', 'Voucher Copied', `${code} copied — apply it on your next order.`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const downloadStatementCsv = () => {
    const rows = [
      ['Date', 'Activity Type', 'Description', 'Points Change'].join(','),
      ...claims.map((c: any) =>
        [new Date(c.redeemed_at || c.claimed_at || Date.now()).toLocaleDateString('en-IN'), 'PACK_VERIFIED', `"${c.product_name} (***${c.code_hint})"`, `+${c.points_earned}`].join(',')
      ),
      ...redemptions.map((r) =>
        [new Date((r as any).created_at || Date.now()).toLocaleDateString('en-IN'), 'REWARD_CLAIMED', `"${r.reward_title} (${r.status})"`, `-${r.points_spent}`].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Khulja_Reward_Statement_${user?.full_name?.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    pushToast('success', 'Statement Downloaded', 'Your points ledger CSV has been saved.');
  };

  const visibleRewards = rewards.filter((r) =>
    rewardFilter === 'AFFORDABLE' ? (user?.points_balance ?? 0) >= r.points_cost : true
  );

  return (
    <div className="relative overflow-hidden">
      <FloatingBottlesBg />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-up">
        {/* Greeting & Quick Section Jump Links */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-aubergine tracking-tight">
              Namaste, {user?.full_name?.split(' ')[0] || 'Member'}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Register newly opened bottle boxes to verify authenticity and unlock pure copper bottles, insulated flasks &amp; ₹ vouchers.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <a href="#register-pack" className="px-3.5 py-2 rounded-xl bg-aubergine text-white hover:bg-aubergine-light transition">
              Scan / Enter Code
            </a>
            <a href="#rewards-store" className="px-3.5 py-2 rounded-xl bg-gray-100 text-aubergine hover:bg-brand-yellow/30 transition">
              Rewards Store ({rewards.length})
            </a>
            <a href="#my-activity" className="px-3.5 py-2 rounded-xl bg-gray-100 text-aubergine hover:bg-brand-yellow/30 transition">
              My Vouchers ({redemptions.length})
            </a>
            {(claims.length > 0 || redemptions.length > 0) && (
              <button
                onClick={downloadStatementCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-aubergine hover:border-aubergine transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Statement</span>
              </button>
            )}
          </nav>
        </div>

        {/* Top Membership Pass + Register Box Panel */}
        <div id="register-pack" className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-aubergine-aurora text-white rounded-3xl p-7 shadow-xl flex flex-col justify-between relative overflow-hidden border border-white/15">
            <CelebrationBurst active={celebrate} />
            <div className="pointer-events-none absolute -bottom-16 -right-16 w-64 h-64 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #ECB22E 0%, transparent 70%)' }} />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size={32} variant="light" />
                  <span className="text-xs font-extrabold uppercase tracking-widest text-white/90">Khulja Pass</span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-brand-yellow text-aubergine px-3 py-1 rounded-full shadow-xs">
                  <Crown className="w-3.5 h-3.5" />
                  <span>{tierInfo.name}</span>
                </div>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-brand-yellow tracking-tight tabular-nums">
                  {displayPoints.toLocaleString('en-IN')}
                </span>
                <span className="text-lg font-semibold text-white/80">pts available</span>
              </div>
              <p className="mt-1.5 text-xs text-white/80">
                Account: <strong className="text-white">{user?.full_name}</strong> &bull; Verified Packs:{' '}
                <strong className="text-white">{claims.length}</strong>
              </p>

              <div className="mt-5 glass-dark rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/90 font-medium">{tierInfo.subtitle}</span>
                  <span className="text-brand-yellow font-extrabold">{tierInfo.progress}%</span>
                </div>
                <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
                  <div className="h-full bg-brand-yellow rounded-full transition-all duration-700" style={{ width: `${tierInfo.progress}%` }} />
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-brand-yellow/90 pt-0.5">
                  <Star className="w-3 h-3 shrink-0" />
                  <span>{tierInfo.perk} &bull; 🌱 {(claims.length * 156).toLocaleString('en-IN')} plastic bottles saved/yr</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-5 pt-4 border-t border-white/15 text-xs text-white/75 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-brand-yellow shrink-0" />
                <span>1 Point = ₹2.00 Reward Value</span>
              </div>
              <span className="font-mono text-[11px] text-white/65">Card ID: KLJ-{String(user?.id ?? 1).padStart(4, '0')}</span>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border-2 border-aubergine/15 rounded-3xl p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-aubergine">
                  <div className="relative w-9 h-9 rounded-xl bg-aubergine/5 border border-aubergine/20 flex items-center justify-center overflow-hidden">
                    <QrCode className="w-5 h-5 text-aubergine" />
                    <div className="absolute left-1 right-1 h-0.5 bg-brand-yellow animate-scan-line" />
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold leading-tight">Got a New Box? Claim Your Points</h2>
                    <p className="text-xs text-gray-500">Peel the sticker inside the top lid and scan the QR or type the 12-character code</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button type="button" onClick={handlePasteFromClipboard} className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-gray-200 hover:border-aubergine text-aubergine text-xs font-bold transition cursor-pointer">
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    <span>Paste</span>
                  </button>
                  <button type="button" onClick={() => setScannerOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-aubergine text-white hover:bg-aubergine-light text-xs font-extrabold transition cursor-pointer shadow-xs">
                    <Camera className="w-4 h-4 text-brand-yellow" />
                    <span>Scan QR Code</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleClaim} className="mt-6 flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(formatSerialCode(e.target.value))}
                  placeholder="XXXX-XXXX-XXXX"
                  maxLength={14}
                  className="flex-1 px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-aubergine focus:ring-2 focus:ring-aubergine/10 focus:outline-none font-mono text-base tracking-widest uppercase transition"
                />
                <button
                  type="submit"
                  disabled={claiming || codeInput.replace(/-/g, '').length < 12}
                  className="px-6 py-3.5 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 btn-gold-shimmer shadow-xs"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{claiming ? 'Verifying Pack...' : 'Claim Points'}</span>
                </button>
              </form>

              
              {spinUnlocked && (
                <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-aubergine to-aubergine-light text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md animate-fade-up">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full bg-brand-yellow text-aubergine font-extrabold flex items-center justify-center text-lg shadow-xs ${spinning ? 'animate-spin' : ''}`}>
                      ✦
                    </div>
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-brand-yellow">
                        Box Verified — Bonus Unboxing Perk!
                      </div>
                      <div className="text-xs text-white/90 mt-0.5">
                        {spinPrize ? spinPrize : 'Spin the Khulja Golden Seal to unlock an instant bonus perk!'}
                      </div>
                    </div>
                  </div>
                  {!spinPrize && (
                    <button
                      type="button"
                      onClick={handleSpinBonus}
                      disabled={spinning}
                      className="px-4 py-2 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-xs shrink-0 transition cursor-pointer btn-gold-shimmer"
                    >
                      {spinning ? 'Spinning...' : 'Spin Bonus Seal'}
                    </button>
                  )}
                </div>
              )}

              {claimBanner && (
                <div className={`mt-4 p-4 rounded-2xl flex items-start gap-3 text-sm font-medium animate-fade-up ${claimBanner.type === 'success' ? 'bg-emerald-50 border border-emerald-200 text-emerald-900' : 'bg-red-50 border border-red-200 text-red-800'}`}>
                  {claimBanner.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" /> : <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
                  <span>{claimBanner.text}</span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-3 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                <div className="text-xs font-extrabold text-aubergine">1. Open Box</div>
                <div className="text-[11px] text-gray-500 mt-0.5">Find sticker under lid</div>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                <div className="text-xs font-extrabold text-aubergine">2. Scan or Type</div>
                <div className="text-[11px] text-gray-500 mt-0.5">Instant authenticity check</div>
              </div>
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                <div className="text-xs font-extrabold text-aubergine">3. Enjoy ₹ Perks</div>
                <div className="text-[11px] text-gray-500 mt-0.5">Copper, steel &amp; glass bottles</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottle & Flask Rewards Storefront */}
        <section id="rewards-store">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-aubergine" />
              <h3 className="text-xl font-extrabold text-aubergine">Bottle &amp; Flask Rewards Store (₹ INR)</h3>
            </div>

            <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
              <button onClick={() => setRewardFilter('ALL')} className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${rewardFilter === 'ALL' ? 'bg-aubergine text-white shadow-2xs' : 'text-gray-600 hover:text-aubergine'}`}>
                All Rewards ({rewards.length})
              </button>
              <button onClick={() => setRewardFilter('AFFORDABLE')} className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${rewardFilter === 'AFFORDABLE' ? 'bg-aubergine text-white shadow-2xs' : 'text-gray-600 hover:text-aubergine'}`}>
                Ready to Claim
              </button>
            </div>
          </div>

          {initialLoading ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => <div key={n} className="h-72 rounded-2xl skeleton-pulse border border-gray-100" />)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleRewards.map((reward) => {
                const canAfford = (user?.points_balance ?? 0) >= reward.points_cost;
                const outOfStock = reward.stock_quantity <= 0;
                const isVoucher = reward.title.toLowerCase().includes('voucher') || reward.title.toLowerCase().includes('cashback');

                return (
                  <div key={reward.id} className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col justify-between card-elevate">
                    <div>
                      <IndianProductCardVisual title={reward.title} />

                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-aubergine text-brand-yellow text-xs font-extrabold">
                          {reward.points_cost.toLocaleString('en-IN')} pts
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          {isVoucher ? <><Ticket className="w-3 h-3 text-aubergine" /><span>E-Voucher</span></> : <><Truck className="w-3 h-3 text-aubergine" /><span>Free Delivery</span></>}
                        </span>
                      </div>
                      <h4 className="mt-3 text-base font-extrabold text-aubergine leading-snug">{reward.title}</h4>
                      <p className="mt-1.5 text-xs text-gray-600 leading-relaxed">{reward.description}</p>
                    </div>

                    <div className="mt-5">
                      <div className="text-[11px] font-semibold text-gray-400 mb-2">{reward.stock_quantity} left in stock</div>
                      <button
                        onClick={() => handleRedeem(reward)}
                        disabled={!canAfford || outOfStock || redeemingId === reward.id}
                        className={`w-full py-2.5 px-4 rounded-xl font-extrabold text-xs transition cursor-pointer ${canAfford && !outOfStock ? 'bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine btn-gold-shimmer shadow-2xs' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                      >
                        {outOfStock ? 'Out of Stock' : canAfford ? (redeemingId === reward.id ? 'Confirming Claim...' : 'Claim Reward') : `Collect ${(reward.points_cost - (user?.points_balance ?? 0)).toLocaleString('en-IN')} more pts`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Customer History & Vouchers */}
        <div id="my-activity" className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-aubergine" />
                <h3 className="text-lg font-extrabold text-aubergine">My Registered Boxes</h3>
              </div>
              <span className="text-xs font-bold text-gray-400">{claims.length} verified</span>
            </div>

            {claims.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No boxes registered yet. Enter the 12-character code from inside your pack above!</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {claims.map((c: any) => {
                  const dateVal = c.redeemed_at || c.claimed_at;
                  const formattedDate = dateVal ? new Date(dateVal).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Verified';
                  return (
                    <div key={c.id} className="py-3.5 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-gray-900">{c.product_name}</div>
                        <div className="text-xs text-gray-500 font-mono mt-0.5">
                          Pack ending in ***{c.code_hint} &bull; {formattedDate}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setSelectedCert({ productName: c.product_name, codeHint: c.code_hint, pointsEarned: c.points_earned, verifiedDate: formattedDate })} className="px-2.5 py-1 rounded-lg border border-aubergine/25 text-aubergine hover:bg-aubergine hover:text-white font-bold text-[11px] transition cursor-pointer">
                          Certificate
                        </button>
                        <span className="px-3 py-1 rounded-lg bg-brand-yellow/25 text-aubergine font-extrabold text-xs">
                          +{c.points_earned.toLocaleString('en-IN')} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-aubergine" />
                <h3 className="text-lg font-extrabold text-aubergine">My Vouchers &amp; Gift Orders</h3>
              </div>
              <span className="text-xs font-bold text-gray-400">{redemptions.length} orders</span>
            </div>

            {redemptions.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">You haven&apos;t claimed any rewards yet. Pick a copper bottle, vacuum flask, or glass sipper above!</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {redemptions.map((r) => {
                  const voucherCode = `KLJ-${String(r.id).padStart(4, '0')}`;
                  return (
                    <div key={r.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-gray-900">{r.reward_title}</div>
                        <div className="text-xs text-gray-500 mt-0.5 flex flex-wrap items-center gap-2">
                          <span>{r.points_spent.toLocaleString('en-IN')} pts used</span>
                          {r.status === 'FULFILLED' && (
                            <>
                              <button onClick={() => copyVoucher(r.id, voucherCode)} className="inline-flex items-center gap-1 font-mono font-extrabold text-aubergine bg-brand-yellow/35 hover:bg-brand-yellow/60 px-2 py-0.5 rounded transition cursor-pointer">
                                <span>{voucherCode}</span>
                                {copiedId === r.id ? <Check className="w-3 h-3 text-emerald-700" /> : <Copy className="w-3 h-3" />}
                              </button>
                              <button onClick={() => setActiveVoucher(r)} className="text-xs font-bold text-aubergine underline cursor-pointer">
                                Open Pass
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${r.status === 'FULFILLED' ? 'bg-emerald-100 text-emerald-800' : r.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                        {r.status === 'FULFILLED' ? 'Approved' : r.status === 'REJECTED' ? 'Points Refunded' : 'Preparing'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-aubergine shrink-0" />
            <span><strong>Need help finding your code?</strong> Check the white authenticity sticker sealed inside the top carton flap.</span>
          </div>
          <span className="font-semibold text-aubergine shrink-0">Customer Care: care@khuljareward.in</span>
        </div>

        {activeVoucher && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-up">
            <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-aubergine/20">
              <div className="bg-aubergine-aurora text-white p-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandLogo size={32} variant="light" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-brand-yellow font-bold">Official Reward Voucher</div>
                    <div className="font-extrabold text-base">Khulja Reward India</div>
                  </div>
                </div>
                <button onClick={() => setActiveVoucher(null)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-6 text-center space-y-4">
                <div className="text-lg font-extrabold text-aubergine">{activeVoucher.reward_title}</div>
                <p className="text-xs text-gray-500">Issued to <strong>{user?.full_name}</strong> ({user?.email})</p>
                <div className="p-4 rounded-2xl bg-brand-yellow/20 border-2 border-dashed border-aubergine">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-aubergine/70">Redemption Code</div>
                  <div className="font-mono text-2xl font-extrabold text-aubergine tracking-widest mt-1">KLJ-{String(activeVoucher.id).padStart(4, '0')}</div>
                </div>
                <button onClick={() => copyVoucher(activeVoucher.id, `KLJ-${String(activeVoucher.id).padStart(4, '0')}`)} className="w-full py-3 rounded-xl bg-aubergine text-white hover:bg-aubergine-light font-extrabold text-sm cursor-pointer">
                  Copy Voucher Code
                </button>
              </div>
            </div>
          </div>
        )}

        {scannerOpen && <QrScannerModal onScanSuccess={handleQrDetected} onClose={() => setScannerOpen(false)} />}
        {selectedCert && (
          <BottleCertificateModal
            productName={selectedCert.productName}
            codeHint={selectedCert.codeHint}
            pointsEarned={selectedCert.pointsEarned}
            verifiedDate={selectedCert.verifiedDate}
            customerName={user?.full_name || "Valued Member"}
            onClose={() => setSelectedCert(null)}
          />
        )}

        <ToastBanner toasts={toasts} onDismiss={dismissToast} />
      </div>
    </div>
  );
};
