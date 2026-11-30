import React, { useState } from 'react';

export const IndianProductCardVisual: React.FC<{ title: string }> = ({ title }) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const lower = title.toLowerCase();

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -py * 16, y: px * 18 });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  // 1. Pure Hammered Copper Water Bottle
  if (lower.includes('copper')) {
    return (
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        className="bottle-3d-card relative h-36 rounded-xl bg-gradient-to-br from-amber-500/20 via-brand-yellow/25 to-aubergine/10 border border-amber-500/30 flex items-center justify-center overflow-hidden mb-4 cursor-pointer"
      >
        <div className="bottle-sheen absolute inset-0 pointer-events-none" />
        <svg width="96" height="100" viewBox="0 0 96 96" fill="none" className="animate-product-float drop-shadow-md">
          <rect x="39" y="10" width="18" height="9" rx="3" fill="#4A154B" />
          <path d="M41 19H55L58 29H38L41 19Z" fill="#D97736" stroke="#4A154B" strokeWidth="2" />
          <rect x="34" y="29" width="28" height="54" rx="8" fill="#E08544" stroke="#4A154B" strokeWidth="2.2" />
          <circle cx="43" cy="41" r="1.6" fill="#FFE4C4" />
          <circle cx="52" cy="45" r="1.6" fill="#FFE4C4" />
          <circle cx="44" cy="54" r="1.6" fill="#FFE4C4" />
          <circle cx="53" cy="62" r="1.6" fill="#FFE4C4" />
          <circle cx="43" cy="70" r="1.6" fill="#FFE4C4" />
        </svg>
        <span className="absolute top-2 left-2.5 text-[9px] font-extrabold uppercase tracking-wider text-amber-900 bg-amber-100/90 px-2 py-0.5 rounded-full">
          Ayurveda Grade
        </span>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/90 px-2 py-0.5 rounded-full shadow-2xs">
          Pure Copper 1L
        </span>
      </div>
    );
  }

  // 2. Borosilicate Glass Detox Sipper Bottle
  if (lower.includes('glass') || lower.includes('sipper')) {
    return (
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        className="bottle-3d-card relative h-36 rounded-xl bg-gradient-to-br from-sky-400/15 via-brand-yellow/20 to-aubergine/10 border border-sky-400/30 flex items-center justify-center overflow-hidden mb-4 cursor-pointer"
      >
        <div className="bottle-sheen absolute inset-0 pointer-events-none" />
        <svg width="96" height="100" viewBox="0 0 96 96" fill="none" className="animate-product-float drop-shadow-md">
          <rect x="38" y="11" width="20" height="9" rx="3" fill="#D4A359" stroke="#4A154B" strokeWidth="2" />
          <rect x="35" y="20" width="26" height="62" rx="7" fill="#E0F2FE" fillOpacity="0.85" stroke="#4A154B" strokeWidth="2" />
          <rect x="35" y="42" width="26" height="26" fill="#4A154B" />
          <path d="M43 55H53" stroke="#ECB22E" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <span className="absolute top-2 left-2.5 text-[9px] font-extrabold uppercase tracking-wider text-sky-900 bg-sky-100/90 px-2 py-0.5 rounded-full">
          BPA-Free + Bamboo
        </span>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/90 px-2 py-0.5 rounded-full shadow-2xs">
          Borosilicate 650ml
        </span>
      </div>
    );
  }

  // 3. Smart LED Steel Sports Bottle
  if (lower.includes('smart') || lower.includes('sports') || lower.includes('led')) {
    return (
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        className="bottle-3d-card relative h-36 rounded-xl bg-gradient-to-br from-aubergine/20 via-brand-yellow/20 to-aubergine/10 border border-aubergine/25 flex items-center justify-center overflow-hidden mb-4 cursor-pointer"
      >
        <div className="bottle-sheen absolute inset-0 pointer-events-none" />
        <svg width="96" height="100" viewBox="0 0 96 96" fill="none" className="animate-product-float drop-shadow-md">
          <path d="M42 11C42 8 54 8 54 11" stroke="#4A154B" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="37" y="12" width="22" height="11" rx="4" fill="#1F2937" stroke="#ECB22E" strokeWidth="1.8" />
          <circle cx="48" cy="17.5" r="2.5" fill="#10B981" />
          <rect x="33" y="23" width="30" height="60" rx="8" fill="#350D36" stroke="#ECB22E" strokeWidth="1.8" />
          <rect x="33" y="64" width="30" height="6" fill="#ECB22E" />
        </svg>
        <span className="absolute top-2 left-2.5 text-[9px] font-extrabold uppercase tracking-wider text-emerald-900 bg-emerald-100/90 px-2 py-0.5 rounded-full">
          Touch Temp Display
        </span>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/90 px-2 py-0.5 rounded-full shadow-2xs">
          Smart Steel 1L
        </span>
      </div>
    );
  }

  // 4. Matte Aubergine Insulated Vacuum Flask
  if (lower.includes('flask') || lower.includes('insulated') || lower.includes('vacuum')) {
    return (
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        style={{ transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        className="bottle-3d-card relative h-36 rounded-xl bg-gradient-to-br from-aubergine/15 via-brand-yellow/20 to-aubergine/5 border border-aubergine/20 flex items-center justify-center overflow-hidden mb-4 cursor-pointer"
      >
        <div className="bottle-sheen absolute inset-0 pointer-events-none" />
        <svg width="96" height="100" viewBox="0 0 96 96" fill="none" className="animate-product-float drop-shadow-md">
          <rect x="37" y="11" width="22" height="10" rx="3.5" fill="#ECB22E" stroke="#4A154B" strokeWidth="2" />
          <rect x="38" y="21" width="20" height="4" fill="#E5E7EB" />
          <rect x="33" y="25" width="30" height="58" rx="7" fill="#4A154B" />
          <rect x="33" y="34" width="30" height="3" fill="#ECB22E" />
          <circle cx="48" cy="54" r="6.5" stroke="#ECB22E" strokeWidth="1.8" />
          <path d="M48 50L49.2 52.8L52 54L49.2 55.2L48 58L46.8 55.2L44 54L46.8 52.8L48 50Z" fill="#ECB22E" />
        </svg>
        <span className="absolute top-2 left-2.5 text-[9px] font-extrabold uppercase tracking-wider text-aubergine bg-brand-yellow/80 px-2 py-0.5 rounded-full">
          304 Double-Wall
        </span>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-white/90 px-2 py-0.5 rounded-full shadow-2xs">
          24h Hot &amp; Cold
        </span>
      </div>
    );
  }

  // 5. ₹500 Bottle Cashback Voucher
  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={resetTilt}
      style={{ transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
      className="bottle-3d-card relative h-36 rounded-xl bg-gradient-to-br from-brand-yellow/30 via-brand-yellow/15 to-aubergine/10 border border-brand-yellow/50 flex items-center justify-center overflow-hidden mb-4 cursor-pointer"
    >
      <div className="bottle-sheen absolute inset-0 pointer-events-none" />
      <svg width="96" height="92" viewBox="0 0 96 96" fill="none" className="animate-product-float drop-shadow-md">
        <rect x="14" y="26" width="68" height="44" rx="8" fill="#4A154B" />
        <circle cx="14" cy="48" r="5" fill="#FFFFFF" />
        <circle cx="82" cy="48" r="5" fill="#FFFFFF" />
        <rect x="22" y="34" width="52" height="28" rx="4" stroke="#ECB22E" strokeWidth="1.8" strokeDasharray="3 3" />
        <text x="48" y="53" textAnchor="middle" fill="#ECB22E" fontSize="16" fontWeight="bold">
          ₹500 OFF
        </text>
      </svg>
      <span className="absolute bottom-2 right-2.5 text-[10px] font-extrabold uppercase tracking-wider text-aubergine bg-brand-yellow/80 px-2 py-0.5 rounded-full">
        Instant E-Voucher
      </span>
    </div>
  );
};
