import React from 'react';

export const FloatingBottlesBg: React.FC = () => {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* Top-Right Matte Aubergine Vacuum Flask */}
      <svg
        width="130"
        height="130"
        viewBox="0 0 96 96"
        fill="none"
        className="absolute top-20 right-8 opacity-[0.11] animate-product-float"
      >
        <rect x="37" y="13" width="22" height="10" rx="3.5" fill="#ECB22E" />
        <rect x="34" y="25" width="28" height="56" rx="6" fill="#4A154B" />
        <rect x="34" y="34" width="28" height="3" fill="#ECB22E" />
      </svg>

      {/* Mid-Left Pure Copper Water Bottle */}
      <svg
        width="125"
        height="125"
        viewBox="0 0 96 96"
        fill="none"
        className="absolute top-1/3 left-4 opacity-[0.12] animate-float-slow"
      >
        <rect x="39" y="12" width="18" height="9" rx="3" fill="#4A154B" />
        <path d="M41 21H55L58 30H38L41 21Z" fill="#D97736" />
        <rect x="35" y="30" width="26" height="52" rx="7" fill="#E08544" />
      </svg>

      {/* Bottom-Right Glass Detox Sipper Bottle */}
      <svg
        width="135"
        height="135"
        viewBox="0 0 96 96"
        fill="none"
        className="absolute bottom-14 right-14 opacity-[0.11] animate-float-slow"
      >
        <rect x="38" y="13" width="20" height="9" rx="3" fill="#ECB22E" />
        <rect x="36" y="22" width="24" height="60" rx="6" fill="#4A154B" fillOpacity="0.4" />
        <rect x="36" y="42" width="24" height="24" fill="#4A154B" />
      </svg>

      {/* Bottom-Left Smart LED Sports Bottle */}
      <svg
        width="115"
        height="115"
        viewBox="0 0 96 96"
        fill="none"
        className="absolute bottom-24 left-12 opacity-[0.10] animate-product-float"
      >
        <rect x="37" y="13" width="22" height="11" rx="4" fill="#ECB22E" />
        <rect x="34" y="24" width="28" height="58" rx="8" fill="#4A154B" />
        <rect x="34" y="64" width="28" height="6" fill="#ECB22E" />
      </svg>
    </div>
  );
};
