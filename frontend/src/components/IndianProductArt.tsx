import React from 'react';

export const IndianProductCardVisual: React.FC<{ title: string }> = ({ title }) => {
  const lower = title.toLowerCase();

  // 1. Pure Hammered Copper Water Bottle
  if (lower.includes('copper') && lower.includes('bottle')) {
    return (
      <div className="relative h-32 rounded-xl bg-gradient-to-br from-amber-500/15 via-brand-yellow/20 to-aubergine/5 border border-amber-500/25 flex items-center justify-center overflow-hidden mb-4">
        <svg width="88" height="92" viewBox="0 0 96 96" fill="none" className="animate-product-float">
          {/* Cap */}
          <rect x="39" y="12" width="18" height="9" rx="3" fill="#4A154B" />
          {/* Neck */}
          <path d="M41 21H55L58 30H38L41 21Z" fill="#D97736" stroke="#4A154B" strokeWidth="2" />
          {/* Copper Body */}
          <rect x="35" y="30" width="26" height="52" rx="7" fill="#E08544" stroke="#4A154B" strokeWidth="2.2" />
          {/* Hammered Texture Dots */}
          <circle cx="43" cy="42" r="1.5" fill="#FFD1A9" />
          <circle cx="52" cy="46" r="1.5" fill="#FFD1A9" />
          <circle cx="45" cy="55" r="1.5" fill="#FFD1A9" />
          <circle cx="53" cy="63" r="1.5" fill="#FFD1A9" />
          <circle cx="43" cy="70" r="1.5" fill="#FFD1A9" />
        </svg>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/85 px-2 py-0.5 rounded-full">
          Pure Copper 1L
        </span>
      </div>
    );
  }

  // 2. Matte Aubergine Insulated Vacuum Flask
  if (lower.includes('flask') || lower.includes('thermos') || lower.includes('tumbler')) {
    return (
      <div className="relative h-32 rounded-xl bg-gradient-to-br from-aubergine/12 via-brand-yellow/15 to-aubergine/5 border border-aubergine/15 flex items-center justify-center overflow-hidden mb-4">
        <svg width="88" height="92" viewBox="0 0 96 96" fill="none" className="animate-product-float">
          {/* Golden Lid */}
          <rect x="37" y="13" width="22" height="10" rx="3.5" fill="#ECB22E" stroke="#4A154B" strokeWidth="2" />
          {/* Steel Collar */}
          <rect x="38" y="23" width="20" height="4" fill="#E5E7EB" />
          {/* Matte Aubergine Vacuum Body */}
          <rect x="34" y="27" width="28" height="55" rx="6" fill="#4A154B" />
          {/* Gold Accent Ring & Crest */}
          <rect x="34" y="35" width="28" height="2.5" fill="#ECB22E" />
          <circle cx="48" cy="54" r="6" stroke="#ECB22E" strokeWidth="1.8" />
          <path d="M48 50L49.2 52.8L52 54L49.2 55.2L48 58L46.8 55.2L44 54L46.8 52.8L48 50Z" fill="#ECB22E" />
        </svg>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/85 px-2 py-0.5 rounded-full">
          24h Hot &amp; Cold
        </span>
      </div>
    );
  }

  // 3. Copper-Base Tiffin / Lunch Carrier
  if (lower.includes('tiffin') || lower.includes('lunch') || lower.includes('dabba') || lower.includes('steel')) {
    return (
      <div className="relative h-32 rounded-xl bg-gradient-to-br from-aubergine/8 via-brand-yellow/15 to-aubergine/5 border border-aubergine/10 flex items-center justify-center overflow-hidden mb-4">
        <svg width="88" height="92" viewBox="0 0 96 96" fill="none" className="animate-product-float">
          {/* Side Handle Frame */}
          <path d="M30 24H66V74H30V24Z" stroke="#4A154B" strokeWidth="2.5" rx="4" />
          <path d="M41 17H55V24H41V17Z" fill="#ECB22E" stroke="#4A154B" strokeWidth="2" />
          {/* 3 Tiers */}
          <rect x="33" y="27" width="30" height="14" rx="2" fill="#F3F4F6" stroke="#4A154B" strokeWidth="1.8" />
          <rect x="33" y="42" width="30" height="14" rx="2" fill="#F3F4F6" stroke="#4A154B" strokeWidth="1.8" />
          <rect x="33" y="57" width="30" height="14" rx="2" fill="#E08544" stroke="#4A154B" strokeWidth="1.8" />
        </svg>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/85 px-2 py-0.5 rounded-full">
          3-Tier Copper Base
        </span>
      </div>
    );
  }

  // 4. Instant ₹ Cashback Voucher
  return (
    <div className="relative h-32 rounded-xl bg-gradient-to-br from-brand-yellow/25 via-brand-yellow/10 to-aubergine/10 border border-brand-yellow/40 flex items-center justify-center overflow-hidden mb-4">
      <svg width="92" height="88" viewBox="0 0 96 96" fill="none" className="animate-product-float">
        <rect x="14" y="28" width="68" height="40" rx="8" fill="#4A154B" />
        <circle cx="14" cy="48" r="5" fill="#FFFFFF" />
        <circle cx="82" cy="48" r="5" fill="#FFFFFF" />
        <rect x="22" y="35" width="52" height="26" rx="4" stroke="#ECB22E" strokeWidth="1.8" strokeDasharray="3 3" />
        <text x="48" y="53" textAnchor="middle" fill="#ECB22E" fontSize="16" fontWeight="bold">
          ₹ INR
        </text>
      </svg>
      <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-brand-yellow/60 px-2 py-0.5 rounded-full">
        Instant ₹ Voucher
      </span>
    </div>
  );
};
