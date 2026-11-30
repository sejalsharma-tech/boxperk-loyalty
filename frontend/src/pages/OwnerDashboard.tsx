import React, { useEffect, useState } from 'react';
import {
  Ban,
  BarChart3,
  Check,
  Download,
  PackagePlus,
  Printer,
  QrCode,
  ShieldAlert,
  X,
  Gift,
  Activity,
  Search,
  Layers,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import api from '../api/client';
import {
  AuditLog,
  Batch,
  BatchCreatedResponse,
  OwnerAnalytics,
  Redemption,
  Reward,
} from '../types';
import { ToastBanner, ToastItem } from '../components/ToastBanner';

export const OwnerDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<OwnerAnalytics | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [redemptions, setRedemptions] = useState<Redemption[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [batchFilter, setBatchFilter] = useState<'ALL' | 'ACTIVE' | 'VOID'>('ALL');
  const [redemptionFilter, setRedemptionFilter] = useState<'ALL' | 'PENDING' | 'FULFILLED'>('ALL');
  const [customerSearch, setCustomerSearch] = useState('');

  const [productName, setProductName] = useState('');
  const [sku, setSku] = useState('');
  const [pointsValue, setPointsValue] = useState(250);
  const [quantity, setQuantity] = useState(12);
  const [minting, setMinting] = useState(false);
  const [mintedModal, setMintedModal] = useState<BatchCreatedResponse | null>(null);

  const [rewardTitle, setRewardTitle] = useState('');
  const [rewardDesc, setRewardDesc] = useState('');
  const [rewardCost, setRewardCost] = useState(300);
  const [rewardStock, setRewardStock] = useState(25);

  const pushToast = (type: 'success' | 'error', title: string, message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), type, title, message }]);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const loadAll = async () => {
    const [anRes, bRes, rwRes, rdRes, logRes] = await Promise.all([
      api.get<OwnerAnalytics>('/owner/analytics'),
      api.get<Batch[]>('/owner/batches'),
      api.get<Reward[]>('/owner/rewards'),
      api.get<Redemption[]>('/owner/redemptions'),
      api.get<AuditLog[]>('/owner/audit-logs'),
    ]);
    setAnalytics(anRes.data);
    setBatches(bRes.data);
    setRewards(rwRes.data);
    setRedemptions(rdRes.data);
    setAuditLogs(logRes.data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleMintBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setMinting(true);
    try {
      const res = await api.post<BatchCreatedResponse>('/owner/batches', {
        product_name: productName,
        sku,
        points_value: Number(pointsValue),
        quantity: Number(quantity),
      });
      setMintedModal(res.data);
      pushToast(
        'success',
        'Packaging Batch Created',
        `${res.data.generated_codes.length} unique QR stickers generated for ${res.data.batch.product_name}.`
      );
      setProductName('');
      setSku('');
      await loadAll();
    } finally {
      setMinting(false);
    }
  };

  const handleVoidBatch = async (batchId: number) => {
    if (
      !window.confirm(
        'Cancel all unclaimed codes in this packaging batch? Customers will no longer be able to claim them.'
      )
    ) {
      return;
    }
    await api.post(`/owner/batches/${batchId}/void`);
    pushToast(
      'error',
      'Batch Cancelled',
      'All remaining unclaimed codes in this batch have been deactivated.'
    );
    await loadAll();
  };

  const handleCreateReward = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/owner/rewards', {
      title: rewardTitle,
      description: rewardDesc,
      points_cost: Number(rewardCost),
      stock_quantity: Number(rewardStock),
    });
    pushToast('success', 'New Reward Added', `"${rewardTitle}" is now visible to customers.`);
    setRewardTitle('');
    setRewardDesc('');
    await loadAll();
  };

  const handleRedemptionAction = async (id: number, status: 'FULFILLED' | 'REJECTED') => {
    await api.patch(`/owner/redemptions/${id}`, { status });
    pushToast(
      status === 'FULFILLED' ? 'success' : 'error',
      status === 'FULFILLED' ? 'Order Approved' : 'Order Declined',
      status === 'FULFILLED'
        ? `Voucher KLJ-${String(id).padStart(4, '0')} has been activated for the customer.`
        : 'Points have been returned to the customer wallet.'
    );
    await loadAll();
  };

  const downloadCsv = (data: BatchCreatedResponse) => {
    const origin = window.location.origin;
    const rows = [
      ['Batch Code', 'Product', 'SKU', 'Points', 'Box Serial Code', 'QR Scan Link'].join(','),
      ...data.generated_codes.map((code) =>
        [
          data.batch.batch_code,
          `"${data.batch.product_name}"`,
          data.batch.sku,
          data.batch.points_value,
          code,
          `${origin}/?code=${code}`,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${data.batch.batch_code}_labels.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredBatches = batches.filter((b) =>
    batchFilter === 'ALL' ? true : b.status === batchFilter
  );

  const filteredRedemptions = redemptions.filter((r) => {
    const matchesStatus = redemptionFilter === 'ALL' ? true : r.status === redemptionFilter;
    const q = customerSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      r.user_name.toLowerCase().includes(q) ||
      r.user_email.toLowerCase().includes(q) ||
      r.reward_title.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const maxBatchQty = Math.max(...batches.map((b) => b.quantity), 1);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-up">
      {/* Factory Operations Header & Quick Jump Links */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-aubergine tracking-tight">
            Factory Operations Console
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Print box QR batches, manage ₹ store rewards, approve customer orders, and monitor scan security.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <a
            href="#packaging-batches"
            className="px-3.5 py-2 rounded-xl bg-aubergine text-white hover:bg-aubergine-light transition"
          >
            Packaging Batches
          </a>
          <a
            href="#dispatch-queue"
            className="px-3.5 py-2 rounded-xl bg-gray-100 text-aubergine hover:bg-brand-yellow/30 transition"
          >
            Dispatch Queue ({analytics?.pending_redemptions ?? 0})
          </a>
          <a
            href="#security-feed"
            className="px-3.5 py-2 rounded-xl bg-gray-100 text-aubergine hover:bg-brand-yellow/30 transition"
          >
            Security Log
          </a>
        </nav>
      </div>

      {/* Factory KPI Overview */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-aubergine-aurora text-white rounded-2xl p-5 shadow-md">
            <div className="text-xs font-bold uppercase tracking-wider text-white/75">
              Boxes Scanned / Printed
            </div>
            <div className="mt-2 text-3xl font-extrabold text-brand-yellow">
              {analytics.total_codes_redeemed.toLocaleString('en-IN')}{' '}
              <span className="text-base font-normal text-white/75">
                / {analytics.total_codes_issued.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="mt-1 text-xs text-white/80">
              {analytics.redemption_rate_percent}% customer registration rate
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 card-elevate">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Active Customer Points
            </div>
            <div className="mt-2 text-3xl font-extrabold text-aubergine">
              {analytics.total_points_circulating.toLocaleString('en-IN')}
            </div>
            <div className="mt-1 text-xs text-gray-500">
              Est. ₹{(analytics.total_points_circulating * 2).toLocaleString('en-IN')} reward budget
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 card-elevate">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Pending Dispatches
            </div>
            <div className="mt-2 text-3xl font-extrabold text-aubergine">
              {analytics.pending_redemptions}
            </div>
            <div className="mt-1 text-xs text-gray-500">Customer reward requests to approve</div>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-5 card-elevate">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Blocked Attempts (24h)
            </div>
            <div
              className={`mt-2 text-3xl font-extrabold ${
                analytics.fraud_alerts_24h > 0 ? 'text-red-600' : 'text-emerald-600'
              }`}
            >
              {analytics.fraud_alerts_24h}
            </div>
            <div className="mt-1 text-xs text-gray-500">Duplicate or invalid codes stopped</div>
          </div>
        </div>
      )}

      {/* SKU Scan Telemetry Chart Card */}
      {batches.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2 text-aubergine">
              <BarChart3 className="w-5 h-5" />
              <h2 className="text-lg font-extrabold">Product Line Scan Activity</h2>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-gray-600">
                <span className="w-3 h-3 rounded-xs bg-aubergine/20 inline-block" />
                Boxes Printed
              </span>
              <span className="flex items-center gap-1.5 text-aubergine">
                <span className="w-3 h-3 rounded-xs bg-brand-yellow inline-block" />
                Boxes Scanned
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {batches.slice(0, 4).map((b) => {
              const issuedWidth = Math.round((b.quantity / maxBatchQty) * 100);
              const claimedWidth =
                b.quantity > 0 ? Math.round((b.redeemed_count / b.quantity) * 100) : 0;
              return (
                <div key={b.id} className="p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center justify-between text-xs font-extrabold text-aubergine">
                    <span className="font-mono">{b.sku}</span>
                    <span>{claimedWidth}% Scanned</span>
                  </div>
                  <div className="text-xs text-gray-600 truncate mt-0.5">{b.product_name}</div>
                  <div className="mt-3 space-y-1.5">
                    <div
                      className="h-2.5 bg-aubergine/15 rounded-full overflow-hidden"
                      style={{ width: `${Math.max(issuedWidth, 25)}%` }}
                    >
                      <div
                        className="h-full bg-brand-yellow rounded-full transition-all duration-700"
                        style={{ width: `${claimedWidth}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-gray-500 font-mono">
                      {b.redeemed_count} / {b.quantity} boxes claimed
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Packaging Batch + Active Batches Table */}
      <div id="packaging-batches" className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border-2 border-aubergine/15 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 text-aubergine mb-4">
            <PackagePlus className="w-5 h-5" />
            <h2 className="text-lg font-extrabold">Create Packaging Batch</h2>
          </div>

          <form onSubmit={handleMintBatch} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Product Name
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Premium Cashew Gift Box (500g)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-aubergine focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  SKU Code
                </label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  placeholder="CSW-500"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-mono uppercase focus:border-aubergine focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                  Points / Box
                </label>
                <input
                  type="number"
                  min={10}
                  max={10000}
                  required
                  value={pointsValue}
                  onChange={(e) => setPointsValue(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-aubergine focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                Number of Boxes (1 - 500)
              </label>
              <input
                type="number"
                min={1}
                max={500}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-aubergine focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={minting}
              className="w-full py-3 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm transition cursor-pointer btn-gold-shimmer"
            >
              {minting ? 'Creating QR Labels...' : 'Generate QR Sticker Sheet'}
            </button>
          </form>
        </div>

        {/* Packaging Batches List */}
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl p-6 overflow-x-auto shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-aubergine">
              <QrCode className="w-5 h-5" />
              <h2 className="text-lg font-extrabold">Packaging Batches</h2>
            </div>

            <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
              {(['ALL', 'ACTIVE', 'VOID'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setBatchFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    batchFilter === tab
                      ? 'bg-aubergine text-white shadow-2xs'
                      : 'text-gray-600 hover:text-aubergine'
                  }`}
                >
                  {tab === 'VOID' ? 'CANCELLED' : tab}
                </button>
              ))}
            </div>
          </div>

          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                <th className="pb-3">Product &amp; Batch ID</th>
                <th className="pb-3">Points</th>
                <th className="pb-3">Boxes Claimed</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBatches.map((b) => {
                const pct = b.quantity > 0 ? Math.round((b.redeemed_count / b.quantity) * 100) : 0;
                return (
                  <tr key={b.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3.5">
                      <div className="font-bold text-gray-900">{b.product_name}</div>
                      <div className="text-xs font-mono text-gray-500">{b.batch_code}</div>
                    </td>
                    <td className="py-3.5 font-semibold text-aubergine">{b.points_value} pts</td>
                    <td className="py-3.5 w-40">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-bold">
                          {b.redeemed_count}/{b.quantity}
                        </span>
                        <span className="text-gray-500">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-aubergine rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          b.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {b.status === 'ACTIVE' ? 'ACTIVE' : 'CANCELLED'}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      {b.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleVoidBatch(b.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Cancel Batch</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Store Inventory Strip */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-aubergine">
            <Layers className="w-5 h-5" />
            <h2 className="text-lg font-extrabold">Live Customer Store Stock (₹ INR)</h2>
          </div>
          <span className="text-xs font-semibold text-gray-500">{rewards.length} Active Items</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewards.map((rw) => {
            const lowStock = rw.stock_quantity < 10;
            return (
              <div
                key={rw.id}
                className="p-4 rounded-xl border border-gray-100 bg-gray-50/70 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-aubergine truncate">{rw.title}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {rw.points_cost.toLocaleString('en-IN')} pts required
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 ${
                    lowStock
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-white text-aubergine border border-gray-200'
                  }`}
                >
                  {rw.stock_quantity} left
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Store Reward + Customer Dispatch Queue */}
      <div id="dispatch-queue" className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center gap-2 text-aubergine mb-4">
            <Gift className="w-5 h-5" />
            <h2 className="text-lg font-extrabold">Add Store Reward (₹)</h2>
          </div>

          <form onSubmit={handleCreateReward} className="space-y-3">
            <input
              type="text"
              required
              value={rewardTitle}
              onChange={(e) => setRewardTitle(e.target.value)}
              placeholder="e.g. ₹750 Direct Order Cashback"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-aubergine focus:outline-none"
            />
            <textarea
              rows={2}
              value={rewardDesc}
              onChange={(e) => setRewardDesc(e.target.value)}
              placeholder="Describe the voucher value or gift dispatch details..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:border-aubergine focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Points Needed</label>
                <input
                  type="number"
                  min={10}
                  required
                  value={rewardCost}
                  onChange={(e) => setRewardCost(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Stock Count</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={rewardStock}
                  onChange={(e) => setRewardStock(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-aubergine text-white hover:bg-aubergine-light font-bold text-sm transition cursor-pointer"
            >
              Add to Customer Store ({rewards.length} live)
            </button>
          </form>
        </div>

        {/* Customer Dispatch Queue */}
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-2xl p-6 overflow-x-auto shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-extrabold text-aubergine">
              Reward Dispatch &amp; Approval Queue
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customer or reward..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-gray-200 text-xs focus:border-aubergine focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                {(['ALL', 'PENDING', 'FULFILLED'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setRedemptionFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      redemptionFilter === tab
                        ? 'bg-aubergine text-white'
                        : 'text-gray-600 hover:text-aubergine'
                    }`}
                  >
                    {tab === 'FULFILLED' ? 'APPROVED' : tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredRedemptions.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              No matching customer reward requests.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500">
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Reward Requested</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3 text-right">Approve / Decline</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRedemptions.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3">
                      <div className="font-bold text-gray-900">{r.user_name}</div>
                      <div className="text-xs text-gray-500">{r.user_email}</div>
                    </td>
                    <td className="py-3">
                      <div className="font-semibold">{r.reward_title}</div>
                      <div className="text-xs text-aubergine font-bold">
                        {r.points_spent.toLocaleString('en-IN')} pts
                      </div>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          r.status === 'FULFILLED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : r.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {r.status === 'FULFILLED'
                          ? 'APPROVED'
                          : r.status === 'REJECTED'
                          ? 'DECLINED'
                          : 'PENDING'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      {r.status === 'PENDING' && (
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleRedemptionAction(r.id, 'FULFILLED')}
                            className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition cursor-pointer"
                            title="Approve & Issue Voucher"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRedemptionAction(r.id, 'REJECTED')}
                            className="p-1.5 rounded-lg bg-red-100 text-red-800 hover:bg-red-200 transition cursor-pointer"
                            title="Decline & Refund Points"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Scan & Security Activity Log */}
      <div id="security-feed" className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center gap-2 text-aubergine mb-4">
          <Activity className="w-5 h-5" />
          <h2 className="text-lg font-extrabold">Recent Scan &amp; Security Activity</h2>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {auditLogs.map((log) => {
            const isAlert =
              log.action === 'CLAIM_DUPLICATE' ||
              log.action === 'CLAIM_INVALID' ||
              log.action === 'CLAIM_VOID_ATTEMPT';
            return (
              <div
                key={log.id}
                className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  isAlert
                    ? 'bg-red-50/70 border-red-200 text-red-900'
                    : 'bg-gray-50 border-gray-200 text-gray-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isAlert && <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />}
                  <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border">
                    {log.action}
                  </span>
                  <span>{log.details}</span>
                </div>
                <div className="text-gray-500 font-mono shrink-0">
                  IP: {log.ip_address} &bull; {new Date(log.created_at).toLocaleTimeString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Printable QR Sticker Sheet Modal */}
      {mintedModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-up">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-aubergine text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-lg">
                  QR Sticker Sheet Ready: {mintedModal.batch.batch_code}
                </h3>
                <p className="text-xs text-brand-yellow">
                  Print or export these labels for packaging—each code is single-use and encrypted in the database.
                </p>
              </div>
              <button
                onClick={() => setMintedModal(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              id="printable-qr-sheet"
              className="p-6 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4"
            >
              {mintedModal.generated_codes.map((code) => {
                const claimUrl = `${window.location.origin}/?code=${code}`;
                return (
                  <div
                    key={code}
                    className="border-2 border-dashed border-aubergine/30 rounded-2xl p-4 flex flex-col items-center text-center bg-white"
                  >
                    <QRCodeSVG value={claimUrl} size={110} fgColor="#4A154B" />
                    <div className="mt-2.5 font-mono font-extrabold text-xs text-aubergine">
                      {code}
                    </div>
                    <div className="text-[11px] text-gray-500">
                      +{mintedModal.batch.points_value} pts &bull; {mintedModal.batch.sku}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="px-6 py-4 bg-gray-50 border-t flex flex-wrap items-center justify-end gap-3">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-aubergine text-aubergine hover:bg-aubergine/5 font-bold text-sm cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Stickers</span>
              </button>
              <button
                onClick={() => downloadCsv(mintedModal)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-yellow hover:bg-brand-yellow-hover text-aubergine font-extrabold text-sm cursor-pointer btn-gold-shimmer"
              >
                <Download className="w-4 h-4" />
                <span>Download CSV</span>
              </button>
              <button
                onClick={() => setMintedModal(null)}
                className="px-4 py-2.5 rounded-xl bg-aubergine text-white font-bold text-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notifications */}
      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
